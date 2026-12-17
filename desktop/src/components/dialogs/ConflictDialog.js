import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  SegmentedControl,
  queryClient,
  useQuery,
  useValue,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import {
  buildResolution,
  conflictActionLabel,
  conflictActions,
  conflictFieldRows,
  fieldConflictDraft,
} from '../../lib/conflicts.js'
import { errorText } from '../../lib/ui.js'
import { ConflictDialogSkeleton } from '../skeletons.js'
import { $conflictOpen } from '../../state.js'

const DESTRUCTIVE = new Set(['delete_local', 'delete_remote'])

export function ConflictDialog({ t }) {
  const api = getApi()
  const open = useValue($conflictOpen)
  const conflicts = useQuery({
    queryKey: [ID, 'conflicts'],
    queryFn: () => api.googleConflicts(),
    enabled: open,
    staleTime: 0,
  })
  const [drafts, setDrafts] = useState({})
  const [notice, setNotice] = useState('')
  const [confirm, setConfirm] = useState(null)
  const items = conflicts.data?.items || []

  useEffect(() => {
    if (!open) {
      setDrafts({})
      setNotice('')
      setConfirm(null)
    }
  }, [open])

  const apply = async (conflict, draft) => {
    setNotice('')
    let resolution
    try {
      resolution = buildResolution(conflict, draft)
    } catch (err) {
      setNotice(t(err.message === 'invalid_action' ? 'conflictChooseAction' : 'conflictChooseField'))
      return
    }
    try {
      await api.resolveConflict(conflict.id, resolution)
      await queryClient.invalidateQueries?.({ queryKey: [ID] })
      await conflicts.refetch?.()
    } catch (err) {
      const text = errorText(t, err)
      const raw = String(err?.message || '')
      if (
        err?.code === 'conflict_stale' ||
        raw.includes('conflict_stale') ||
        text.includes('conflict_stale')
      ) {
        setNotice(t('conflictStaleNotice'))
        await conflicts.refetch?.()
        await queryClient.invalidateQueries?.({ queryKey: [ID, 'overview'] })
        return
      }
      setNotice(text)
    }
  }

  const submit = (conflict) => {
    if (conflict.kind === 'field_conflict') {
      const draft = fieldConflictDraft(conflict, drafts[conflict.id])
      void apply(conflict, draft)
      return
    }
    const draft = drafts[conflict.id]
    if (DESTRUCTIVE.has(draft)) {
      setConfirm({ conflict, draft })
      return
    }
    void apply(conflict, draft)
  }

  const setChoice = (conflictId, field, value) =>
    setDrafts((current) => ({
      ...current,
      [conflictId]: { ...(current[conflictId] || {}), [field]: value },
    }))

  const setAction = (conflictId, action) => setDrafts((current) => ({ ...current, [conflictId]: action }))

  return jsxs(Dialog, {
    onOpenChange: (value) => !value && $conflictOpen.set(false),
    open,
    children: [
      jsxs(DialogContent, {
        children: [
          jsxs(DialogHeader, {
            children: [
              jsx(DialogTitle, { children: t('conflictsTitle') }),
              jsx(DialogDescription, { children: t('conflictsHint') }),
            ],
          }),
          notice ? jsx('p', { className: 'hs-error', role: 'alert', children: notice }) : null,
          conflicts.error
            ? jsx('p', {
                className: 'hs-error',
                role: 'alert',
                children: errorText(t, conflicts.error),
              })
            : null,
          conflicts.isPending
            ? jsx(ConflictDialogSkeleton, { t })
            : conflicts.error
              ? null
              : items.length === 0
                ? jsx('p', { className: 'hs-note', children: t('conflictsEmpty') })
                : jsxs('div', {
                    role: 'region',
                    'aria-label': t('conflictsTitle'),
                    children: items.map((conflict) => {
                      const rows = conflictFieldRows(conflict, t)
                      const actions = conflictActions(conflict.kind)
                      const draft = drafts[conflict.id]
                      return jsxs(
                        'div',
                        {
                          className: 'hs-conflict',
                          children: [
                            jsxs('div', {
                              className: 'hs-conflict__head',
                              children: [
                                jsx('h3', {
                                  className: 'hs-conflict__title',
                                  children: t(`conflictKind_${conflict.kind}`),
                                }),
                                conflict.eventId
                                  ? jsx('span', { className: 'hs-note hs-code', children: conflict.eventId })
                                  : null,
                              ].filter(Boolean),
                            }),
                            conflict.local || conflict.remote
                              ? jsxs('div', {
                                  className: 'hs-conflict-diff',
                                  children: [
                                    jsx('span', {
                                      className: 'hs-conflict-diff__label',
                                      children: t('conflictLocal'),
                                    }),
                                    jsx('span', {
                                      className: 'hs-conflict-diff__label',
                                      children: t('conflictRemote'),
                                    }),
                                  ],
                                })
                              : null,
                            rows.length
                              ? rows.map((row) =>
                                  jsxs(
                                    'div',
                                    {
                                      className: 'hs-stack hs-stack--sm',
                                      children: [
                                        jsx('div', { className: 'hs-note', children: row.label }),
                                        jsxs('div', {
                                          style: {
                                            alignItems: 'center',
                                            display: 'flex',
                                            gap: 8,
                                            flexWrap: 'wrap',
                                          },
                                          children: [
                                            jsx('span', { className: 'hs-num', children: row.local }),
                                            jsx(SegmentedControl, {
                                              onChange: (value) => setChoice(conflict.id, row.field, value),
                                              options: [
                                                { id: 'local', label: t('keepLocal') },
                                                { id: 'remote', label: t('keepRemote') },
                                              ],
                                              value: draft && draft[row.field] ? draft[row.field] : 'local',
                                            }),
                                            jsx('span', { className: 'hs-num', children: row.remote }),
                                          ],
                                        }),
                                      ],
                                    },
                                    row.field
                                  )
                                )
                              : null,
                            actions.length
                              ? jsx('div', {
                                  className: 'hs-conflict__actions',
                                  children: actions.map((action) =>
                                    jsx(
                                      Button,
                                      {
                                        onClick: () => setAction(conflict.id, action),
                                        size: 'xs',
                                        variant: draft === action ? 'secondary' : 'ghost',
                                        children: conflictActionLabel(conflict.kind, action, t),
                                      },
                                      action
                                    )
                                  ),
                                })
                              : null,
                            conflict.local || conflict.remote
                              ? jsx('div', {
                                  className: 'hs-note hs-code',
                                  children: `${t('conflictLocal')}: ${JSON.stringify(conflict.local)} · ${t('conflictRemote')}: ${JSON.stringify(conflict.remote)}`,
                                })
                              : null,
                            jsx('div', {
                              style: { display: 'flex', justifyContent: 'flex-end', gap: 8 },
                              children: jsx(Button, {
                                onClick: () => submit(conflict),
                                size: 'xs',
                                children: t('conflictApply'),
                              }),
                            }),
                          ].filter(Boolean),
                        },
                        conflict.id
                      )
                    }),
                  }),
          jsx(DialogFooter, {
            children: jsx(Button, {
              onClick: () => $conflictOpen.set(false),
              variant: 'ghost',
              children: t('close'),
            }),
          }),
        ],
      }),
      confirm
        ? jsx(ConfirmDialog, {
            confirmLabel: conflictActionLabel(confirm.conflict.kind, confirm.draft, t),
            description: t('conflictDestructiveConfirm'),
            destructive: true,
            onClose: () => setConfirm(null),
            onConfirm: async () => {
              const pending = confirm
              setConfirm(null)
              await apply(pending.conflict, pending.draft)
            },
            open: true,
            title: t('conflictDestructiveTitle'),
          })
        : null,
    ].filter(Boolean),
  })
}
