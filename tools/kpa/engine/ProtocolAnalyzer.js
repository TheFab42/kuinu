import { performance } from "node:perf_hooks"
import { SemanticReferenceAnalyzer } from "./SemanticReferenceAnalyzer.js"
import { DomainAuthorizationAnalyzer } from "./DomainAuthorizationAnalyzer.js"
import { IntentAnalyzer } from "./IntentAnalyzer.js"
import { SourceLoader } from "./SourceLoader.js"
import { SourceParser } from "./SourceParser.js"
import { DeclarationExtractor } from "./DeclarationExtractor.js"
import { DomainModelResolver } from "./DomainModelResolver.js"
import { ProtocolGraph } from "./ProtocolGraph.js"
import { DiagnosticReport } from "./DiagnosticReport.js"
import { StaticReferenceResolver } from "./StaticReferenceResolver.js"
import { ArchitecturalRelationshipExtractor } from "./ArchitecturalRelationshipExtractor.js"
import { CollectionMemberResolver } from "./CollectionMemberResolver.js"
import { InheritedContractResolver } from "./InheritedContractResolver.js"
import { FulfillmentAnalyzer } from "./FulfillmentAnalyzer.js"

export class ProtocolAnalyzer {
    async analyze({root, frameworkFile, applicationFile, knowledgeOnly=false, onTiming}) {
        const started=performance.now()
        let previous=started
        const timings={}
        const mark=name=>{
            if (!onTiming) return
            const now=performance.now()
            timings[name]=Number((now-previous).toFixed(3))
            previous=now
        }
        const loader = new SourceLoader({root})
        const parser = new SourceParser()
        const extractor = new DeclarationExtractor()
        const referenceResolver = new StaticReferenceResolver()
        const graph = new ProtocolGraph()
        const diagnostics = new DiagnosticReport()
        const catalog = await new DomainModelResolver({loader}).resolve({frameworkFile, applicationFile})
        mark("domainResolution")
        const sources = new Map()
        const classes = new Map()
        const relationships = new Set()
        const addInheritance = (source, target) => {
            const id = JSON.stringify(["inheritance", source, target])
            if (relationships.has(id)) return
            graph.addRelationship({id, type: "inheritance", source, target})
            relationships.add(id)
        }
        const unknown = (code, message, evidence) => diagnostics.add({code, message, status: "indeterminate", evidence})
        const load = async file => {
            if (sources.has(file)) return sources.get(file)
            try {
                const loaded = await loader.load(file)
                if (sources.has(loaded.file)) {
                    const result = sources.get(loaded.file)
                    sources.set(file, result)
                    return result
                }
                const result = extractor.extract(parser.parse(loaded))
                sources.set(file, result)
                sources.set(loaded.file, result)
                for (const declaration of result.classes) {
                    if (!declaration.name) continue
                    const id = "class:" + result.file + "#" + declaration.name
                    if (classes.has(id)) continue
                    classes.set(id, {id, declaration, source: result})
                    graph.addNode({id, type: "javascriptClass", file: result.file, declaration, resolvedLayerDefinitions: referenceResolver.resolveLayerDefinitions({declaration, classes: result.classes}), componentDocumentation: result.componentDocumentation.filter(document => document.sections.some(section => section.tag === "name" && section.lines[0] === declaration.name))})
                }
                return result
            } catch (error) {
                sources.set(file, null)
                unknown("KPA-SOURCE", error.message, {file})
                return null
            }
        }
        for (const domain of catalog.domains) graph.addNode({...domain, type: "domain"})
        for (const module of catalog.modules) {
            const source = await load(module.file)
            const declaration = source?.classes.find(item => item.name === module.className && item.exported && item.exportKind === "named")
            const classId = declaration ? "class:" + source.file + "#" + declaration.name : null
            graph.addNode({...module, moduleType: module.type, type: "registeredClass", classId})
            if (!source) {
                diagnostics.add({code: "KPA-REGISTRATION", status: "incompatible",
                    message: "Registered component source cannot be loaded or parsed: " + module.id,
                    evidence: {file: module.file, moduleId: module.id, domainId: module.domain}})
            }
            if (!classId) diagnostics.add({code: "KPA-EXPORT", status: source ? "incompatible" : "indeterminate",
                message: "Named class export not resolved: " + module.id, evidence: {file: module.file, moduleId: module.id}})
        }
        for (const unavailable of catalog.unavailableModules ?? []) {
            diagnostics.add({
                code: "KPA-REGISTRATION",
                status: "incompatible",
                message: "Component registration rejected: " + unavailable.reason,
                evidence: {file: unavailable.modelFile, moduleId: unavailable.id, domainId: unavailable.domain, source: unavailable.file}
            })
            if (!catalog.modules.some(module => module.id === unavailable.id)) {
                graph.addNode({...unavailable, type: "unavailableRegistration"})
            }
        }
        // Map iteration includes newly discovered base classes. Each file is parsed once.
        for (const entry of classes.values()) {
            const {id, declaration, source} = entry
            if (!declaration.superclass) continue
            let targetSource = source
            let targetName = declaration.superclass
            let exportKind = null
            const binding = source.imports.flatMap(item => item.bindings.map(binding => ({...binding, reference: item.source}))).find(item => item.local === targetName)
            if (binding) {
                try {
                    if (binding.imported === "*") throw new Error("Unsupported namespace import")
                    // Match the Kuinu demo import map in public/config/start.html.
                    if (binding.reference.startsWith("kuinu/")) {
                        targetSource = await load(loader.resolveReference({file: "public/config/start.html", reference: "../kuinuCore/" + binding.reference.slice("kuinu/".length)}))
                    } else if (binding.reference.startsWith(".")) {
                        targetSource = await load(loader.resolveReference({file: source.file, reference: binding.reference}))
                    } else throw new Error("Unsupported import reference")
                    exportKind = binding.imported === "default" ? "default" : "named"
                    targetName = binding.imported
                } catch (error) {
                    targetSource = null
                }
            }
            const target = targetSource?.classes.find(item => exportKind === "default" ? item.exportKind === "default" && item.name : item.name === targetName && (!exportKind || item.exportKind === exportKind))
            if (target) addInheritance(id, "class:" + targetSource.file + "#" + target.name)
            else unknown("KPA-INHERITANCE", "Superclass not resolved: " + declaration.superclass, declaration.location)
        }
        mark("sourceParsingAndInheritance")
        const knowledgeEntries = []
        const semanticCoverage = await new SemanticReferenceAnalyzer().analyze({graph, catalog, loader, diagnostics, knowledgeEntries})
        mark("semanticResolution")
        if (knowledgeOnly) {
            // Describe retains normalized contracts, but skips behavioral compatibility checks.
            const contracts = new InheritedContractResolver().resolve({graph, diagnostics})
            mark("contractResolution")
            const result={schemaVersion:1,catalog,knowledgeEntries,contracts,graph:graph.toJSON(),diagnostics:diagnostics.toJSON(),coverage:{phase:"knowledge",...semanticCoverage,parsedFiles:new Set([...sources.values()].filter(Boolean)).size,javascriptClasses:classes.size,registeredClasses:catalog.modules.length,unavailableRegistrations:catalog.unavailableModules?.length ?? 0}}
            mark("reportAssembly")
            onTiming?.({mode:"knowledge",stages:timings,totalMs:Number((performance.now()-started).toFixed(3))})
            return result
        }
        const relationshipCoverage = new ArchitecturalRelationshipExtractor().extract({graph, diagnostics, catalog})
        const collectionCoverage = new CollectionMemberResolver().extract({graph, diagnostics, catalog})
        mark("relationshipExtraction")
        const contracts = new InheritedContractResolver().resolve({graph, diagnostics})
        mark("contractResolution")
        const fulfillmentCoverage = new FulfillmentAnalyzer().analyze({graph, contracts, diagnostics})
        const intentCoverage = new IntentAnalyzer().analyze({graph, contracts, diagnostics})
        const authorizationCoverage = new DomainAuthorizationAnalyzer().analyze({graph, catalog, diagnostics})
        mark("compatibilityValidation")
        const result = {schemaVersion: 1, catalog, knowledgeEntries, contracts, graph: graph.toJSON(), diagnostics: diagnostics.toJSON(), coverage: {phase: "fulfillment", ...semanticCoverage, ...relationshipCoverage, ...collectionCoverage, ...fulfillmentCoverage, ...intentCoverage, ...authorizationCoverage, parsedFiles: new Set([...sources.values()].filter(Boolean)).size, javascriptClasses: classes.size, registeredClasses: catalog.modules.length, unavailableRegistrations: catalog.unavailableModules?.length ?? 0}}
        mark("reportAssembly")
        onTiming?.({mode:"full",stages:timings,totalMs:Number((performance.now()-started).toFixed(3))})
        return result
    }
}
