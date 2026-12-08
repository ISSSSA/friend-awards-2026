import { CategoryIcon, NomineeMedia } from './Media'
import type { Result } from './types'
import { Empty } from './ui'

export function ResultCards({
  results,
  final,
}: {
  results: Result[]
  final: boolean
}) {
  return (
    <div className="stack">
      {results.map((result) => (
        <article className="panel result-card" key={result.id}>
          <div className="section-title">
            <CategoryIcon url={result.icon_url} />
            <h2>{result.title}</h2>
          </div>
          {final && <Winners winners={result.winners} />}
          <ul className="result-totals" aria-label="Голоса по претендентам">
            {result.totals.map((entry) => (
              <li key={entry.id}>
                <span>
                  {entry.title}
                  {!final &&
                    entry.votes > 0 &&
                    entry.votes === result.totals[0].votes && (
                      <small className="result-leader">Лидирует</small>
                    )}
                </span>
                <strong>{entry.votes}</strong>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

function Winners({ winners }: { winners: Result['winners'] }) {
  if (!winners.length) return <Empty>Без победителя</Empty>
  return (
    <div className="nominee-grid">
      {winners.map((winner) => (
        <div key={winner.id}>
          <NomineeMedia nominee={winner} />
          <h3>{winner.title}</h3>
          {winner.description && <p>{winner.description}</p>}
        </div>
      ))}
    </div>
  )
}
