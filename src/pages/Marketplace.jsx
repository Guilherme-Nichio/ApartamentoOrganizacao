import { useEffect, useMemo, useState } from 'react'
import { fetchItems, fetchContributions, fetchSettings } from '../lib/supabase'
import { brl, itemGoalAmount, savedForItem, percent, contribValue } from '../lib/format'
import { getPromo } from '../lib/promos'
import ItemCard from '../components/ItemCard'
import ProgressBar from '../components/ProgressBar'
import { IconSpark, IconBox, IconFire } from '../components/Icons'

export default function Marketplace() {
  const [items, setItems] = useState([])
  const [contributions, setContributions] = useState([])
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cat, setCat] = useState('Todos')

  useEffect(() => {
    let on = true
    ;(async () => {
      try {
        const [it, co, se] = await Promise.all([fetchItems(), fetchContributions(), fetchSettings()])
        if (!on) return
        setItems(it); setContributions(co); setSettings(se)
      } catch (e) {
        if (on) setError(e.message || 'Erro ao carregar dados.')
      } finally {
        if (on) setLoading(false)
      }
    })()
    return () => { on = false }
  }, [])

  const totalSaved = useMemo(
    () => contributions.reduce((s, c) => s + contribValue(c), 0),
    [contributions],
  )
  const totalGoal = useMemo(
    () => items.reduce((s, i) => s + itemGoalAmount(i), 0),
    [items],
  )
  const completedCount = useMemo(
    () => items.filter((i) => percent(savedForItem(i.id, contributions), itemGoalAmount(i)) >= 100).length,
    [items, contributions],
  )

  const promosEnabled = settings.promos_enabled !== '0'
  const promos = useMemo(() => {
    const map = {}
    for (const it of items) map[it.id] = getPromo(it, promosEnabled)
    return map
  }, [items, promosEnabled])
  const activePromos = useMemo(
    () => items.filter((i) => promos[i.id] && percent(savedForItem(i.id, contributions), itemGoalAmount(i)) < 100).length,
    [items, promos, contributions],
  )

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean))
    return ['Todos', ...Array.from(set)]
  }, [items])

  const visible = cat === 'Todos' ? items : items.filter((i) => i.category === cat)
  const goalAmount = Number(settings.goal_amount) > 0 ? Number(settings.goal_amount) : totalGoal
  const goalTitle = settings.goal_title || 'Nosso apê'

  if (loading) {
    return (
      <div className="container">
        <div className="hero"><div className="skeleton" style={{ height: 180, marginTop: 30 }} /></div>
        <div className="grid" style={{ marginTop: 30 }}>
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 320 }} />)}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="note note-error" style={{ marginTop: 40 }}>
          Não consegui carregar os dados: {error}. Verifique se rodou o <b>supabase-schema.sql</b> e se as variáveis do <b>.env</b> estão corretas.
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <section className="hero">
        <span className="hero-eyebrow"><IconSpark size={15} /> {goalTitle}</span>
        <h1>Juntando pra montar o <em>nosso ninho</em></h1>

        <div className="hero-card fade-up">
          <div className="hero-amount-label">Já guardamos</div>
          <div className="hero-amount">{brl(totalSaved)}</div>
          <div style={{ marginTop: 18 }}>
            <ProgressBar saved={totalSaved} goal={goalAmount} label={`Meta: ${brl(goalAmount)}`} />
          </div>
          <div className="hero-meta">
            <div>
              <div className="stat-num">{items.length}</div>
              <div className="stat-lbl">itens na lista</div>
            </div>
            <div>
              <div className="stat-num">{completedCount}</div>
              <div className="stat-lbl">já conquistados</div>
            </div>
            <div>
              <div className="stat-num">{brl(Math.max(0, goalAmount - totalSaved))}</div>
              <div className="stat-lbl">faltam</div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-head">
        <h2>O que falta comprar</h2>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {activePromos > 0 && (
            <span className="promo-strip"><IconFire size={14} /> {activePromos} {activePromos === 1 ? 'oferta' : 'ofertas'} de hoje</span>
          )}
          {categories.length > 1 && (
            <div className="chips">
              {categories.map((c) => (
                <button key={c} className={`chip${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <div className="empty-icon"><IconBox size={40} /></div>
          <p>Nenhum item por aqui ainda. Adicione na aba <b>Gestão</b>.</p>
        </div>
      ) : (
        <div className="grid">
          {visible.map((item) => (
            <ItemCard key={item.id} item={item} saved={savedForItem(item.id, contributions)} promo={promos[item.id]} />
          ))}
        </div>
      )}
      <div style={{ height: 40 }} />
    </div>
  )
}
