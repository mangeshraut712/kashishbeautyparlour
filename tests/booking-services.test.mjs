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

test('timed services fit through closing, including on future days and after changes', async () => {
  const { isSelectableSlot, retainedTime, serviceMinutes, minutesFromTimeLabel } = await import('../lib/appointment-slots.ts')
  const { BUSINESS_INFO } = await import('../lib/constants.ts')
  const closingTime = BUSINESS_INFO.hours.weekdays.split(' - ')[1]
  const now = new Date('2026-12-26T10:05:00+05:30')
  const day = new Date(2026, 11, 27)
  const spa = { duration: services.find(item => item.id === 'hair-spa').duration, closingTime }
  assert.equal(isSelectableSlot(day, '09:00 PM', now, spa), true)
  assert.equal(isSelectableSlot(day, '09:30 PM', now, spa), false)
  assert.equal(retainedTime(day, '09:30 PM', now, spa), null)
  assert.equal(isSelectableSlot(day, '09:30 PM', now, { duration: '30 minutes', closingTime }), true)
  assert.equal(serviceMinutes('1.5 hours'), 90)
  assert.equal(serviceMinutes('3-4 hours'), 240)
  assert.equal(serviceMinutes('Pre-order'), 0)
  for (const { duration } of services) {
    if (duration !== 'Pre-order') assert.ok(serviceMinutes(duration) > 0, duration)
  }
  for (const hours of Object.values(BUSINESS_INFO.hours)) {
    assert.equal(minutesFromTimeLabel(hours.split(' - ')[1]), 22 * 60)
  }
})
