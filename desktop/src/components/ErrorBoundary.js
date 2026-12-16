import { Button, ErrorState } from '@hermes/plugin-sdk'
import { Component } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { errorText } from '../lib/ui.js'

/** Keeps one failing subtree from blanking the whole plugin pane. */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
    this.reset = this.reset.bind(this)
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  reset() {
    this.setState({ error: null })
  }

  render() {
    if (!this.state.error) return this.props.children
    const { t, onBack } = this.props
    return jsx(ErrorState, {
      title: t('errorTitle'),
      description: errorText(t, this.state.error),
      children: jsxs('div', {
        className: 'hs-header__actions',
        children: [
          jsx(Button, {
            onClick: this.reset,
            size: 'sm',
            variant: 'secondary',
            children: t('retry'),
          }),
          onBack
            ? jsx(Button, {
                onClick: onBack,
                size: 'sm',
                variant: 'ghost',
                children: t('backToOverview'),
              })
            : null,
        ].filter(Boolean),
      }),
    })
  }
}
