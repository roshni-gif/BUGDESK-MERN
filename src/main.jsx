import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const empty = { title: '', description: '', priority: 'Medium', status: 'Open' };
const priorities = ['Low', 'Medium', 'High', 'Critical'];
const statuses = ['Open', 'In Progress', 'Resolved'];
const slug = (s) => s.toLowerCase().replaceAll(' ', '-');

async function api(path, options = {}) {
  const response = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(Object.values(data.errors || {}).join(' ') || data.message || 'Request failed. Is the API running?');
  return data;
}

function App() {
  const [bugs, setBugs] = useState([]);
  const [storage, setStorage] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [items, health] = await Promise.all([api('/bugs'), api('/health')]);
      setBugs(items); setStorage(health.storage);
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function start(bug = null) {
    setEditing(bug?._id || null);
    setForm(bug ? { title: bug.title, description: bug.description, priority: bug.priority, status: bug.status } : { ...empty });
    setFormError(''); setOpen(true);
  }
  async function save(event) {
    event.preventDefault();
    setSaving(true); setFormError('');
    try {
      const bug = await api(editing ? '/bugs/' + editing : '/bugs', {
        method: editing ? 'PUT' : 'POST', body: JSON.stringify(form)
      });
      setBugs((old) => editing ? old.map((item) => item._id === bug._id ? bug : item) : [bug, ...old]);
      setMessage(editing ? 'Bug updated.' : 'Bug reported.');
      setOpen(false);
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  }
  async function remove(bug) {
    if (!window.confirm('Delete "' + bug.title + '"? This cannot be undone.')) return;
    try {
      await api('/bugs/' + bug._id, { method: 'DELETE' });
      setBugs((old) => old.filter((item) => item._id !== bug._id));
      setMessage('Bug deleted.');
      setError('');
    } catch (err) { setError(err.message); }
  }
  const filtered = bugs.filter((bug) => {
    const term = search.trim().toLowerCase();
    return (status === 'All' || bug.status === status) &&
      (priority === 'All' || bug.priority === priority) &&
      (!term || (bug.title + ' ' + bug.description).toLowerCase().includes(term));
  });
  const stats = [
    { label: 'Total bugs', value: bugs.length, color: 'total' },
    ...statuses.map((name) => ({ label: name, value: bugs.filter((bug) => bug.status === name).length, color: slug(name) }))
  ];

  return <>
    <header className="topbar">
      <div className="brand"><span className="brand-mark" aria-hidden="true">B</span>BugDesk</div>
      <span className={'connection ' + (storage === 'mongodb' ? 'live' : '')}>
        {storage === 'mongodb' ? 'MongoDB connected' : storage === 'memory' ? 'Demo mode · temporary data' : 'Connecting'}
      </span>
    </header>
    <main className="page">
      <div className="header-row">
        <div><h1>Bug tracker</h1><p>Report, prioritize and resolve software issues.</p></div>
        <button className="primary" onClick={() => start()}>+ Report bug</button>
      </div>
      {storage === 'memory' && <div className="notice">Practice mode: reports are stored in memory and reset when the server stops. Connect MongoDB for persistent storage.</div>}
      {message && <div className="success" role="status">{message}<button className="dismiss" aria-label="Dismiss message" onClick={() => setMessage('')}>×</button></div>}
      {error && <div className="error" role="alert">{error} <button onClick={load}>Retry</button></div>}
      <section className="stats" aria-label="Bug statistics">
        {stats.map((item) => <article className="stat" key={item.label}>
          <span className={'stat-dot ' + item.color}/><span>{item.label}</span><strong>{item.value}</strong>
        </article>)}
      </section>
      <section className="panel">
        <div className="panel-title"><h2>All issues</h2><span>{filtered.length} of {bugs.length} reports</span></div>
        <div className="filters">
          <label className="search">Search bugs<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or description" /></label>
          <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Priority<select value={priority} onChange={(e) => setPriority(e.target.value)}><option>All</option>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
        </div>
        {loading ? <p className="empty">Loading issues…</p> : filtered.length === 0 ?
          <div className="empty"><strong>{bugs.length ? 'No matching bugs' : 'No bugs reported yet'}</strong><p>{bugs.length ? 'Try changing your filters.' : 'Report your first issue to get started.'}</p>
            {!bugs.length && <button className="secondary" onClick={() => start()}>Report a bug</button>}
          </div>
          : <div className="table-wrap">
            <table><thead><tr><th>Issue</th><th>Priority</th><th>Status</th><th>Reported</th><th>Actions</th></tr></thead>
              <tbody>{filtered.map((bug) => <tr key={bug._id}>
                <td className="issue"><strong>{bug.title}</strong><p>{bug.description}</p></td>
                <td><span className={'pill priority-' + slug(bug.priority)}>{bug.priority}</span></td>
                <td><span className={'pill status-' + slug(bug.status)}>{bug.status}</span></td>
                <td className="date">{new Date(bug.createdAt).toLocaleDateString()}</td>
                <td><div className="actions"><button onClick={() => start(bug)}>Edit</button><button className="danger" onClick={() => remove(bug)}>Delete</button></div></td>
              </tr>)}</tbody>
            </table>
          </div>}
      </section>
      <footer>BugDesk · MERN learning project</footer>
    </main>
    {open && <div className="overlay" onClick={() => !saving && setOpen(false)}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h2 id="form-title">{editing ? 'Edit bug' : 'Report a bug'}</h2><button className="dismiss" aria-label="Close form" onClick={() => setOpen(false)} disabled={saving}>×</button></div>
        {formError && <div className="error" role="alert">{formError}</div>}
        <form onSubmit={save}>
          <label>Title<input autoFocus required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Example: Login fails on valid password" /></label>
          <label>Description<textarea required maxLength={1000} rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Steps to reproduce, expected result, actual result" /></label>
          <div className="form-row">
            <label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          </div>
          <div className="form-actions"><button type="button" className="secondary" disabled={saving} onClick={() => setOpen(false)}>Cancel</button><button className="primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Submit bug'}</button></div>
        </form>
      </section>
    </div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
