import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Avisa de forma amigável caso as variáveis não estejam configuradas.
export const isConfigured = Boolean(url && anonKey && !url.includes('SEU-PROJETO'))

export const supabase = isConfigured
  ? createClient(url, anonKey)
  : null

// ---------------------------------------------------------------------
//  ITENS
// ---------------------------------------------------------------------
export async function fetchItems() {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchItem(id) {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createItem(payload) {
  const { data, error } = await supabase
    .from('items')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateItem(id, payload) {
  const { data, error } = await supabase
    .from('items')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteItem(id) {
  const { error } = await supabase.from('items').delete().eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------
//  CONTRIBUIÇÕES
// ---------------------------------------------------------------------
export async function fetchContributions() {
  const { data, error } = await supabase
    .from('contributions')
    .select('*, items(name, unit, image_url)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createContribution(payload) {
  const { data, error } = await supabase
    .from('contributions')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteContribution(id) {
  const { error } = await supabase.from('contributions').delete().eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------
//  CUPONS
// ---------------------------------------------------------------------
export async function fetchCoupons() {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createCoupon(payload) {
  const { data, error } = await supabase
    .from('coupons')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function redeemCoupon(id) {
  const { error } = await supabase
    .from('coupons')
    .update({ used: true, used_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function deleteCoupon(id) {
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------
//  CONFIGURAÇÕES (chave/valor)
// ---------------------------------------------------------------------
export async function fetchSettings() {
  const { data, error } = await supabase.from('settings').select('*')
  if (error) throw error
  const map = {}
  for (const row of data) map[row.key] = row.value
  return map
}

export async function upsertSetting(key, value) {
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })
  if (error) throw error
}
