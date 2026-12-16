import {
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  SearchField,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  host,
  queryClient,
  useValue,
} from '@hermes/plugin-sdk'
import { useEffect, useMemo, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../api.js'
import { SubRow } from '../components/rows/SubRow.js'
import { Section } from '../components/ui.js'
import { FILTERS, ID, SORTS } from '../const.js'
import { filterMatch, monthKeyFromLabel, sortEntries } from '../lib/labels.js'
import { errorText } from '../lib/ui.js'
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

export function AllView({ data, t, locale, busy, onTogglePaid, onToggleFrozen, onEdit, onRemove }) {
  const filter = useValue($filter)
  const sort = useValue($sort)
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [categoryDraft, setCategoryDraft] = useState('')
  const [working, setWorking] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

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

  const allSelected = visible.length > 0 && visible.every((entry) => selected.has(entry.id))
  const toggleRow = (id, next) => {
    setSelected((current) => {
      const updated = new Set(current)
      if (next) updated.add(id)
      else updated.delete(id)
      return updated
    })
  }
  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(visible.map((entry) => entry.id)))
  }

  const runBulk = async (action) => {
    const ids = [...selected]
    if (!ids.length) return
    setWorking(true)
    try {
      const api = getApi()
      if (action === 'delete') {
        for (const id of ids) await api.deleteSubscription(id)
      } else if (action === 'paid' || action === 'unpaid') {
        const month = monthKeyFromLabel(data.month?.label || '')
        await Promise.all(ids.map((id) => api.setPaid(id, month, action === 'paid')))
      } else if (action === 'freeze' || action === 'unfreeze') {
        await Promise.all(ids.map((id) => api.freeze(id, action === 'freeze', '')))
      } else if (action === 'category') {
        const category = categoryDraft.trim()
        await Promise.all(ids.map((id) => api.saveSubscription({ id, category })))
      }
      setSelected(new Set())
      setCategoryDraft('')
      setConfirmDelete(false)
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
    } catch (err) {
      host.notify({ kind: 'error', message: errorText(t, err) })
    } finally {
      setWorking(false)
    }
  }

  const disabled = !!busy || working

  return jsxs('div', {
    style: { display: 'flex', flexDirection: 'column', gap: 24 },
    children: [
      jsxs('div', {
        className: 'hs-toolbar',
        children: [
          jsx(SegmentedControl, {
            onChange: (value) => $filter.set(value),
            options: FILTERS.map((id) => ({ id, label: t(FILTER_KEYS[id]) })),
            value: filter,
          }),
          jsxs('div', {
            className: 'hs-toolbar__right',
            children: [
              jsx('span', { className: 'hs-toolbar__label', children: t('sortBy') }),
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
                containerClassName: 'hs-search',
                onChange: setDraft,
                onClear: () => setDraft(''),
                placeholder: t('search'),
                value: draft,
              }),
            ],
          }),
        ],
      }),
      selected.size
        ? jsxs('div', {
            className: 'hs-toolbar',
            children: [
              jsx('span', {
                className: 'hs-toolbar__label',
                children: t('bulkSelected', { count: selected.size }),
              }),
              jsx(Button, {
                disabled,
                onClick: () => void runBulk('paid'),
                size: 'xs',
                variant: 'secondary',
                children: t('markPaid'),
              }),
              jsx(Button, {
                disabled,
                onClick: () => void runBulk('unpaid'),
                size: 'xs',
                variant: 'ghost',
                children: t('unmarkPaid'),
              }),
              jsx(Button, {
                disabled,
                onClick: () => void runBulk('freeze'),
                size: 'xs',
                variant: 'secondary',
                children: t('freeze'),
              }),
              jsx(Button, {
                disabled,
                onClick: () => void runBulk('unfreeze'),
                size: 'xs',
                variant: 'ghost',
                children: t('unfreeze'),
              }),
              jsx(Input, {
                'aria-label': t('bulkCategory'),
                className: 'hs-input--num',
                onChange: (event) => setCategoryDraft(String(event.target.value || '')),
                placeholder: t('bulkCategory'),
                value: categoryDraft,
              }),
              jsx(Button, {
                disabled: disabled || !categoryDraft.trim(),
                onClick: () => void runBulk('category'),
                size: 'xs',
                variant: 'secondary',
                children: t('conflictApply'),
              }),
              jsx(Button, {
                disabled,
                onClick: () => setConfirmDelete(true),
                size: 'xs',
                variant: 'secondary',
                children: t('remove'),
              }),
              jsx(Button, {
                onClick: () => setSelected(new Set()),
                size: 'xs',
                variant: 'ghost',
                children: t('bulkClear'),
              }),
            ],
          })
        : null,
      jsx(Section, {
        meta: `${visible.length}`,
        title: t('allSubs'),
        children: visible.length
          ? jsxs('div', {
              className: 'hs-list',
              children: [
                jsxs('div', {
                  className: 'hs-toolbar',
                  children: [
                    jsx('input', {
                      'aria-label': t('selectAll'),
                      checked: allSelected,
                      className: 'hs-check',
                      onChange: toggleAll,
                      type: 'checkbox',
                    }),
                    jsx('span', { className: 'hs-toolbar__label', children: t('selectAll') }),
                  ],
                }),
                ...visible.map((entry) =>
                  jsx(
                    SubRow,
                    {
                      busy: disabled,
                      entry,
                      locale,
                      onEdit,
                      onRemove,
                      onSelect: toggleRow,
                      onToggleFrozen,
                      onTogglePaid,
                      selected: selected.has(entry.id),
                      t,
                    },
                    entry.id
                  )
                ),
              ],
            })
          : jsx(EmptyState, { description: t('emptyHint'), title: t('empty') }),
      }),
      jsx(ConfirmDialog, {
        busyLabel: t('saving'),
        confirmLabel: t('remove'),
        description: t('bulkSelected', { count: selected.size }),
        destructive: true,
        onClose: () => setConfirmDelete(false),
        onConfirm: () => runBulk('delete'),
        open: confirmDelete,
        title: t('bulkDeleteTitle'),
      }),
    ],
  })
}
