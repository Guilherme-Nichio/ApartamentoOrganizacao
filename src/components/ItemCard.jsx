import { useNavigate } from 'react-router-dom'
import ProgressBar from './ProgressBar'
import CategoryGlyph from './CategoryGlyph'
import { IconCheck, IconCart, IconFire } from './Icons'
import { brl, itemGoalAmount, percent } from '../lib/format'

export default function ItemCard({ item, saved, promo }) {
  const navigate = useNavigate()
  const goal = itemGoalAmount(item)
  const pct = percent(saved, goal)
  const done = pct >= 100
  const go = () => navigate(`/item/${item.id}`)

  const hasPromo = promo && !done
  const promoPrice = hasPromo ? item.unit_price * (1 - promo.percent / 100) : null

  return (
    <article className="card fade-up">
      <div className="card-img" onClick={go} role="button" tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && go()}
        style={{ cursor: 'pointer' }}>
        {item.image_url
          ? <img src={item.image_url} alt={item.name} loading="lazy" />
          : <CategoryGlyph category={item.category} size={46} />}
        {item.category && <span className="card-tag">{item.category}</span>}
        {done && <span className="badge-done"><IconCheck size={13} /> Completo</span>}
        {hasPromo && <span className="promo-badge"><IconFire size={13} /> -{promo.percent}%</span>}
      </div>

      <div className="card-body">
        <div className="card-name" onClick={go} style={{ cursor: 'pointer' }}>{item.name}</div>
        {item.description && <p className="card-desc">{item.description}</p>}

        <div className="card-price">
          {hasPromo ? (
            <>
              <span className="val price-now">{brl(promoPrice)}</span>
              <span className="price-was">{brl(item.unit_price)}</span>
            </>
          ) : (
            <>
              <span className="val">{brl(item.unit_price)}</span>
              <span className="unit">/ {item.unit}</span>
            </>
          )}
        </div>

        <ProgressBar saved={saved} goal={goal} showPct={false} />
        <div className="card-saved"><b>{brl(saved)}</b> de {brl(goal)} · {pct}%</div>

        {done ? (
          <button className="btn btn-outline btn-block card-cta" onClick={go}>
            <IconCheck size={16} /> Guardar mais
          </button>
        ) : (
          <button className="btn btn-buy btn-block card-cta" onClick={go}>
            <IconCart size={17} /> {hasPromo ? `Comprar -${promo.percent}%` : 'Comprar'}
          </button>
        )}
      </div>
    </article>
  )
}
