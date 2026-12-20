import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { Logo, Theme, Field, useAction, Alert, Busy, DemoButton, useToast } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import { roles, routes, brand } from '../config/brand'
import { authAPI } from '../services/api'
import './Auth.css'
export default function Auth({ page }) {
  const { user, login, signup, authBusy } = useAuth(),
    go = useNavigate(),
    loc = useLocation(),
    notify = useToast()
  const register = page === 'signup',
    signIn = page === 'login',
    recover = !register && !signIn
  const staff = register && user?.role === 'ADMIN'
  const [role, setRole] = useState(staff ? 'officer' : roles[loc.state?.role] ? loc.state.role : 'user')
  const [step, setStep] = useState(0),
    [email, setEmail] = useState(''),
    [token, setToken] = useState(''),
    [seconds, setSeconds] = useState(0)
  const { busy, error, run, setError } = useAction(),
    titleRef = useRef(null)
  const title = signIn
    ? 'Welcome back'
    : register
      ? staff
        ? 'Create staff account'
        : 'Create your account'
      : ['Forgot password?', 'Check your email', 'Set a new password'][step]
  const submit = signIn
    ? 'Login'
    : register
      ? 'Create account'
      : ['Send OTP', 'Verify code', 'Reset password'][step]
  const info = signIn
    ? 'Choose your role and sign in to your workspace.'
    : register
      ? 'Enter your details to get started.'
      : [
          'Choose the role and email you used to register.',
          'Enter the six-digit code sent to ' + email + '. It expires in five minutes.',
          'Choose a password with at least six characters.',
        ][step]
  useEffect(() => {
    if (seconds) {
      const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [seconds])
  useEffect(() => {
    if (recover) titleRef.current?.focus()
  }, [step, recover])
  const send = async () => {
    await authAPI.forgotPassword(email.trim(), role.toUpperCase())
    setEmail(email.trim())
    setSeconds(60)
    setStep(1)
  }
  function handle(e) {
    e.preventDefault()
    const { password, confirmPassword, otp, key, ...form } = Object.fromEntries(
      new FormData(e.currentTarget),
    )
    run(async () => {
      if (recover) {
        const r = role.toUpperCase()
        if (!step) return send()
        if (step === 1) {
          const { data } = await authAPI.verifyOtp(email, otp.trim(), r)
          if (!data.data?.resetToken)
            return setError('The code could not be verified. Request a new one.')
          setToken(data.data.resetToken)
          setStep(2)
          return
        }
        if (password !== confirmPassword) return setError('Passwords do not match.')
        await authAPI.resetPassword(
          { email, resetToken: token, newPassword: password, confirmPassword },
          r,
        )
        go('/login', { replace: true, state: { role, reset: true } })
        return
      }
      const profile = signIn
        ? await login(email, password, role)
        : await signup({ ...form, email, password }, role, key)
      if (register) notify(staff ? 'Staff account created' : 'Your account is ready')
      go(routes[profile.role], { replace: true })
    })
  }
  return (
    <main id="main" className="auth">
      <aside>
        <Logo />
        <div>
          <div className="auth-art" aria-hidden="true">
            <span />
            <span />
            <span />
            <img src={brand.logo} width="88" height="88" alt="" />
          </div>
          <h2>{brand.tagline}</h2>
          <p>One workspace to connect the people who need IT support with the people who provide it.</p>
        </div>
        <div className="row">
          <ShieldCheck /> Role-based access
        </div>
      </aside>
      <section>
        <div className="between">
          <Link className="row" to={staff ? '/admin' : '/'}>
            <ArrowLeft />
            {staff ? 'Back to dashboard' : 'Back to home'}
          </Link>
          <Theme />
        </div>
        <div className="auth-inner">
          <Logo />
          {recover && <small>Step {step + 1} of 3</small>}
          <h1 ref={titleRef} tabIndex="-1">
            {title}
          </h1>
          <p>{info}</p>
          {loc.state?.reset && (
            <Alert ok>Password reset successfully. Sign in with your new password.</Alert>
          )}
          {loc.search.includes('expired') && (
            <Alert>Your session has expired. Please log in again.</Alert>
          )}
          <form key={step} onSubmit={handle}>
            <fieldset disabled={busy || authBusy} className="fields">
              {step === 0 && (
                <>
                  <Field
                    label={signIn ? 'Login type' : 'Account role'}
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value)
                      setError('')
                    }}
                  >
                    {Object.entries(roles)
                      .filter(([key]) => !staff || key !== 'user')
                      .map(([key, label]) => (
                        <option value={key} key={key}>
                          {label}
                        </option>
                      ))}
                  </Field>
                  {register && (
                    <>
                      <Field
                        required
                        label="Full name"
                        name="name"
                        autoComplete="name"
                        maxLength={100}
                      />
                      <div className="two">
                        <Field required label="Employee ID" name="empId" maxLength={60} />
                        <Field required label="Division / group" name="group" maxLength={100} />
                      </div>
                    </>
                  )}
                  <Field
                    label="Email"
                    type="email"
                    autoComplete="username"
                    name="email"
                    required
                    value={email}
                    placeholder="you@company.com"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {register && !staff && role !== 'user' && (
                    <Field
                      key={role}
                      type="password"
                      label={roles[role] + ' signup key'}
                      name="key"
                      autoComplete="off"
                      required
                      hint="Ask an administrator for this key or an account."
                    />
                  )}
                </>
              )}
              {step === 1 && (
                <Field
                  label="Verification code"
                  autoComplete="one-time-code"
                  required
                  name="otp"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                />
              )}
              {(!recover || step === 2) && (
                <Field
                  label={recover ? 'New password' : 'Password'}
                  name="password"
                  type="password"
                  autoComplete={signIn ? 'current-password' : 'new-password'}
                  required
                  minLength={signIn ? undefined : 6}
                  hint={register ? 'At least six characters' : undefined}
                />
              )}
              {step === 2 && (
                <Field
                  label="Confirm password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              )}
              {signIn && (
                <Link to="/forgot-password" state={{ role }}>
                  Forgot password?
                </Link>
              )}
              <Alert>{error}</Alert>
              <Busy busy={busy} />
              <button className="btn primary" type="submit">
                {submit}
                <ArrowRight />
              </button>
              {step === 1 && (
                <button
                  type="button"
                  className="btn secondary"
                  disabled={!!seconds}
                  onClick={() =>
                    run(async () => {
                      await send()
                      notify('New code sent')
                    })
                  }
                >
                  {seconds ? 'Resend in ' + seconds + 's' : 'Resend code'}
                </button>
              )}
              {step > 0 && (
                <button
                  type="button"
                  className="text"
                  onClick={() => {
                    setError('')
                    setToken('')
                    setStep(0)
                  }}
                >
                  Start over
                </button>
              )}
            </fieldset>
          </form>
          {signIn && <DemoButton className="btn secondary full" />}
          {!staff && (
            <p className="auth-bottom">
              {signIn ? (
                <>
                  New to {brand.name}?{' '}
                  <Link to="/signup" state={{ role }}>
                    Create an account
                  </Link>
                </>
              ) : (
                <Link to="/login" state={{ role }}>
                  Back to login
                </Link>
              )}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
