import {
  Button,
  EmptyState,
  SearchField,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  icons,
  useValue,
} from '@hermes/plugin-sdk'
import { useEffect, useMemo, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { SubRow } from '../components/rows/SubRow.js'
import { Panel, SectionTitle } from '../components/ui.js'
import { FILTERS, SORTS } from '../const.js'
import { filterMatch, sortEntries } from '../lib/labels.js'
import { $filter, $sort } from '../state.js'

const FILTER_KEYS = {
  all: 'filterAll',
  recurring: 'filterRecurring',
  oneoff: 'filterOneOff',
  paid: 'filterPaid',
  frozen: 'filterFrozen',
}
const SORT_KEYS = {
  date: 'sortDate',
  year: 'sortYear',
  amount: 'sortAmount',
  name: 'sortName',
}

export function AllView({ data, t, locale, busy, onTogglePaid, onToggleFrozen, onEdit, onRemove, onAdd }) {
  const filter = useValue($filter)
  const sort = useValue($sort)
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setQuery(draft.trim().toLowerCase()), 200)
    return () => clearTimeout(timer)
  }, [draft])

  const visible = useMemo(() => {
    const filtered = (data.entries || []).filter((entry) => {
      if (!filterMatch(entry, filter, !!entry.paid_this_month)) return false
      const haystack = `${entry.name} ${entry.category} ${entry.note || ''}`.toLowerCase()
      if (query && !haystack.includes(query)) return false
      return true
    })
    return sortEntries(filtered, sort)
  }, [data.entries, filter, query, sort])

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 16 },
    children: [
      jsxs('div', {
        style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 12 },
        children: [
          jsx(SegmentedControl, {
            onChange: (value) => $filter.set(value),
            options: FILTERS.map((id) => ({ id, label: t(FILTER_KEYS[id]) })),
            value: filter,
          }),
          jsxs('div', {
            style: { alignItems: 'center', display: 'flex', gap: 8, marginLeft: 'auto' },
            children: [
              jsx('span', { className: 'hs-note', children: t('sortBy') }),
              jsxs(Select, {
                onValueChange: (value) => $sort.set(value),
                value: sort,
                children: [
                  jsx(SelectTrigger, { className: 'hs-select-trigger', children: jsx(SelectValue, {}) }),
                  jsx(SelectContent, {
                    children: SORTS.map((key) =>
                      jsx(SelectItem, { value: key, children: t(SORT_KEYS[key]) }, key)
                    ),
                  }),
                ],
              }),
              jsx(SearchField, {
                containerClassName: 'w-52',
                onChange: setDraft,
                onClear: () => setDraft(''),
                placeholder: t('search'),
                value: draft,
              }),
            ],
          }),
        ],
      }),
      jsxs(Panel, {
        children: [
          jsx(SectionTitle, {
            hint: `${visible.length}`,
            right: jsxs(Button, {
              onClick: () => onAdd && onAdd(),
              size: 'sm',
              children: [jsx(icons.Plus, { size: 13 }), jsx('span', { children: t('add') })],
            }),
            title: t('allSubs'),
          }),
          visible.length
            ? jsx('div', {
                style: { display: 'flex', flexDirection: 'column' },
                children: visible.map((entry) =>
                  jsx(
                    SubRow,
                    {
                      busy,
                      entry,
                      locale,
                      onEdit,
                      onRemove,
                      onToggleFrozen,
                      onTogglePaid,
                      t,
                    },
                    entry.id
                  )
                ),
              })
            : jsx(EmptyState, { description: t('emptyHint'), title: t('empty') }),
        ],
      }),
    ],
  })
}
