import { Button, icons } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { formatDate, formatMoney } from '../../format.js'
import { scheduleKey } from '../../lib/labels.js'
import { Chip } from '../ui.js'
import { FreezeButton } from './FreezeButton.js'
import { PaidButton } from './PaidButton.js'

export function SubRow({ entry, busy, t, locale, onTogglePaid, onToggleFrozen, onEdit, onRemove }) {
  const schedule = scheduleKey(entry)
  const next = entry.next_charge ? formatDate(entry.next_charge, locale) : t('noNextCharge')
  return jsxs('div', {
    className: 'hs-row hs-row--top',
    style: { opacity: entry.frozen ? 0.62 : 1 },
    children: [
      jsxs('div', {
        style: { display: 'flex', flex: 1, flexDirection: 'column', gap: 2, minWidth: 0 },
        children: [
          jsxs('div', {
            style: { alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 8, minWidth: 0 },
            children: [
              jsx('span', {
                className: 'truncate',
                style: {
                  color: 'var(--ui-text-primary)',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                },
                children: entry.name,
              }),
              entry.category ? jsx(Chip, { children: entry.category }) : null,
              entry.reminder_only ? jsx(Chip, { children: t('reminderOnly') }) : null,
              entry.paid_this_month ? jsx(Chip, { tone: 'paid', children: t('paidBadge') }) : null,
              entry.frozen ? jsx(Chip, { tone: 'frozen', children: t('frozenBadge') }) : null,
            ].filter(Boolean),
          }),
          jsxs('div', {
            className: 'hs-note',
            style: { display: 'flex', flexWrap: 'wrap', gap: 6 },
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
                className: 'hs-note',
                style: { color: 'var(--ui-orange)' },
                children: `${t('frozenSince')} ${formatDate(entry.frozen_since, locale)}${entry.frozen_note ? ` · ${entry.frozen_note}` : ''}`,
              })
            : null,
          entry.note && !entry.frozen ? jsx('div', { className: 'hs-note', children: entry.note }) : null,
        ].filter(Boolean),
      }),
      jsx('div', {
        className: 'hs-num',
        style: {
          flexShrink: 0,
          textAlign: 'right',
          width: 92,
          fontSize: '0.75rem',
          fontWeight: 500,
        },
        children: formatMoney(entry.amount, entry.currency, locale),
      }),
      jsxs('div', {
        style: { alignItems: 'center', display: 'flex', flexShrink: 0, gap: 4 },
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
          jsx(Button, {
            'aria-label': t('edit'),
            onClick: () => onEdit(entry),
            size: 'icon-xs',
            title: t('edit'),
            variant: 'ghost',
            children: jsx(icons.Pencil, { size: 12 }),
          }),
          jsx(Button, {
            'aria-label': t('remove'),
            onClick: () => onRemove(entry),
            size: 'icon-xs',
            title: t('remove'),
            variant: 'ghost',
            children: jsx(icons.Trash2, { size: 12 }),
          }),
        ].filter(Boolean),
      }),
    ],
  })
}
