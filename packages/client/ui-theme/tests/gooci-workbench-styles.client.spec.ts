/** GOOCI overlay keeps deliverable chips readable under the dark attribute. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const gooci = readFileSync(
  fileURLToPath(new URL('../src/styles/gooci-workbench.css', import.meta.url)),
  'utf8',
)

describe('gooci workbench overlay', () => {
  it('pins presented file chips to a light surface when the dark attribute is set', () => {
    expect(gooci).toContain('--dsw-static-neutral-50: #ffffff')
    expect(gooci).toContain('--dsw-static-neutral-850: #ffffff')
    expect(gooci).toContain('[data-presented-file]')
    expect(gooci).toContain('--deliverable-fill: #ffffff')
  })
})
