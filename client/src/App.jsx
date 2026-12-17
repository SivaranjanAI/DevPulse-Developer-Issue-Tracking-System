import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, ArrowDown, ArrowUp, ArrowUpRight, BarChart3, Bell,
  Check, ChevronDown, CircleDot, Clock3, Code2, Filter, LayoutDashboard,
  ListFilter, Menu, Pencil, Plus, Search, Settings, ShieldAlert, Sparkles, Target,
  Trash2, TrendingUp, X,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts';
import { getApiError, issuesApi } from './services/api';

const statusNames = ['Open', 'In Progress', 'Resolved'];
const priorityNames = ['Low', 'Medium', 'High', 'Critical'];
const statusColors = { Open: '#7b61d1', 'In Progress': '#4386e8', Resolved: '#38a985' };
const priorityColors = { Low: '#94a3b8', Medium: '#4588e8', High: '#ed9b42', Critical: '#ed6272' };

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

function getInitials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '—';
}

function Sidebar({ page, setPage, onCreate, issueCount, mobileOpen, setMobileOpen }) {
  const navigate = (nextPage) => {
    setPage(nextPage);
    setMobileOpen(false);
  };
  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={21} strokeWidth={2.5} /></div>
          <span>devpulse</span><span className="brand-period">.</span>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-icon"><Code2 size={16} /></div>
          <div className="workspace-copy"><strong>Acme Studio</strong><span>Free workspace</span></div>
          <ChevronDown size={15} className="workspace-chevron" />
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => navigate('dashboard')}>
            <LayoutDashboard size={18} /><span>Overview</span>
          </button>
          <button className={`nav-item ${page === 'issues' ? 'active' : ''}`} onClick={() => navigate('issues')}>
            <CircleDot size={18} /><span>Issues</span>
            <span className="nav-count">{issueCount}</span>
          </button>
          <div className="nav-item nav-disabled" aria-label="Insights, coming soon"><BarChart3 size={18} /><span>Insights</span><span className="nav-soon">SOON</span></div>
        </nav>
        <div className="side-label tools-label">YOUR TOOLS</div>
        <nav className="side-nav" aria-label="Tools">
          <button className="nav-item" onClick={onCreate}><Plus size={18} /><span>New issue</span><span className="shortcut">⌘ N</span></button>
          <button className="nav-item" onClick={() => navigate('issues')}><ListFilter size={18} /><span>My issues</span></button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-tip">
          <div className="tip-icon"><Sparkles size={16} /></div>
          <strong>Keep your team in sync</strong>
          <p>Track every detail, from first report to final fix.</p>
          <button onClick={() => navigate('issues')}>Explore issues <ArrowUpRight size={14} /></button>
        </div>
        <div className="nav-item nav-disabled settings-link" aria-label="Settings, coming soon"><Settings size={18} /><span>Settings</span><span className="nav-soon">SOON</span></div>
        <div className="profile">
          <div className="profile-avatar">AS</div>
          <div className="profile-copy"><strong>Alex Smith</strong><span>Admin</span></div>
        </div>
      </aside>
    </>
  );
}

function Header({ page, onCreate, onMenu, connectionLabel, disconnected }) {
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={onMenu}><Menu size={20} /></button>
      <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page === 'dashboard' ? 'Overview' : 'Issues'}</strong></div>
      <div className="topbar-actions">
        <div className={`online-indicator ${disconnected ? 'offline' : ''}`}><span /> {connectionLabel}</div>
        <span className="icon-button notification-button notification-indicator" aria-label="Notifications"><Bell size={18} /><i /></span>
        <button className="button button-primary header-create" onClick={onCreate}><Plus size={17} /> New issue</button>
      </div>
    </header>
  );
}

function StatCard({ title, value, note, icon: Icon, tone, trend }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
      <div className="stat-copy"><span>{title}</span><strong>{value}</strong></div>
      <div className={`stat-trend ${trend === 'up' ? 'trend-up' : 'trend-neutral'}`}>
        {trend === 'up' ? <ArrowUpRight size={14} /> : <span className="trend-dot" />} {note}
      </div>
    </article>
  );
}

function StatusBadge({ status }) {
  const Icon = status === 'Resolved' ? Check : status === 'In Progress' ? Clock3 : CircleDot;
  return <span className={`badge status-${status.toLowerCase().replace(' ', '-')}`}><Icon size={13} />{status}</span>;
}

function PriorityBadge({ priority }) {
  const Icon = priority === 'Critical' || priority === 'High' ? priority === 'Critical' ? ShieldAlert : ArrowUp : ArrowDown;
  return <span className={`badge priority-${priority.toLowerCase()}`}><Icon size={13} />{priority}</span>;
}

