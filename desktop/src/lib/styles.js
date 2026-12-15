const STYLE_ID = 'hermes-subscriptions-styles'

export function injectStyles(doc, css) {
  if (!doc || !doc.head || typeof doc.createElement !== 'function') return () => {}
  let element = typeof doc.getElementById === 'function' ? doc.getElementById(STYLE_ID) : null
  if (!element) {
    element = doc.createElement('style')
    element.id = STYLE_ID
    doc.head.appendChild(element)
  }
  element.textContent = css
  return () => {
    if (element && element.parentNode) element.parentNode.removeChild(element)
  }
}
