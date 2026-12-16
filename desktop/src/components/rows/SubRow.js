import { Badge, Button, Tip, icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { formatDate, formatMoney } from '../../format.js'
import { scheduleKey } from '../../lib/labels.js'
import { FreezeButton } from './FreezeButton.js'
import { PaidButton } from './PaidButton.js'

export function SubRow({
  entry,
  busy,
  t,
  locale,
  onTogglePaid,
  onToggleFrozen,
  onEdit,
  onRemove,
  selected,
  onSelect,
}) {
  const schedule = scheduleKey(entry)
  const next = entry.next_charge ? formatDate(entry.next_charge, locale) : t('noNextCharge')
  return jsxs('div', {
    className: `hs-row hs-row--top${entry.frozen ? ' hs-row--muted' : ''}`,
    children: [
      onSelect
        ? jsx('input', {
            'aria-label': t('selectRow', { name: entry.name }),
            checked: !!selected,
            className: 'hs-check',
            onChange: () => onSelect(entry.id, !selected),
            type: 'checkbox',
          })
        : null,
      jsxs('div', {
        className: 'hs-subrow__main',
        children: [
          jsxs('div', {
            className: 'hs-subrow__title',
            children: [
              jsx('span', { className: 'hs-subrow__name', children: entry.name }),
              entry.category ? jsx(Badge, { variant: 'muted', size: 'xs', children: entry.category }) : null,
              entry.reminder_only
                ? jsx(Badge, { variant: 'muted', size: 'xs', children: t('reminderOnly') })
                : null,
              entry.paid_this_month
                ? jsx(Badge, { variant: 'success', size: 'xs', children: t('paidBadge') })
                : null,
              entry.frozen ? jsx(Badge, { variant: 'warn', size: 'xs', children: t('frozenBadge') }) : null,
            ].filter(Boolean),
          }),
          jsxs('div', {
            className: 'hs-subrow__meta',
            children: [
              jsx('span', { children: t(schedule.key, schedule.params) }),
              jsx('span', { children: `· ${t('nextCharge')}: ${next}` }),
              entry.per_year
                ? jsx('span', {
                    children: `· ${t('perYear')}: ${formatMoney(entry.per_year, entry.currency, locale)}`,
                  })
                : null,
            ].filter(Boolean),
          }),
          entry.frozen && entry.frozen_since
            ? jsx('div', {
                className: 'hs-subrow__meta hs-tone-warn',
                children: `${t('frozenSince')} ${formatDate(entry.frozen_since, locale)}${entry.frozen_note ? ` · ${entry.frozen_note}` : ''}`,
              })
            : null,
          entry.note && !entry.frozen
            ? jsx('div', { className: 'hs-subrow__meta', children: entry.note })
            : null,
        ].filter(Boolean),
      }),
      jsx('span', {
        className: 'hs-row__amount',
        children: formatMoney(entry.amount, entry.currency, locale),
      }),
      jsxs('div', {
        className: 'hs-row__actions',
        children: [
          entry.month_charge && !entry.frozen
            ? jsx(PaidButton, {
                disabled: busy,
                onToggle: (next) => onTogglePaid(entry.id, entry.month_charge.slice(0, 7), next),
                paid: !!entry.paid_this_month,
                t,
              })
            : null,
          jsx(FreezeButton, {
            disabled: busy,
            frozen: !!entry.frozen,
            onToggle: (next) => onToggleFrozen(entry, next),
            t,
          }),
          jsx(Tip, {
            label: t('edit'),
            children: jsx(Button, {
              'aria-label': t('edit'),
              onClick: () => onEdit(entry),
              size: 'icon-xs',
              variant: 'ghost',
              children: jsx(icons.Pencil, { size: 12 }),
            }),
          }),
          jsx(Tip, {
            label: t('remove'),
            children: jsx(Button, {
              'aria-label': t('remove'),
              onClick: () => onRemove(entry),
              size: 'icon-xs',
              variant: 'ghost',
              children: jsx(icons.Trash2, { size: 12 }),
            }),
          }),
        ].filter(Boolean),
      }),
    ],
  })
}
