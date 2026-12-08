import { useState, type FormEvent } from 'react'
import { api, json } from '../api'
import { CategoryIcon } from '../Media'
import type { Nomination } from '../types'
import { Empty, Notice } from '../ui'
import { FrameEditor } from './FrameEditor'
import { NomineeEditor } from './NomineeEditor'
import { IconEditor } from './IconEditor'
import { useAction } from '../useAction'
import { iconStatuses } from './iconStatuses'
import './nomination-admin.css'

type Props = {
  nominations: Nomination[]
  editable: boolean
  refresh: () => void
}

export function NominationAdmin({ nominations, editable, refresh }: Props) {
  return (
    <div className="stack">
      {editable ? (
        <section className="panel">
          <h2>Новая номинация</h2>
          <NominationForm refresh={refresh} />
        </section>
      ) : (
        <Notice>Состав премии зафиксирован после открытия голосования.</Notice>
      )}
      {nominations.length ? (
        nominations.map((nomination) => (
          <NominationEditor
            key={nomination.id}
            nomination={nomination}
            editable={editable}
            refresh={refresh}
          />
        ))
      ) : (
        <section className="panel">
          <Empty>Номинаций пока нет.</Empty>
        </section>
      )}
    </div>
  )
}

function NominationForm({
  nomination,
  refresh,
}: {
  nomination?: Nomination
  refresh: () => void
}) {
  const action = useAction()
  const quote = useAction()
  const [title, setTitle] = useState(nomination?.title ?? '')
  const [description, setDescription] = useState(nomination?.description ?? '')
  const busy = action.busy || quote.busy

  function generateQuote() {
    const topic = title.trim()
    if (!topic || busy) return
    void quote.run(async () => {
      const generated = await api<{ description: string }>(
        '/api/admin/nominations/quote',
        json('POST', { title: topic }),
      )
      setDescription(generated.description)
    })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const details = {
      title: fields.get('title'),
      description: fields.get('description'),
      icon_subject: fields.get('icon_subject'),
      position: Number(fields.get('position')),
    }
    void action.run(async () => {
      const suffix = nomination ? `/${nomination.id}` : ''
      await api(
        `/api/admin/nominations${suffix}`,
        json(nomination ? 'PUT' : 'POST', details),
      )
      if (!nomination) {
        form.reset()
        setTitle('')
        setDescription('')
        quote.clearError()
      }
      refresh()
    })
  }

  return (
    <form className="form" onSubmit={save}>
      <fieldset className="form" disabled={busy}>
        <label>
          Название
          <input
            name="title"
            defaultValue={nomination?.title}
            value={nomination ? undefined : title}
            onChange={(event) => {
              setTitle(event.target.value)
              quote.clearError()
            }}
            required
            maxLength={100}
          />
        </label>
        <label>
          Описание
          <textarea
            name="description"
            rows={2}
            defaultValue={nomination?.description}
            value={nomination ? undefined : description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={1000}
          />
        </label>
        {!nomination && (
          <button
            type="button"
            className="button button--light"
            disabled={!title.trim()}
            onClick={generateQuote}
          >
            {quote.busy
              ? 'Придумываем цитату…'
              : description.trim()
                ? 'Заменить цитатой'
                : 'Придумать цитату'}
          </button>
        )}
        <div className="form-row">
          <label>
            Что изобразить на иконке
            <input
              name="icon_subject"
              defaultValue={nomination?.icon_subject}
              maxLength={200}
              placeholder="Например, стеклянный компас"
            />
          </label>
          <label>
            Порядок показа
            <input
              name="position"
              type="number"
              min={0}
              max={999}
              defaultValue={nomination?.position ?? 0}
              required
            />
          </label>
        </div>
      </fieldset>
      <button className="button" disabled={busy}>
        {action.busy
          ? 'Сохраняем…'
          : nomination
            ? 'Сохранить номинацию'
            : 'Создать номинацию'}
      </button>
      {action.error && <Notice error>{action.error}</Notice>}
      {quote.error && <Notice error>{quote.error}</Notice>}
    </form>
  )
}

function NominationEditor({
  nomination,
  editable,
  refresh,
}: {
  nomination: Nomination
  editable: boolean
  refresh: () => void
}) {
  const action = useAction()
  const iconStatus = nomination.icon_status

  function remove() {
    if (
      !window.confirm(
        `Удалить номинацию «${nomination.title}» вместе с претендентами?`,
      )
    )
      return
    void action.run(async () => {
      await api(`/api/admin/nominations/${nomination.id}`, { method: 'DELETE' })
      refresh()
    })
  }

  return (
    <details className="panel admin-nomination">
      <summary className="admin-nomination__summary">
        <h2 className="admin-nomination__heading">
          <CategoryIcon url={nomination.icon_url} />
          <span>
            {nomination.title}
            {iconStatus && iconStatus !== 'ready' && (
              <span className="admin-nomination__status">
                {iconStatuses[iconStatus]}
              </span>
            )}
          </span>
        </h2>
      </summary>
      <div className="stack admin-nomination__body">
        {nomination.description && (
          <p className="admin-nomination__description">
            {nomination.description}
          </p>
        )}
        {editable && (
          <details>
            <summary>Настройки номинации</summary>
            <NominationForm nomination={nomination} refresh={refresh} />
            <button
              type="button"
              className="button button--danger"
              disabled={action.busy}
              onClick={remove}
            >
              Удалить номинацию
            </button>
            {action.error && <Notice error>{action.error}</Notice>}
          </details>
        )}
        <IconEditor
          nomination={nomination}
          editable={editable}
          refresh={refresh}
        />
        <FrameEditor nomination={nomination} refresh={refresh} />
        <h3>Претенденты</h3>
        {nomination.nominees.length ? (
          <div className="admin-nominees">
            {nomination.nominees.map((nominee) => (
              <NomineeEditor
                key={nominee.id}
                nominee={nominee}
                nominationId={nomination.id}
                editable={editable}
                refresh={refresh}
              />
            ))}
          </div>
        ) : (
          <Empty>Претенденты ещё не добавлены.</Empty>
        )}
        {editable && (
          <details>
            <summary>Добавить претендента</summary>
            <NomineeEditor
              nominationId={nomination.id}
              editable
              refresh={refresh}
            />
          </details>
        )}
      </div>
    </details>
  )
}
