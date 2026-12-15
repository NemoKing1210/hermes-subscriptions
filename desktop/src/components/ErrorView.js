import { Button, ErrorState } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'
import { errorText } from '../lib/ui.js'

export function ErrorView({ error, t, onRetry }) {
  return jsx(ErrorState, {
    title: t('errorTitle', { defaultValue: 'Could not load subscriptions' }),
    description: errorText(t, error),
    children: onRetry
      ? jsxs(Button, {
          onClick: onRetry,
          size: 'sm',
          variant: 'secondary',
          children: t('retry'),
        })
      : null,
  })
}
