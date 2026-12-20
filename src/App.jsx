import { lazy, Suspense, useEffect, Component } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { brand, routes, titles } from './config/brand'
import { Loading, Logo, Theme, Providers } from './components/UI'
import Landing from './pages/Landing'
const Auth = lazy(() => import('./pages/Auth'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const JobForm = lazy(() => import('./pages/JobForm'))
const Shell = lazy(() => import('./components/Shell'))
function ErrorPage({ code = '404', message = 'Page not found' }) {
  const { user } = useAuth()
  return (
    <main className="loading" id="main">
      <Logo />
      <Theme />
      <strong className="eyebrow">{code}</strong>
      <h1>{message}</h1>
      <a className="btn primary" href={user ? routes[user.role] : '/'}>
        {user ? 'Return to dashboard' : 'Go home'}
      </a>
    </main>
  )
}
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <ErrorPage code="Something went wrong" message="Unable to display this page" />
    ) : (
      this.props.children
    )
  }
}
function Private({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate replace to="/login" />
  if (role !== user.role) return <ErrorPage code="403" message="Your role cannot access this page" />
  return <Shell>{children}</Shell>
}
function Pages() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = brand.name + ' | ' + (titles[pathname] || 'Page not found')
    let robots = document.querySelector('meta[name=robots]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.appendChild(robots)
    }
    const discoverable = ['/', '/login', '/signup'].includes(pathname)
    robots.content = discoverable ? 'index,follow' : 'noindex,nofollow'
    document.querySelector('link[rel=canonical]').href = brand.site + (discoverable ? pathname : '/')
    document.querySelector('meta[name=description]').content =
      pathname === '/login'
        ? 'Sign in to your DeskRelay user, officer or administrator workspace.'
        : pathname === '/signup'
          ? 'Register for DeskRelay to submit and follow IT service requests.'
          : brand.description
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <Boundary key={pathname}>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          {['login', 'signup', 'forgot-password', 'reset-password'].map((page) => (
            <Route key={page} path={'/' + page} element={<Auth page={page} />} />
          ))}
          {Object.entries(routes).map(([role, url]) => (
            <Route
              key={role}
              path={url}
              element={
                <Private role={role}>
                  <Dashboard />
                </Private>
              }
            />
          ))}
          <Route
            path="/user/jobs/new"
            element={
              <Private role="USER">
                <JobForm />
              </Private>
            }
          />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </Suspense>
    </Boundary>
  )
}
export default function App() {
  return (
    <Providers>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Pages />
    </Providers>
  )
}
