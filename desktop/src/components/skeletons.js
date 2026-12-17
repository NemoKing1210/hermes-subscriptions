import { Skeleton } from '@hermes/plugin-sdk'
import { jsx, jsxs } from 'react/jsx-runtime'

const TAB_WIDTHS = [78, 66, 84, 70, 60, 92]
const CHART_BARS = [42, 58, 36, 72, 54, 88, 46, 64, 50, 78, 40, 60]

function loadingLabel(t) {
  return t ? t('appLoading') : 'Loading…'
}

function statusProps(t, className) {
  return {
    'aria-busy': true,
    'aria-label': loadingLabel(t),
    className,
    role: 'status',
  }
}

export function PageSkeleton({ t }) {
  return jsxs('div', {
    ...statusProps(t, 'hs-page hs-skeleton-page'),
    children: [
      jsxs('header', {
        className: 'hs-header hs-skeleton-header',
        children: [
          jsx(Skeleton, { className: 'hs-skel hs-skel-icon' }),
          jsx(Skeleton, { className: 'hs-skel hs-skel-title' }),
          jsx(Skeleton, { className: 'hs-skel hs-skel-count' }),
          jsx(Skeleton, { className: 'hs-skel hs-skel-meta' }),
          jsxs('div', {
            className: 'hs-header__actions hs-skel-actions',
            children: [
              jsx(Skeleton, { className: 'hs-skel hs-skel-action' }, 'action-1'),
              jsx(Skeleton, { className: 'hs-skel hs-skel-action hs-skel-action--icon' }, 'action-2'),
              jsx(Skeleton, { className: 'hs-skel hs-skel-action hs-skel-action--wide' }, 'action-3'),
            ],
          }),
        ],
      }),
      jsx('div', {
        className: 'hs-tabs-bar hs-skel-tabs',
        children: TAB_WIDTHS.map((width, index) =>
          jsx(Skeleton, { className: 'hs-skel hs-skel-tab', style: { width } }, `tab-${index}`)
        ),
      }),
      jsx('div', {
        className: 'hs-scroll hs-skel-scroll',
        children: jsxs('div', {
          className: 'hs-body hs-skeleton-body',
          children: [
            jsxs('div', {
              className: 'hs-summary hs-skel-metrics',
              children: [
                jsxs(
                  'div',
                  {
                    className: 'hs-metric hs-skel-metric hs-skel-primary',
                    children: [
                      jsx(Skeleton, { className: 'hs-skel hs-skel-metric-label' }),
                      jsx(Skeleton, {
                        className: 'hs-skel hs-skel-metric-value hs-skel-metric-value--lg',
                      }),
                      jsx(Skeleton, { className: 'hs-skel hs-skel-progress' }),
                      jsx(Skeleton, { className: 'hs-skel hs-skel-metric-sub' }),
                    ],
                  },
                  'metric-primary'
                ),
                ...[0, 1, 2, 3].map((index) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-metric hs-skel-metric',
                      children: [
                        jsx(Skeleton, { className: 'hs-skel hs-skel-metric-label' }),
                        jsx(Skeleton, { className: 'hs-skel hs-skel-metric-value' }),
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-metric-sub',
                          style: { width: 80 + index * 12 },
                        }),
                      ],
                    },
                    `metric-${index}`
                  )
                ),
              ],
            }),
            jsxs('div', {
              className: 'hs-columns hs-columns--wide hs-skel-columns',
              children: [
                jsxs('section', {
                  className: 'hs-section hs-skel-card hs-skel-chart',
                  children: [
                    jsxs('div', {
                      className: 'hs-section__head',
                      children: [
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-heading',
                          style: { width: 128 },
                        }),
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-note',
                          style: { width: 70 },
                        }),
                      ],
                    }),
                    jsx('div', {
                      className: 'hs-skel-chart-bars',
                      children: CHART_BARS.map((height, index) =>
                        jsx(
                          Skeleton,
                          {
                            className: 'hs-skel hs-skel-chart-bar',
                            style: { height: `${height}%` },
                          },
                          `bar-${index}`
                        )
                      ),
                    }),
                    jsxs('div', {
                      className: 'hs-skel-legend',
                      children: [
                        jsx(Skeleton, { className: 'hs-skel hs-skel-legend-dot' }, 'dot-1'),
                        jsx(
                          Skeleton,
                          {
                            className: 'hs-skel hs-skel-legend-label',
                            style: { width: 64 },
                          },
                          'legend-1'
                        ),
                        jsx(Skeleton, { className: 'hs-skel hs-skel-legend-dot' }, 'dot-2'),
                        jsx(
                          Skeleton,
                          {
                            className: 'hs-skel hs-skel-legend-label',
                            style: { width: 52 },
                          },
                          'legend-2'
                        ),
                      ],
                    }),
                  ],
                }),
                jsxs('section', {
                  className: 'hs-section hs-skel-card hs-skel-list',
                  children: [
                    jsxs('div', {
                      className: 'hs-section__head',
                      children: [
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-heading',
                          style: { width: 140 },
                        }),
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-note',
                          style: { width: 54 },
                        }),
                      ],
                    }),
                    jsx('div', {
                      className: 'hs-skel-list-rows',
                      children: [0, 1, 2, 3].map((index) =>
                        jsxs(
                          'div',
                          {
                            className: 'hs-skel-list-row',
                            children: [
                              jsxs('div', {
                                className: 'hs-skel-list-main',
                                children: [
                                  jsx(Skeleton, {
                                    className: 'hs-skel hs-skel-list-name',
                                    style: { width: `${58 + index * 7}%` },
                                  }),
                                  jsx(Skeleton, {
                                    className: 'hs-skel hs-skel-list-sub',
                                    style: { width: `${34 + index * 6}%` },
                                  }),
                                ],
                              }),
                              jsx(Skeleton, { className: 'hs-skel hs-skel-list-amount' }),
                            ],
                          },
                          `list-row-${index}`
                        )
                      ),
                    }),
                  ],
                }),
              ],
            }),
            jsxs('section', {
              className: 'hs-section hs-skel-card hs-skel-table',
              children: [
                jsxs('div', {
                  className: 'hs-section__head',
                  children: [
                    jsx(Skeleton, {
                      className: 'hs-skel hs-skel-heading',
                      style: { width: 150 },
                    }),
                    jsx(Skeleton, { className: 'hs-skel hs-skel-note', style: { width: 60 } }),
                  ],
                }),
                jsxs('div', {
                  className: 'hs-skel-table-head',
                  children: [
                    jsx(Skeleton, {
                      className: 'hs-skel hs-skel-table-cell hs-skel-grow',
                    }),
                    jsx(Skeleton, {
                      className: 'hs-skel hs-skel-table-cell hs-skel-col',
                    }),
                    jsx(Skeleton, {
                      className: 'hs-skel hs-skel-table-cell hs-skel-col',
                    }),
                  ],
                }),
                ...[0, 1, 2, 3, 4].map((index) =>
                  jsxs(
                    'div',
                    {
                      className: 'hs-skel-table-row',
                      children: [
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-table-cell hs-skel-grow',
                          style: { width: `${50 + ((index * 17) % 35)}%` },
                        }),
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-table-cell hs-skel-col',
                        }),
                        jsx(Skeleton, {
                          className: 'hs-skel hs-skel-table-cell hs-skel-col',
                        }),
                      ],
                    },
                    `table-row-${index}`
                  )
                ),
              ],
            }),
          ],
        }),
      }),
    ],
  })
}

