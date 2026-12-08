import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorText, json } from './api'
import { NomineeMedia } from './Media'
import { NominationFrame } from './NominationFrame'
import { useSite } from './SiteContext'
import type { Nomination, Season } from './types'
import { Empty, Notice, ScheduleLine, TelegramLoginLabel } from './ui'
import { VotingCountdown } from './VotingCountdown'

export function VoteDetail({
  nomination,
  next,
  season,
  onUpdate,
}: {
  nomination: Nomination
  next?: Nomination
  season: Season
  onUpdate: () => void
}) {
  const { session } = useSite()
  const [picked, setPicked] = useState(nomination.vote)
  const [saved, setSaved] = useState(nomination.vote)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const open = season.state === 'voting'
  const canVote = open && session.data?.user?.can_vote === true

  async function saveVote(event: React.FormEvent) {
    event.preventDefault()
    if (busy || picked === null || picked === saved || !canVote) return
    setBusy(true)
    setError('')
    try {
      const result = await api<{ nominee_id: number }>(
        `/api/nominations/${nomination.id}/vote`,
        json('PUT', { nominee_id: picked }),
      )
      setSaved(result.nominee_id)
    } catch (error) {
      setError(errorText(error))
      session.refresh()
    } finally {
      setBusy(false)
      onUpdate()
    }
  }

  return (
    <main className="page nomination-detail">
      <Link className="button button--light back-link" to="/nominations">
        Все номинации
      </Link>
      <header className="panel nomination-detail__heading">
        <NominationFrame icon={nomination.icon_url} frame={nomination.frame} />
        <div className="nomination-detail__copy">
          <h1>{nomination.title}</h1>
          {nomination.description && <p>{nomination.description}</p>}
        </div>
      </header>
      {!open && (
        <Notice>
          <ScheduleLine season={season} />
        </Notice>
      )}
      <VotingCountdown />
      <form onSubmit={saveVote}>
        <fieldset className="vote-fieldset" disabled={busy}>
          <legend className="visually-hidden">Претенденты</legend>
          <div className="nominee-grid">
            {nomination.nominees.map((nominee) => (
              <article
                className={`panel nominee-card${picked === nominee.id ? ' nominee-card--picked' : ''}`}
                key={nominee.id}
              >
                <NomineeMedia nominee={nominee} />
                <div className="nominee-card__text">
                  <h2>{nominee.title}</h2>
                  {nominee.description && <p>{nominee.description}</p>}
                  {canVote ? (
                    <label className="vote-choice">
                      <input
                        type="radio"
                        name="nominee"
                        value={nominee.id}
                        checked={picked === nominee.id}
                        onChange={() => setPicked(nominee.id)}
                      />
                      <span>
                        {saved === nominee.id ? 'Ваш голос' : 'Выбрать'}
                      </span>
                      <span className="visually-hidden">
                        {' '}
                        за {nominee.title}
                      </span>
                    </label>
                  ) : saved === nominee.id ? (
                    <p className="saved-vote">Ваш голос</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </fieldset>
        {!nomination.nominees.length && (
          <section className="panel">
            <Empty>Претенденты ещё не добавлены.</Empty>
          </section>
        )}
        {error && <Notice error>{error}</Notice>}
        <div className="actions vote-actions">
          {canVote && (
            <button
              type="submit"
              className="button"
              disabled={busy || picked === null || picked === saved}
            >
              {busy ? 'Сохраняем…' : 'Сохранить голос'}
            </button>
          )}
          {open && session.data && !canVote && (
            <Link
              className="button button--light button--telegram"
              to={`/login?next=${encodeURIComponent(`/nominations/${nomination.id}`)}`}
            >
              <TelegramLoginLabel />
            </Link>
          )}
          <Link
            className="button button--light"
            to={next ? `/nominations/${next.id}` : '/nominations'}
          >
            {next ? 'Следующая номинация' : 'К списку номинаций'}
          </Link>
          {saved !== null && (
            <span className="saved-vote" role="status">
              Голос сохранён
            </span>
          )}
        </div>
      </form>
    </main>
  )
}
