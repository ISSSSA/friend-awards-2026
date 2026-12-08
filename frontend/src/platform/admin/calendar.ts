export function localInput(instant: string, zone: string) {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(instant))
  const fields = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  )
  return `${fields.year}-${fields.month}-${fields.day}T${fields.hour}:${fields.minute}`
}

export function asIso(value: string, zone: string) {
  const desired = Date.parse(`${value}Z`)
  let candidate = desired
  for (let attempt = 0; attempt < 4; attempt++) {
    const instant = new Date(candidate).toISOString()
    const formatted = localInput(instant, zone)
    if (formatted === value) return instant
    candidate += desired - Date.parse(`${formatted}Z`)
  }
  throw new Error('В выбранном часовом поясе это время недоступно.')
}
