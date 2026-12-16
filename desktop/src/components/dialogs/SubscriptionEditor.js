import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  host,
  queryClient,
  useQuery,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { CURRENCIES, ID, PERIODS } from '../../const.js'
import {
  draftFromEntry,
  payloadFromDraft,
  pickDefaultRemindDays,
  validateDraft,
} from '../../lib/validation.js'
import { errorText } from '../../lib/ui.js'

function weekdayName(locale, index) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(2024, 0, 1 + index))
  } catch {
    return String(index)
  }
}

function Field({ label, hint, children }) {
  return jsxs('div', {
    className: 'hs-field',
    children: [
      jsx('span', {
        className: 'hs-field__label',
        children: [
          jsx('span', { children: label }),
          hint ? jsx('span', { className: 'hs-field__hint', children: ` · ${hint}` }) : null,
        ].filter(Boolean),
      }),
      children,
    ],
  })
}

export function SubscriptionEditor({ open, entry, onClose, t, locale = 'en' }) {
  const api = getApi()
  const configQuery = useQuery({
    queryKey: [ID, 'config'],
    queryFn: () => api.config(),
    staleTime: 60_000,
  })
  const defaultRemindDays = pickDefaultRemindDays(configQuery.data?.general?.defaultRemindDays)
  const isNew = !entry || !entry.id
  const [draft, setDraft] = useState(draftFromEntry({}, { defaultRemindDays }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setDraft(draftFromEntry(entry || {}, { defaultRemindDays }))
    setError('')
  }, [entry, open, defaultRemindDays])

  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }))

  const submit = async () => {
    setError('')
    const result = validateDraft(draft)
    if (!result.ok) {
      const [field, code] = Object.entries(result.errors)[0]
      const fieldKey = field === 'remindDays' ? 'remind_days' : field
      const label = t(`fields.${fieldKey}`)
      setError(
        errorText(t, {
          code,
          params: { field: label !== `fields.${fieldKey}` ? label : fieldKey },
        })
      )
      return
    }
    setSaving(true)
    try {
      await api.saveSubscription(payloadFromDraft(draft))
      host.notify({ kind: 'info', message: isNew ? t('added') : t('saved') })
      queryClient.invalidateQueries?.({ queryKey: [ID] })
      onClose()
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null
  const period = draft.period || 'monthly'
  const needsDay = period === 'monthly' || period === 'quarterly' || period === 'yearly'
  const needsMonth = period === 'yearly' || period === 'quarterly'
  const currencies = CURRENCIES.includes(draft.currency)
    ? CURRENCIES
    : [draft.currency, ...CURRENCIES].filter(Boolean)

  return jsx(Dialog, {
    onOpenChange: (value) => !value && onClose(),
    open,
    children: jsxs(DialogContent, {
      children: [
        jsxs(DialogHeader, {
          children: [
            jsx(DialogTitle, { children: isNew ? t('addTitle') : t('editTitle') }),
            jsx(DialogDescription, { children: t('editHint') }),
          ],
        }),
        jsxs('div', {
          className: 'hs-form',
          children: [
            jsxs('div', {
              className: 'hs-form__group',
              children: [
                jsx(Field, {
                  label: t('fieldName'),
                  children: jsx(Input, {
                    autoFocus: isNew,
                    onChange: (event) => set('name')(event.target.value),
                    placeholder: t('nameHint'),
                    value: draft.name || '',
                  }),
                }),
                jsxs('div', {
                  className: 'hs-form__row',
                  children: [
                    jsx(Field, {
                      label: t('fieldAmount'),
                      children: jsx(Input, {
                        inputMode: 'decimal',
                        onChange: (event) => set('amount')(event.target.value),
                        placeholder: '649',
                        value: draft.amount || '',
                      }),
                    }),
                    jsx(Field, {
                      label: t('fieldCurrency'),
                      children: jsxs(Select, {
                        onValueChange: set('currency'),
                        value: draft.currency,
                        children: [
                          jsx(SelectTrigger, { children: jsx(SelectValue, {}) }),
                          jsx(SelectContent, {
                            children: currencies.map((currency) =>
                              jsx(SelectItem, { value: currency, children: currency }, currency)
                            ),
                          }),
                        ],
                      }),
                    }),
                  ],
                }),
              ],
            }),
            jsxs('div', {
              className: 'hs-form__group',
              children: [
                jsx(Field, {
                  label: t('fieldPeriod'),
                  children: jsxs(Select, {
                    onValueChange: set('period'),
                    value: period,
                    children: [
                      jsx(SelectTrigger, { children: jsx(SelectValue, {}) }),
                      jsx(SelectContent, {
                        children: PERIODS.map((value) =>
                          jsx(SelectItem, { value, children: t(`periods.${value}`) }, value)
                        ),
                      }),
                    ],
                  }),
                }),
                period === 'once'
                  ? jsx(Field, {
                      label: t('fieldDate'),
                      children: jsx(Input, {
                        onChange: (event) => set('date')(event.target.value),
                        placeholder: '2027-06-23',
                        value: draft.date || '',
                      }),
                    })
                  : null,
                period === 'weekly'
                  ? jsx(Field, {
                      label: t('fieldWeekday'),
                      children: jsxs(Select, {
                        onValueChange: set('weekday'),
                        value: String(draft.weekday ?? '0'),
                        children: [
                          jsx(SelectTrigger, { children: jsx(SelectValue, {}) }),
                          jsx(SelectContent, {
                            children: [0, 1, 2, 3, 4, 5, 6].map((index) =>
                              jsx(
                                SelectItem,
                                { value: String(index), children: weekdayName(locale, index) },
                                String(index)
                              )
                            ),
                          }),
                        ],
                      }),
                    })
                  : null,
                needsDay
                  ? jsxs('div', {
                      className: 'hs-form__row',
                      children: [
                        jsx(Field, {
                          label: t('fieldDay'),
                          children: jsx(Input, {
                            inputMode: 'numeric',
                            onChange: (event) => set('day')(event.target.value),
                            placeholder: '20',
                            value: draft.day || '',
                          }),
                        }),
                        needsMonth
                          ? jsx(Field, {
                              label: t('fieldMonth'),
                              children: jsxs(Select, {
                                onValueChange: set('month'),
                                value: String(draft.month ?? '1'),
                                children: [
                                  jsx(SelectTrigger, { children: jsx(SelectValue, {}) }),
                                  jsx(SelectContent, {
                                    children: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) =>
                                      jsx(
                                        SelectItem,
                                        { value: String(month), children: t(`months.${month}`) },
                                        String(month)
                                      )
                                    ),
                                  }),
                                ],
                              }),
                            })
                          : null,
                      ].filter(Boolean),
                    })
                  : null,
              ],
            }),
            jsxs('div', {
              className: 'hs-form__group',
              children: [
                jsxs('div', {
                  className: 'hs-form__row',
                  children: [
                    jsx(Field, {
                      label: t('fieldRemind'),
                      children: jsx(Input, {
                        onChange: (event) => set('remind_days')(event.target.value),
                        placeholder: '3,1',
                        value: draft.remind_days || '',
                      }),
                    }),
                    jsx(Field, {
                      label: t('fieldCategory'),
                      children: jsx(Input, {
                        onChange: (event) => set('category')(event.target.value),
                        placeholder: t('categoryHint'),
                        value: draft.category || '',
                      }),
                    }),
                  ],
                }),
                jsx(Field, {
                  label: t('fieldNote'),
                  children: jsx(Textarea, {
                    onChange: (event) => set('note')(event.target.value),
                    style: { minHeight: 80 },
                    value: draft.note || '',
                  }),
                }),
              ],
            }),
            jsxs('div', {
              className: 'hs-form__switch',
              children: [
                jsx(Switch, {
                  'aria-label': t('fieldFrozen'),
                  checked: !!draft.frozen,
                  onCheckedChange: (value) => set('frozen')(!!value),
                  size: 'xs',
                }),
                jsxs('div', {
                  style: { display: 'flex', flexDirection: 'column', gap: 2 },
                  children: [
                    jsx('span', { className: 'hs-field__label', children: t('fieldFrozen') }),
                    jsx('span', { className: 'hs-field__hint', children: t('fieldFrozenHint') }),
                  ],
                }),
              ],
            }),
            error ? jsx('p', { className: 'hs-error', role: 'alert', children: error }) : null,
          ].filter(Boolean),
        }),
        jsxs(DialogFooter, {
          children: [
            jsx(Button, { onClick: onClose, variant: 'ghost', children: t('cancel') }),
            jsx(Button, {
              disabled: saving,
              onClick: () => void submit(),
              children: isNew ? t('add') : t('save'),
            }),
          ],
        }),
      ],
    }),
  })
}
