import { useState, type FormEvent } from 'react'
import { api, json } from '../api'
import type { Invite } from '../types'
import { Empty, Notice } from '../ui'
import { useResource } from '../useResource'
import { useAction } from '../useAction'

export function Invites() {
  const resource = useResource<Invite[]>('/api/admin/invitations')
  const action = useAction()
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const label = new FormData(form).get('label')
    void action.run(async () => {
      const created = await api<Invite>(
        '/api/admin/invitations',
        json('POST', { label }),
      )
      setLink(created.url ?? '')
      setCopied(false)
      form.reset()
      resource.refresh()
    })
  }

  function revoke(invite: Invite) {
    if (!window.confirm(`Отозвать приглашение «${invite.label}»?`)) return
    void action.run(async () => {
      await api(`/api/admin/invitations/${invite.id}`, { method: 'DELETE' })
      resource.refresh()
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      document.querySelector<HTMLInputElement>('#invitation-link')?.select()
    }
  }

  return (
    <section className="panel stack">
      <h2>Приглашения</h2>
      <p>
        В списке видно, по каким ссылкам уже вошли. Для голосования достаточно
        входа через Telegram.
      </p>
      <form className="form" onSubmit={add}>
        <label>
          Для кого
          <input name="label" required maxLength={120} />
        </label>
        <button className="button" disabled={action.busy}>
          Создать приглашение
        </button>
      </form>
      {link && (
        <div className="form">
          <label htmlFor="invitation-link">Ссылка для участника</label>
          <input id="invitation-link" readOnly value={link} />
          <button
            className="button button--light"
            type="button"
            onClick={() => void copy()}
          >
            {copied ? 'Скопировано' : 'Скопировать'}
          </button>
        </div>
      )}
      {action.error && <Notice error>{action.error}</Notice>}
      {resource.error && (
        <Notice error retry={resource.refresh}>
          {resource.error}
        </Notice>
      )}
      {resource.data ? (
        resource.data.length ? (
          <ul className="admin-list">
            {resource.data.map((invite) => (
              <li key={invite.id}>
                <span>
                  <strong>{invite.label}</strong>
                  <br />
                  {invite.revoked
                    ? 'Отозвано'
                    : invite.claimed_at
                      ? 'Привязано'
                      : 'Ожидает входа'}
                </span>
                {!invite.revoked && (
                  <button
                    className="button button--light"
                    disabled={action.busy}
                    onClick={() => revoke(invite)}
                  >
                    Отозвать
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Приглашений пока нет.</Empty>
        )
      ) : (
        !resource.error && <Notice>Загружаем приглашения…</Notice>
      )}
    </section>
  )
}
