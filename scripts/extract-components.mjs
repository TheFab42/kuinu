import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'public/kuinuCore/resources/components.json')
const tags = ['kuinuComponent', 'name', 'file', 'purpose', 'responsibilities', 'interfaces', 'architecturalContext', 'internalStructure']
const listTags = new Set(['responsibilities', 'interfaces', 'internalStructure'])

export function extractComponents(source, sourcePath) {
    const components = []
    for (const match of source.matchAll(/\/\*\*([\s\S]*?)\*\//g)) {
        const lines = match[1].split(/\r?\n/).map(line => line.replace(/^\s*\* ?/, '').trim())
        if (!lines.includes('@kuinuComponent')) continue
        const sections = {}
        let currentTag
        for (const line of lines) {
            if (!line) continue
            const tag = line.match(/^@(\w+)(?:\s+(.*))?$/)
            if (tag) {
                currentTag = tag[1]
                if (currentTag !== tags[Object.keys(sections).length]) throw new Error(sourcePath + ': unexpected tag ' + currentTag)
                sections[currentTag] = tag[2] ? [tag[2]] : []
            } else {
                if (!currentTag) throw new Error(sourcePath + ': content before marker')
                sections[currentTag].push(line)
            }
        }
        if (Object.keys(sections).length !== tags.length || sections.kuinuComponent.length) throw new Error(sourcePath + ': incomplete documentation or invalid marker')
        const component = {}
        for (const tag of tags.slice(1)) {
            const lines = sections[tag]
            if (!lines.length) throw new Error(sourcePath + ': empty ' + tag)
            if (listTags.has(tag)) {
                if (lines.some(line => !line.startsWith('- ') || !line.slice(2).trim())) throw new Error(sourcePath + ': invalid list ' + tag)
                component[tag] = lines.map(line => line.slice(2))
            } else {
                if (['name', 'file'].includes(tag) && lines.length !== 1) throw new Error(sourcePath + ': invalid ' + tag)
                component[tag] = lines.join(' ')
            }
        }
        if (component.file !== sourcePath) throw new Error(sourcePath + ': mismatched @file')
        if (!/^[A-Za-z_$][\w$]*$/.test(component.name)) throw new Error(sourcePath + ': invalid component name')
        components.push(component)
    }
    if (!components.length) throw new Error(sourcePath + ': missing component documentation')
    return components
}

async function sourceFiles(directory) {
    const files = []
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory() && entry.name !== 'resources') files.push(...await sourceFiles(path))
        else if (entry.isFile() && /\.(js|php)$/.test(entry.name)) files.push(path)
    }
    return files
}

export async function generateCatalog() {
    const files = [...await sourceFiles(join(root, 'public/kuinuCore')), ...await sourceFiles(join(root, 'backend/kuinuCore'))]
    const components = []
    const names = new Set()
    for (const file of files.sort()) {
        const sourcePath = relative(root, file).split(sep).join('/')
        for (const component of extractComponents(await readFile(file, 'utf8'), sourcePath)) {
            if (names.has(component.name)) throw new Error('Duplicate component: ' + component.name)
            names.add(component.name)
            components.push(component)
        }
    }
    components.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
    return JSON.stringify({ schemaVersion: 1, components }, null, 2) + '\n'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        const catalog = await generateCatalog()
        if (process.argv[2] === '--check') {
            if (await readFile(output, 'utf8') !== catalog) throw new Error('Component catalog is stale; regenerate it.')
        } else {
            if (process.argv.length > 2) throw new Error('Unknown argument')
            await mkdir(dirname(output), { recursive: true })
            await writeFile(output, catalog, 'utf8')
        }
        console.log('Component catalog: ' + JSON.parse(catalog).components.length + ' components')
    } catch (error) {
        console.error(error.message)
        process.exitCode = 1
    }
}
