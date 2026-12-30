/**
 * PulseBoard Application Entry Point
 * Hash router, reactive store bindings, Todoist sync orchestration, and SW registration.
 */
import {
  getState,
  subscribe,
  setRoute,
  setSelectedDate,
  shiftSelectedDate,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
  replaceRemoteTasks,
  updateWorkoutSet,
  addWorkoutSet,
  toggleWorkoutComplete,
  addCustomExercise,
  updateSettings,
  exportStateJSON,
  importStateJSON,
  resetAllData,
} from './store.js';

import {
  isSyncConfigured,
  fetchActiveTasks,
  createRemoteTask,
  closeRemoteTask,
  reopenRemoteTask,
  deleteRemoteTask,
} from './services/todoistApi.js';

import { toISODate } from './utils/dateUtils.js';
import { clearEl, showToast } from './utils/domUtils.js';
import { renderHeader } from './components/header.js';
import { renderKpiStrip } from './components/kpiStrip.js';
import { renderWeeklyChart } from './components/weeklyChart.js';
import { renderCategoriesCard } from './components/categoriesCard.js';
import { renderTaskList } from './components/taskList.js';
import { renderWorkoutCards, stopRestTimer } from './components/workoutCards.js';
import { openQuickAddModal } from './components/quickAddModal.js';
import { openSettingsModal } from './components/settingsModal.js';

const headerEl = document.getElementById('app-header');
const mainEl = document.getElementById('app-main');
const navButtons = document.querySelectorAll('.nav-item[data-route]');
const quickAddBtn = document.getElementById('btn-quick-add');
const settingsBtn = document.getElementById('nav-settings');

async function handleSyncNow() {
  const state = getState();
  if (!isSyncConfigured(state.settings)) {
    showToast('Add a Todoist token in Config to sync.', 'error');
    openSettingsModal(state, settingsHandlers);
    return;
  }
  showToast('Syncing with Todoist...');
  const res = await fetchActiveTasks(state.settings.todoistToken);
  if (!res.ok) {
    showToast(`${res.message} — staying in Local Mode`, 'error');
    return;
  }
  replaceRemoteTasks(res.data);
  showToast(`Synced ${res.data.length} Todoist tasks`);
}

async function handleCreateTask(payload) {
  const state = getState();
  const created = addTask({
    ...payload,
    source: 'local',
    pendingSync: isSyncConfigured(state.settings),
  });
  if (!created) return;
  showToast('Task added');

  if (isSyncConfigured(state.settings)) {
    const res = await createRemoteTask(state.settings.todoistToken, created);
    if (res.ok) {
      updateTask(created.id, {
        todoistId: res.data.todoistId,
        source: 'todoist',
        pendingSync: false,
      });
    } else {
      showToast(`Saved locally (${res.message})`, 'error');
    }
  }
}

async function handleToggleTask(id) {
  const updated = toggleTask(id);
  if (!updated) return;

  const state = getState();
  if (updated.todoistId && isSyncConfigured(state.settings)) {
    const res = updated.completed
      ? await closeRemoteTask(state.settings.todoistToken, updated.todoistId)
      : await reopenRemoteTask(state.settings.todoistToken, updated.todoistId);
    if (!res.ok) {
      updateTask(updated.id, { pendingSync: true });
      showToast(`Updated locally (${res.message})`, 'error');
    }
  }
}

async function handleDeleteTask(id) {
  const removed = deleteTask(id);
  if (!removed) return;
  showToast('Task removed');

  const state = getState();
  if (removed.todoistId && isSyncConfigured(state.settings)) {
    const res = await deleteRemoteTask(state.settings.todoistToken, removed.todoistId);
    if (!res.ok) {
      showToast(`Deleted locally (${res.message})`, 'error');
    }
  }
}

const settingsHandlers = {
  onSaveSettings: (patch) => updateSettings(patch),
  onExportJSON: () => exportStateJSON(),
  onImportJSON: (text) => {
    try {
      importStateJSON(text);
      showToast('Backup restored successfully');
    } catch (err) {
      showToast(err.message || 'Invalid JSON backup', 'error');
    }
  },
  onResetData: () => {
    resetAllData();
    showToast('Demo data restored');
  },
};

function openQuickAdd(tab = 'task', groupId = 'push') {
  openQuickAddModal(
    tab,
    getState(),
    {
      onCreateTask: handleCreateTask,
      onCreateExercise: (targetGroupId, exercise) => {
        addCustomExercise(targetGroupId, exercise);
        showToast(`Added ${exercise.name}`);
      },
    },
    groupId
  );
}

function updateNavActive(route) {
  navButtons.forEach((btn) => {
    const isActive = btn.dataset.route === route;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
}

function renderApp() {
  const state = getState();

  renderHeader(headerEl, state, {
    onDateChange: (delta) => shiftSelectedDate(delta),
    onSelectDate: (iso) => setSelectedDate(iso),
    onDateToday: () => setSelectedDate(toISODate(new Date())),
  });

  updateNavActive(state.activeRoute);
  clearEl(mainEl);

  if (state.activeRoute === 'insights') {
    renderKpiStrip(mainEl, state);
    renderWeeklyChart(mainEl, state, {
      onSelectDay: (iso) => setSelectedDate(iso),
    });
    renderCategoriesCard(mainEl, state);
    renderTaskList(mainEl, state, {
      onToggleTask: handleToggleTask,
      onDeleteTask: handleDeleteTask,
      onSyncNow: handleSyncNow,
      onOpenQuickAdd: openQuickAdd,
      onRerender: renderApp,
    });
  } else if (state.activeRoute === 'tasks') {
    renderKpiStrip(mainEl, state);
    renderTaskList(mainEl, state, {
      onToggleTask: handleToggleTask,
      onDeleteTask: handleDeleteTask,
      onSyncNow: handleSyncNow,
      onOpenQuickAdd: openQuickAdd,
      onRerender: renderApp,
    });
  } else if (state.activeRoute === 'workouts') {
    renderWorkoutCards(mainEl, state, {
      onUpdateSet: (groupId, exId, idx, patch) =>
        updateWorkoutSet(state.selectedDate, groupId, exId, idx, patch),
      onAddSet: (groupId, exId) =>
        addWorkoutSet(state.selectedDate, groupId, exId),
      onToggleGroupDone: (groupId) => {
        toggleWorkoutComplete(state.selectedDate, groupId);
        showToast('Workout status updated');
      },
      onOpenQuickAdd: openQuickAdd,
      onRerender: renderApp,
    });
  }
}

function syncRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'tasks' || raw === 'workouts' || raw === 'insights') {
    setRoute(raw);
  }
}

// Bind bottom navigation
navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const route = btn.dataset.route;
    if (route !== 'workouts') stopRestTimer();
    window.location.hash = `#${route}`;
    setRoute(route);
  });
});

quickAddBtn?.addEventListener('click', () => {
  const current = getState().activeRoute;
  openQuickAdd(current === 'workouts' ? 'exercise' : 'task');
});

settingsBtn?.addEventListener('click', () => {
  openSettingsModal(getState(), settingsHandlers);
});

window.addEventListener('hashchange', syncRouteFromHash);
window.addEventListener('online', renderApp);
window.addEventListener('offline', renderApp);

// Register service worker for offline-first PWA support
if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Subscribe & initial render
subscribe(renderApp);
syncRouteFromHash();
renderApp();
