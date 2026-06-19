import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 用户注册
export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  return { data, error }
}

// 用户登录
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

// 用户登出
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

// 获取当前会话
export function getSession() {
  return supabase.auth.getSession()
}

// 监听认证状态变化
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback)
}

// 获取当前用户
export function getCurrentUser() {
  return supabase.auth.getUser()
}

// 获取用户公开的 projects
export async function getPublicProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('is_public', true)
    .eq('status', 'completed')
    .order('updated_at', { ascending: false })
  return { data, error }
}

// 获取单个公开项目
export async function getPublicProjectById(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, milestones(*, subtasks(*))')
    .eq('id', id)
    .eq('is_public', true)
    .single()
  return { data, error }
}
