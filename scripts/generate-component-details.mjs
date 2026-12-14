import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extractComponents } from './extract-components.mjs'

const root = new URL('../', import.meta.url)
const read = path => readFile(new URL(path, root), 'utf8')
const names = ['Orchestrator','InteractionComponent','Workspace','API','Collection','FabElement']
const paths = names.map(name => 'public/kuinuCore/' + name + '.js').concat(['public/kuinuCore/kuinuWidgets/BasicWidgets.js','public/kuinuCore/ModuleRegistry.js'])
const catalog = {}
for (const path of paths) for (const component of extractComponents(await read(path), path)) catalog[component.name] = component
const architecture = await read('docs/ARCHITECTURE.md')
const select = pattern => architecture.split('\n').filter(line => pattern.test(line)).join('\n\n')
const data = {}
for (const name of names) data[name] = {components: [catalog[name]]}
data.Widgets = {reference: select(/Widget is a reusable IC specialization|ARCH-034/), file: 'docs/ARCHITECTURE.md', components: [catalog.PicElement,catalog.TextElement]}
data.AIAgent = {responsibilities: ["Interpret user goals and application context","Discover and reason about exposed application capabilities using declared semantics","Formulate action requests through the agentic interface","Interpret execution results and adapt subsequent requests","Operate within the same contracts, authorization and behavioral boundaries as human participants"], reference: select(/Agentic interaction is a modality|ARCH-04[1-4]/), file: 'docs/ARCHITECTURE.md', components: []}
data.DomainModel = {reference: select(/ARCH-021|ARCH-022|ARCH-005|ARCH-006/), file: 'docs/ARCHITECTURE.md', components: [catalog.ModuleRegistry]}
data.KuinuProtocol = {reference: await read('docs/PROTOCOL.md'), file: 'docs/PROTOCOL.md', components: []}
for (const [topic, entry] of Object.entries(data)) if (entry.components.some(component => !component) || (entry.file && !entry.reference)) throw new Error('Missing documentation: ' + topic)
const output = new URL('public/domains/webPage/frameworkDocumentation/interactionComponents/componentDetails.js', root)
const content = '// Generated from repository component documentation and normative references. Regenerate with scripts/generate-component-details.mjs.\nexport const componentDetails = ' + JSON.stringify(data,null,2) + '\n'
if (process.argv.includes('--check')) {
    if (await readFile(output,'utf8') !== content) throw new Error('Component details are stale; run node scripts/generate-component-details.mjs')
} else await writeFile(output,content,'utf8')
console.log('Component details: ' + Object.keys(data).length + ' topics')
