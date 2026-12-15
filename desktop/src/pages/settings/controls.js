import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'

export function select(value, options, onChange) {
  return jsxs(Select, {
    value,
    onValueChange: onChange,
    children: [
      jsx(SelectTrigger, { className: 'hs-select-trigger', children: jsx(SelectValue, {}) }),
      jsx(SelectContent, {
        children: options.map(([id, label]) => jsx(SelectItem, { value: id, children: label }, id)),
      }),
    ],
  })
}

export function numberInput({ value, min, max, onChange }) {
  return jsx(Input, {
    type: 'number',
    min,
    max,
    value,
    className: 'hs-input--num',
    onChange: (event) => {
      const raw = event.target.value
      if (raw.trim() === '') return
      const next = Number(raw)
      if (!Number.isFinite(next)) return
      onChange(Math.max(min, Math.min(max, Math.round(next))))
    },
  })
}

export function Group({ title, children }) {
  return jsxs('section', {
    className: 'hs-settings-group',
    children: [
      jsx('h3', { className: 'hs-settings-group__title', children: title }),
      jsx('div', { className: 'hs-settings-section', children }),
    ],
  })
}
