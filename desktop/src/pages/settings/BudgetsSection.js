import { Input, ListRow, Textarea } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'

function parseCategories(text) {
  const result = {}
  for (const line of String(text || '').split(/\n+/)) {
    const entry = line.trim()
    if (!entry) continue
    const index = entry.lastIndexOf('=')
    if (index <= 0) continue
    const name = entry.slice(0, index).trim()
    const value = Number(
      entry
        .slice(index + 1)
        .trim()
        .replace(',', '.')
    )
    if (name && Number.isFinite(value) && value > 0) result[name] = Math.round(value * 100) / 100
  }
  return result
}

function categoriesText(categories) {
  return Object.entries(categories || {})
    .map(([name, value]) => `${name}=${value}`)
    .join('\n')
}

export function BudgetsSection({ config, save, t }) {
  const budgets = config?.budgets ?? {}
  const patch = (values) => save({ budgets: { ...budgets, ...values } })
  const commitLimit = (key, raw) => {
    const text = String(raw ?? '')
      .trim()
      .replace(',', '.')
    if (!text) {
      patch({ [key]: 0 })
      return
    }
    const value = Number(text)
    if (!Number.isFinite(value) || value < 0) return
    patch({ [key]: Math.round(value * 100) / 100 })
  }
  const monthly = budgets.monthly ? String(budgets.monthly) : ''
  const yearly = budgets.yearly ? String(budgets.yearly) : ''
  const categories = categoriesText(budgets.categories)
  return jsxs('div', {
    className: 'hs-settings-section',
    children: [
      jsx(ListRow, {
        title: t('settings_monthlyBudget'),
        description: t('settings_monthlyBudgetHint'),
        action: jsx(Input, {
          className: 'hs-input--num',
          defaultValue: monthly,
          key: `monthly-${monthly}`,
          min: 0,
          onBlur: (event) => commitLimit('monthly', event.target.value),
          type: 'number',
        }),
      }),
      jsx(ListRow, {
        title: t('settings_yearlyBudget'),
        description: t('settings_monthlyBudgetHint'),
        action: jsx(Input, {
          className: 'hs-input--num',
          defaultValue: yearly,
          key: `yearly-${yearly}`,
          min: 0,
          onBlur: (event) => commitLimit('yearly', event.target.value),
          type: 'number',
        }),
      }),
      jsx(ListRow, {
        title: t('settings_categoryBudgets'),
        description: t('settings_categoryBudgetsHint'),
        action: jsx(Textarea, {
          defaultValue: categories,
          key: `categories-${categories}`,
          onBlur: (event) => patch({ categories: parseCategories(event.target.value) }),
          placeholder: 'Entertainment=50',
          style: { minHeight: 90, width: 260 },
        }),
      }),
    ],
  })
}
