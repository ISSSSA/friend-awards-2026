import { Link, useSearchParams } from 'react-router-dom'
import { messageFor } from './api'
import { useSite } from './SiteContext'
import { Notice, TelegramLoginLabel } from './ui'

export function Login() {
  const { season } = useSite()
  const [params] = useSearchParams()
  const requested = params.get('next') ?? '/nominations'
  const next = /^\/(?:nominations(?:\/\d+)?)?$/.test(requested)
    ? requested
    : '/nominations'
  const invite = params.get('invite') ?? ''
  const error = params.has('error') ? messageFor(params.get('error') ?? '') : ''
  const telegram = new URLSearchParams({ next, ...(invite ? { invite } : {}) })

  return (
    <main className="page page--narrow">
      <section className="panel login">
        <h1>Вход на премию</h1>
        <p className="muted">Войдите через Telegram, чтобы проголосовать.</p>
        {(error || season.error) && (
          <Notice error retry={season.error ? season.refresh : undefined}>
            {error || season.error}
          </Notice>
        )}
        {!season.data && !season.error && <Notice>Загружаем настройки…</Notice>}
        {season.data?.telegram ? (
          <a
            className="button button--light button--telegram"
            href={`/api/auth/telegram?${telegram}`}
          >
            <TelegramLoginLabel />
          </a>
        ) : (
          season.data && (
            <>
              <button
                type="button"
                className="button button--light button--telegram"
                disabled
              >
                <TelegramLoginLabel />
              </button>
              <Notice>Организатор ещё настраивает вход через Telegram</Notice>
            </>
          )
        )}
        <div className="actions">
          <Link
            className="button button--light"
            to={next.startsWith('/nominations') ? next : '/nominations'}
          >
            К номинациям
          </Link>
          <Link className="button button--light" to="/admin/login">
            Вход для организатора
          </Link>
        </div>
      </section>
    </main>
  )
}
