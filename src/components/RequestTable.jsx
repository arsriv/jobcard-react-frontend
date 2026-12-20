import { Monitor, ChevronRight } from 'lucide-react'
import { Badge } from './UI'
import { date } from '../utils/format'
export default function DataTable({ view, records, onOpen }) {
  const jobs = view === 'jobs',
    officer = view === 'officers'
  const headers = jobs
    ? ['Request', 'Equipment', 'Priority', 'Status', 'Submitted', 'Action']
    : [
        'Name',
        'Email',
        'Division',
        officer ? 'Assigned' : 'Total jobs',
        officer ? 'Completed' : 'Active',
        'Action',
      ]
  return (
    <table>
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {records.map((r) => {
          const cols = jobs
            ? [
                <div key="service" className="request row">
                  <span className="tile">
                    <Monitor />
                  </span>
                  <div>
                    <strong>{r.services?.[0] || r.additionalServices || r.machineType}</strong>
                    <small>
                      {r.id} · {r.userName}
                    </small>
                  </div>
                </div>,
                <div key="equipment">
                  {r.otherMachine || r.machineType}
                  <small>{r.division}</small>
                  <small>
                    {r.assignedTo === 'Not Assigned' ? 'Unassigned' : 'Officer: ' + r.assignedTo}
                  </small>
                </div>,
                <span key="priority" className={'priority ' + r.priority}>
                  {r.priority?.toLowerCase() || '—'}
                </span>,
                <Badge key="status" status={r.status} />,
                date(r.submissionDate),
              ]
            : [
                <div key="identity">
                  <strong>{r.name}</strong>
                  <small>{r.id}</small>
                </div>,
                r.emailId || r.email,
                r.group,
                officer ? r.assignedJobs : r.totalJobs,
                officer ? r.completedJobs : r.activeJobs,
              ]
          return (
            <tr key={r.id}>
              {cols.map((v, i) => (
                <td key={headers[i]} data-label={headers[i]}>
                  {v}
                </td>
              ))}
              <td>
                <button
                  className="btn secondary"
                  aria-label={(jobs ? 'View ' : 'Edit ') + r.id}
                  onClick={() => onOpen(r)}
                >
                  {jobs ? 'View' : 'Edit'}
                  <ChevronRight />
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
