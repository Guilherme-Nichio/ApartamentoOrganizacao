// Promoções "aleatórias" porém estáveis durante o dia (não piscam a cada render).
// O sorteio usa o id do item + a data, então roda igual o dia inteiro e troca no dia seguinte.

function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PERCENTS = [10, 15, 20, 25, 30]

// Retorna { percent, endsAt } ou null
export function getPromo(item, enabled = true) {
  if (!enabled || !item?.id) return null
  const day = new Date().toISOString().slice(0, 10)
  const rand = mulberry32(hashStr(item.id + day))
  const active = rand() < 0.45 // ~45% dos itens entram em promo por dia
  if (!active) return null
  const percent = PERCENTS[Math.floor(rand() * PERCENTS.length)]
  const end = new Date()
  end.setHours(23, 59, 59, 999) // termina à meia-noite
  return { percent, endsAt: end.toISOString() }
}

// "Acaba em 3h 12m"
export function timeLeft(endsAtIso) {
  const ms = new Date(endsAtIso).getTime() - Date.now()
  if (ms <= 0) return 'encerrada'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}
