import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

function localDay(isoInstant, timeZone) {
  const result = spawnSync(process.execPath, [
    '--no-warnings',
    '--experimental-strip-types',
    '--input-type=module',
    '-e',
    `
      import { localDateInputValue } from './lib/dates.ts'
      const now = new Date(${JSON.stringify(isoInstant)})
      console.log(JSON.stringify({
        utc: now.toISOString().slice(0, 10),
        local: localDateInputValue(now),
      }))
    `,
  ], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, TZ: timeZone },
    encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr || result.stdout)
  return JSON.parse(result.stdout)
}

test('the preferred-date minimum follows the local calendar day', async () => {
  const india = localDay('2026-12-03T02:00:00+05:30', 'Asia/Kolkata')
  assert.equal(india.utc, '2026-12-02')
  assert.equal(india.local, '2026-12-03')

  const philadelphia = localDay('2026-12-02T20:00:00-05:00', 'America/New_York')
  assert.equal(philadelphia.utc, '2026-12-03')
  assert.equal(philadelphia.local, '2026-12-02')

  const page = await readFile(new URL('../app/[locale]/contact/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /setMinimumDate\(localDateInputValue\(\)\)/)
  assert.doesNotMatch(page, /toISOString\(\)\.split\('T'\)\[0\]/)
})
