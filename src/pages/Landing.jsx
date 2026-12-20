import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Menu,
  X,
  Check,
  Copy,
  LockKeyhole,
  ShieldCheck,
  Printer,
  ClipboardList,
  Users,
  Layers,
  Inbox,
  Monitor,
  Laptop,
  ChevronRight,
  Workflow,
  LayoutDashboard,
  Clock3,
  CircleCheck,
  Plus,
  Headphones,
  UserRound,
  Shield,
} from 'lucide-react'
import { Logo, Theme, DemoButton, Badge, useToast } from '../components/UI'
import { brand, demo, routes } from '../config/brand'
import { useAuth } from '../context/AuthContext'
import './Landing.css'
const links = [
  ['Home', '#home'],
  ['Features', '#features'],
  ['How It Works', '#workflow'],
  ['About', '#about'],
  ['Live Demo', '#demo'],
]
const features = [
  [
    ClipboardList,
    'Digital job cards',
    'Keep device details, service needs and notes together on a single request.',
  ],
  [
    Users,
    'Officer assignment',
    'Route work to a support officer and set its priority from the admin desk.',
  ],
  [
    Workflow,
    'Request tracking',
    'Check the current status, assignee and latest remarks in your request history.',
  ],
  [
    ShieldCheck,
    'Role-based access',
    'Give requesters, officers and administrators a workspace for their responsibilities.',
  ],
  [Printer, 'Print-ready records', 'Open a request and print a clean A4 job card for your records.'],
  [
    LockKeyhole,
    'Email recovery',
    'Verify a one-time code sent to your email before setting a new password.',
  ],
]
const workflow = [
  'Sign up or try the demo',
  'Submit a service request',
  'Admin assigns an officer',
  'Officer investigates',
  'Track the current status',
  'Review the outcome and remarks',
]
const roles = [
  [UserRound, 'User', 'Submit requests, review past work and print job cards.'],
  [Headphones, 'Officer', 'Process assigned work and record resolution or rejection notes.'],
  [Shield, 'Admin', 'Manage people, set priorities and assign work across the team.'],
]
function Header() {
  const [open, set] = useState(false)
  useEffect(() => {
    if (open) document.querySelector('#public-menu a')?.focus()
  }, [open])
  const { user } = useAuth()
  return (
    <header
      className="public-header"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          set(false)
          document.getElementById('menu-open').focus()
        }
      }}
    >
      <div className="wrap between">
        <Logo />
        <nav aria-label="Public" className={open ? 'open' : ''} id="public-menu">
          {links.map(([name, to]) => (
            <a key={to} href={to} onClick={() => set(false)}>
              {name}
            </a>
          ))}
          {!user && (
            <Link className="mobile-link" to="/login">
              Login
            </Link>
          )}
          {!user && (
            <Link className="mobile-link" to="/signup">
              Get Started
            </Link>
          )}
        </nav>
        <div className="row">
          <Theme />
          {!user && (
            <Link className="login-link" to="/login">
              Login
            </Link>
          )}
          <Link className="btn primary" to={user ? routes[user.role] : '/signup'}>
            {user ? 'Dashboard' : 'Get Started'}
            <ArrowRight />
          </Link>
          <button
            id="menu-open"
            className="icon burger"
            aria-label="Navigation menu"
            aria-controls="public-menu"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
