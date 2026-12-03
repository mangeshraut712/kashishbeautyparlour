import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { services } = await import(new URL('../lib/data/services.ts', import.meta.url))

function servicesOfferedByCalendar(source, catalog) {
  const match = source.match(/services\.slice\(\s*(\d+)\s*,\s*(\d+)\s*\)/)
  if (!match) return catalog
  return catalog.slice(Number(match[1]), Number(match[2]))
}

test('the appointment calendar can request every catalog service', async () => {
  const source = await readFile(new URL('../components/booking/BookingCalendar.tsx', import.meta.url), 'utf8')
  const offered = servicesOfferedByCalendar(source, services)
  const missing = ['cysteine-treatment', 'gold-facial', 'waxing-full-body', 'body-massage', 'manicure']
    .filter((id) => !offered.some((service) => service.id === id))

  assert.deepEqual(missing, [], `booking list omitted ${missing.join(', ')}`)
  assert.equal(offered.length, services.length)
})
