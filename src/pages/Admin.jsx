import { useEffect, useMemo, useState } from 'react'
import {
  fetchItems, fetchContributions, fetchSettings, fetchCoupons,
  createItem, updateItem, deleteItem,
  deleteContribution, upsertSetting, createCoupon, deleteCoupon,
} from '../lib/supabase'
import { brl, itemGoalAmount, savedForItem, parseAmount, formatDate, percent, contribValue } from '../lib/format'
import { rollCoupon, isCouponUsable } from '../lib/coupons'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import CategoryGlyph from '../components/CategoryGlyph'
import {
  IconPlus, IconEdit, IconTrash, IconLock, IconImage, IconNest, IconWallet, IconTicket, IconGift,
} from '../components/Icons'

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234'
const EMPTY_ITEM = { name: '', description: '', category: 'Geral', unit: 'unidade', unit_price: '', quantity_goal: '1', image_url: '', sort_order: 0 }

/* ---------------- PIN GATE ---------------- */
function PinGate({ onUnlock }) {
  const [pin, setPin] = useState('')
  const [err, setErr] = useState(false)
  function submit(e) {
    e.preventDefault()
    if (pin === String(ADMIN_PIN)) {
      sessionStorage.setItem('ninho_admin', '1')
      onUnlock()
    } else { setErr(true); setPin('') }
  }
  return (
    <div className="container">
      <form className="pin-wrap" onSubmit={submit}>
        <div className="brand-mark"><IconLock size={26} color="#9a7a2c" /></div>
        <h2>Área de gestão</h2>
        <p>Digite o PIN pra gerenciar itens, valores e configurações.</p>
        <input
          className="input" type="password" inputMode="numeric" autoFocus
          placeholder="• • • •" value={pin}
          onChange={(e) => { setPin(e.target.value); setErr(false) }}
          style={{ textAlign: 'center', letterSpacing: '0.3em', fontSize: '1.3rem' }}
        />
        {err && <p className="note note-error" style={{ marginTop: 12 }}>PIN incorreto, tenta de novo.</p>}
        <button className="btn btn-primary btn-block" style={{ marginTop: 16 }}>Entrar</button>
      </form>
    </div>
  )
}

/* ---------------- ITEM FORM ---------------- */
function ItemForm({ initial, onClose, onSaved }) {
  const toast = useToast()
  const [f, setF] = useState({ ...EMPTY_ITEM, ...initial, unit_price: initial?.unit_price ?? '', quantity_goal: initial?.quantity_goal ?? '1' })
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(initial?.id)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const previewTotal = (parseAmount(f.unit_price)) * (parseAmount(f.quantity_goal))

  async function save() {
    if (!f.name.trim()) { toast('Dê um nome ao item.', 'error'); return }
    setSaving(true)
    try {
      const payload = {
        name: f.name.trim(),
        description: f.description.trim(),
        category: f.category.trim() || 'Geral',
        unit: f.unit.trim() || 'unidade',
        unit_price: parseAmount(f.unit_price),
        quantity_goal: parseAmount(f.quantity_goal) || 1,
        image_url: f.image_url.trim(),
        sort_order: Number(f.sort_order) || 0,
      }
      if (isEdit) await updateItem(initial.id, payload)
      else await createItem(payload)
      toast(isEdit ? 'Item atualizado!' : 'Item adicionado!')
      onSaved()
    } catch (e) {
      toast('Erro ao salvar: ' + (e.message || ''), 'error')
    } finally { setSaving(false) }
  }

  return (
    <Modal
      title={isEdit ? 'Editar item' : 'Novo item'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
        </>
      }
    >
      <div className="form-grid">
        <div className="field full">
          <label>Nome *</label>
          <input className="input" value={f.name} onChange={set('name')} placeholder="Ex.: Sofá retrátil" />
        </div>
        <div className="field full">
          <label>Descrição</label>
          <textarea className="textarea" value={f.description} onChange={set('description')} placeholder="Detalhes do item…" />
        </div>
        <div className="field">
          <label>Categoria</label>
          <input className="input" value={f.category} onChange={set('category')} placeholder="Sala, Cozinha…" />
        </div>
        <div className="field">
          <label>Unidade</label>
          <input className="input" value={f.unit} onChange={set('unit')} placeholder="unidade, m², caixa" />
        </div>
        <div className="field">
          <label>Preço por unidade (R$)</label>
          <input className="input" inputMode="decimal" value={f.unit_price} onChange={set('unit_price')} placeholder="0,00" />
        </div>
        <div className="field">
          <label>Quantidade desejada</label>
          <input className="input" inputMode="decimal" value={f.quantity_goal} onChange={set('quantity_goal')} placeholder="1" />
        </div>
        <div className="field full">
          <label>URL da imagem</label>
          <input className="input" value={f.image_url} onChange={set('image_url')} placeholder="https://…" />
          <div className="hint">Cole o link de uma foto (ex.: do Unsplash ou da loja).</div>
        </div>
        <div className="field">
          <label>Ordem</label>
          <input className="input" type="number" value={f.sort_order} onChange={set('sort_order')} />
        </div>
        <div className="field" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <label>Valor total do item</label>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.3rem', color: 'var(--gold-deep)' }}>{brl(previewTotal)}</div>
        </div>
      </div>
    </Modal>
  )
}

