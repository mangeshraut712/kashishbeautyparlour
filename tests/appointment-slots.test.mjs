import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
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

test('booking calendar uses the salon civil day across browser midnight and month boundaries', () => {
  const cases = [
    { zone: 'Asia/Tokyo', now: '2026-12-03T00:15:00+09:00', browser: [2026, 12, 3], salon: [2026, 12, 2], slot: '09:00 PM', expected: true },
    { zone: 'Asia/Tokyo', now: '2027-01-01T00:15:00+09:00', browser: [2027, 1, 1], salon: [2026, 12, 31], slot: '09:00 PM', expected: true },
    { zone: 'America/New_York', now: '2026-12-31T20:00:00-05:00', browser: [2026, 12, 31], salon: [2027, 1, 1], slot: '10:00 AM', expected: true },
    // In these zones local midnight did not exist: the grid and cutoff must
    // normalize to the same instant on Pune's civil day, even on a new month.
    { zone: 'America/Asuncion', now: '2023-10-01T00:15:00+05:30', browser: [2023, 9, 30], salon: [2023, 10, 1], slot: '10:00 AM', expected: true, gridHour: 1 },
    { zone: 'Africa/Cairo', now: '2026-04-24T00:15:00+05:30', browser: [2026, 4, 23], salon: [2026, 4, 24], slot: '10:00 AM', expected: true, gridHour: 1 },
  ]
  for (const { zone, now, browser, salon, slot, expected, gridHour = 0 } of cases) {
    const result = spawnSync(process.execPath, [
      '--no-warnings',
      '--experimental-strip-types',
      '--input-type=module',
      '-e',
      `
        import * as slots from './lib/appointment-slots.ts'
        import assert from 'node:assert/strict'
        assert.equal(typeof slots.salonCalendarDay, 'function', 'calendar requires an explicit salon date helper')
        const now = new Date(${JSON.stringify(now)})
        const today = slots.salonCalendarDay(now)
        const civil = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
        const [year, month, day] = ${JSON.stringify(salon)}
        const selected = new Date(year, month - 1, day)
        const previous = new Date(year, month - 1, day - 1)
        assert.equal(selected.getHours(), ${gridHour}, 'fixture exercises the expected local midnight normalization')
        assert.equal(today.getTime(), selected.getTime(), 'cutoff and grid must represent the same instant')
        console.log(JSON.stringify({
          browser: civil(now),
          salon: civil(today),
          salonDayDisabled: selected < today,
          previousDayDisabled: previous < today,
          slotSelectable: slots.isSelectableSlot(selected, ${JSON.stringify(slot)}, now),
        }))
      `,
    ], {
      cwd: new URL('..', import.meta.url),
      env: { ...process.env, TZ: zone },
      encoding: 'utf8',
    })
    assert.equal(result.status, 0, result.stderr || result.stdout)
    assert.deepEqual(JSON.parse(result.stdout), {
      browser,
      salon,
      salonDayDisabled: false,
      previousDayDisabled: true,
      slotSelectable: expected,
    })
  }
})

test('calendar initializes its month and compares dates against the salon civil day', async () => {
  const source = await readFile(new URL('../components/booking/BookingCalendar.tsx', import.meta.url), 'utf8')
  assert.match(source, /useState\(\(\) => salonCalendarDay\(\)\)/)
  assert.match(source, /setCurrentMonth\(salonCalendarDay\(\)\)/)
  assert.match(source, /const today = salonCalendarDay\(now\)/)
})
