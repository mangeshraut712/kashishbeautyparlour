export function minutesFromTimeLabel(label: string): number {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim())
    if (!match) return Number.NaN

    let hours = Number(match[1])
    const minutes = Number(match[2])
    const meridiem = match[3].toUpperCase()
    if (meridiem === 'AM') {
        if (hours === 12) hours = 0
    } else if (hours !== 12) {
        hours += 12
    }

    return hours * 60 + minutes
}

export function isSelectableSlot(day: Date, timeLabel: string, now: Date): boolean {
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    if (dayStart < todayStart) return false
    if (dayStart > todayStart) return true

    const slot = minutesFromTimeLabel(timeLabel)
    if (Number.isNaN(slot)) return false
    return slot >= now.getHours() * 60 + now.getMinutes()
}
