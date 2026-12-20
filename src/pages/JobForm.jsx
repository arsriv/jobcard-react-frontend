import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Field, useAction, Busy, Alert, useToast } from '../components/UI'
import { demoAPI, userAPI } from '../services/api'
const services = [
  'Software Installation',
  'Hardware Repair',
  'Network Issues',
  'Virus Removal',
  'Data Recovery',
  'Printer Setup',
  'Email Configuration',
  'VPN Setup',
  'System Formatting',
  'Driver Installation',
]
const machines = ['Desktop', 'Laptop', 'Printer', 'Scanner', 'Server', 'Network Device', 'Other']
const systems = ['Windows 10', 'Windows 11', 'Windows Server', 'macOS', 'Linux', 'Other']
export default function JobForm() {
  const { user, isDemo } = useAuth(),
    go = useNavigate(),
    notify = useToast()
  const [machine, setMachine] = useState(''),
    [system, setSystem] = useState('')
  const { run, busy, error, setError } = useAction()
  function submit(e) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data = {
      otherOs: '',
      otherMachine: '',
      ...Object.fromEntries(fd),
      services: fd.getAll('services'),
    }
    if (!data.services.length && !data.additionalServices.trim())
      return setError('Choose a service or describe your request in the notes.')
    run(async () => {
      const result = await (isDemo ? demoAPI : userAPI).submitJob(data)
      notify('Request ' + result.data.data.id + ' submitted')
      go('/dashboard', { replace: true })
    })
  }
  return (
    <div className="job-page">
      <Link className="row" to="/dashboard">
        <ArrowLeft />
        My requests
      </Link>
      <h1>New service request</h1>
      <p>Fields marked * are required.</p>
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="fields">
          <section className="card fields">
            <h2>Requester</h2>
            <div className="two">
              <Field label="User name" name="userName" readOnly required value={user.name} />
              <Field
                label="Employee ID"
                name="empId"
                readOnly
                required
                value={isDemo ? 'DEMO' : user.userId}
              />
              <Field label="Email" name="email" type="email" readOnly required value={user.email} />
              <Field
                label="Division"
                name="division"
                required
                placeholder="e.g. Engineering"
                maxLength={90}
              />
              <Field
                label="Location"
                name="location"
                placeholder="Building, floor or room"
                maxLength={140}
              />
              <Field label="Project no." name="projectNo" maxLength={90} />
            </div>
          </section>
          <section className="card fields">
            <h2>Equipment</h2>
            <div className="two">
              <Field
                required
                label="Machine type"
                name="machineType"
                value={machine}
                onChange={(e) => setMachine(e.target.value)}
              >
                <option value="">Select equipment</option>
                {machines.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Field>
              {machine === 'Other' && <Field label="Other machine" name="otherMachine" required />}
              <Field
                label="Operating system"
                name="operatingSystem"
                value={system}
                onChange={(e) => setSystem(e.target.value)}
              >
                <option value="">Select OS</option>
                {systems.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Field>
              {system === 'Other' && <Field label="Other OS" name="otherOs" required />}
              <Field label="Model no." name="modelNo" />
              <Field label="Serial no." name="serialNo" />
              <Field label="Part no." name="partNo" />
              <Field label="PIR no." name="pirNo" />
            </div>
          </section>
          <section className="card fields">
            <h2>Service details</h2>
            <fieldset className="fields">
              <legend>Select services or describe another need below.</legend>
              <div className="checks">
                {services.map((service) => (
                  <label key={service}>
                    <input type="checkbox" name="services" value={service} />
                    {service}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="two">
              <Field label="Document type" name="documentType" />
              <Field label="Network type" name="networkType" />
            </div>
            <Field
              label="Additional notes"
              type="textarea"
              name="additionalServices"
              maxLength={2000}
              placeholder="What happened? Include any error messages, but leave out passwords."
            />
          </section>
          <Alert>{error}</Alert>
          <Busy busy={busy} />
          <div className="actions">
            <button className="btn primary">
              <Send />
              Submit request
            </button>
            <Link className="btn secondary" to="/dashboard">
              Cancel
            </Link>
          </div>
        </fieldset>
      </form>
    </div>
  )
}
