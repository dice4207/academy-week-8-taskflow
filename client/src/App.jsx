import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { createTask, deleteTask, listTasks, updateTask } from './api/tasksApi.js';
import Header from './components/Header.jsx';
import TaskForm from './components/TaskForm.jsx';

function SignIn() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try { await signIn(mode, body); }
    catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  return <main>
    <h1>{mode === 'login' ? 'Sign in to TaskFlow' : 'Create a TaskFlow account'}</h1>
    <form onSubmit={submit}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" required minLength={10}
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
      <button disabled={busy}>{mode === 'login' ? 'Sign in' : 'Sign up'}</button>
    </form>
    <button type="button" disabled={busy} onClick={() => { setError(''); setMode(mode === 'login' ? 'signup' : 'login'); }}>
      {mode === 'login' ? 'Create an account' : 'Back to sign in'}
    </button>
    {error && <p role="alert">{error}</p>}
  </main>;
}

function Dashboard({ token, signOut }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const openCount = tasks.filter(task => task.status === 'todo').length;
  const visibleTasks = filter === 'all' ? tasks : tasks.filter(task => task.status === filter);

  useEffect(() => {
    const abort = new AbortController();
    listTasks(token, abort.signal).then(items => {
      if (!abort.signal.aborted) setTasks(items);
    }).catch(failure => {
      if (!abort.signal.aborted) setError(failure.message);
    }).finally(() => {
      if (!abort.signal.aborted) setBusy(false);
    });
    return () => abort.abort();
  }, [token]);

  async function changeTasks(action, apply) {
    setBusy(true);
    setError('');
    try {
      const result = await action();
      setTasks(items => apply(items, result));
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <Header openCount={openCount} />
    <button type="button" onClick={signOut}>Sign out</button>
    <TaskForm busy={busy} onAdd={title => changeTasks(
      () => createTask(token, title), (items, task) => [task, ...items],
    )} />
    <label htmlFor="status-filter">Filter by status</label>
    <select id="status-filter" value={filter} onChange={event => setFilter(event.target.value)}>
      <option value="all">All</option>
      <option value="todo">Open</option>
      <option value="done">Done</option>
    </select>
    {error && <p role="alert">{error}</p>}
    {!busy && !error && visibleTasks.length === 0 && <p role="status">
      {tasks.length === 0 ? 'Add your first task.' : 'No tasks match this filter.'}
    </p>}
    <ul className="task-grid" aria-busy={busy}>{visibleTasks.map(task => <li className="task-card" key={task.id}>
      <strong>{task.title}</strong>
      <span>{task.status === 'done' ? 'Done' : 'Open'}</span>
      <button type="button" disabled={busy || task.status === 'done'} onClick={() => changeTasks(
        () => updateTask(token, task.id, 'done'),
        (items, updated) => items.map(item => item.id === updated.id ? updated : item),
      )}>Complete</button>
      <button type="button" disabled={busy} onClick={() => changeTasks(
        () => deleteTask(token, task.id), items => items.filter(item => item.id !== task.id),
      )}>Delete</button>
    </li>)}</ul>
  </main>;
}

function TaskFlow() {
  const { session, signOut } = useAuth();
  return session ? <Dashboard token={session.token} signOut={signOut} /> : <SignIn />;
}

export default function App() {
  return <AuthProvider><TaskFlow /></AuthProvider>;
}
