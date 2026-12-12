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