function IssueTable({ issues, onEdit, onDelete, compact = false }) {
  if (!issues.length) {
    return <div className="empty-state"><div className="empty-icon"><Target size={23} /></div><strong>No issues found</strong><p>Try adjusting your filters or create a new issue.</p></div>;
  }
  return (
    <div className="table-scroll">
      <table className="issues-table">
        <thead><tr><th>ISSUE</th><th>STATUS</th><th>PRIORITY</th><th>ASSIGNEE</th><th>CREATED</th><th aria-label="Actions" /></tr></thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue._id}>
              <td className="issue-cell"><div className="issue-title"><span className="issue-hash">#{issue._id.slice(-5).toUpperCase()}</span><strong>{issue.title}</strong></div><p>{issue.description}</p></td>
              <td><StatusBadge status={issue.status} /></td>
              <td><PriorityBadge priority={issue.priority} /></td>
              <td><div className="assignee"><span className={`assignee-avatar avatar-${getInitials(issue.assignedTo).charCodeAt(0) % 5}`}>{getInitials(issue.assignedTo)}</span><span>{issue.assignedTo || <span className="unassigned">Unassigned</span>}</span></div></td>
              <td className="date-cell">{formatDate(issue.createdAt)}</td>
              <td><div className="row-actions"><button title="Edit issue" aria-label={`Edit ${issue.title}`} onClick={() => onEdit(issue)}><Pencil size={15} /></button><button title="Delete issue" aria-label={`Delete ${issue.title}`} onClick={() => onDelete(issue)}><Trash2 size={15} /></button></div></td>
            </tr>
          ))}
        </tbody>
      </table>
      {compact && <div className="table-footer"><span>Showing {issues.length} {issues.length === 1 ? 'issue' : 'issues'}</span><button className="text-button" onClick={() => window.dispatchEvent(new CustomEvent('devpulse:navigate', { detail: 'issues' }))}>View all issues <ArrowUpRight size={14} /></button></div>}
    </div>
  );
}

function IssueModal({ issue, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    title: issue?.title || '', description: issue?.description || '',
    priority: issue?.priority || 'Medium', status: issue?.status || 'Open',
    assignedTo: issue?.assignedTo || '',
  });
  const [error, setError] = useState('');
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    try {
      await onSave({ ...form, title: form.title.trim(), description: form.description.trim(), assignedTo: form.assignedTo.trim() });
    } catch (saveError) {
      setError(getApiError(saveError));
    }
  };
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><div className="modal-kicker">{issue ? 'ISSUE DETAILS' : 'NEW TRACKER'}</div><h2 id="modal-title">{issue ? 'Edit issue' : 'Create an issue'}</h2><p>{issue ? 'Make changes to this issue.' : 'Capture the details so your team can get to work.'}</p></div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button></div>
        <form onSubmit={submit}>
          <label className="field-label">Issue title <span>*</span><input autoFocus maxLength="160" placeholder="e.g. Dashboard fails to load on Safari" value={form.title} onChange={update('title')} /></label>
          <label className="field-label">Description <span>*</span><textarea rows="4" maxLength="5000" placeholder="What happened? Include any steps to reproduce..." value={form.description} onChange={update('description')} /></label>
          <div className="field-grid">
            <label className="field-label">Priority<select value={form.priority} onChange={update('priority')}>{priorityNames.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
            <label className="field-label">Status<select value={form.status} onChange={update('status')}>{statusNames.map((status) => <option key={status}>{status}</option>)}</select></label>
          </div>
          <label className="field-label">Assignee <span className="optional">(optional)</span><input maxLength="100" placeholder="Developer name" value={form.assignedTo} onChange={update('assignedTo')} /></label>
          {error && <div className="form-error"><AlertCircle size={15} />{error}</div>}
          <div className="modal-footer"><span className="required-note"><i /> Required fields</span><div><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button disabled={saving} className="button button-primary" type="submit">{saving ? 'Saving…' : issue ? 'Save changes' : <><Plus size={16} /> Create issue</>}</button></div></div>
        </form>
      </section>
    </div>
  );
}

