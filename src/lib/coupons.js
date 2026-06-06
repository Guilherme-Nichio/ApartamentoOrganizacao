// Geração de cupons (ganhos após contribuir) e cálculo de desconto.

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function genCouponCode() {
  let s = ''
  for (let i = 0; i < 4; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)]
  return 'NINHO-' + s
}

const PRIZES = [
  { kind: 'percent', value: 10 },
  { kind: 'percent', value: 15 },
  { kind: 'percent', value: 20 },
  { kind: 'fixed', value: 25 },
  { kind: 'fixed', value: 50 },
]

// Sorteia um cupom com a probabilidade informada. Retorna payload pronto p/ salvar, ou null.
export function rollCoupon(chance = 0.45) {
  if (Math.random() > chance) return null
  const p = PRIZES[Math.floor(Math.random() * PRIZES.length)]
  const label = p.kind === 'percent' ? `${p.value}% OFF` : `R$ ${p.value} OFF`
  const min_amount = p.kind === 'fixed' ? p.value * 2 : 0
  const expires = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 dias
  return {
    code: genCouponCode(),
    kind: p.kind,
    value: p.value,
    label,
    min_amount,
    used: false,
    expires_at: expires.toISOString(),
  }
}

// Desconto em R$ que o cupom aplica sobre um valor base
export function couponDiscount(coupon, base) {
  if (!coupon) return 0
  if (Number(base) < Number(coupon.min_amount || 0)) return 0
  if (coupon.kind === 'percent') return (Number(base) * Number(coupon.value)) / 100
  return Math.min(Number(base), Number(coupon.value))
}

export function isCouponUsable(coupon) {
  if (!coupon || coupon.used) return false
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) return false
  return true
}
