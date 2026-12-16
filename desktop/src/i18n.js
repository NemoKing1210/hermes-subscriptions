import ar from '../../locales/ar.json' with { type: 'json' }
import de from '../../locales/de.json' with { type: 'json' }
import en from '../../locales/en.json' with { type: 'json' }
import es from '../../locales/es.json' with { type: 'json' }
import fr from '../../locales/fr.json' with { type: 'json' }
import it from '../../locales/it.json' with { type: 'json' }
import ja from '../../locales/ja.json' with { type: 'json' }
import ko from '../../locales/ko.json' with { type: 'json' }
import pt from '../../locales/pt.json' with { type: 'json' }
import ru from '../../locales/ru.json' with { type: 'json' }
import tr from '../../locales/tr.json' with { type: 'json' }
import uk from '../../locales/uk.json' with { type: 'json' }
import zh from '../../locales/zh.json' with { type: 'json' }
import zhHant from '../../locales/zh-hant.json' with { type: 'json' }

export const BUNDLES = { ar, de, en, es, fr, it, ja, ko, pt, ru, tr, uk, zh, 'zh-hant': zhHant }

export function isRtlLocale(locale) {
  const code = String(locale || '')
    .trim()
    .toLowerCase()
    .replace('_', '-')
    .split('-')[0]
  return ['ar', 'he', 'fa', 'ur'].includes(code)
}

const PLACEHOLDER = /\{(\w+)\}/g

export function format(template, params = {}) {
  if (typeof template !== 'string') return ''
  return template.replace(PLACEHOLDER, (match, name) =>
    Object.hasOwn(params, name) ? String(params[name]) : match
  )
}

const RULES = new Map()

function rulesFor(locale) {
  if (!RULES.has(locale)) {
    let rules = null
    try {
      rules = new Intl.PluralRules(locale)
    } catch {
      rules = null
    }
    RULES.set(locale, rules)
  }
  return RULES.get(locale)
}

export function pluralForm(locale, n) {
  if (!Number.isFinite(n)) return 'other'
  const rules = rulesFor(locale)
  if (!rules) return 'other'
  try {
    return rules.select(n)
  } catch {
    return 'other'
  }
}

export function tp(t, key, locale, n, params = {}) {
  const form = pluralForm(locale, n)
  for (const candidate of [form, 'other', 'one']) {
    const full = `${key}.${candidate}`
    const value = t(full)
    if (value && value !== full) return format(value, { count: n, ...params })
  }
  return key
}
