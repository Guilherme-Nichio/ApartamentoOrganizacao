import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  fetchItem, fetchContributions, fetchSettings, fetchCoupons,
  createContribution, createCoupon, redeemCoupon,
} from '../lib/supabase'
import { brl, itemGoalAmount, percent, parseAmount, qty } from '../lib/format'
import { getPromo, timeLeft } from '../lib/promos'
import { couponDiscount, isCouponUsable, rollCoupon } from '../lib/coupons'
import { useToast } from '../components/Toast'
import ProgressBar from '../components/ProgressBar'
import CategoryGlyph from '../components/CategoryGlyph'
import {
  IconBack, IconCopy, IconCheckBig, IconWallet, IconFire, IconClock, IconTicket, IconGift,
} from '../components/Icons'

export default function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [item, setItem] = useState(null)
  const [contributions, setContributions] = useState([])
  const [settings, setSettings] = useState({})
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [mode, setMode] = useState('qty')
  const [count, setCount] = useState(1)
  const [customAmount, setCustomAmount] = useState('')
  const [couponId, setCouponId] = useState(null)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [wonCoupon, setWonCoupon] = useState(null)
  const [, setTick] = useState(0)

  async function load() {
    try {
      const [it, co, se, cp] = await Promise.all([
        fetchItem(id), fetchContributions(), fetchSettings(), fetchCoupons(),
      ])
      setItem(it); setContributions(co); setSettings(se); setCoupons(cp)
    } catch (e) {
      setError(e.message || 'Item não encontrado.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() /* eslint-disable-next-line */ }, [id])

  // relógio pra contagem regressiva da promo
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30000)
    return () => clearInterval(t)
  }, [])

  const saved = useMemo(
    () => contributions.filter((c) => c.item_id === id)
      .reduce((s, c) => s + (Number(c.credit ?? c.amount) || 0), 0),
    [contributions, id],
  )

  const promosEnabled = settings.promos_enabled !== '0'
  const promo = useMemo(() => (item ? getPromo(item, promosEnabled) : null), [item, promosEnabled])
  const availableCoupons = useMemo(() => coupons.filter(isCouponUsable), [coupons])
  const selectedCoupon = availableCoupons.find((c) => c.id === couponId) || null

  if (loading) return <div className="container"><div className="loading"><div className="spinner" /><p style={{ marginTop: 14 }}>Carregando…</p></div></div>
  if (error || !item) {
    return (
      <div className="container">
        <div className="note note-error" style={{ marginTop: 40 }}>{error || 'Item não encontrado.'}</div>
        <Link to="/" className="btn btn-ghost btn-sm" style={{ marginTop: 16 }}><IconBack size={16} /> Voltar</Link>
      </div>
    )
  }

  const goal = itemGoalAmount(item)
  const remaining = Math.max(0, goal - saved)
  const unitPrice = Number(item.unit_price) || 0
  const isDone = percent(saved, goal) >= 100
  const showPromo = promo && !isDone

  // base = crédito (valor que entra no cofre, preço cheio)
  const base = mode === 'qty'
    ? +(count * unitPrice).toFixed(2)
    : +parseAmount(customAmount).toFixed(2)

  const promoDisc = showPromo ? +(base * promo.percent / 100).toFixed(2) : 0
  const couponDisc = +couponDiscount(selectedCoupon, base).toFixed(2)
  const payable = Math.max(0, +(base - promoDisc - couponDisc).toFixed(2))
  const savings = +(base - payable).toFixed(2)

  const pixCode = settings.pix_code || ''
  const pixKey = settings.pix_key || ''
  const beneficiary = settings.beneficiary || ''
  const couponChance = Number(settings.coupon_chance ?? 0.45)

  function copy(text, label) {
    navigator.clipboard?.writeText(text).then(
      () => toast(`${label} copiado!`),
      () => toast('Não consegui copiar 😕', 'error'),
    )
  }

  async function confirmPayment() {
    if (base <= 0) { toast('Escolha um valor maior que zero.', 'error'); return }
    setSaving(true)
    try {
      const quantity = unitPrice > 0 ? +(base / unitPrice).toFixed(2) : 0
      await createContribution({
        item_id: item.id,
        amount: payable,   // pago via PIX
        credit: base,      // creditado no cofre
        quantity,
        contributor_name: name.trim(),
        note: note.trim(),
      })
      if (selectedCoupon) await redeemCoupon(selectedCoupon.id)

      // sorteia um cupom pra próxima
      let won = null
      const spec = rollCoupon(couponChance)
      if (spec) { try { won = await createCoupon(spec) } catch { /* ignore */ } }
      setWonCoupon(won)

      setDone(true)
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.7 }, colors: ['#c9a24a', '#e7cd8a', '#a87f2c', '#ffffff', '#16140f'] })
      await load()
    } catch (e) {
      toast('Erro ao registrar: ' + (e.message || ''), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (done) {
    const nowDone = percent(saved, goal) >= 100
    return (
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="panel success-screen fade-up" style={{ marginTop: 40 }}>
          <div className="check"><IconCheckBig /></div>
          <h2>{nowDone ? 'Item conquistado! 🎉' : 'Guardado com sucesso!'}</h2>
          <p>
            Adicionamos <b>{brl(base)}</b> ao <b>{item.name}</b>
            {savings > 0 && <> — e você economizou <b>{brl(savings)}</b> 🤑</>}.<br />
            Agora já são {brl(saved)} de {brl(goal)}.
          </p>
          <ProgressBar saved={saved} goal={goal} />

          {wonCoupon && (
            <div className="coupon-big" style={{ marginTop: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center', color: 'var(--gold-deep)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>
                <IconGift size={16} /> Você ganhou um cupom!
              </div>
              <div className="cb-val">{wonCoupon.label}</div>
              <div className="cb-code">{wonCoupon.code}</div>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-soft)', marginTop: 10 }}>Use na sua próxima compra. Vale por 14 dias.</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            <Link to="/" className="btn btn-primary btn-block">Voltar ao cofre</Link>
            <button
              className="btn btn-outline btn-block"
              onClick={() => { setDone(false); setWonCoupon(null); setCount(1); setCustomAmount(''); setNote(''); setCouponId(null) }}
            >
              Guardar mais
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <Link to="/" className="btn btn-ghost btn-sm" style={{ marginTop: 24, marginBottom: 4 }}>
        <IconBack size={16} /> Voltar ao cofre
      </Link>

      <div className="detail">
        {/* Coluna esquerda */}
        <div className="fade-up">
          <div className="detail-media">
            {item.image_url
              ? <img src={item.image_url} alt={item.name} />
              : <CategoryGlyph category={item.category} size={64} />}
          </div>
          <div className="panel" style={{ marginTop: 18 }}>
            {item.category && <span className="meta-tag">{item.category}</span>}
            <h1>{item.name}</h1>
            {item.description && <p style={{ color: 'var(--ink-soft)', marginTop: 8 }}>{item.description}</p>}
            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', margin: '14px 0 18px', flexWrap: 'wrap' }}>
              {showPromo ? (
                <>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.6rem', color: 'var(--gold-deep)' }}>{brl(unitPrice * (1 - promo.percent / 100))}</span>
                  <span className="price-was">{brl(unitPrice)}</span>
                </>
              ) : (
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.5rem' }}>{brl(unitPrice)}</span>
              )}
              <span style={{ color: 'var(--ink-faint)' }}>por {item.unit}</span>
              <span style={{ marginLeft: 'auto', color: 'var(--ink-faint)', fontSize: '0.85rem' }}>meta: {qty(item.quantity_goal, item.unit)}</span>
            </div>
            <ProgressBar saved={saved} goal={goal} label={`${brl(saved)} de ${brl(goal)}`} />
            {remaining > 0
              ? <p style={{ fontSize: '0.85rem', color: 'var(--ink-soft)', marginTop: 10 }}>Faltam {brl(remaining)} pra completar este item.</p>
              : <p className="note note-info" style={{ marginTop: 12 }}>Esse já está completo! Mas você pode guardar mais se quiser 💛</p>}
          </div>
        </div>

        {/* Coluna direita */}
        <div className="fade-up" style={{ animationDelay: '0.05s' }}>
          {showPromo && (
            <div className="promo-banner">
              <IconFire size={26} />
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Oferta de hoje</div>
                <div className="pb-pct">{promo.percent}% OFF</div>
              </div>
              <span className="pb-time"><IconClock size={15} /> {timeLeft(promo.endsAt)}</span>
            </div>
          )}

          <div className="panel">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.4rem', marginBottom: 16 }}>
              Quanto vamos guardar agora?
            </h3>

            <div className="mode-toggle">
              <button className={mode === 'qty' ? 'active' : ''} onClick={() => setMode('qty')}>Por quantidade</button>
              <button className={mode === 'amount' ? 'active' : ''} onClick={() => setMode('amount')}>Valor livre</button>
            </div>

            {mode === 'qty' ? (
              <div className="field">
                <label>Quantas unidades ({item.unit}) você vai cobrir?</label>
                <div className="qty-stepper">
                  <button onClick={() => setCount((c) => Math.max(0, +(c - 1).toFixed(2)))} aria-label="Diminuir">–</button>
                  <input type="number" min="0" step="any" value={count} onChange={(e) => setCount(Math.max(0, Number(e.target.value)))} />
                  <button onClick={() => setCount((c) => +(c + 1).toFixed(2))} aria-label="Aumentar">+</button>
                </div>
                <div className="hint">{qty(count, item.unit)} × {brl(unitPrice)} = {brl(base)} no cofre</div>
              </div>
            ) : (
              <div className="field">
                <label>Valor livre (vai todo pro cofre)</label>
                <input className="input" inputMode="decimal" placeholder="Ex.: 150,00" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} />
                {remaining > 0 && (
                  <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => setCustomAmount(String(remaining).replace('.', ','))}>
                    Completar o item ({brl(remaining)})
                  </button>
                )}
              </div>
            )}

            {/* Cupons disponíveis */}
            {availableCoupons.length > 0 && (
              <div className="field">
                <label><IconTicket size={13} /> Usar um cupom</label>
                <div className="coupon-list">
                  {availableCoupons.map((c) => {
                    const usable = base >= Number(c.min_amount || 0)
                    return (
                      <button
                        key={c.id}
                        className={`coupon-pick${couponId === c.id ? ' active' : ''}`}
                        onClick={() => setCouponId(couponId === c.id ? null : c.id)}
                        disabled={!usable}
                        style={!usable ? { opacity: 0.5 } : undefined}
                      >
                        <span className="c-val">{c.label}</span>
                        <span style={{ flex: 1 }}>
                          <span className="c-code">{c.code}</span>
                          {!usable && <div style={{ fontSize: '0.72rem', color: 'var(--ink-faint)' }}>mín. {brl(c.min_amount)}</div>}
                        </span>
                        {couponId === c.id && <span className="save-pill">aplicado</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Resumo de valores */}
            <div className="amount-display">
              <div className="lbl">Vai pro cofre</div>
              <div className="val">{brl(base)}</div>
            </div>

            {savings > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div className="pay-line"><span>Valor cheio</span><span className="price-was">{brl(base)}</span></div>
                {promoDisc > 0 && <div className="pay-line"><span><IconFire size={13} /> Promo -{promo.percent}%</span><span style={{ color: 'var(--gold-deep)' }}>− {brl(promoDisc)}</span></div>}
                {couponDisc > 0 && <div className="pay-line"><span><IconTicket size={13} /> Cupom {selectedCoupon?.label}</span><span style={{ color: 'var(--gold-deep)' }}>− {brl(couponDisc)}</span></div>}
                <div className="pay-line total"><span>Você paga no PIX</span><span>{brl(payable)} <span className="save-pill">economiza {brl(savings)}</span></span></div>
              </div>
            )}

            <div className="field">
              <label>Seu nome (opcional)</label>
              <input className="input" placeholder="Quem está guardando?" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Recadinho (opcional)</label>
              <input className="input" placeholder="Ex.: economia do mês 💪" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>

          {/* PIX */}
          <div className="panel">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.2rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
              <IconWallet size={20} /> Pague via PIX
            </h3>
            <ol className="steps">
              <li>Abra o banco e escolha PIX → Pix Copia e Cola</li>
              <li>Cole o código abaixo (ou use a chave) e pague {brl(payable)}</li>
              <li>Volte aqui e toque no botão dourado pra registrar</li>
            </ol>

            {beneficiary && <div className="pix-row"><span className="key">Beneficiário: <b>{beneficiary}</b></span></div>}
            {pixKey && (
              <div className="pix-row">
                <span className="key">Chave: <b>{pixKey}</b></span>
                <button className="btn btn-outline btn-sm" onClick={() => copy(pixKey, 'Chave PIX')}><IconCopy size={15} /> Copiar</button>
              </div>
            )}

            <div className="pix-box">
              <div className="pix-row" style={{ marginBottom: 8 }}>
                <span className="key"><b>Pix Copia e Cola</b></span>
                <button className="btn btn-primary btn-sm" onClick={() => copy(pixCode, 'Código PIX')} disabled={!pixCode}><IconCopy size={15} /> Copiar código</button>
              </div>
              <div className="pix-code">{pixCode || 'Configure o código PIX na aba Gestão → Configurações.'}</div>
            </div>

            <div style={{ marginTop: 18 }}>
              <button className="btn btn-green" onClick={confirmPayment} disabled={saving || base <= 0}>
                {saving ? 'Registrando…' : `Já paguei ${brl(payable)}`}
              </button>
              <p className="hint" style={{ textAlign: 'center', marginTop: 10 }}>
                Toque só depois de concluir o PIX no seu banco.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div style={{ height: 30 }} />
    </div>
  )
}
