/**
 * PulseBoard 7-Day Weekly Completion Bar Chart (Pure CSS/HTML, Zero Libraries)
 * Matches reference: cream card, horizontal rule, daily average, tilted yellow BEST badge,
 * dashed 100/50/0 gridlines, and boxed % bar columns.
 */
import { el } from '../utils/domUtils.js';
import { getWeekDates } from '../utils/dateUtils.js';
import { computeDayMetrics } from './kpiStrip.js';

export function renderWeeklyChart(container, state, handlers = {}) {
  const days = getWeekDates(state.selectedDate).map((d) => ({
    ...d,
    ...computeDayMetrics(state, d.iso),
  }));

  const maxPct = Math.max(...days.map((d) => d.completionPct), 0);
  const bestIso =
    maxPct > 0 ? days.find((d) => d.completionPct === maxPct)?.iso : null;

  const avgPct = Math.round(
    days.reduce((sum, d) => sum + d.completionPct, 0) / days.length
  );

  const gridlines = el(
    'div',
    { className: 'chart-gridlines', 'aria-hidden': 'true' },
    el(
      'div',
      { className: 'chart-gridline' },
      el('span', { className: 'chart-grid-label' }, '100'),
      el('span', { className: 'chart-grid-rule' })
    ),
    el(
      'div',
      { className: 'chart-gridline' },
      el('span', { className: 'chart-grid-label' }, '50'),
      el('span', { className: 'chart-grid-rule' })
    ),
    el(
      'div',
      { className: 'chart-gridline' },
      el('span', { className: 'chart-grid-label' }, '0'),
      el('span', { className: 'chart-grid-rule is-base' })
    )
  );

  const chartBars = el(
    'div',
    { className: 'bar-chart', role: 'list', 'aria-label': '7-day completion rates' },
    ...days.map((d) => {
      const isBest = d.iso === bestIso;
      const isSelected = d.iso === state.selectedDate;
      const hasValue = d.completionPct > 0;
      const heightPct = hasValue ? Math.max(22, d.completionPct) : 18;

      return el(
        'button',
        {
          type: 'button',
          className: 'bar-col',
          role: 'listitem',
          'aria-label': `${d.label} ${d.dayNum}: ${d.completionPct}% complete`,
          onClick: () => handlers.onSelectDay?.(d.iso),
        },
        el(
          'div',
          { className: 'bar-track' },
          el(
            'div',
            {
              className: `bar-fill${hasValue ? ' has-value' : ''}${isBest ? ' is-best' : ''}${isSelected ? ' is-selected' : ''}`,
              style: { height: `${heightPct}%` },
            },
            el('span', { className: 'bar-pct' }, `${d.completionPct}%`)
          )
        ),
        el(
          'span',
          { className: `bar-day${d.isToday ? ' is-today' : ''}` },
          d.label.slice(0, 1)
        )
      );
    })
  );

  const card = el(
    'section',
    { className: 'card card-cream card-pastel', 'aria-label': 'Weekly completion chart' },
    el('div', { className: 'chart-eyebrow' }, 'Weekly Completion'),
    el(
      'div',
      { className: 'chart-header' },
      el(
        'span',
        { className: 'chart-avg' },
        el('strong', {}, `${avgPct}%`),
        ' daily average'
      ),
      el('span', { className: 'best-badge-tilt' }, `BEST ${maxPct}%`)
    ),
    el('div', { className: 'chart-plot-wrap' }, gridlines, chartBars)
  );

  container.appendChild(card);
}
