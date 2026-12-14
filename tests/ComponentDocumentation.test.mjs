import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extractComponents, generateCatalog } from '../scripts/extract-components.mjs'

const path = 'example.js'
const block = name => `/**
 * @kuinuComponent
 * @name ${name}
 * @file example.js
 * @purpose
 * Example purpose.
 * @responsibilities
 * - Example responsibility
 * @interfaces
 * - Owner: example interface
 * @architecturalContext
 * Example boundary.
 * @internalStructure
 * - Example mechanism
 */`

test('extracts multiple components in one file', () => {
    const result = extractComponents(block('First') + '\n' + block('Second'), path)
    assert.deepEqual(result.map(component => component.name), ['First', 'Second'])
    assert.deepEqual(result[0].responsibilities, ['Example responsibility'])
})
test('rejects missing documentation', () => {
    assert.throws(() => extractComponents('export class Example {}', path))
})
test('rejects mismatched source path', () => {
    assert.throws(() => extractComponents(block('First'), 'other.js'))
})
test('rejects missing section', () => {
    assert.throws(() => extractComponents(block('First').replace(' * @interfaces\n', ''), path))
})
test('rejects malformed list', () => {
    assert.throws(() => extractComponents(block('First').replace('- Example responsibility', 'Example responsibility'), path))
})
test('generates a deterministic catalog of unique documented components', async () => {
    const first = await generateCatalog()
    assert.equal(first, await generateCatalog())
    const { schemaVersion, components } = JSON.parse(first)
    assert.equal(schemaVersion, 1)
    assert.ok(components.length >= 30)
    const names = components.map(component => component.name)
    assert.equal(new Set(names).size, names.length)
    assert.deepEqual(names, [...names].sort())
})
