import { useState, type FormEvent } from 'react'
import { api, json } from '../api'
import { NominationFrame } from '../NominationFrame'
import {
  defaultNominationFrame,
  type FrameSettings,
  type FrameStyle,
  type Nomination,
} from '../types'
import { Notice } from '../ui'
import { useAction } from '../useAction'
import './frame-editor.css'

const frameStyles: Record<FrameStyle, string> = {
  aqua: 'Лазурь',
  mint: 'Мята',
  pearl: 'Перламутр',
  none: 'Без рамки',
}

export function FrameEditor({
  nomination,
  refresh,
}: {
  nomination: Nomination
  refresh: () => void
}) {
  const action = useAction()
  const [draft, setDraft] = useState<FrameSettings>()
  const [saved, setSaved] = useState(false)
  const frame = draft ?? nomination.frame ?? defaultNominationFrame

  function change(next: FrameSettings) {
    setDraft(next)
    setSaved(false)
    action.clearError()
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaved(false)
    void action.run(async () => {
      await api(
        `/api/admin/nominations/${nomination.id}/frame`,
        json('PUT', frame),
      )
      setSaved(true)
      refresh()
    })
  }

  return (
    <details>
      <summary>Рамка номинации</summary>
      <form className="form" onSubmit={save}>
        <div className="frame-editor">
          <NominationFrame icon={nomination.icon_url} frame={frame} />
          <fieldset className="form" disabled={action.busy}>
            <label>
              Цвет рамки
              <select
                name="frame_style"
                value={frame.style}
                onChange={(event) =>
                  change({ ...frame, style: event.target.value as FrameStyle })
                }
              >
                {Object.entries(frameStyles).map(([style, label]) => (
                  <option value={style} key={style}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="frame-editor__motion">
              <input
                name="follows_cursor"
                type="checkbox"
                checked={frame.follows_cursor && frame.style !== 'none'}
                disabled={frame.style === 'none'}
                onChange={(event) =>
                  change({ ...frame, follows_cursor: event.target.checked })
                }
              />
              Реагировать на курсор
            </label>
          </fieldset>
        </div>
        <button className="button button--light" disabled={action.busy}>
          {action.busy ? 'Сохраняем…' : 'Сохранить рамку'}
        </button>
        {action.error && <Notice error>{action.error}</Notice>}
        {saved && <Notice>Рамка сохранена</Notice>}
      </form>
    </details>
  )
}
