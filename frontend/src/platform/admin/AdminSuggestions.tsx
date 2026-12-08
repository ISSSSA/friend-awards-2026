import { useState } from 'react'
import { formatDate } from '../eventTime'
import type { SuggestionsPage } from '../types'
import { Empty, Notice } from '../ui'
import { useResource } from '../useResource'

export function AdminSuggestions({ timezone }: { timezone: string }) {
  const [pages, setPages] = useState<number[]>([])
  const before = pages.at(-1)
  const resource = useResource<SuggestionsPage>(
    before
      ? `/api/admin/nomination-suggestions?before=${before}`
      : '/api/admin/nomination-suggestions',
    before ? 0 : 15000,
  )
  const next = resource.data?.next_before

  return (
    <section className="panel stack">
      <h2>Предложения номинаций</h2>
      {resource.error && (
        <Notice error retry={resource.refresh}>
          {resource.error}
        </Notice>
      )}
      {resource.data ? (
        resource.data.items.length ? (
          <ul className="suggestion-list stack">
            {resource.data.items.map((suggestion) => (
              <li key={suggestion.id}>
                <div className="suggestion-list__meta">
                  <strong>{suggestion.author}</strong>
                  <time className="muted" dateTime={suggestion.created_at}>
                    {formatDate(suggestion.created_at, timezone)}
                  </time>
                </div>
                <p>{suggestion.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Предложений пока нет</Empty>
        )
      ) : (
        !resource.error && <Notice>Загружаем предложения…</Notice>
      )}
      {Boolean(before || next) && (
        <div className="actions">
          {before && (
            <button
              type="button"
              className="button button--light"
              onClick={() => setPages((history) => history.slice(0, -1))}
            >
              Новее
            </button>
          )}
          {next && (
            <button
              type="button"
              className="button button--light"
              onClick={() => setPages((history) => [...history, next])}
            >
              Старее
            </button>
          )}
        </div>
      )}
    </section>
  )
}
