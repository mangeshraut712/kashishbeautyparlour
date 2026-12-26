export function minutesFromTimeLabel(label: string): number {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim())
    if (!match) return Number.NaN

    let hours = Number(match[1])
    const minutes = Number(match[2])
    if (hours < 1 || hours > 12 || minutes > 59) return Number.NaN
    const meridiem = match[3].toUpperCase()
    if (meridiem === 'AM') {
        if (hours === 12) hours = 0
    } else if (hours !== 12) {
        hours += 12
    }

    return hours * 60 + minutes
}

const SALON_TIME_ZONE = 'Asia/Kolkata'

function salonClock(now: Date): { year: number; month: number; day: number; minutes: number } {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: SALON_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(now)
    const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
    let hour = read('hour')
    if (hour === 24) hour = 0
    return {
        year: read('year'),
        month: read('month'),
        day: read('day'),
        minutes: hour * 60 + read('minute'),
    }
}

/** Represent Pune's current civil date in the browser-local calendar grid. */
export function salonCalendarDay(now: Date = new Date()): Date {
    const { year, month, day } = salonClock(now)
    return new Date(year, month - 1, day)
}

function civilKey(year: number, month: number, day: number): number {
    return year * 10000 + month * 100 + day
}

// Use the longer estimate for ranges. Pre-orders have no timed treatment.
export function serviceMinutes(duration: string): number {
    const match = /^(?:\d+(?:\.\d+)?-)?(\d+(?:\.\d+)?) (hours?|minutes?)$/.exec(duration)
    return match ? Number(match[1]) * (match[2].startsWith('hour') ? 60 : 1) : 0
}

type ServiceWindow = { duration: string; closingTime: string }

export function isSelectableSlot(day: Date, timeLabel: string, now: Date, service?: ServiceWindow): boolean {
    const slot = minutesFromTimeLabel(timeLabel)
    if (!Number.isFinite(slot) || !Number.isFinite(day.getTime()) || !Number.isFinite(now.getTime())) return false

    if (service && slot + serviceMinutes(service.duration) > minutesFromTimeLabel(service.closingTime)) return false

    const salon = salonClock(now)
    const dayKey = civilKey(day.getFullYear(), day.getMonth() + 1, day.getDate())
    const todayKey = civilKey(salon.year, salon.month, salon.day)
    if (dayKey < todayKey) return false
    if (dayKey > todayKey) return true

    return slot >= salon.minutes
}

export function retainedTime(day: Date | null, time: string | null, now: Date, service?: ServiceWindow): string | null {
    if (!time) return null
    if (!day || !isSelectableSlot(day, time, now, service)) return null
    return time
}
