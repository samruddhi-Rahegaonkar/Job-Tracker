import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const PAGE_SIZE = 10;

const EMPTY_DATA = {
  items: [],
  total: 0,
  page: 1,
  pages: 0,
  summary: { total: 0, statusCounts: {}, upcomingDeadlines: 0 },
};

export default function App() {
  const [data, setData] = useState(EMPTY_DATA);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const params = useMemo(
    () => ({
      status: filter === 'All' ? '' : filter,
      q: query.trim(),
      page,
      limit: PAGE_SIZE,
      sort,
    }),
    [filter, page, query, sort]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.list(params)
      .then((result) => {
        if (!active) return;
        setData(result);
        const lastPage = Math.max(result.pages, 1);
        if (page > lastPage) setPage(lastPage);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params, revision]);

  async function run(action) {
    try {
      setError('');
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  const save = (data) =>
    run(async () => {
      editing ? await api.update(editing._id, data) : await api.create(data);
      setEditing(null);
      if (!editing) setPage(1);
      setRevision((value) => value + 1);
    });

  const changeStatus = (id, status) =>
    run(async () => {
      await api.update(id, { status });
      setRevision((value) => value + 1);
    });

  const remove = (item) => {
    if (!window.confirm(`Delete the application to ${item.company}?`)) return;
    run(async () => {
      await api.remove(item._id);
      if (editing?._id === item._id) setEditing(null);
      setRevision((value) => value + 1);
    });
  };

  const exportCsv = () =>
    run(async () => {
      setExporting(true);
      try {
        const blob = await api.exportCsv({ ...params, page: undefined, limit: undefined });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'job-applications.csv';
        document.body.append(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      } finally {
        setExporting(false);
      }
    });

  const setCurrentFilter = (value) => {
    setFilter(value);
    setPage(1);
  };
  const setCurrentQuery = (value) => {
    setQuery(value);
    setPage(1);
  };
  const setCurrentSort = (value) => {
    setSort(value);
    setPage(1);
  };
  const count = (status) =>
    status === 'All' ? data.summary.total : data.summary.statusCounts[status] || 0;
  const firstItem = data.total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(page * PAGE_SIZE, data.total);

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">YOUR CAREER, ORGANIZED</p>
          <h1>Job Application Tracker</h1>
          <p className="intro">Keep every opportunity, next step and deadline in one place.</p>
        </div>
        <button className="button-secondary export-button" onClick={exportCsv} disabled={exporting || !data.total}>
          {exporting ? 'Preparing CSV…' : 'Export CSV'}
        </button>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="summary-grid" aria-label="Application overview">
        <article className="summary-card">
          <span>Total applications</span>
          <strong>{data.summary.total}</strong>
          <small>Across every stage</small>
        </article>
        <article className="summary-card">
          <span>Interviews</span>
          <strong>{data.summary.statusCounts.Interview || 0}</strong>
          <small>Conversations in progress</small>
        </article>
        <article className="summary-card">
          <span>Offers</span>
          <strong>{data.summary.statusCounts.Offer || 0}</strong>
          <small>Great news to celebrate</small>
        </article>
        <article className="summary-card summary-card-accent">
          <span>Deadlines soon</span>
          <strong>{data.summary.upcomingDeadlines}</strong>
          <small>Due within the next 7 days</small>
        </article>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">APPLICATION PIPELINE</p>
            <h2>{editing ? 'Edit application' : 'Add an application'}</h2>
          </div>
        </div>
        <ApplicationForm key={editing?._id || 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
      </section>

      <section className="content-card applications-card" aria-busy={loading}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR OPPORTUNITIES</p>
            <h2>Applications <span className="heading-count">{data.total}</span></h2>
          </div>
        </div>
        <div className="list-toolbar">
          <label className="search-control">
            <span className="sr-only">Search company or role</span>
            <input
              type="search"
              placeholder="Search company or role"
              value={query}
              onChange={(event) => setCurrentQuery(event.target.value)}
            />
          </label>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setCurrentSort(event.target.value)}>
              <option value="newest">Recently added</option>
              <option value="deadline">Nearest deadline</option>
              <option value="company">Company name</option>
            </select>
          </label>
        </div>
        <nav className="status-filters" aria-label="Filter applications by status">
          {['All', ...STATUSES].map((status) => (
            <button
              key={status}
              className={filter === status ? 'filter-button selected' : 'filter-button'}
              aria-pressed={filter === status}
              onClick={() => setCurrentFilter(status)}
            >
              {status}<span>{count(status)}</span>
            </button>
          ))}
        </nav>

        {loading ? (
          <p className="empty-state" role="status">Loading applications…</p>
        ) : (
          <>
            <ApplicationList items={data.items} onEdit={setEditing} onDelete={remove} onStatus={changeStatus} />
            {data.total > 0 && (
              <nav className="pagination" aria-label="Application pages">
                <span>Showing {firstItem}–{lastItem} of {data.total}</span>
                <div>
                  <button
                    className="button-secondary"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <span className="page-indicator">Page {page} of {data.pages}</span>
                  <button
                    className="button-secondary"
                    onClick={() => setPage((value) => Math.min(data.pages, value + 1))}
                    disabled={page >= data.pages}
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
      <footer>Built to make the job search feel a little more manageable.</footer>
    </main>
  );
}
