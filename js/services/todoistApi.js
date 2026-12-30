/**
 * PulseBoard Todoist REST API v2 Adapter
 * Clean wrapper with timeout handling and graceful Offline/Local fallback.
 * Swap API_BASE below to migrate to Unified API v1 without touching callers.
 */
import { toISODate } from '../utils/dateUtils.js';

export const API_BASE = 'https://api.todoist.com/rest/v2';
const REQUEST_TIMEOUT_MS = 8000;

/**
 * Checks whether Todoist sync is usable right now.
 * @param {{ todoistToken?: string }} settings
 * @returns {boolean}
 */
export function isSyncConfigured(settings) {
  return Boolean(settings?.todoistToken && settings.todoistToken.trim().length > 0);
}

/**
 * Internal fetch wrapper with Bearer auth and AbortController timeout.
 */
async function apiFetch(path, token, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token.trim()}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: `Todoist API error (${res.status})`,
      };
    }

    if (res.status === 204) {
      return { ok: true, status: 204, data: null };
    }

    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err.name === 'AbortError' ? 'Request timed out' : 'Network offline or unreachable',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Maps a Todoist REST v2 task object to PulseBoard's internal task schema.
 * Todoist priorities are inverted: API 4 = UI P1 (urgent), API 1 = UI P4 (normal).
 */
export function mapTodoistToLocal(apiTask) {
  const mappedPriority = Math.max(1, Math.min(4, 5 - (apiTask.priority || 1)));
  const dueDate = apiTask.due?.date ? apiTask.due.date.slice(0, 10) : toISODate(new Date());
  const firstLabel = Array.isArray(apiTask.labels) && apiTask.labels.length > 0
    ? apiTask.labels[0]
    : 'Personal';

  return {
    id: `todoist-${apiTask.id}`,
    todoistId: String(apiTask.id),
    content: apiTask.content || 'Untitled task',
    description: apiTask.description || '',
    priority: mappedPriority,
    category: firstLabel,
    dueDate,
    completed: Boolean(apiTask.is_completed),
    completedAt: null,
    focusMinutes: 30,
    source: 'todoist',
    pendingSync: false,
    createdAt: apiTask.created_at || new Date().toISOString(),
  };
}

export async function fetchActiveTasks(token) {
  const res = await apiFetch('/tasks', token, { method: 'GET' });
  if (!res.ok) return res;
  return {
    ok: true,
    status: res.status,
    data: Array.isArray(res.data) ? res.data.map(mapTodoistToLocal) : [],
  };
}

export async function createRemoteTask(token, task) {
  const apiPriority = Math.max(1, Math.min(4, 5 - (task.priority || 4)));
  const body = {
    content: task.content,
    description: task.description || '',
    priority: apiPriority,
    due_date: task.dueDate || toISODate(new Date()),
  };
  const res = await apiFetch('/tasks', token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.ok) return res;
  return { ok: true, status: res.status, data: mapTodoistToLocal(res.data) };
}

export async function closeRemoteTask(token, todoistId) {
  return apiFetch(`/tasks/${encodeURIComponent(todoistId)}/close`, token, {
    method: 'POST',
  });
}

export async function reopenRemoteTask(token, todoistId) {
  return apiFetch(`/tasks/${encodeURIComponent(todoistId)}/reopen`, token, {
    method: 'POST',
  });
}

export async function deleteRemoteTask(token, todoistId) {
  return apiFetch(`/tasks/${encodeURIComponent(todoistId)}`, token, {
    method: 'DELETE',
  });
}
