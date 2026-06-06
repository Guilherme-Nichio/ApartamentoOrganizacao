import { percent } from '../lib/format'

export default function ProgressBar({ saved, goal, showPct = true, label }) {
  const pct = percent(saved, goal)
  const done = pct >= 100
  return (
    <div>
      {(showPct || label) && (
        <div className="bar-row">
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>{label}</span>
          {showPct && <span className="bar-pct" style={{ color: done ? 'var(--ink)' : 'var(--gold-deep)' }}>{pct}%</span>}
        </div>
      )}
      <div className={`bar${done ? ' done' : ''}`}>
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
