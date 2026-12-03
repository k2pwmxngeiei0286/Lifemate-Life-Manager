import type { RegisterInput, RegisterResult } from '@/features/auth/BunnyLoginView'
import type { AuthAccount, AuthSession } from '@/types/life'
import { dateAt } from '@/utils/date'
import { createUniqueId } from '@/utils/id'

const MIN_PASSWORD_LENGTH = 4
const LOCAL_HASH_SALT = 'lifemate.local.v1'

/**
 * แฮชรหัสผ่านอย่างง่ายสำหรับโหมดทดสอบฝั่ง Client-side เท่านั้น
 * (หมายเหตุ: เมื่อขึ้น Production จริง ต้องตรวจสอบรหัสผ่านด้วย bcrypt/Argon2 บน Backend Database)
 */
export function hashLocalPassword(username: string, password: string): string {
  const input = `${LOCAL_HASH_SALT}:${username.trim().toLowerCase()}:${password}`
  let hashA = 0x811c9dc5
  let hashB = 0x9e3779b9

  for (let index = 0; index < input.length; index++) {
    const code = input.charCodeAt(index)
    hashA ^= code
    hashA = Math.imul(hashA, 0x01000193)
    hashB ^= code + index
    hashB = Math.imul(hashB, 0x85ebca6b)
  }

  const hexA = (hashA >>> 0).toString(16).padStart(8, '0')
  const hexB = (hashB >>> 0).toString(16).padStart(8, '0')
  return `${hexA}${hexB}`
}

/** บัญชีทดลองเริ่มต้นสำหรับหน้า Bunny Login (username: avery / password: lifemate) */
export const DEFAULT_DEMO_ACCOUNT: AuthAccount = {
  id: 1,
  username: 'avery',
  displayName: 'Avery Morgan',
  passwordHash: hashLocalPassword('avery', 'lifemate'),
  plan: 'Free plan',
  createdAt: dateAt(0),
}

/** ตรวจสอบให้มีบัญชีเริ่มต้นอย่างน้อย 1 บัญชีเสมอ */
export function ensureAccountsInitialized(accounts: AuthAccount[]): AuthAccount[] {
  return accounts.length > 0 ? accounts : [DEFAULT_DEMO_ACCOUNT]
}

/** ตรวจสอบชื่อผู้ใช้และรหัสผ่าน หากถูกต้องจะคืนข้อมูลบัญชี มิฉะนั้นคืนค่า null */
export function authenticateAccount(
  accounts: AuthAccount[],
  rawUsername: string,
  password: string,
): AuthAccount | null {
  const username = rawUsername.trim().toLowerCase()
  if (!username || !password) {
    return null
  }

  const matched = accounts.find((account) => account.username.toLowerCase() === username)
  if (!matched) {
    return null
  }

  const expectedHash = hashLocalPassword(username, password)
  return matched.passwordHash === expectedHash ? matched : null
}

/** สมัครสมาชิกบัญชีใหม่ในฝั่ง Client-side พร้อมตรวจสอบข้อมูลซ้ำและความยาวรหัสผ่าน */
export function registerLocalAccount(
  accounts: AuthAccount[],
  input: RegisterInput,
):
  | { ok: true; account: AuthAccount; nextAccounts: AuthAccount[] }
  | ({ ok: false } & RegisterResult) {
  const username = input.username.trim().toLowerCase()
  const displayName = input.displayName.trim()

  if (!username || !displayName) {
    return { ok: false, error: 'invalidCredentials' }
  }
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: 'passwordTooShort' }
  }
  if (accounts.some((account) => account.username.toLowerCase() === username)) {
    return { ok: false, error: 'usernameTaken' }
  }

  const newAccount: AuthAccount = {
    id: createUniqueId(),
    username,
    displayName,
    passwordHash: hashLocalPassword(username, input.password),
    plan: 'Free plan',
    createdAt: dateAt(0),
  }

  return {
    ok: true,
    account: newAccount,
    nextAccounts: [...accounts, newAccount],
  }
}

/** สร้างออบเจกต์ AuthSession จากบัญชีที่เข้าสู่ระบบสำเร็จ */
export function createAuthSession(account: AuthAccount): AuthSession {
  return {
    userId: account.id,
    username: account.username,
    displayName: account.displayName,
    loggedInAt: new Date().toISOString(),
  }
}
