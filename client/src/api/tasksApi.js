const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, { token, body, method = 'GET', signal } = {}) {
  const response = await fetch(base + path, {
    method, signal,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || 'Request failed (' + response.status + ').');
    error.status = response.status;
    throw error;
  }
  return result;
}

export const authenticate = (mode, credentials) => request('/auth/' + mode, { method: 'POST', body: credentials });
export const listTasks = (token, signal) => request('/tasks', { token, signal });
export const createTask = (token, title) => request('/tasks', { token, method: 'POST', body: { title } });
export const updateTask = (token, id, status) => request('/tasks/' + encodeURIComponent(id), { token, method: 'PATCH', body: { status } });
export const deleteTask = (token, id) => request('/tasks/' + encodeURIComponent(id), { token, method: 'DELETE' });
