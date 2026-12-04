import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const { staffForService, staffMembers, staffDisplayName } = await import(new URL('../lib/data/staff.ts', import.meta.url))

test('a full service name matches the shorter specialization', () => {
  const staff = staffForService('Essential Bridal Makeup')
  assert.ok(staff.length > 0)
  assert.ok(staff.every((member) => member.specialization.includes('Bridal Makeup')))
})

test('a service with no specialist falls back to all staff', () => {
  assert.deepEqual(staffForService('Classic Saree Draping'), staffMembers)
})

test('no service shows all staff', () => {
  assert.deepEqual(staffForService(''), staffMembers)
})

test('the appointment request names the beautician instead of sending the id', async () => {
  assert.equal(staffDisplayName('meena'), 'Meena Raut')
  assert.equal(staffDisplayName('mohini'), 'Mohini Ghodke')
  assert.equal(staffDisplayName('pratiksha'), 'Pratiksha Dambare')
  assert.equal(staffDisplayName('riya'), 'Riya Kale')

  const source = await readFile(new URL('../components/booking/BookingCalendar.tsx', import.meta.url), 'utf8')
  assert.match(source, /staffDisplayName\(selectedStaff\)/)
  assert.doesNotMatch(source, /Beautician preference: \$\{selectedStaff \|\|/)
  assert.doesNotMatch(source, /\{selectedStaff \|\| 'First Available'\}/)
})