const samples = [
  [Laptop, 'VPN setup', 'PROCESSING'],
  [Printer, 'Printer setup', 'PENDING'],
  [Monitor, 'Software installation', 'COMPLETED'],
]
function Preview() {
  return (
    <figure className="preview" aria-label="Sample User dashboard with three recent requests">
      <div className="orbit" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="screen" aria-hidden="true">
        <div className="chrome">
          <i />
          <i />
          <i />
          <span>
            <LockKeyhole /> {brand.name} / Workspace
          </span>
        </div>
        <div className="mini-body">
          <div className="rail">
            <img src={brand.logo} alt="" width="28" height="28" />
            <LayoutDashboard />
            <Inbox />
            <Clock3 />
            <b>AM</b>
          </div>
          <div className="mini-main">
            <div className="between">
              <strong>My requests</strong>
              <span className="fake-btn">
                <Plus /> New request
              </span>
            </div>
            <div className="mini-metrics">
              {[
                [Layers, 'Total requests', 5],
                [Clock3, 'Processing', 1],
                [CircleCheck, 'Completed', 2],
              ].map(([Icon, t, n]) => (
                <div key={t}>
                  <span>
                    <Icon />
                    {t}
                  </span>
                  <b>{n}</b>
                </div>
              ))}
            </div>
            <b>Recent requests</b>
            <div className="mini-list">
              {samples.map(([Icon, title, status], i) => (
                <div key={title}>
                  <Icon />
                  <span>
                    {title}
                    <small>REQ-{1042 - i}</small>
                  </span>
                  <Badge status={status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <figcaption>
        <span>
          <Check />
        </span>
        <div>
          <strong>Request completed</strong>
          <small>REQ-1039 · Hardware repair</small>
        </div>
      </figcaption>
    </figure>
  )
}
function DemoCard() {
  const notify = useToast(),
    { user } = useAuth()
  const [failed, set] = useState(false)
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value)
      notify('Copied to clipboard')
    } catch {
      set(true)
    }
  }
  return (
    <section id="demo" className="wrap block">
      <div className="demo-panel">
        <div>
          <span className="eyebrow">Live demo · User role</span>
          <h2>Take the desk for a spin.</h2>
          <p>
            Submit a request or print a job card in your own 15-minute workspace. The records are
            fictional. Please use sample details only.
          </p>
          {user && <p>Sign out to start a separate demo session.</p>}
        </div>
        <div className="credential card">
          {Object.entries(demo).map(([key, value]) => (
            <div className="between" key={key}>
              <div>
                <small>Demo {key}</small>
                <code>{value}</code>
              </div>
              <button
                className="icon"
                title={'Copy ' + key}
                aria-label={'Copy demo ' + key}
                onClick={() => copy(value)}
              >
                <Copy />
              </button>
            </div>
          ))}
          {failed && <p role="alert">Select and copy the text above.</p>}
          <DemoButton />
        </div>
      </div>
    </section>
  )
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>{brand.tagline}</p>
            <p>{brand.description}</p>
          </div>
          <div>
            <strong>Explore</strong>
            {links.map(([name, to]) => (
              <a key={to} href={to}>
                {name}
              </a>
            ))}
            <Link to="/login">Login</Link>
            <Link to="/signup">Register</Link>
          </div>
          <div>
            <strong>Developed and designed by {brand.developer}.</strong>
            <p>Software Developer | Full Stack Development | Java &amp; Spring Boot</p>
            <p>
              Built as a full-stack IT service management platform to simplify digital service requests,
              streamline operational workflows, and demonstrate modern software engineering practices.
            </p>
            <div className="row">
              {Object.entries(brand.links)
                .filter(([, url]) => url)
                .map(([label, url]) => (
                  <a href={url} key={label}>
                    {label} ↗
                  </a>
                ))}
            </div>
          </div>
        </div>
        <div className="copyright between">
          <span>
            © {new Date().getFullYear()} {brand.name}. Developed by {brand.developer}.
          </span>
          <span>React · Spring Boot · MongoDB · Render</span>
        </div>
      </div>
    </footer>
  )
}
export default function Landing() {
  const { user } = useAuth()
  return (
    <div className="public" id="home">
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-inner">
            <div className="pitch">
              <div className="eyebrow">
                <span className="dash" />
                IT service management
              </div>
              <h1>
                IT requests,
                <br />
                <em>simplified.</em>
              </h1>
              <p>
                From the first report to the final fix. Submit, assign and track IT service requests in
                one shared workspace.
              </p>
              <div className="actions">
                <DemoButton />
                <a href="#features" className="btn secondary">
                  Explore Features
                  <ChevronRight />
                </a>
              </div>
              {!user && (
                <div className="fine">
                  <ShieldCheck />
                  No sign-up required for the demo
                </div>
              )}
            </div>
            <Preview />
          </div>
        </section>
        <div className="stack">
          <div className="wrap">
            <span>Built with</span>
            {['React', 'Spring Boot', 'MongoDB', 'Spring Security', 'Docker', 'GitHub'].map((name) => (
              <div key={name}>
                <img
                  loading="lazy"
                  width="26"
                  height="26"
                  src={'/tech/' + name.toLowerCase().replace(' ', '') + '.svg'}
                  alt=""
                />
                {name}
              </div>
            ))}
          </div>
        </div>
        <section className="wrap block" id="features">
          <div className="eyebrow">Features</div>
          <h2>One place for every request.</h2>
          <div className="features">
            {features.map(([Icon, title, text]) => (
              <article key={title}>
                <span className="tile">
                  <Icon />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="workflow" id="workflow">
          <div className="wrap block">
            <div className="eyebrow">How it works</div>
            <h2>From report to resolution.</h2>
            <ol>
              {workflow.map((step, i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="wrap block" id="about">
          <div className="eyebrow">About {brand.name}</div>
          <h2>Three roles. One service desk.</h2>
          <div className="roles">
            {roles.map(([Icon, role, description]) => (
              <article className="card" key={role}>
                <Icon />
                <h3>{role}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <DemoCard />
        <section className="final wrap">
          <h2>Ready to get started?</h2>
          <div className="actions">
            <DemoButton />
            {!user && (
              <>
                <Link className="btn secondary" to="/signup">
                  Create an Account
                </Link>
                <Link to="/login">Login</Link>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
