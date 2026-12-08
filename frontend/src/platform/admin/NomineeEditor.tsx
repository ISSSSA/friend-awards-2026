import { useId, type FormEvent } from 'react'
import { api } from '../api'
import { NomineeMedia } from '../Media'
import type { Nominee } from '../types'
import { Notice } from '../ui'
import { useAction } from '../useAction'

export function NomineeEditor({
  nominee,
  nominationId,
  editable,
  refresh,
}: {
  nominee?: Nominee
  nominationId: number
  editable: boolean
  refresh: () => void
}) {
  const action = useAction()
  const mediaHint = useId()
  const endpoint = nominee
    ? `/api/admin/nominees/${nominee.id}`
    : `/api/admin/nominations/${nominationId}/nominees`

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    const file = body.get('file')
    if (file instanceof File && !file.size) body.delete('file')
    void action.run(async () => {
      await api(endpoint, { method: nominee ? 'PUT' : 'POST', body })
      if (!nominee) form.reset()
      refresh()
    })
  }

  function remove() {
    if (!window.confirm(`Удалить претендента «${nominee?.title}»?`)) return
    void action.run(async () => {
      await api(endpoint, { method: 'DELETE' })
      refresh()
    })
  }

  const form = (
    <form className="form" onSubmit={save}>
      <fieldset className="form" disabled={action.busy}>
        <label>
          Название претендента
          <input
            name="title"
            defaultValue={nominee?.title}
            required
            maxLength={100}
          />
        </label>
        <label>
          Подпись
          <textarea
            name="description"
            defaultValue={nominee?.description}
            rows={2}
            maxLength={1000}
          />
        </label>
        <label>
          Порядок показа
          <input
            type="number"
            name="position"
            min={0}
            max={999}
            defaultValue={nominee?.position ?? 0}
            required
          />
        </label>
        <label>
          {nominee ? 'Заменить фото или ролик' : 'Фото или ролик'}
          <input
            required={!nominee}
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            aria-describedby={mediaHint}
          />
        </label>
        <small className="form-hint" id={mediaHint}>
          До 50 МБ. Для роликов сохраняются первые 45 секунд.
        </small>
      </fieldset>
      <div className="actions">
        <button className="button" disabled={action.busy}>
          {action.busy
            ? 'Обрабатываем…'
            : nominee
              ? 'Сохранить претендента'
              : 'Добавить претендента'}
        </button>
        {nominee && (
          <button
            type="button"
            className="button button--danger"
            disabled={action.busy}
            onClick={remove}
          >
            Удалить
          </button>
        )}
      </div>
      {action.error && <Notice error>{action.error}</Notice>}
    </form>
  )

  if (!nominee) return form
  return (
    <article className="admin-nominee">
      <NomineeMedia nominee={nominee} />
      <h4>{nominee.title}</h4>
      {nominee.description && <p>{nominee.description}</p>}
      {editable && (
        <details>
          <summary>Редактировать претендента</summary>
          {form}
        </details>
      )}
    </article>
  )
}
