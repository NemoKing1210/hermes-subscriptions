export function scheduleKey(entry = {}) {
  const period = entry.period || 'monthly'
  return {
    key: `periods.${period}`,
    params: {
      day: entry.day ?? '',
      month: entry.month ?? '',
      weekday: entry.weekday ?? '',
    },
  }
}

export function filterMatch(entry = {}, filter = 'all', monthCharge) {
  const frozen = !!entry.frozen
  const paid = typeof monthCharge === 'boolean' ? monthCharge : !!(monthCharge && monthCharge.paid)
  if (filter === 'recurring') return entry.period !== 'once' && !frozen
  if (filter === 'oneoff') return entry.period === 'once' && !frozen
  if (filter === 'paid') return !frozen && paid
  if (filter === 'frozen') return frozen
  return true
}

export function sortEntries(entries = [], sort = 'date') {
  const list = [...entries]
  const compare = (a, b) => (a === b ? 0 : a > b ? 1 : -1)
  if (sort === 'name') {
    return list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
  }
  if (sort === 'year') {
    return list.sort(
      (a, b) => (Number(b.base_year ?? b.rub_year ?? 0) || 0) - (Number(a.base_year ?? a.rub_year ?? 0) || 0)
    )
  }
  if (sort === 'amount') {
    return list.sort((a, b) => {
      const left = a.amount === null || a.amount === undefined ? -Infinity : Number(a.amount)
      const right = b.amount === null || b.amount === undefined ? -Infinity : Number(b.amount)
      return right - left
    })
  }
  return list.sort((a, b) => compare(a.next_charge || '9999-99-99', b.next_charge || '9999-99-99'))
}

const AUTO_SYNC_MS = {
  '6h': 6 * 3600_000,
  daily: 24 * 3600_000,
  weekly: 7 * 24 * 3600_000,
}

export function syncDue(autoSync, lastSyncAt, now = Date.now()) {
  const interval = AUTO_SYNC_MS[autoSync]
  if (!interval) return false
  if (!lastSyncAt) return true
  const last = new Date(lastSyncAt).getTime()
  if (!Number.isFinite(last)) return true
  const current = now instanceof Date ? now.getTime() : Number(now)
  if (!Number.isFinite(current)) return true
  return current - last >= interval
}

export function monthKeyFromLabel(label) {
  const text = String(label || '').trim()
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) return text
  const match = /^(\d{2})\.(\d{4})$/.exec(text)
  return match ? `${match[2]}-${match[1]}` : text
}
