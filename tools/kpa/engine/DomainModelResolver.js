export class DomainModelResolver {
    #loader
    constructor({loader}) {
        this.#loader = loader
    }

    async resolve({frameworkFile = "public/kuinuCore/kuinuDomainModel.json", applicationFile = "public/config/domainModel.json"} = {}) {
        const framework = await this.#loader.loadJSON(frameworkFile)
        const application = await this.#loader.loadJSON(applicationFile)
        const domains = new Map()
        const modules = new Map()
        const unavailableModules = []
        const categories = {infrastructure: "infrastructure", orchestrators: "orchestrator", interactionComponents: "interactionComponent", apis: "api"}
        const object = (value, label) => {
            if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("DomainModelResolver | invalid " + label)
            return value
        }
        const domainName = name => {
            if (!name || /[.\s]/.test(name)) throw new Error("DomainModelResolver | invalid domain name: " + name)
        }
        const policy = value => {
            if (["self", "descendants", "ancestors", "branch", "global"].includes(value)) return value
            if (value?.scope === "explicit" && Array.isArray(value.domains) && value.domains.length && value.domains.every(id => typeof id === "string" && id.length) && Object.keys(value).every(key => ["scope", "domains"].includes(key))) return {scope: "explicit", domains: [...new Set(value.domains)]}
            throw new Error("DomainModelResolver | invalid access scope")
        }
        const visit = (model, id, parent, file) => {
            object(model, id)
            if (domains.has(id)) throw new Error("DomainModelResolver | duplicate domain: " + id)
            domains.set(id, {id, parent, file, concepts: model.knowledge?.concepts ?? {}, semantics: model.semantics ?? {}})
            for (const category of Object.keys(model)) {
                if (!["domains", "semantics", "knowledge", "discovery"].includes(category) && !Object.hasOwn(categories, category)) throw new Error("DomainModelResolver | unknown category: " + category)
            }
            for (const section of ["semantics", "knowledge", "discovery"]) {
                if (Object.hasOwn(model, section)) object(model[section], section)
            }
            for (const [category, type] of Object.entries(categories)) {
                for (const [className, metadata] of Object.entries(object(model[category] ?? {}, category))) {
                    const classId = id + "." + className
                    try {
                        if (!className || className.includes(".") || modules.has(classId)) throw new Error("invalid or duplicate module")
                        object(metadata, classId)
                        if (typeof metadata.path !== "string" || !metadata.path.trim()) throw new Error("missing module path")
                        const access = object(Object.hasOwn(metadata, "access") ? metadata.access : {}, "access")
                        if (Object.keys(access).some(key => !["instantiate", "receiveIntents"].includes(key))) throw new Error("unknown access operation")
                        modules.set(classId, {id: classId, className, domain: id, type, file: this.#loader.resolveReference({file, reference: metadata.path}), modelFile: file, access: {instantiate: policy(Object.hasOwn(access, "instantiate") ? access.instantiate : "self"), receiveIntents: policy(Object.hasOwn(access, "receiveIntents") ? access.receiveIntents : "self")}})
                    } catch (error) {
                        unavailableModules.push({id: classId, className, domain: id, modelFile: file,
                            file: typeof metadata?.path === "string" ? metadata.path : null, reason: error.message})
                    }
                }
            }
            for (const [name, child] of Object.entries(object(model.domains ?? {}, "domains"))) {
                domainName(name)
                visit(child, id + "." + name, id, file)
            }
        }
        visit(framework.model, "kuinu", null, framework.file)
        for (const [name, child] of Object.entries(object(application.model, "application model"))) {
            domainName(name)
            visit(child, "kuinu." + name, "kuinu", application.file)
        }
        for (const module of [...modules.values()]) {
            for (const access of Object.values(module.access)) {
                if (access?.scope === "explicit" && access.domains.some(id => !domains.has(id))) {
                    modules.delete(module.id)
                    unavailableModules.push({id: module.id, className: module.className, domain: module.domain,
                        modelFile: module.modelFile, file: module.file, reason: "unknown explicit access domain"})
                    break
                }
            }
        }
        const knowledgeImportDiagnostics = []
        for (const domain of domains.values()) {
            const imports = domain.semantics.knowledgeImports
            if (imports === undefined) continue
            if (!Array.isArray(imports)) {
                knowledgeImportDiagnostics.push({domainId: domain.id, file: domain.file, reason: "invalid knowledge imports"})
                continue
            }
            for (const imported of imports) {
                if (typeof imported !== "string" || !domains.has(imported)) {
                    knowledgeImportDiagnostics.push({domainId: domain.id, file: domain.file,
                        reason: "unknown knowledge import: " + imported})
                }
            }
        }
        return {domains: [...domains.values()], modules: [...modules.values()], unavailableModules, knowledgeImportDiagnostics}
    }
}
