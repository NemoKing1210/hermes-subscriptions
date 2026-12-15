import { ConfirmDialog, host, queryClient } from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { toastError } from '../../lib/ui.js'

export function ConfirmDelete({ entry, open, onClose, t }) {
  const api = getApi()
  const remove = async () => {
    if (!entry) return
    try {
      await api.deleteSubscription(entry.id)
      host.notify({ kind: 'info', message: t('removed') })
      queryClient.invalidateQueries?.({ queryKey: [ID] })
      onClose()
    } catch (err) {
      toastError(host, t, err)
      throw err
    }
  }
  return jsx(ConfirmDialog, {
    confirmLabel: t('remove'),
    busyLabel: t('saving'),
    description: entry
      ? `${entry.name}${entry.amount != null ? ` — ${entry.amount} ${entry.currency || ''}` : ''}`
      : '',
    destructive: true,
    onClose,
    onConfirm: remove,
    open,
    title: t('removeTitle'),
  })
}
