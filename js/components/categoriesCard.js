/**
 * PulseBoard Categories Breakdown Card
 * Lavender pastel card displaying task completion grouped by category.
 */
import { el } from '../utils/domUtils.js';
import { CATEGORY_META } from '../services/workoutData.js';

export function renderCategoriesCard(container, state) {
  const buckets = new Map();

  for (const t of state.tasks) {
    const cat = t.category || 'Personal';
    const curr = buckets.get(cat) || { name: cat, total: 0, done: 0 };
    curr.total += 1;
    if (t.completed) curr.done += 1;
    buckets.set(cat, curr);
  }

  const rows = [...buckets.values()].sort((a, b) => b.total - a.total);
  const totalDone = rows.reduce((s, r) => s + r.done, 0);
  const totalAll = rows.reduce((s, r) => s + r.total, 0);

  const list =
    rows.length === 0
      ? el(
          'p',
          { className: 'mono', style: { fontSize: '0.78rem', color: 'var(--ink-card-muted)', marginTop: '8px' } },
          'No categories yet. Add a task to start tracking.'
        )
      : el(
          'div',
          { className: 'category-list' },
          ...rows.map((r) => {
            const pct = r.total > 0 ? Math.round((r.done / r.total) * 100) : 0;
            const color = CATEGORY_META[r.name]?.color || 'var(--pastel-cream)';

            return el(
              'div',
              { className: 'category-row' },
              el(
                'div',
                { className: 'category-name' },
                el('span', { className: 'category-swatch', style: { backgroundColor: color } }),
                r.name
              ),
              el('span', { className: 'category-stat' }, `${r.done}/${r.total} · ${pct}%`),
              el(
                'div',
                { className: 'progress-track' },
                el('div', {
                  className: 'progress-fill',
                  style: { width: `${pct}%`, backgroundColor: color },
                })
              )
            );
          })
        );

  const card = el(
    'section',
    { className: 'card card-lavender card-pastel', 'aria-label': 'Categories breakdown' },
    el(
      'div',
      { className: 'chart-eyebrow', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      el('span', {}, 'Categories'),
      el('span', { className: 'badge badge-dark' }, `${totalDone}/${totalAll} ALL`)
    ),
    list
  );

  container.appendChild(card);
}
