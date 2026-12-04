import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { createTask, listTasks } from './api/tasksApi.js';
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
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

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

  async function add(title) {
    setBusy(true);
    setError('');
    try {
      const task = await createTask(token, title);
      setTasks(items => [task, ...items]);
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally { setBusy(false); }
  }

  return <main>
    <Header openCount={tasks.filter(task => task.status === 'todo').length} />
    <button type="button" onClick={signOut}>Sign out</button>
    <TaskForm busy={busy} onAdd={add} />
    {error && <p role="alert">{error}</p>}
    {!busy && !error && tasks.length === 0 && <p>Add your first task.</p>}
    <ul className="task-grid">{tasks.map(task => <li className="task-card" key={task.id}>
      <strong>{task.title}</strong><span>{task.status === 'done' ? 'Done' : 'Open'}</span>
      {/* TODO: Add Complete and Delete controls using updateTask and deleteTask. */}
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
