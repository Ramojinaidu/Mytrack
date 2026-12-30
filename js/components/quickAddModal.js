/**
 * PulseBoard Universal Quick-Add Bottom Sheet Modal
 * Adds either a Task (local or Todoist) or a Custom Exercise to any muscle group.
 */
import { el, clearEl } from '../utils/domUtils.js';
import { CATEGORY_META } from '../services/workoutData.js';

export function openQuickAddModal(initialTab = 'task', state, handlers = {}, defaultGroupId = 'push') {
  const root = document.getElementById('modal-root');
  if (!root) return;

  let activeTab = initialTab === 'exercise' ? 'exercise' : 'task';

  function close() {
    clearEl(root);
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') close();
  }

  function render() {
    clearEl(root);

    const taskForm = el(
      'form',
      {
        className: 'field',
        style: { gap: '12px' },
        onSubmit: (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const content = String(fd.get('content') || '').trim();
          if (!content) return;
          handlers.onCreateTask?.({
            content,
            description: String(fd.get('description') || '').trim(),
            priority: Number(fd.get('priority')) || 2,
            category: String(fd.get('category') || 'Personal'),
            dueDate: String(fd.get('dueDate') || state.selectedDate),
            focusMinutes: Number(fd.get('focusMinutes')) || 30,
          });
          close();
        },
      },
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Task Title'),
        el('input', {
          type: 'text',
          name: 'content',
          className: 'input',
          placeholder: 'e.g. Finish quarterly review',
          required: true,
          autofocus: true,
        })
      ),
      el(
        'div',
        { className: 'form-grid-2' },
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Category'),
          el(
            'select',
            { name: 'category', className: 'select' },
            ...Object.keys(CATEGORY_META).map((c) =>
              el('option', { value: c }, c)
            )
          )
        ),
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Priority'),
          el(
            'select',
            { name: 'priority', className: 'select' },
            el('option', { value: '1' }, 'P1 — Urgent'),
            el('option', { value: '2', selected: true }, 'P2 — High'),
            el('option', { value: '3' }, 'P3 — Medium'),
            el('option', { value: '4' }, 'P4 — Normal')
          )
        )
      ),
      el(
        'div',
        { className: 'form-grid-2' },
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Due Date'),
          el('input', {
            type: 'date',
            name: 'dueDate',
            className: 'input',
            value: state.selectedDate,
          })
        ),
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Focus (min)'),
          el('input', {
            type: 'number',
            name: 'focusMinutes',
            className: 'input',
            min: '5',
            step: '5',
            value: '30',
          })
        )
      ),
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Notes (optional)'),
        el('textarea', {
          name: 'description',
          className: 'textarea',
          placeholder: 'Context or acceptance criteria...',
        })
      ),
      el(
        'button',
        { type: 'submit', className: 'btn btn-primary', style: { width: '100%' } },
        'Add Task'
      )
    );

    const unit = state.settings?.weightUnit || 'kg';
    const exerciseForm = el(
      'form',
      {
        className: 'field',
        style: { gap: '12px' },
        onSubmit: (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const name = String(fd.get('name') || '').trim();
          if (!name) return;
          handlers.onCreateExercise?.(String(fd.get('groupId') || 'push'), {
            name,
            sets: Number(fd.get('sets')) || 3,
            reps: Number(fd.get('reps')) || 10,
            weight: Number(fd.get('weight')) || 0,
            restSeconds: Number(fd.get('restSeconds')) || 90,
          });
          close();
        },
      },
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Muscle Split'),
        el(
          'select',
          { name: 'groupId', className: 'select' },
          ...state.workoutTemplates.map((g) =>
            el('option', { value: g.id, selected: g.id === defaultGroupId }, g.name)
          )
        )
      ),
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Exercise Name'),
        el('input', {
          type: 'text',
          name: 'name',
          className: 'input',
          placeholder: 'e.g. Incline Dumbbell Press',
          required: true,
          autofocus: true,
        })
      ),
      el(
        'div',
        { className: 'form-grid-2' },
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Default Sets'),
          el('input', {
            type: 'number',
            name: 'sets',
            className: 'input',
            min: '1',
            max: '10',
            value: '3',
          })
        ),
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Default Reps'),
          el('input', {
            type: 'number',
            name: 'reps',
            className: 'input',
            min: '1',
            max: '100',
            value: '10',
          })
        )
      ),
      el(
        'div',
        { className: 'form-grid-2' },
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, `Weight (${unit})`),
          el('input', {
            type: 'number',
            name: 'weight',
            className: 'input',
            min: '0',
            step: '0.5',
            value: '20',
          })
        ),
        el(
          'label',
          { className: 'field' },
          el('span', { className: 'field-label' }, 'Rest (sec)'),
          el('input', {
            type: 'number',
            name: 'restSeconds',
            className: 'input',
            min: '15',
            step: '15',
            value: String(state.settings?.defaultRestSeconds || 90),
          })
        )
      ),
      el(
        'button',
        { type: 'submit', className: 'btn btn-lime', style: { width: '100%' } },
        'Add Exercise'
      )
    );

    const sheet = el(
      'div',
      {
        className: 'modal-sheet',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Quick add',
        onClick: (e) => e.stopPropagation(),
      },
      el(
        'div',
        { className: 'modal-head' },
        el('h2', { className: 'modal-title' }, 'Quick Add'),
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm btn-icon',
            'aria-label': 'Close modal',
            onClick: close,
          },
          '✕'
        )
      ),
      el(
        'div',
        { className: 'tab-switch' },
        el(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${activeTab === 'task' ? 'btn-primary' : 'btn-ghost'}`,
            onClick: () => {
              activeTab = 'task';
              render();
            },
          },
          'Task'
        ),
        el(
          'button',
          {
            type: 'button',
            className: `btn btn-sm ${activeTab === 'exercise' ? 'btn-lime' : 'btn-ghost'}`,
            onClick: () => {
              activeTab = 'exercise';
              render();
            },
          },
          'Exercise'
        )
      ),
      activeTab === 'task' ? taskForm : exerciseForm
    );

    const backdrop = el('div', { className: 'modal-backdrop', onClick: close }, sheet);
    root.appendChild(backdrop);
  }

  document.addEventListener('keydown', onKeyDown);
  render();
}
