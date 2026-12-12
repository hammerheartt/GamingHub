const dayFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Vilnius', weekday: 'short', day: 'numeric', month: 'short',
})
const timeFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Vilnius', hour: '2-digit', minute: '2-digit',
})

export function formatSlot(start: string, end: string) {
    const s = new Date(start)
    const e = new Date(end)
    return { day: dayFormat.format(s), time: `${timeFormat.format(s)}–${timeFormat.format(e)}` }
}

export function vilniusToday() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vilnius' }).format(new Date())
}

export function vilniusToDate(date: string, time: string) {
    const guess = new Date(`${date}T${time}:00Z`)
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Vilnius', hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(guess)
    const get = (type: string) => Number(parts.find(p => p.type === type)!.value)
    const shownInVilnius = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
    return new Date(guess.getTime() - (shownInVilnius - guess.getTime()))
}