import { useState } from 'react'
import { Printer, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAction, Busy, Alert, Field, statuses, Modal, useToast } from './UI'
import { brand } from '../config/brand'
import { adminAPI, officerAPI } from '../services/api'
import useRecords from '../hooks/useRecords'
import { priorities, date } from '../utils/format'
function Details({ job: j, demo }) {
  const entries = [
    ['Request ID', j.id],
    ['Status', statuses[j.status]?.[0]],
    ['Submitted', date(j.submissionDate)],
    ['Last updated', date(j.lastUpdated)],
    ['Requester', j.userName],
    ['Employee ID', j.empId],
    ['Email', j.email],
    ['Division', j.division],
    ['Location', j.location],
    ['Project', j.projectNo],
    ['Machine', j.otherMachine || j.machineType],
    ['Operating system', j.otherOs || j.operatingSystem],
    ['Model', j.modelNo],
    ['Serial no.', j.serialNo],
    ['Part no.', j.partNo],
    ['PIR no.', j.pirNo],
    ['Network', j.networkType],
    ['Document', j.documentType],
    ['Assigned to', j.assignedTo],
    ['Priority', j.priority],
    ['Services', j.services?.join(', ')],
    ['Additional notes', j.additionalServices],
    ['Remarks', j.notes],
  ]
  return (
    <article className="printable">
      <div className="between">
        <div className="logo">
          <img src={brand.logo} width="32" height="32" alt="" />
          {brand.name}
        </div>
        <strong>{demo ? 'Demo job card' : 'Service job card'}</strong>
      </div>
      <dl>
        {entries
          .filter(([, v]) => v)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
    </article>
  )
}
export default function RecordModal({ record, view, close, updated }) {
  const { user, isDemo } = useAuth(),
    admin = user.role === 'ADMIN',
    job = view === 'jobs',
    officers = view === 'officers'
  const { run, busy, error, setError } = useAction()
  const list = useRecords(job && admin ? adminAPI.getOfficers : null)
  const [deleting, confirm] = useState(false),
    [status, setStatus] = useState(record.status)
  const [assignedTo, assign] = useState(record.assignedTo || 'Not Assigned')
  const [priority, choose] = useState(record.priority || 'MEDIUM')
  const title = job ? 'Request details' : officers ? 'Edit officer' : 'Edit user'
  const notify = useToast()
  function save(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    if (!deleting && job && status === 'REJECTED' && !values.notes.trim())
      return setError('Add a reason for rejection.')
    run(async () => {
      if (deleting) {
        await (job ? adminAPI.deleteJob : officers ? adminAPI.deleteOfficer : adminAPI.deleteUser)(
          record.id,
        )
      } else {
        const action = job
          ? admin
            ? adminAPI.updateJob
            : officerAPI.updateJob
          : officers
            ? adminAPI.updateOfficer
            : adminAPI.updateUser
        await action(record.id, values)
      }
      notify(deleting ? 'Record deleted' : 'Changes saved')
      updated()
      close()
    })
  }
  return (
    <Modal
      title={deleting ? 'Confirm deletion' : title}
      onClose={() => {
        if (!busy) close()
      }}
    >
      {job && !deleting && (
        <>
          <Details job={record} demo={isDemo} />
          <button className="btn secondary print" onClick={() => window.print()}>
            <Printer />
            Print job card
          </button>
        </>
      )}
      {(admin || user.role === 'OFFICER') && (
        <form onSubmit={save}>
          <fieldset disabled={busy} className="fields">
            {deleting ? (
              <p>
                Delete {record.name || record.id}? This action cannot be undone.
                {officers ? ' Their jobs will become unassigned.' : ''}
              </p>
            ) : job ? (
              <>
                <h3>Update request</h3>
                <Field
                  label="Status"
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {Object.entries(statuses).map(([value, [label]]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Field>
                {admin && (
                  <>
                    <Field
                      label="Priority"
                      name="priority"
                      value={priority}
                      onChange={(e) => choose(e.target.value)}
                    >
                      {priorities.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </Field>
                    <Field
                      label="Assign officer"
                      name="assignedTo"
                      disabled={list.busy || !!list.error}
                      value={assignedTo}
                      onChange={(e) => assign(e.target.value)}
                    >
                      <option>Not Assigned</option>
                      {record.assignedTo &&
                        record.assignedTo !== 'Not Assigned' &&
                        !list.rows.some((o) => o.name === record.assignedTo) && (
                          <option>{record.assignedTo}</option>
                        )}
                      {list.rows.map((o) => (
                        <option value={o.name} key={o.id}>
                          {o.name} · {o.group}
                        </option>
                      ))}
                    </Field>
                    <Alert>{list.error}</Alert>
                    <Busy busy={list.busy} />
                  </>
                )}
                <Field
                  type="textarea"
                  name="notes"
                  label={status === 'REJECTED' ? 'Rejection reason' : 'Remarks / resolution'}
                  required={status === 'REJECTED'}
                  defaultValue={record.notes || ''}
                  maxLength={2500}
                  hint="Visible to the requester."
                />
              </>
            ) : (
              <>
                <Field label="Name" name="name" required defaultValue={record.name} />
                <Field
                  label="Email"
                  type="email"
                  name={officers ? 'emailId' : 'email'}
                  required
                  defaultValue={record.emailId || record.email}
                />
                <Field label="Division / group" name="group" required defaultValue={record.group} />
                {officers && (
                  <Field
                    label="Specialization"
                    name="specialization"
                    defaultValue={record.specialization || ''}
                  />
                )}
              </>
            )}
            <Alert>{error}</Alert>
            <Busy busy={busy} />
            <div className="actions">
              {deleting ? (
                <>
                  <button className="btn danger">Confirm deletion</button>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      confirm(false)
                      setStatus(record.status)
                      assign(record.assignedTo || 'Not Assigned')
                      choose(record.priority || 'MEDIUM')
                      setError('')
                    }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button className="btn primary">Save changes</button>
                  {admin && (
                    <button
                      type="button"
                      className="btn secondary remove"
                      onClick={() => {
                        confirm(true)
                        setError('')
                      }}
                    >
                      <Trash2 />
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </Modal>
  )
}
