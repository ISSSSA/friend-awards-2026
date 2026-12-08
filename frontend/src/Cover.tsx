import { Link } from 'react-router-dom'
import { useSite } from './platform/SiteContext'
import { ScheduleLine } from './platform/ui'
import { VotingCountdown } from './platform/VotingCountdown'
import { CoverGlobe } from './scene/CoverGlobe'

function Cover() {
  const { season } = useSite()
  const event = season.data

  return (
    <main className="cover">
      <section className="cover__intro">
        <p className="cover__category">Дружеская премия</p>
        <h1 className="cover__title">
          {event && event.title !== 'Культ ежа еблана Awards' ? (
            <span>{event.title}</span>
          ) : (
            <>
              <span>Культ ежа</span> <span>еблана</span>{' '}
              <span className="cover__awards">Awards</span>
            </>
          )}
        </h1>
        <p className="cover__description">
          Выбираем моменты года, которые ещё долго будем вспоминать в чате.
        </p>
        <div className="cover__actions">
          <Link
            className="button"
            to={event?.state === 'published' ? '/results' : '/nominations'}
          >
            {event?.state === 'published' ? 'Смотреть итоги' : 'К номинациям'}
          </Link>
          {event && event.state !== 'voting' && <ScheduleLine season={event} />}
        </div>
        <VotingCountdown />
      </section>

      <CoverGlobe />
    </main>
  )
}

export default Cover
