// Formata número para Real brasileiro: 1234.5 -> "R$ 1.234,50"
export function brl(value) {
  const n = Number(value) || 0
  return n.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Versão curta para números grandes (ex.: "R$ 12,4 mil")
export function brlShort(value) {
  const n = Number(value) || 0
  if (n >= 1000) {
    return 'R$ ' + (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil'
  }
  return brl(n)
}

// Quantidade formatada (sem casas decimais desnecessárias)
export function qty(value, unit = '') {
  const n = Number(value) || 0
  const isInt = Number.isInteger(n)
  const str = isInt ? n.toString() : n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  return unit ? `${str} ${unit}` : str
}

// Data amigável: "12 de mar, 14:32"
export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Valor total de um item (preço unitário x meta de quantidade)
export function itemGoalAmount(item) {
  return (Number(item.unit_price) || 0) * (Number(item.quantity_goal) || 0)
}

// Valor que uma contribuição vale no cofre (crédito, com bônus); cai pro amount se vazio
export function contribValue(c) {
  const v = c.credit === null || c.credit === undefined || c.credit === '' ? c.amount : c.credit
  return Number(v) || 0
}

// Quanto já foi guardado para um item, a partir da lista de contribuições
export function savedForItem(itemId, contributions) {
  return contributions
    .filter((c) => c.item_id === itemId)
    .reduce((sum, c) => sum + contribValue(c), 0)
}

// Percentual (0–100) com teto em 100
export function percent(saved, goal) {
  if (!goal || goal <= 0) return saved > 0 ? 100 : 0
  return Math.min(100, Math.round((saved / goal) * 100))
}

// Converte texto digitado em número (aceita "1.234,56" e "1234.56")
export function parseAmount(input) {
  if (typeof input === 'number') return input
  if (!input) return 0
  const cleaned = String(input)
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '') // remove pontos de milhar
    .replace(',', '.')
  const n = parseFloat(cleaned)
  return Number.isFinite(n) ? n : 0
}