/* ---------------- ADMIN MAIN ---------------- */
export default function Admin() {
  const toast = useToast()
  const [unlocked, setUnlocked] = useState(sessionStorage.getItem('ninho_admin') === '1')
  const [tab, setTab] = useState('itens')
  const [items, setItems] = useState([])
  const [contributions, setContributions] = useState([])
  const [settings, setSettings] = useState({})
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // item ou {} para novo
  const [confirmDel, setConfirmDel] = useState(null) // {type, id, label}

  async function loadAll() {
    setLoading(true)
    try {
      const [it, co, se, cp] = await Promise.all([fetchItems(), fetchContributions(), fetchSettings(), fetchCoupons()])
      setItems(it); setContributions(co); setSettings(se); setCoupons(cp)
    } catch (e) {
      toast('Erro ao carregar: ' + (e.message || ''), 'error')
    } finally { setLoading(false) }
  }
  useEffect(() => { if (unlocked) loadAll() /* eslint-disable-next-line */ }, [unlocked])

  const totalCredit = useMemo(() => contributions.reduce((s, c) => s + contribValue(c), 0), [contributions])
  const totalPaid = useMemo(() => contributions.reduce((s, c) => s + (Number(c.amount) || 0), 0), [contributions])
  const totalGoal = useMemo(() => items.reduce((s, i) => s + itemGoalAmount(i), 0), [items])

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />

  async function doDelete() {
    const { type, id } = confirmDel
    try {
      if (type === 'item') { await deleteItem(id); toast('Item removido.') }
      else if (type === 'coupon') { await deleteCoupon(id); toast('Cupom removido.') }
      else { await deleteContribution(id); toast('Lançamento removido.') }
      setConfirmDel(null)
      await loadAll()
    } catch (e) { toast('Erro ao remover: ' + (e.message || ''), 'error') }
  }

  return (
    <div className="container">
      <div className="hero" style={{ paddingBottom: 0 }}>
        <span className="hero-eyebrow"><IconNest size={15} color="#9a7a2c" /> Gestão</span>
        <h1>Painel do <em>cofre</em></h1>
        <div className="hero-meta" style={{ marginTop: 16 }}>
          <div><div className="stat-num" style={{ color: 'var(--gold-deep)' }}>{brl(totalCredit)}</div><div className="stat-lbl">no cofre (crédito)</div></div>
          <div><div className="stat-num">{brl(totalPaid)}</div><div className="stat-lbl">pago via PIX</div></div>
          <div><div className="stat-num">{brl(totalGoal)}</div><div className="stat-lbl">meta total</div></div>
          <div><div className="stat-num">{contributions.length}</div><div className="stat-lbl">lançamentos</div></div>
          <div style={{ marginLeft: 'auto' }}>
            <button className="btn btn-outline btn-sm" onClick={() => { sessionStorage.removeItem('ninho_admin'); setUnlocked(false) }}>Sair</button>
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginTop: 24 }}>
        <button className={tab === 'itens' ? 'active' : ''} onClick={() => setTab('itens')}>Itens</button>
        <button className={tab === 'cupons' ? 'active' : ''} onClick={() => setTab('cupons')}>Cupons</button>
        <button className={tab === 'config' ? 'active' : ''} onClick={() => setTab('config')}>Configurações</button>
        <button className={tab === 'hist' ? 'active' : ''} onClick={() => setTab('hist')}>Histórico</button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : (
        <>
          {tab === 'itens' && (
            <ItemsTab
              items={items} contributions={contributions}
              onNew={() => setEditing({})} onEdit={(it) => setEditing(it)}
              onDelete={(it) => setConfirmDel({ type: 'item', id: it.id, label: it.name })}
            />
          )}
          {tab === 'cupons' && (
            <CouponsTab
              coupons={coupons} onReload={loadAll}
              onDelete={(c) => setConfirmDel({ type: 'coupon', id: c.id, label: `${c.label} (${c.code})` })}
            />
          )}
          {tab === 'config' && <ConfigTab settings={settings} onSaved={loadAll} />}
          {tab === 'hist' && (
            <HistoryTab
              contributions={contributions}
              onDelete={(c) => setConfirmDel({ type: 'contrib', id: c.id, label: `${brl(contribValue(c))} — ${c.items?.name || 'item'}` })}
            />
          )}
        </>
      )}

      {editing && (
        <ItemForm
          initial={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); loadAll() }}
        />
      )}

      {confirmDel && (
        <Modal
          title="Confirmar remoção"
          onClose={() => setConfirmDel(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setConfirmDel(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={doDelete}>Remover</button>
            </>
          }
        >
          <p>Tem certeza que deseja remover <b>{confirmDel.label}</b>?</p>
          {confirmDel.type === 'item' && (
            <p className="note note-warn" style={{ marginTop: 12 }}>Isso também apaga os lançamentos ligados a este item.</p>
          )}
        </Modal>
      )}
      <div style={{ height: 40 }} />
    </div>
  )
}