function Dashboard({ issues, stats, loading, onEdit, onDelete, onCreate }) {
  const recent = stats?.recentIssues || [];
  const priorities = priorityNames.map((priority) => ({ name: priority, count: stats?.priorityDistribution?.find((item) => item._id === priority)?.count || 0 }));
  const statuses = statusNames.map((status) => ({ name: status, value: stats?.statusDistribution?.find((item) => item._id === status)?.count || 0 }));
  return (
    <main className="page-content dashboard-page">
      <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()}</div><h1>Good morning, Alex <span className="wave">✦</span></h1><p>Here’s what’s happening across your projects today.</p></div><button className="button button-outline" onClick={() => window.print()}><TrendingUp size={16} /> Export overview</button></div>
      <div className="stats-grid">
        <StatCard title="Total issues" value={stats?.total ?? '—'} note="All time" icon={Target} tone="purple" />
        <StatCard title="Open" value={stats?.open ?? '—'} note="Needs attention" icon={CircleDot} tone="amber" />
        <StatCard title="In progress" value={stats?.inProgress ?? '—'} note="Being worked on" icon={Clock3} tone="blue" trend="up" />
        <StatCard title="Resolved" value={stats?.resolved ?? '—'} note="Successfully closed" icon={Check} tone="green" trend="up" />
      </div>
      <div className="charts-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Priority overview</h2><p>Issues grouped by severity</p></div><span className="panel-icon violet"><BarChart3 size={17} /></span></div>
          <div className="priority-chart-wrap">{loading ? <div className="chart-loading">Loading live statistics…</div> : <ResponsiveContainer width="100%" height={194}><BarChart data={priorities} margin={{ top: 10, right: 4, left: -24, bottom: 0 }}><CartesianGrid stroke="#f0eef5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#858297', fontSize: 11 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#a29fb1', fontSize: 11 }} /><Tooltip cursor={{ fill: '#f7f5fb' }} contentStyle={{ border: '1px solid #eeebf3', borderRadius: 10, fontSize: 12, boxShadow: '0 4px 16px #2c22400d' }} /><Bar dataKey="count" name="Issues" radius={[5, 5, 0, 0]} barSize={37}>{priorities.map((entry) => <Cell key={entry.name} fill={priorityColors[entry.name]} />)}</Bar></BarChart></ResponsiveContainer>}</div>
        </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Issue status</h2><p>Current workflow breakdown</p></div><span className="panel-icon blue"><Activity size={17} /></span></div>
          <div className="status-chart-content">{loading ? <div className="chart-loading">Loading live statistics…</div> : <><div className="donut-wrap"><ResponsiveContainer width="100%" height={174}><PieChart><Pie data={statuses} dataKey="value" nameKey="name" innerRadius={53} outerRadius={72} paddingAngle={4} stroke="none">{statuses.map((entry) => <Cell key={entry.name} fill={statusColors[entry.name]} />)}</Pie><Tooltip contentStyle={{ border: '1px solid #eeebf3', borderRadius: 10, fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="donut-total"><strong>{stats?.total || 0}</strong><span>issues</span></div></div><div className="chart-legend">{statuses.map((item) => <div key={item.name}><span className="legend-name"><i style={{ backgroundColor: statusColors[item.name] }} />{item.name}</span><strong>{item.value}</strong></div>)}</div></>}</div>
        </section>
      </div>
      <section className="panel recent-panel"><div className="panel-heading recent-heading"><div><h2>Recent issues</h2><p>The latest updates from your workspace</p></div><button className="button button-soft" onClick={onCreate}><Plus size={15} /> Add issue</button></div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading issues…</div> : <IssueTable issues={recent} onEdit={onEdit} onDelete={onDelete} compact />}
      </section>
      <div className="dashboard-footnote"><span><span className="live-dot" /> Live data</span><span>Updated just now from your workspace</span></div>
      {!issues.length && !loading && <div className="dashboard-empty-hint"><Sparkles size={15} /> Create your first issue to see your team’s activity here.</div>}
    </main>
  );
}

function IssuesPage({ issues, loading, search, setSearch, status, setStatus, priority, setPriority, onEdit, onDelete }) {
  const filtered = useMemo(() => issues.filter((issue) => {
    const matchesText = `${issue.title} ${issue.description}`.toLowerCase().includes(search.toLowerCase().trim());
    return matchesText && (!status || issue.status === status) && (!priority || issue.priority === priority);
  }), [issues, search, status, priority]);
  const hasFilters = search || status || priority;
  return (
    <main className="page-content issues-page">
      <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WORKSPACE / TRACKER</div><h1>Issues <span className="issue-total">{issues.length}</span></h1><p>Track, prioritize, and resolve work across your team.</p></div><button className="button button-primary" onClick={() => window.dispatchEvent(new CustomEvent('devpulse:create'))}><Plus size={17} /> New issue</button></div>
      <div className="issues-toolbar"><div className="search-field"><Search size={17} /><input placeholder="Search issues..." aria-label="Search issues" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></div><div className="filter-field"><Filter size={16} /><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{statusNames.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div><div className="filter-field"><select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option value="">All priorities</option>{priorityNames.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>{hasFilters && <button className="clear-filters" onClick={() => { setSearch(''); setStatus(''); setPriority(''); }}>Clear filters <X size={14} /></button>}</div>
      <section className="panel issues-panel"><div className="list-heading"><div><h2>All issues</h2><p>{loading ? 'Syncing workspace…' : `${filtered.length} ${filtered.length === 1 ? 'issue' : 'issues'}${hasFilters ? ' matching filters' : ' in this workspace'}`}</p></div>      <span className="icon-button list-filter-button" aria-hidden="true"><ListFilter size={17} /></span></div>
        {loading ? <div className="loading-state"><span className="spinner" /> Loading issues…</div> : <IssueTable issues={filtered} onEdit={onEdit} onDelete={onDelete} />}
      </section>
      <div className="issues-footnote"><ShieldAlert size={14} /> Issues are synced with your DevPulse database.</div>
    </main>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return <div className={`toast toast-${toast.type}`} role="status"><span>{toast.type === 'success' ? <Check size={17} /> : <AlertCircle size={17} />}</span>{toast.message}<button aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button></div>;
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modalIssue, setModalIssue] = useState(undefined);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [issueList, issueStats] = await Promise.all([issuesApi.getAll(), issuesApi.getStats()]);
      setIssues(issueList);
      setStats(issueStats);
      setLoadError('');
      return true;
    } catch (error) {
      setLoadError(getApiError(error));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => {
    const onNavigate = (event) => setPage(event.detail);
    const onCreate = () => setModalIssue(null);
    window.addEventListener('devpulse:navigate', onNavigate);
    window.addEventListener('devpulse:create', onCreate);
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        setModalIssue(null);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPage('issues');
        document.querySelector('.search-field input')?.focus();
      }
      if (event.key === 'Escape') setModalIssue(undefined);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('devpulse:navigate', onNavigate);
      window.removeEventListener('devpulse:create', onCreate);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);
  const saveIssue = async (form) => {
    setSaving(true);
    try {
      const savedIssue = modalIssue?._id
        ? await issuesApi.update(modalIssue._id, form)
        : await issuesApi.create(form);
      setIssues((current) => modalIssue?._id
        ? current.map((issue) => issue._id === savedIssue._id ? savedIssue : issue)
        : [savedIssue, ...current]);
      setModalIssue(undefined);
      const refreshed = await loadData(false);
      const action = modalIssue?._id ? 'updated' : 'created';
      setToast({
        type: 'success',
        message: refreshed ? `Issue ${action} successfully.` : `Issue ${action}, but the workspace could not refresh.`,
      });
    } finally {
      setSaving(false);
    }
  };
  const deleteIssue = async (issue) => {
    if (!window.confirm(`Delete "${issue.title}"? This action cannot be undone.`)) return;
    try {
      await issuesApi.remove(issue._id);
      setIssues((current) => current.filter((entry) => entry._id !== issue._id));
      const refreshed = await loadData(false);
      setToast({
        type: 'success',
        message: refreshed ? 'Issue deleted successfully.' : 'Issue deleted, but the workspace could not refresh.',
      });
    } catch (error) {
      setToast({ type: 'error', message: getApiError(error) });
    }
  };
  const openCreate = () => setModalIssue(null);
  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} onCreate={openCreate} issueCount={issues.length} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="main-shell"><Header page={page} onCreate={openCreate} onMenu={() => setMobileOpen(true)} connectionLabel={loading ? 'Connecting to workspace' : loadError ? 'Connection issue' : 'All systems operational'} disconnected={Boolean(loadError)} />
        {loadError && <div className="connection-banner"><AlertCircle size={17} /><div><strong>Couldn’t load your workspace data.</strong><span>{loadError}</span></div><button className="button button-outline" onClick={() => loadData()}>Retry</button></div>}
        {page === 'dashboard'
          ? <Dashboard issues={issues} stats={stats} loading={loading} onEdit={(issue) => setModalIssue(issue)} onDelete={deleteIssue} onCreate={openCreate} />
          : <IssuesPage issues={issues} loading={loading} search={search} setSearch={setSearch} status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} onEdit={(issue) => setModalIssue(issue)} onDelete={deleteIssue} />}
      </div>
      {modalIssue !== undefined && <IssueModal key={modalIssue?._id || 'new'} issue={modalIssue} onClose={() => setModalIssue(undefined)} onSave={saveIssue} saving={saving} />}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