export function SettingsSkeleton({ t }) {
  return jsxs('div', {
    ...statusProps(t, 'hs-stack hs-skel-settings'),
    children: [
      jsxs('div', {
        className: 'hs-skel-section-head',
        children: [
          jsx(Skeleton, { className: 'hs-skel hs-skel-heading', style: { width: 160 } }),
          jsx(Skeleton, { className: 'hs-skel hs-skel-note', style: { width: 280 } }),
        ],
      }),
      ...[0, 1, 2].map((index) =>
        jsxs(
          'div',
          {
            className: 'hs-skel-setting-row',
            children: [
              jsxs('div', {
                className: 'hs-skel-setting-text',
                children: [
                  jsx(Skeleton, {
                    className: 'hs-skel hs-skel-setting-label',
                    style: { width: 120 + index * 24 },
                  }),
                  jsx(Skeleton, {
                    className: 'hs-skel hs-skel-setting-hint',
                    style: { width: 210 + index * 30 },
                  }),
                ],
              }),
              jsx(Skeleton, {
                className: `hs-skel hs-skel-setting-control${
                  index === 1 ? ' hs-skel-setting-control--toggle' : ''
                }`,
              }),
            ],
          },
          `setting-${index}`
        )
      ),
      jsxs('div', {
        className: 'hs-skel-setting-note',
        children: [
          jsx(Skeleton, { className: 'hs-skel hs-skel-note', style: { width: '42%' } }),
          jsx(Skeleton, { className: 'hs-skel hs-skel-note', style: { width: '68%' } }),
        ],
      }),
    ],
  })
}

