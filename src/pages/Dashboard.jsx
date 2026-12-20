import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Plus,
  Search,
  RefreshCw,
  Layers,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Users,
  Headphones,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Busy, Alert, statuses } from '../components/UI'
import useRecords from '../hooks/useRecords'
import DataTable from '../components/RequestTable'
import RecordModal from '../components/RecordModal'
import { priorities } from '../utils/format'
import { userAPI, adminAPI, officerAPI, demoAPI } from '../services/api'
import { filterRecords } from '../utils/filter'
function Summary({ rows, counts, filter, onFilter }) {
  const totals = useMemo(
    () => rows.reduce((a, j) => ({ ...a, [j.status]: (a[j.status] || 0) + 1 }), {}),
    [rows],
  )
  return (
    <div className="metrics">
      {Object.entries({ '': ['Total requests', Layers], ...statuses }).map(([key, [label, Icon]]) => (
        <button
          className="metric card"
          key={key}
          aria-pressed={filter === key}
          onClick={() => onFilter(key)}
        >
          <span className={'tile ' + key}>
            <Icon />
          </span>
          <span>
            {label}
            <b>{key ? totals[key] || 0 : rows.length}</b>
          </span>
        </button>
      ))}
      {counts && (
        <div className="directories row">
          <Link to="/admin?view=users">
            <Users /> {counts.totalUsers} {counts.totalUsers === 1 ? 'user' : 'users'}
          </Link>
          <Link to="/admin?view=officers">
            <Headphones /> {counts.totalOfficers} {counts.totalOfficers === 1 ? 'officer' : 'officers'}
          </Link>
        </div>
      )}
    </div>
  )
}
function Records({ view, overview }) {
  const { user, isDemo } = useAuth(),
    admin = user.role === 'ADMIN',
    officer = user.role === 'OFFICER'
  const jobs = view === 'jobs'
  const load =
    view === 'users'
      ? adminAPI.getUsers
      : view === 'officers'
        ? adminAPI.getOfficers
        : admin
          ? adminAPI.getAllJobs
          : officer
            ? officerAPI.getJobs
            : isDemo
              ? demoAPI.getJobs
              : userAPI.getJobs
  const { rows, error, counts, busy, reload } = useRecords(load, admin && overview)
  const [query, search] = useState(''),
    [filter, filterBy] = useState(''),
    [priority, choose] = useState(''),
    [page, move] = useState(1),
    [record, open] = useState(null)
  const filtered = useMemo(
    () => filterRecords(rows, query, filter, priority),
    [rows, query, filter, priority],
  )
  const size = overview ? 6 : 12,
    pages = Math.max(1, Math.ceil(filtered.length / size)),
    current = Math.min(pages, page)
  const heading = jobs
    ? officer
      ? 'Assigned jobs'
      : admin
        ? 'All requests'
        : 'My requests'
    : view === 'users'
      ? 'Users'
      : 'Officers'
  function change(set, value) {
    set(value)
    move(1)
  }
  return (
    <>
      <div className="heading between">
        <div>
          <h1>{heading}</h1>
          <p>
            {overview
              ? 'Welcome back, ' + user.name + '.'
              : 'Browse and manage ' + heading.toLowerCase() + '.'}
          </p>
        </div>
        <div className="row">
          <button className="icon" disabled={busy} onClick={reload} aria-label="Refresh records">
            <RefreshCw />
          </button>
          {admin ? (
            <Link to="/signup" className="btn primary">
              <UserPlus />
              Create account
            </Link>
          ) : (
            !officer && (
              <Link className="btn primary" to="/user/jobs/new">
                <Plus />
                New request
              </Link>
            )
          )}
        </div>
      </div>
      {busy ? (
        <div className="card">
          <Busy busy />
          <div className="skeleton" />
        </div>
      ) : error ? (
        <div className="card">
          <Alert>{error}</Alert>
          <button className="btn secondary" onClick={reload}>
            Retry
          </button>
        </div>
      ) : (
        <>
          {overview && (
            <Summary rows={rows} counts={counts} filter={filter} onFilter={(v) => change(filterBy, v)} />
          )}
          <section className="card records">
            <div className="filters">
              <h2>{jobs ? (overview ? 'Recent requests' : 'Request history') : 'Directory'}</h2>
              <div className="search">
                <Search />
                <input
                  type="search"
                  placeholder={'Search ' + (jobs ? 'requests' : view)}
                  aria-label="Search records"
                  value={query}
                  onChange={(e) => change(search, e.target.value)}
                />
              </div>
              {jobs && (
                <>
                  <select
                    aria-label="Filter by status"
                    value={filter}
                    onChange={(e) => change(filterBy, e.target.value)}
                  >
                    <option value="">All statuses</option>
                    {Object.entries(statuses).map(([k, [label]]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by priority"
                    value={priority}
                    onChange={(e) => change(choose, e.target.value)}
                  >
                    <option value="">All priorities</option>
                    {priorities.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
            {filtered.length ? (
              <DataTable
                records={filtered.slice((current - 1) * size, current * size)}
                view={view}
                admin={admin}
                onOpen={open}
              />
            ) : (
              <div className="empty">
                <Inbox />
                <h3>{rows.length ? 'No matching records' : 'Nothing here yet'}</h3>
                {rows.length ? (
                  <button
                    className="btn secondary"
                    onClick={() => {
                      search('')
                      filterBy('')
                      choose('')
                      move(1)
                    }}
                  >
                    Clear filters
                  </button>
                ) : (
                  <p>
                    {user.role === 'USER'
                      ? 'Submit your first request to get started.'
                      : 'New records will appear here.'}
                  </p>
                )}
              </div>
            )}
            <div className="pager between">
              <small role="status">
                {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
              </small>
              {pages > 1 && (
                <div className="row">
                  <button
                    disabled={current === 1}
                    className="icon"
                    aria-label="Previous page"
                    onClick={() => move(current - 1)}
                  >
                    <ChevronLeft />
                  </button>
                  <span>
                    {current} / {pages}
                  </span>
                  <button
                    className="icon"
                    aria-label="Next page"
                    disabled={current === pages}
                    onClick={() => move(current + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}
      {record && <RecordModal view={view} record={record} close={() => open(null)} updated={reload} />}
    </>
  )
}
export default function Dashboard() {
  const [params] = useSearchParams(),
    { user } = useAuth()
  const tab = params.get('view')
  const view = user.role === 'ADMIN' && ['users', 'officers'].includes(tab) ? tab : 'jobs'
  return <Records key={tab || 'home'} view={view} overview={!tab} />
}
