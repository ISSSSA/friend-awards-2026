import { useState, type FormEvent } from 'react'
import { api } from '../api'
import { bonusShortcut, bonusTrackUrl } from '../music/tracks'
import { Notice } from '../ui'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

type BonusTrack = { title: string; version: string }

const endpoint = '/api/admin/music'
const audioFormats = '.mp3,.wav,.ogg,.opus,.m4a,.flac'

export function AdminMusic() {
  const resource = useResource<BonusTrack | null>(endpoint)
  const action = useAction()
  const [message, setMessage] = useState('')

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    setMessage('')
    void action.run(async () => {
      const saved = await api<BonusTrack>(endpoint, { method: 'PUT', body })
      resource.update(saved)
      form.reset()
      setMessage('Трек сохранён.')
    })
  }

  function remove() {
    setMessage('')
    void action.run(async () => {
      await api(endpoint, { method: 'DELETE' })
      resource.update(null)
      setMessage('Трек удалён.')
    })
  }

  const track = resource.data

  return (
    <section className="panel stack bonus-track-admin">
      <h2>Секретный трек</h2>
      <p>
        На главной и в номинациях трек запускается по сочетанию{' '}
        <kbd>{bonusShortcut}</kbd>.
      </p>
      {resource.error && (
        <Notice error retry={resource.refresh}>
          {resource.error}
        </Notice>
      )}
      {track === undefined && !resource.error && (
        <Notice>Загружаем настройки…</Notice>
      )}
      {track && (
        <div className="stack">
          <strong>{track.title}</strong>
          <audio
            key={track.version}
            controls
            preload="none"
            src={`${bonusTrackUrl}?v=${track.version}`}
            aria-label={`Прослушать ${track.title}`}
          />
        </div>
      )}
      <form className="form stack" onSubmit={upload}>
        <label>
          Название трека
          <input name="title" type="text" maxLength={100} required />
        </label>
        <label>
          Аудиофайл
          <input
            name="file"
            type="file"
            accept={audioFormats}
            aria-describedby="bonus-track-formats"
            required
          />
        </label>
        <p id="bonus-track-formats" className="form-hint">
          MP3, WAV, OGG, OPUS, M4A или FLAC до 50 МБ.
        </p>
        <div className="actions">
          <button type="submit" className="button" disabled={action.busy}>
            {track ? 'Заменить трек' : 'Загрузить трек'}
          </button>
          {track && (
            <button
              type="button"
              className="button button--danger"
              disabled={action.busy}
              onClick={remove}
            >
              Удалить трек
            </button>
          )}
        </div>
      </form>
      {action.error && <Notice error>{action.error}</Notice>}
      {message && <Notice>{message}</Notice>}
    </section>
  )
}
