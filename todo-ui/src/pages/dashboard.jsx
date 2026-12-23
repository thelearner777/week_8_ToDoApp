import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/authContext';
import apiClient, { apiError } from '../apiclient';

const emptyTask = { title: '', description: '', dueDate: '' };

function TaskFields({ values, onChange }) {
  const change = e => onChange({ ...values, [e.target.name]: e.target.value });
  return <>
    <label>Title<input name="title" value={values.title} onChange={change} maxLength={100} required /></label>
    <label>Description<textarea name="description" value={values.description} onChange={change} maxLength={1000} rows={3} /></label>
    <label>Due date<input name="dueDate" type="date" value={values.dueDate} onChange={change} required /></label>
  </>;
}

function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
}

export default function Dashboard() {
  const { session, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [draft, setDraft] = useState(emptyTask);
  const [editId, setEditId] = useState(null);
  const [editDraft, setEditDraft] = useState(emptyTask);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get('/tasks', { signal: controller.signal })
      .then(({ data }) => {
        setTasks(data.data);
        setLoaded(true);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(apiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry]);

  function reload() {
    setError('');
    setLoading(true);
    setRetry(value => value + 1);
  }

  async function run(action, message) {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await action();
      setSuccess(message);
    } catch (err) { setError(apiError(err)); }
    finally { setBusy(false); }
  }

  function addTask(event) {
    event.preventDefault();
    run(async () => {
      const result = await apiClient.post('/tasks', draft);
      setTasks(previous => [result.data.data, ...previous]);
      setDraft(emptyTask);
    }, 'Task added.');
  }

  function startEdit(task) {
    setEditId(task._id);
    setEditDraft({ title: task.title, description: task.description || '', dueDate: task.dueDate?.slice(0, 10) || '' });
  }

  function updateTask(event) {
    event.preventDefault();
    run(async () => {
      const result = await apiClient.patch(`/tasks/${editId}`, editDraft);
      setTasks(previous => previous.map(task => task._id === editId ? result.data.data : task));
      setEditId(null);
    }, 'Task updated.');
  }

  function toggleTask(task) {
    run(async () => {
      const result = await apiClient.patch(`/tasks/${task._id}`, { isCompleted: !task.isCompleted });
      setTasks(previous => previous.map(item => item._id === task._id ? result.data.data : item));
    }, task.isCompleted ? 'Task marked pending.' : 'Task completed.');
  }

  function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    run(async () => {
      await apiClient.delete(`/tasks/${task._id}`);
      // The item is removed only after the API returns HTTP 2xx.
      setTasks(previous => previous.filter(item => item._id !== task._id));
      if (editId === task._id) setEditId(null);
    }, 'Task deleted.');
  }

  const completed = tasks.filter(task => task.isCompleted).length;

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand"><span className="brand-mark">✓</span> ToDoApp</div>
        <button className="secondary" onClick={() => logout()}>Log out</button>
      </div>
    </header>
    <main className="dashboard">
      <div className="dashboard-heading">
        <div><h1>My tasks</h1><p className="muted">Welcome, {session.user.username}.</p></div>

      </div>
      <section className="stats" aria-label="Task summary">
        <div className="stat-card"><span>Total tasks</span><strong>{loaded ? tasks.length : '—'}</strong></div>
        <div className="stat-card"><span>Completed</span><strong>{loaded ? completed : '—'}</strong></div>
        <div className="stat-card"><span>Pending</span><strong>{loaded ? tasks.length - completed : '—'}</strong></div>
      </section>
      {error && <div role="alert" className="notice error">{error}</div>}
      {success && <div role="status" className="notice success">{success}</div>}
      <div className="dashboard-layout">
        <section className="panel add-panel">
          <h2>Add a new task</h2>
          <form className="form" onSubmit={addTask}>
            <fieldset disabled={busy || loading || !loaded}>
              <TaskFields values={draft} onChange={setDraft} />
              <button className="primary" type="submit">{busy ? "Please wait…" : "+ Add task"}</button>
            </fieldset>
          </form>
        </section>
        <section className="tasks-section" aria-busy={loading}>
          <h2>All tasks</h2>
          {loading ? <>
            <p className="sr-only" role="status">Loading tasks…</p>
            <div className="task-grid">{[1, 2, 3].map(n => <div className="panel skeleton" key={n} aria-hidden="true"><span /><span /><span /></div>)}</div>
          </> : !loaded ? <div className="panel empty"><p>Unable to load your tasks.</p><button className="secondary" onClick={reload}>Try again</button></div>
          : tasks.length === 0 ? <div className="panel empty"><h3>No tasks yet</h3><p className="muted">Add your first task using the form.</p></div>
          : <div className="task-grid">
              {tasks.map(task => <article key={task._id} className={'panel task-card' + (task.isCompleted ? ' completed' : '')}>
                {editId === task._id ? <form className="form" onSubmit={updateTask}>
                  <h3>Edit task</h3>
                  <fieldset disabled={busy}>
                    <TaskFields values={editDraft} onChange={setEditDraft} />
                    <div className="actions"><button className="primary">Save</button><button type="button" className="secondary" onClick={() => setEditId(null)}>Cancel</button></div>
                  </fieldset>
                </form> : <>
                  <div className="task-top"><span className={'status ' + (task.isCompleted ? 'done' : '')}>{task.isCompleted ? 'Completed' : 'Pending'}</span></div>
                  <h3>{task.title}</h3>
                  <p className="description">{task.description || 'No description'}</p>
                  <p className="date">Due: {formatDate(task.dueDate)}</p>
                  <label className="checkbox-label"><input type="checkbox" checked={task.isCompleted} disabled={busy} onChange={() => toggleTask(task)} /> {task.isCompleted ? "Completed" : "Mark complete"}</label>
                  <div className="actions">
                    <button className="secondary" disabled={busy} onClick={() => startEdit(task)}>Edit</button>
                    <button className="danger" disabled={busy} onClick={() => deleteTask(task)}>Delete</button>
                  </div>
                </>}
              </article>)}
            </div>}
        </section>
      </div>
    </main>
  </>;
}
