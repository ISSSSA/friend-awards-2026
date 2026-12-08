import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSite } from './SiteContext'
import { Notice } from './ui'

export function AdminGate() {
  const { session } = useSite()
  const location = useLocation()
  if (session.error) {
    return (
      <main className="page">
        <Notice error retry={session.refresh}>
          {session.error}
        </Notice>
      </main>
    )
  }
  if (!session.data) {
    return (
      <main className="page">
        <Notice>Проверяем вход…</Notice>
      </main>
    )
  }
  if (!session.data.user?.admin) {
    return (
      <Navigate
        to={`/admin/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    )
  }
  return <Outlet />
}