/* ---------------- TAB: ITENS ---------------- */
function ItemsTab({ items, contributions, onNew, onEdit, onDelete }) {
  return (
    <>
      <div className="section-head" style={{ margin: '8px 0 16px' }}>
        <h2>Itens ({items.length})</h2>
        <button className="btn btn-primary btn-sm" onClick={onNew}><IconPlus size={16} /> Novo item</button>
      </div>
      {items.length === 0 ? (
        <div className="empty"><p>Nenhum item ainda. Clique em <b>Novo item</b>.</p></div>
      ) : (
        items.map((it) => {
          const saved = savedForItem(it.id, contributions)
          const goal = itemGoalAmount(it)
          const pct = percent(saved, goal)
          return (
            <div className="admin-item" key={it.id}>
              {it.image_url
                ? <img className="thumb" src={it.image_url} alt="" />
                : <div className="thumb" style={{ overflow: 'hidden' }}><CategoryGlyph category={it.category} size={28} /></div>}
              <div className="info">
                <b>{it.name}</b>
                <span>{brl(it.unit_price)} / {it.unit} · meta {it.quantity_goal} · {it.category}</span>
                <span style={{ color: pct >= 100 ? 'var(--ink)' : 'var(--gold-deep)', fontWeight: 600 }}>{brl(saved)} de {brl(goal)} ({pct}%)</span>
              </div>
              <div className="actions">
                <button className="btn btn-outline btn-sm" onClick={() => onEdit(it)}><IconEdit size={15} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(it)}><IconTrash size={15} /></button>
              </div>
            </div>
          )
        })
      )}
    </>
  )
}

