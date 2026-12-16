import { EXPORT_BASE_URL } from './const.js'

let restRef = null
let apiRef = null

export function setRest(fn) {
  restRef = fn
  apiRef = null
}

export function getApi() {
  if (!apiRef) {
    apiRef = createApi((path, opts) => {
      if (!restRef) return Promise.reject(new Error('plugin is not ready'))
      return restRef(path, opts)
    })
  }
  return apiRef
}

export function qs(params = {}) {
  const parts = []
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
  }
  return parts.join('&')
}

function withQuery(path, params) {
  const query = qs(params)
  return query ? `${path}?${query}` : path
}

export function createApi(rest) {
  const call = (path, opts) => rest(path, opts)
  const get = (path, params) => call(withQuery(path, params))
  const post = (path, body = {}) => call(path, { method: 'POST', body })
  const put = (path, body = {}) => call(path, { method: 'PUT', body })

  return {
    health: () => get('/health'),
    config: () => get('/config'),
    saveConfig: (patch) => put('/config', { patch }),
    setClientLocale: (locale) => post('/client-locale', { locale }),
    overview: (params) => get('/overview', params),
    listSubscriptions: () => get('/subscriptions'),
    saveSubscription: (payload) => post('/subscriptions', payload),
    deleteSubscription: (id) =>
      call(`/subscriptions/${encodeURIComponent(id)}?confirm=true`, { method: 'DELETE' }),
    freeze: (id, frozen, note) => post(`/subscriptions/${encodeURIComponent(id)}/freeze`, { frozen, note }),
    setPaid: (id, month, paid) => post('/paid', { id, month, paid }),
    setPaidBulk: (month, paid) => post('/paid/bulk', { month, paid }),
    clearCache: (kind) => post('/cache/clear', { kind }),
    importData: (body) => post('/import', body),
    listBackups: () => get('/backups'),
    restoreBackup: (name) => post(`/backups/${encodeURIComponent(name)}/restore`),
    deleteBackup: (name) => call(`/backups/${encodeURIComponent(name)}`, { method: 'DELETE' }),
    trash: () => get('/trash'),
    restoreTrash: (id) => post(`/trash/${encodeURIComponent(id)}/restore`),
    deleteTrash: (id) => call(`/trash/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    exportUrl: (format = 'json') => `${EXPORT_BASE_URL}/export?format=${encodeURIComponent(format)}`,
    diagnostics: () => get('/diagnostics'),
    telegramStatus: () => get('/integrations/telegram'),
    saveTelegram: (body) => post('/integrations/telegram', body),
    sendTelegramTest: () => post('/integrations/telegram/test'),
    googleStatus: () => get('/integrations/google'),
    saveGoogleClient: (body) => post('/integrations/google/client', body),
    saveGoogleToken: (body) => post('/integrations/google/token', body),
    googleAuthStart: () => post('/integrations/google/auth/start'),
    googleAuthStatus: () => get('/integrations/google/auth/status'),
    googleAuthCode: (code) => post('/integrations/google/auth/code', { code }),
    googleAuthCancel: () => post('/integrations/google/auth/cancel'),
    googleCalendars: () => get('/integrations/google/calendars'),
    googleCalendar: (body) => post('/integrations/google/calendar', body),
    updateGooglePolicy: (body) => post('/integrations/google/policy', body),
    googleImportPreview: (body = {}) => post('/integrations/google/import/preview', body),
    googleImportApply: (body) => post('/integrations/google/import/apply', body),
    googleImportSkip: () => post('/integrations/google/import/skip'),
    sync: (body = {}) => post('/integrations/google/sync', body),
    syncStatus: () => get('/integrations/google/sync/status'),
    cancelSync: () => post('/integrations/google/sync/cancel'),
    googleConflicts: () => get('/integrations/google/conflicts'),
    resolveConflict: (id, body) =>
      post(`/integrations/google/conflicts/${encodeURIComponent(id)}/resolve`, body),
    disconnectGoogle: (body) => post('/integrations/google/disconnect', body),
  }
}
