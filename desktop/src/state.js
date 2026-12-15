import { atom } from '@hermes/plugin-sdk'

export const $tab = atom('overview')
export const $filter = atom('all')
export const $sort = atom('date')
export const $horizon = atom(30)
export const $month = atom(null)
export const $editing = atom(null)
export const $removing = atom(null)
export const $conflictOpen = atom(false)
export const $importOpen = atom(false)
export const $legacyOpen = atom(false)
export const $syncOpen = atom(false)
export const $importIncludeUnmarked = atom(false)
