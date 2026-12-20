import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import {
  Sun,
  Moon,
  Monitor,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  CircleX,
  ArrowRight,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { brand, demo, routes } from '../config/brand'
import { useAuth } from '../context/AuthContext'
export function Logo({ compact = false }) {
  return (
    <Link to="/" className="logo" aria-label={brand.name + ' home'}>
      <img width="36" height="36" alt="" className="mark-light" src={brand.logo} />
      <img width="36" height="36" className="mark-dark" alt="" src={brand.darkLogo} />
      {!compact && brand.name}
    </Link>
  )
}
const Notice = createContext(null)
export function useToast() {
  return useContext(Notice)
}
export function Providers({ children }) {
  const [message, show] = useState('')
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => show(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [message])
  return (
    <Notice.Provider value={show}>
      {children}
      <div role="status" className={'toast ' + (!message ? 'blank' : '')}>
        {message && (
          <>
            <CheckCircle2 />
            {message}
          </>
        )}
      </div>
    </Notice.Provider>
  )
}
export function Theme() {
  const [mode, set] = useState(() => {
    try {
      return localStorage.getItem('theme') || 'system'
    } catch {
      return 'system'
    }
  })
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && query.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
      const meta = document.querySelector('[name="theme-color"]')
      if (meta) meta.content = dark ? '#090e1a' : '#2454d6'
    }
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [mode])
  const Icon = mode === 'system' ? Monitor : mode === 'light' ? Sun : Moon
  return (
    <label className="icon theme" title={'Theme: ' + mode}>
      <Icon />
      <select
        aria-label="Color theme"
        value={mode}
        onChange={(e) => {
          set(e.target.value)
          try {
            localStorage.setItem('theme', e.target.value)
          } catch {
            /* Storage can be unavailable in private browsing. */
          }
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  )
}
export function errorText(e) {
  const code = e?.response?.status,
    msg = e?.response?.data?.message
  if (code === 429) return 'Too many requests. Wait a minute and try again.'
  if (code >= 500) return 'The service is temporarily unavailable. Try again in a moment.'
  if (code === 401)
    return e.config?.url?.includes('/reset-password')
      ? 'Reset authorization has expired. Start over with a fresh code.'
      : 'Check your role, email and password.'
  if (
    code &&
    typeof msg === 'string' &&
    msg.length < 190 &&
    !/Exception|stacktrace|\bat com\./i.test(msg)
  )
    return msg
  return 'Could not reach the service. Check your connection and try again.'
}
export function Alert({ children, ok = false }) {
  return children ? (
    <div role={ok ? 'status' : 'alert'} className={'alert ' + (ok ? 'success' : '')}>
      {ok ? <CheckCircle2 /> : <AlertCircle />}
      <span>{children}</span>
    </div>
  ) : null
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const lock = useRef(false)
  async function run(fn) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(errorText(e))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return { busy, error, run, setError }
}
export function Busy({ busy }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    setSlow(false)
    if (busy) {
      const timer = setTimeout(() => setSlow(true), 4500)
      return () => clearTimeout(timer)
    }
  }, [busy])
  return busy ? (
    <div role="status" className="busy">
      <LoaderCircle className="spin" />
      {slow ? 'The server may be waking up. This can take a minute.' : 'Working…'}
    </div>
  ) : null
}
export function Field({ label, type = 'text', children, hint, ...props }) {
  const id = useId(),
    [show, toggle] = useState(false)
  if (hint) props['aria-describedby'] = id + '-hint'
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      {children ? (
        <select id={id} {...props}>
          {children}
        </select>
      ) : type === 'textarea' ? (
        <textarea rows="4" id={id} {...props} />
      ) : (
        <div className="control">
          <input id={id} type={show ? 'text' : type} {...props} />
          {type === 'password' && (
            <button
              type="button"
              className="icon reveal"
              aria-label={(show ? 'Hide ' : 'Show ') + label}
              aria-pressed={show}
              onClick={() => toggle(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          )}
        </div>
      )}
      {hint && <small id={id + '-hint'}>{hint}</small>}
    </div>
  )
}
export function Modal({ title, onClose, children }) {
  const dialog = useRef(),
    id = useId()
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="between">
        <h2 id={id}>{title}</h2>
        <button className="icon" aria-label="Close dialog" onClick={onClose}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export const statuses = {
  PENDING: ['Pending', Clock3],
  PROCESSING: ['Processing', LoaderCircle],
  COMPLETED: ['Completed', CheckCircle2],
  REJECTED: ['Rejected', CircleX],
}
export function Badge({ status }) {
  const [text, Icon] = statuses[status] || ['Unknown', AlertCircle]
  return (
    <span className={'badge ' + status}>
      <Icon />
      {text}
    </span>
  )
}
export function DemoButton({ className = 'btn primary', label = 'Try Live Demo' }) {
  const { user, login, authBusy } = useAuth(),
    go = useNavigate(),
    { busy, error, run } = useAction()
  if (user)
    return (
      <Link className={className} to={routes[user.role]}>
        Open dashboard <ArrowRight />
      </Link>
    )
  return (
    <div className="demo-action">
      <button
        type="button"
        className={className}
        disabled={busy || authBusy}
        onClick={() =>
          run(async () => {
            await login(demo.email, demo.password)
            go('/dashboard')
          })
        }
      >
        {busy ? 'Starting demo…' : label}
        <ArrowRight />
      </button>
      <Busy busy={busy} />
      <Alert>{error}</Alert>
    </div>
  )
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <Logo />
      <LoaderCircle className="spin" />
      Loading workspace…
    </div>
  )
}
