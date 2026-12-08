import { useId, useState, type FormEvent } from 'react'
import { api, json } from './api'
import { Notice } from './ui'
import { useAction } from './useAction'

export function SuggestionForm() {
  const action = useAction()
  const hintId = useId()
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const suggestion = text.trim()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!suggestion) return
    void action.run(async () => {
      await api(
        '/api/nomination-suggestions',
        json('POST', { text: suggestion }),
      )
      setText('')
      setSent(true)
    })
  }

  return (
    <details className="suggestion-form">
      <summary>Предложить номинацию</summary>
      <form className="form" onSubmit={submit}>
        <label>
          Название и идея номинации
          <textarea
            name="text"
            autoComplete="off"
            rows={3}
            maxLength={500}
            required
            value={text}
            disabled={action.busy}
            aria-describedby={hintId}
            onChange={(event) => {
              setText(event.target.value)
              setSent(false)
            }}
          />
        </label>
        <span className="muted" id={hintId}>
          До 500 символов. Предложение увидит организатор.
        </span>
        <button
          className="button"
          type="submit"
          disabled={action.busy || !suggestion}
        >
          {action.busy ? 'Отправляем…' : 'Отправить предложение'}
        </button>
        {action.error && <Notice error>{action.error}</Notice>}
        {sent && <Notice>Предложение отправлено</Notice>}
      </form>
    </details>
  )
}
