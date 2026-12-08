import type { FormEvent } from 'react'
import { api } from '../api'
import { CategoryIcon } from '../Media'
import type { Nomination } from '../types'
import { Notice } from '../ui'
import { useAction } from '../useAction'
import { iconStatuses } from './iconStatuses'

export function IconEditor({
  nomination,
  editable,
  refresh,
}: {
  nomination: Nomination
  editable: boolean
  refresh: () => void
}) {
  const action = useAction()
  const endpoint = `/api/admin/nominations/${nomination.id}/icon`
  const status = nomination.icon_status
  const generating = status === 'queued' || status === 'running'

  function iconAction(kind: 'generate' | 'approve') {
    void action.run(async () => {
      await api(`${endpoint}/${kind}`, { method: 'POST' })
      refresh()
    })
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    void action.run(async () => {
      await api(endpoint, { method: 'PUT', body })
      form.reset()
      refresh()
    })
  }

  return (
    <details>
      <summary>
        Иконка номинации{status ? ` · ${iconStatuses[status]}` : ''}
      </summary>
      {nomination.generated_icon_url && (
        <div className="section-title">
          <CategoryIcon url={nomination.generated_icon_url} />
          {editable && (
            <button
              className="button"
              disabled={action.busy}
              onClick={() => iconAction('approve')}
            >
              Использовать иконку
            </button>
          )}
        </div>
      )}
      {editable && (
        <div className="stack">
          <button
            className="button button--light"
            disabled={action.busy || generating}
            onClick={() => iconAction('generate')}
          >
            Сгенерировать заново
          </button>
          <form className="form" onSubmit={upload}>
            <label>
              Своя иконка
              <input
                type="file"
                name="file"
                accept="image/jpeg,image/png,image/webp"
                required
              />
            </label>
            <button className="button button--light" disabled={action.busy}>
              Загрузить иконку
            </button>
          </form>
        </div>
      )}
      {action.error && <Notice error>{action.error}</Notice>}
    </details>
  )
}
