import { useState } from 'react';

export default function TaskForm({ onAdd, busy = false }) {
  const [title, setTitle] = useState('');
  async function submit(event) {
    event.preventDefault();
    const value = title.trim();
    if (!value || busy) return;
    if (await onAdd(value) !== false) setTitle('');
  }
  return <form onSubmit={submit}>
    <label htmlFor="task-title">New task</label>
    <input id="task-title" required maxLength={120} disabled={busy} value={title}
      onChange={event => setTitle(event.target.value)} />
    <button disabled={busy}>Add task</button>
  </form>;
}
