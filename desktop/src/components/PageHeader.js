import * as sdk from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

/** Page-owned controls projected into the workspace header, with an inline fallback. */
export function PageHeader({ children, id = 'hermes-subscriptions:page-header' }) {
  const Host = sdk.WorkspacePageHeaderControl
  if (!Host) {
    return jsx('div', { className: 'hs-page-header hs-page-header--inline', children })
  }
  return jsx(Host, { id, children: jsx('div', { className: 'hs-page-header', children }) })
}
