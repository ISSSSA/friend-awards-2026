import { phaseLabel } from '../eventTime'
import { useState, type FormEvent } from 'react'
import { api, json } from '../api'
import type { Season } from '../types'
import { Notice, ScheduleLine } from '../ui'
import { asIso, localInput } from './calendar'
import { useAction } from '../useAction'

export function Schedule({
  season,
  refresh,
}: {
  season: Season
  refresh: () => void
}) {
  const action = useAction()
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(false)
  const editable = season.state === 'draft'

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    void action.run(async () => {
      const timezone = String(fields.get('timezone')).trim()
      let opensAt: string
      let closesAt: string
      try {
        opensAt = asIso(String(fields.get('opens_at')), timezone)
        closesAt = asIso(String(fields.get('closes_at')), timezone)
      } catch {
        throw new Error(
          'Проверьте даты и часовой пояс. Пример часового пояса — Europe/Moscow.',
        )
      }
      await api(
        '/api/admin/season',
        json('PUT', {
          title: fields.get('title'),
          opens_at: opensAt,
          closes_at: closesAt,
          timezone,
        }),
      )
      setMessage('Расписание сохранено.')
      setConfirm(false)
      refresh()
    })
  }

  function schedule() {
    void action.run(async () => {
      await api('/api/admin/season/schedule', { method: 'POST' })
      setMessage('Голосование настроено по сохранённому расписанию.')
      setConfirm(false)
      refresh()
    })
  }

  return (
    <section className="panel stack">
      <div>
        <h2>Расписание</h2>
        <p>
          {phaseLabel[season.state]}. <ScheduleLine season={season} />
        </p>
      </div>
      <form className="form" onSubmit={save}>
        <fieldset disabled={!editable || action.busy} className="form">
          <label>
            Название премии
            <input
              name="title"
              defaultValue={season.title}
              required
              maxLength={120}
            />
          </label>
          <div className="form-row">
            <label>
              Начало
              <input
                type="datetime-local"
                name="opens_at"
                defaultValue={localInput(season.opens_at, season.timezone)}
                required
              />
            </label>
            <label>
              Окончание
              <input
                type="datetime-local"
                name="closes_at"
                defaultValue={localInput(season.closes_at, season.timezone)}
                required
              />
            </label>
            <label>
              Часовой пояс дат
              <input
                name="timezone"
                defaultValue={season.timezone}
                required
                maxLength={80}
              />
            </label>
          </div>
        </fieldset>
        {editable && (
          <button
            className="button button--light"
            type="submit"
            disabled={action.busy}
          >
            Сохранить расписание
          </button>
        )}
      </form>
      {editable && (
        <div className="stack">
          {confirm ? (
            <div className="actions">
              <p>
                Состав номинаций и претендентов зафиксируется. Используем
                сохранённые даты.
              </p>
              <button
                className="button"
                disabled={action.busy}
                onClick={schedule}
              >
                Подтвердить открытие
              </button>
              <button
                className="button button--light"
                onClick={() => setConfirm(false)}
              >
                Отмена
              </button>
            </div>
          ) : (
            <button
              className="button"
              disabled={action.busy}
              onClick={() => setConfirm(true)}
            >
              Открыть голосование по расписанию
            </button>
          )}
        </div>
      )}
      {action.error && <Notice error>{action.error}</Notice>}
      {message && <Notice>{message}</Notice>}
    </section>
  )
}
