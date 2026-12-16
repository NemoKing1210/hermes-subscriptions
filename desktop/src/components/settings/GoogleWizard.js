import { Badge, Button, Input, ListRow, Textarea, host, queryClient, useQuery } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { getApi } from '../../api.js'
import { ID } from '../../const.js'
import { errorText } from '../../lib/ui.js'
import { Section } from '../ui.js'

const GOOGLE_LINKS = {
  credentials: 'https://console.cloud.google.com/apis/credentials',
  audience: 'https://console.cloud.google.com/auth/audience',
  library: 'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com',
  docs: 'https://developers.google.com/identity/protocols/oauth2/native-app',
}

function stateTone(state) {
  if (state === 'ready') return 'success'
  if (state === 'error') return 'destructive'
  if (state === 'expired' || state === 'needs_auth') return 'warn'
  return 'muted'
}

export function GoogleWizard({ t, ctx }) {
  const api = getApi()
  const status = useQuery({
    queryKey: [ID, 'google'],
    queryFn: () => api.googleStatus(),
    staleTime: 10_000,
  })
  const [clientJson, setClientJson] = useState('')
  const [tokenJson, setTokenJson] = useState('')
  const [authUrl, setAuthUrl] = useState('')
  const [authState, setAuthState] = useState('idle')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')

  const openExternal = (url) => {
    if (!url) return
    if (ctx?.os?.openExternal) ctx.os.openExternal(url)
    else if (host.openExternal) host.openExternal(url)
  }

  const refresh = async () => {
    await queryClient.invalidateQueries?.({ queryKey: [ID, 'google'] })
  }

  const run = async (key, work) => {
    setBusy(key)
    setMessage('')
    try {
      const result = await work()
      await refresh()
      return result
    } catch (err) {
      setMessage(errorText(t, err))
      return null
    } finally {
      setBusy('')
    }
  }

  useEffect(() => {
    if (authState !== 'pending') return undefined
    const handleState = (state) => {
      setAuthState(state.state)
      if (state.state === 'done') {
        setMessage('')
        void refresh()
      } else if (state.state === 'error') {
        setMessage(
          errorText(t, {
            code: state.error || 'google_auth_failed',
            params: state.reason ? { reason: state.reason } : {},
          })
        )
      }
    }
    const poll = () =>
      void api
        .googleAuthStatus()
        .then(handleState)
        .catch((err) => setMessage(errorText(t, err)))
    if (ctx?.setInterval) {
      const dispose = ctx.setInterval(poll, 1500)
      return () => dispose?.()
    }
    const timer = setInterval(poll, 1500)
    return () => clearInterval(timer)
  }, [authState, api, ctx])

  const saveClient = () => run('client', () => api.saveGoogleClient({ json: clientJson }))

  const saveToken = () => run('token', () => api.saveGoogleToken({ token: tokenJson }))

  const startAuth = async () => {
    const result = await run('start', () => api.googleAuthStart())
    if (result?.url) {
      setAuthUrl(result.url)
      setAuthState('pending')
      openExternal(result.url)
    }
  }

  const submitCode = () =>
    run('code', async () => {
      const state = await api.googleAuthCode(code)
      setAuthState(state.state || 'done')
      if (state.state === 'error') {
        setMessage(
          errorText(t, {
            code: state.error || 'google_auth_failed',
            params: state.reason ? { reason: state.reason } : {},
          })
        )
      }
      return state
    })

  const cancelAuth = async () => {
    await run('cancel', () => api.googleAuthCancel())
    setAuthState('idle')
  }

  const data = status.data
  const auth = data?.auth || {}
  const state = data?.state || 'not_configured'

  return jsxs(Section, {
    hint: t('google_statusHint'),
    meta: jsx(Badge, { variant: stateTone(state), children: t(`googleState_${state}`) }),
    title: t('google_status'),
    children: [
      jsxs('div', {
        className: 'hs-settings-section',
        children: [
          jsx(ListRow, {
            title: t('google_client'),
            description: auth.has_client ? t('google_clientReady') : t('google_clientMissing'),
          }),
          jsx(ListRow, {
            title: t('google_token'),
            description: auth.has_token ? t('google_tokenReady') : t('google_tokenMissing'),
          }),
          auth.client_id ? jsx(ListRow, { title: t('google_clientId'), description: auth.client_id }) : null,
          auth.scopes?.length
            ? jsx(ListRow, { title: t('google_scopes'), description: auth.scopes.join(', ') })
            : null,
        ].filter(Boolean),
      }),
      jsxs('div', {
        className: 'hs-stack hs-stack--sm',
        children: [
          jsx('div', { className: 'hs-note', children: t('google_links') }),
          jsxs('div', {
            style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
            children: [
              jsx(Button, {
                onClick: () => openExternal(GOOGLE_LINKS.credentials),
                size: 'xs',
                variant: 'secondary',
                children: t('google_openCredentials'),
              }),
              jsx(Button, {
                onClick: () => openExternal(GOOGLE_LINKS.audience),
                size: 'xs',
                variant: 'ghost',
                children: t('google_openAudience'),
              }),
              jsx(Button, {
                onClick: () => openExternal(GOOGLE_LINKS.library),
                size: 'xs',
                variant: 'ghost',
                children: t('google_openLibrary'),
              }),
              jsx(Button, {
                onClick: () => openExternal(GOOGLE_LINKS.docs),
                size: 'xs',
                variant: 'ghost',
                children: t('google_openDocs'),
              }),
            ],
          }),
        ],
      }),
      jsxs('div', {
        className: 'hs-step',
        children: [
          jsx('div', { className: 'hs-step__title', children: t('google_stepClient') }),
          jsx(Textarea, {
            onChange: (event) => setClientJson(event.target.value),
            placeholder: t('google_clientPlaceholder'),
            style: { fontFamily: 'var(--font-mono)', fontSize: '0.75rem', minHeight: 70 },
            value: clientJson,
          }),
          jsx(Button, {
            disabled: busy === 'client' || !clientJson.trim(),
            onClick: () => void saveClient(),
            size: 'xs',
            variant: 'secondary',
            children: t('google_saveClient'),
          }),
        ],
      }),
      jsxs('div', {
        className: 'hs-step',
        children: [
          jsx('div', { className: 'hs-step__title', children: t('google_stepToken') }),
          jsx(Textarea, {
            onChange: (event) => setTokenJson(event.target.value),
            placeholder: t('google_tokenPlaceholder'),
            style: { fontFamily: 'var(--font-mono)', fontSize: '0.75rem', minHeight: 70 },
            value: tokenJson,
          }),
          jsx(Button, {
            disabled: busy === 'token' || !tokenJson.trim(),
            onClick: () => void saveToken(),
            size: 'xs',
            variant: 'secondary',
            children: t('google_saveToken'),
          }),
        ],
      }),
      jsxs('div', {
        className: 'hs-step',
        children: [
          jsx('div', { className: 'hs-step__title', children: t('google_stepAuth') }),
          jsxs('div', {
            style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
            children: [
              jsx(Button, {
                disabled: busy === 'start' || !auth.has_client,
                onClick: () => void startAuth(),
                size: 'xs',
                children: t('google_startAuth'),
              }),
              authUrl
                ? jsx(Button, {
                    onClick: () => openExternal(authUrl),
                    size: 'xs',
                    variant: 'secondary',
                    children: t('google_openAuth'),
                  })
                : null,
              authState === 'pending'
                ? jsx(Button, {
                    onClick: () => void cancelAuth(),
                    size: 'xs',
                    variant: 'ghost',
                    children: t('google_cancelAuth'),
                  })
                : null,
            ].filter(Boolean),
          }),
          authState === 'pending'
            ? jsx('div', { className: 'hs-note', role: 'status', children: t('google_authPending') })
            : null,
          authState === 'done'
            ? jsx('div', {
                className: 'hs-note hs-tone-success',
                children: t('google_authDone'),
              })
            : null,
          jsxs('div', {
            style: { display: 'flex', gap: 8, flexWrap: 'wrap' },
            children: [
              jsx(Input, {
                onChange: (event) => setCode(event.target.value),
                placeholder: t('google_codePlaceholder'),
                value: code,
              }),
              jsx(Button, {
                disabled: busy === 'code' || !code.trim(),
                onClick: () => void submitCode(),
                size: 'xs',
                variant: 'secondary',
                children: t('google_submitCode'),
              }),
            ],
          }),
        ],
      }),
      status.error
        ? jsx('p', { className: 'hs-error', role: 'alert', children: errorText(t, status.error) })
        : null,
      auth.error
        ? jsx('p', {
            className: 'hs-error',
            role: 'alert',
            children: errorText(t, { code: auth.error }),
          })
        : null,
      message ? jsx('p', { className: 'hs-error', role: 'alert', children: message }) : null,
    ].filter(Boolean),
  })
}