/* ---------------- TAB: CONFIGURAÇÕES ---------------- */
function ConfigTab({ settings, onSaved }) {
  const toast = useToast()
  const [f, setF] = useState({
    goal_title: settings.goal_title || '',
    goal_amount: settings.goal_amount || '',
    pix_code: settings.pix_code || '',
    pix_key: settings.pix_key || '',
    beneficiary: settings.beneficiary || '',
    promos_enabled: settings.promos_enabled !== '0',
    coupon_chance: settings.coupon_chance ?? '0.45',
  })
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  async function save() {
    setSaving(true)
    try {
      await Promise.all([
        upsertSetting('goal_title', f.goal_title.trim()),
        upsertSetting('goal_amount', String(parseAmount(f.goal_amount))),
        upsertSetting('pix_code', f.pix_code.trim()),
        upsertSetting('pix_key', f.pix_key.trim()),
        upsertSetting('beneficiary', f.beneficiary.trim()),
        upsertSetting('promos_enabled', f.promos_enabled ? '1' : '0'),
        upsertSetting('coupon_chance', String(Math.min(1, Math.max(0, parseFloat(String(f.coupon_chance).replace(',', '.')) || 0)))),
      ])
      toast('Configurações salvas!')
      onSaved()
    } catch (e) { toast('Erro ao salvar: ' + (e.message || ''), 'error') }
    finally { setSaving(false) }
  }

  return (
    <div className="panel" style={{ maxWidth: 640 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.2rem', marginBottom: 4, display: 'flex', gap: 8, alignItems: 'center' }}>
        <IconWallet size={20} /> Dados do PIX e da meta
      </h3>
      <p style={{ color: 'var(--ink-soft)', fontSize: '0.88rem', marginBottom: 18 }}>
        O código PIX é fixo: todo mundo paga pra essa mesma chave. Cole aqui o seu “Copia e Cola”.
      </p>

      <div className="field">
        <label>Título da meta</label>
        <input className="input" value={f.goal_title} onChange={set('goal_title')} placeholder="Nosso apê novo" />
      </div>
      <div className="field">
        <label>Meta de valor total (R$) — opcional</label>
        <input className="input" inputMode="decimal" value={f.goal_amount} onChange={set('goal_amount')} placeholder="Deixe 0 para somar os itens automaticamente" />
        <div className="hint">Se for 0, a meta global vira a soma de todos os itens.</div>
      </div>
      <div className="field">
        <label>Beneficiário</label>
        <input className="input" value={f.beneficiary} onChange={set('beneficiary')} placeholder="Nome de quem recebe" />
      </div>
      <div className="field">
        <label>Chave PIX</label>
        <input className="input" value={f.pix_key} onChange={set('pix_key')} placeholder="email, telefone, CPF ou aleatória" />
      </div>
      <div className="field">
        <label>PIX Copia e Cola (código completo)</label>
        <textarea className="textarea" style={{ minHeight: 110, fontFamily: 'ui-monospace, monospace', fontSize: '0.82rem' }} value={f.pix_code} onChange={set('pix_code')} placeholder="00020126…6304XXXX" />
        <div className="hint">Gere no seu banco em “PIX → Receber / QR Code” e copie o código.</div>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.2rem', margin: '6px 0 14px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <IconTicket size={20} /> Promoções e cupons
      </h3>
      <label className="coupon-pick" style={{ marginBottom: 14 }}>
        <input
          type="checkbox" checked={f.promos_enabled}
          onChange={(e) => setF((s) => ({ ...s, promos_enabled: e.target.checked }))}
          style={{ width: 18, height: 18, accentColor: 'var(--gold)' }}
        />
        <span style={{ flex: 1 }}>
          <b style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Mostrar ofertas do dia</b>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-faint)' }}>Promoções aleatórias que renovam todo dia.</div>
        </span>
      </label>
      <div className="field">
        <label>Chance de ganhar cupom por compra (0 a 1)</label>
        <input className="input" inputMode="decimal" value={f.coupon_chance} onChange={set('coupon_chance')} placeholder="0.45" />
        <div className="hint">Ex.: 0.45 = ~45% de chance de ganhar um cupom a cada contribuição. Use 0 para desligar.</div>
      </div>

      <button className="btn btn-primary btn-block" onClick={save} disabled={saving}>{saving ? 'Salvando…' : 'Salvar configurações'}</button>
    </div>
  )
}

/* ---------------- TAB: CUPONS ---------------- */
function CouponsTab({ coupons, onReload, onDelete }) {
  const toast = useToast()
  const [creating, setCreating] = useState(false)

  async function createRandom() {
    setCreating(true)
    try {
      const spec = rollCoupon(1) // garante criação
      await createCoupon(spec)
      toast('Cupom criado!')
      onReload()
    } catch (e) { toast('Erro: ' + (e.message || ''), 'error') }
    finally { setCreating(false) }
  }

  const active = coupons.filter(isCouponUsable)
  return (
    <>
      <div className="section-head" style={{ margin: '8px 0 16px' }}>
        <h2>Cupons ({active.length} ativos)</h2>
        <button className="btn btn-primary btn-sm" onClick={createRandom} disabled={creating}>
          <IconGift size={16} /> Criar cupom
        </button>
      </div>
      {coupons.length === 0 ? (
        <div className="empty"><p>Nenhum cupom ainda. Eles surgem sozinhos após as compras, ou crie um aqui.</p></div>
      ) : (
        <div className="coupon-list">
          {coupons.map((c) => {
            const expired = c.expires_at && new Date(c.expires_at).getTime() < Date.now()
            const status = c.used ? 'Usado' : expired ? 'Expirado' : 'Disponível'
            const cls = c.used || expired ? 'used' : 'ok'
            return (
              <div className="coupon-pick" key={c.id} style={{ cursor: 'default' }}>
                <span className="c-val">{c.label}</span>
                <span style={{ flex: 1 }}>
                  <span className="c-code">{c.code}</span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-faint)' }}>
                    {c.min_amount > 0 ? `mín. ${brl(c.min_amount)} · ` : ''}
                    {c.expires_at ? `vence ${formatDate(c.expires_at)}` : 'sem validade'}
                  </div>
                </span>
                <span className={`coupon-status ${cls}`}>{status}</span>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(c)} aria-label="Remover cupom"><IconTrash size={15} /></button>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ---------------- TAB: HISTÓRICO ---------------- */
function HistoryTab({ contributions, onDelete }) {
  if (contributions.length === 0) {
    return <div className="empty"><p>Nenhum lançamento ainda. Eles aparecem aqui quando alguém guarda dinheiro.</p></div>
  }
  return (
    <div className="panel">
      {contributions.map((c) => {
        const credit = contribValue(c)
        const paid = Number(c.amount) || 0
        const saved = +(credit - paid).toFixed(2)
        return (
          <div className="hist-row" key={c.id}>
            <div>
              <div style={{ fontWeight: 600 }}>{c.items?.name || 'Item removido'}</div>
              <div className="who">
                {formatDate(c.created_at)}
                {c.contributor_name ? ` · ${c.contributor_name}` : ''}
                {c.note ? ` · “${c.note}”` : ''}
                {saved > 0 ? ` · pagou ${brl(paid)} (−${brl(saved)})` : ''}
              </div>
            </div>
            <div className="amt">{brl(credit)}</div>
            <button className="btn btn-danger btn-sm" onClick={() => onDelete(c)} aria-label="Remover lançamento"><IconTrash size={15} /></button>
          </div>
        )
      })}
    </div>
  )
}