export function ConflictDialogSkeleton({ t }) {
  return jsxs('div', {
    ...statusProps(t, 'hs-stack hs-skel-conflicts'),
    children: [0, 1].map((index) =>
      jsxs(
        'div',
        {
          className: 'hs-skel-conflict-card',
          children: [
            jsxs('div', {
              className: 'hs-skel-conflict-head',
              children: [
                jsx(Skeleton, {
                  className: 'hs-skel hs-skel-conflict-title',
                  style: { width: index === 0 ? 150 : 120 },
                }),
                jsx(Skeleton, { className: 'hs-skel hs-skel-badge' }),
              ],
            }),
            jsx('div', {
              className: 'hs-skel-conflict-diff',
              children: [0, 1, 2].map((column) =>
                jsxs(
                  'div',
                  {
                    className: 'hs-skel-diff-col',
                    children: [
                      jsx(Skeleton, { className: 'hs-skel hs-skel-diff-label' }),
                      jsx(Skeleton, { className: 'hs-skel hs-skel-diff-value' }),
                      jsx(Skeleton, {
                        className: 'hs-skel hs-skel-diff-value hs-skel-diff-value--short',
                      }),
                    ],
                  },
                  `diff-${index}-${column}`
                )
              ),
            }),
            jsxs('div', {
              className: 'hs-skel-conflict-actions',
              children: [
                jsx(Skeleton, { className: 'hs-skel hs-skel-button' }, `action-${index}-a`),
                jsx(Skeleton, { className: 'hs-skel hs-skel-button' }, `action-${index}-b`),
              ],
            }),
          ],
        },
        `conflict-${index}`
      )
    ),
  })
}

export function ImportDialogSkeleton({ t }) {
  return jsx('div', {
    ...statusProps(t, 'hs-import-list hs-skel-imports'),
    children: [0, 1, 2].map((index) =>
      jsxs(
        'div',
        {
          className: 'hs-skel-import-row',
          children: [
            jsx(Skeleton, { className: 'hs-skel hs-skel-import-check' }),
            jsxs('div', {
              className: 'hs-skel-import-body',
              children: [
                jsx(Skeleton, {
                  className: 'hs-skel hs-skel-import-name',
                  style: { width: `${52 + index * 10}%` },
                }),
                jsx(Skeleton, {
                  className: 'hs-skel hs-skel-import-meta',
                  style: { width: `${72 - index * 6}%` },
                }),
              ],
            }),
            jsx(Skeleton, { className: 'hs-skel hs-skel-badge' }),
            jsx(Skeleton, { className: 'hs-skel hs-skel-import-action' }),
          ],
        },
        `import-${index}`
      )
    ),
  })
}
