import { format } from '../i18n.js'

export const FALLBACK = {
  'labels.today': 'today',
  'labels.tomorrow': 'tomorrow',
  'labels.days_overdue.one': '{count} day overdue',
  'labels.days_overdue.other': '{count} days overdue',
  'labels.days_in.one': 'in {count} day',
  'labels.days_in.other': 'in {count} days',
  'errors.unknown': 'Something went wrong.',
}

export function makeT(t) {
  const translate = typeof t === 'function' ? t : () => ''
  return (key, params = {}) => {
    const value = translate(key)
    const text = value && value !== key ? value : FALLBACK[key] || key
    return format(text, params)
  }
}

export function errorText(t, error) {
  let code = null
  let params = {}
  let text = ''
  if (error && typeof error === 'object') {
    if (typeof error.code === 'string') {
      code = error.code
      params = error.params && typeof error.params === 'object' ? error.params : {}
    }
    if (typeof error.message === 'string') text = error.message
    else if (!code) text = String(error)
  } else if (typeof error === 'string') {
    text = error
  }
  if (!code && text) {
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(text.slice(start, end + 1))
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.code === 'string') {
            code = parsed.code
            params = parsed.params && typeof parsed.params === 'object' ? parsed.params : {}
          } else if (typeof parsed.detail === 'string' && !text.trim().startsWith('{')) {
            return parsed.detail
          }
        }
      } catch {
        // keep the original text
      }
    }
  }
  if (code) {
    const key = `errors.${code}`
    const translated = t(key, params)
    if (translated && translated !== key) return translated
    return text || key
  }
  return text || t('errors.unknown')
}

export function toastError(host, t, err) {
  if (host && typeof host.notify === 'function') {
    host.notify({ kind: 'error', message: errorText(t, err) })
  }
}
