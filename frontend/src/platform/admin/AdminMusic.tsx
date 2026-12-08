import { useState, type FormEvent } from 'react'
import { api } from '../api'
import {
  bonusSequenceLabel,
  bonusShortcut,
  bonusTrackUrl,
  type BonusTrack,
} from '../music/bonusTracks'
import { Notice } from '../ui'
import { useAction } from '../useAction'
import { useResource } from '../useResource'

const endpoint = '/api/admin/music/tracks'
const audioFormats = '.mp3,.wav,.ogg,.opus,.m4a,.flac'

export function AdminMusic() {
  const resource = useResource<BonusTrack[]>(endpoint)
  const action = useAction()
  const [message, setMessage] = useState('')

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    setMessage('')
    void action.run(async () => {
      const saved = await api<BonusTrack>(endpoint, { method: 'POST', body })
      resource.update([...(resource.data ?? []), saved])
      form.reset()
      setMessage('Трек сохранён.')
    })
  }

  function remove(track: BonusTrack) {
    if (!window.confirm(`Удалить трек «${track.title}»?`)) return
    setMessage('')
    void action.run(async () => {
      await api(`${endpoint}/${track.version}`, { method: 'DELETE' })
      resource.update(
        (resource.data ?? []).filter(
          ({ version }) => version !== track.version,
        ),
      )
      setMessage('Трек удалён.')
    })
  }

  const tracks = resource.data

  return (
    <section className="panel stack bonus-track-admin">
      <h2>Секретный плейлист</h2>
      <p>
        На главной и в номинациях дважды нажмите «Предыдущий трек», затем дважды
        «Следующий трек» (<kbd>{bonusSequenceLabel}</kbd>). С клавиатуры
        плейлист открывается по <kbd>{bonusShortcut}</kbd>.
      </p>
      {resource.error && (
        <Notice error retry={resource.refresh}>
          {resource.error}
        </Notice>
      )}
      {tracks === undefined && !resource.error && (
        <Notice>Загружаем треки…</Notice>
      )}
      {tracks?.length === 0 && (
        <p className="muted">Добавьте первый трек в секретный плейлист.</p>
      )}
      {tracks?.map((track) => (
        <div className="stack" key={track.version}>
          <strong>{track.title}</strong>
          <audio
            controls
            preload="none"
            src={bonusTrackUrl(track.version)}
            aria-label={`Прослушать ${track.title}`}
          />
          <div className="actions">
            <button
              type="button"
              className="button button--danger"
              aria-label={`Удалить трек «${track.title}»`}
              disabled={action.busy}
              onClick={() => remove(track)}
            >
              Удалить трек
            </button>
          </div>
        </div>
      ))}
      <form className="form stack" onSubmit={upload}>
        <label>
          Название трека
          <input
            name="title"
            type="text"
            autoComplete="off"
            maxLength={100}
            required
          />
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
            Загрузить трек
          </button>
        </div>
      </form>
      {action.error && <Notice error>{action.error}</Notice>}
      {message && <Notice>{message}</Notice>}
    </section>
  )
}
