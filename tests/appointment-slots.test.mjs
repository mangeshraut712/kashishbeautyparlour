import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { isSelectableSlot, minutesFromTimeLabel } = await import(new URL('../lib/appointment-slots.ts', import.meta.url))

test('a time that has already passed today cannot be requested', async () => {
  const evening = new Date(2026, 11, 2, 20, 15, 0)
  const today = new Date(2026, 11, 2)

  assert.equal(minutesFromTimeLabel('12:00 PM'), 12 * 60)
  assert.equal(minutesFromTimeLabel('12:30 PM'), 12 * 60 + 30)
  assert.equal(minutesFromTimeLabel('01:00 PM'), 13 * 60)
  assert.equal(isSelectableSlot(today, '10:00 AM', evening), false)
  assert.equal(isSelectableSlot(today, '08:00 PM', evening), false)
  assert.equal(isSelectableSlot(today, '08:30 PM', evening), true)
  assert.equal(isSelectableSlot(new Date(2026, 11, 3), '10:00 AM', evening), true)
  assert.equal(isSelectableSlot(new Date(2026, 11, 1), '06:00 PM', evening), false)

  const source = await readFile(new URL('../components/booking/BookingCalendar.tsx', import.meta.url), 'utf8')
  assert.match(source, /isSelectableSlot\(selectedDate, time,/)
})
