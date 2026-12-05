import { accounts } from '../config/accounts'

export function readSessionUser() {
  try {
    const raw = window.sessionStorage.getItem('secure_bi_user')
    if (!raw) return null
    const savedUser = JSON.parse(raw)
    return accounts.find((account) => account.username === savedUser.username) || null
  } catch {
    return null
  }
}
