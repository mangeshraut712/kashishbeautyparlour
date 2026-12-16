import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { isSelectableSlot, minutesFromTimeLabel, retainedTime } = await import(new URL('../lib/appointment-slots.ts', import.meta.url))

test('a time that has already passed today cannot be requested', async () => {
  const evening = new Date('2026-12-02T20:15:00+05:30')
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
  assert.match(source, /retainedTime\(day, current,/)
  assert.match(source, /isSelectableSlot\(selectedDate, selectedTime,/)
})

test('a later customer clock does not close salon slots that are still ahead in Pune', () => {
  const japanEvening = new Date('2026-12-02T20:15:00+09:00')
  const salonDay = new Date(2026, 11, 2)

  assert.equal(isSelectableSlot(salonDay, '06:00 PM', japanEvening), true)
  assert.equal(isSelectableSlot(salonDay, '04:00 PM', japanEvening), false)
})

test('changing to today drops a time that has already passed at the salon', () => {
  const salonEvening = new Date('2026-12-02T20:15:00+05:30')
  const today = new Date(2026, 11, 2)
  const tomorrow = new Date(2026, 11, 3)

  assert.equal(retainedTime(tomorrow, '10:00 AM', salonEvening), '10:00 AM')
  assert.equal(retainedTime(today, '10:00 AM', salonEvening), null)
})

test('a selection expires as the salon clock advances on the same day', () => {
  const day = new Date(2026, 11, 2)
  assert.equal(retainedTime(day, '10:00 AM', new Date('2026-12-02T09:59:00+05:30')), '10:00 AM')
  assert.equal(retainedTime(day, '10:00 AM', new Date('2026-12-02T10:01:00+05:30')), null)
})

test('rejects invalid times on future dates and invalid calendar values', () => {
  const now = new Date('2026-12-02T09:00:00+05:30')
  const tomorrow = new Date(2026, 11, 3)
  for (const label of ['00:30 PM', '13:00 AM', '12:60 PM', '99:99 AM', 'invalid']) {
    assert.equal(isSelectableSlot(tomorrow, label, now), false, label)
    assert.equal(retainedTime(tomorrow, label, now), null)
    assert.ok(Number.isNaN(minutesFromTimeLabel(label)))
  }
  assert.equal(isSelectableSlot(new Date(NaN), '10:00 AM', now), false)
  assert.equal(isSelectableSlot(tomorrow, '10:00 AM', new Date(NaN)), false)
  assert.equal(minutesFromTimeLabel('12:00 AM'), 0)
  assert.equal(minutesFromTimeLabel('12:00 PM'), 720)
})
