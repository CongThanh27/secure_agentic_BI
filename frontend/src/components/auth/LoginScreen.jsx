import { useState } from 'react'
import { AlertTriangle, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { accounts } from '../../config/accounts'

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('analyst')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!username.trim()) {
      setError('Vui lòng nhập tên người dùng.')
      return
    }
    if (password !== '123456') {
      setError('Tên tài khoản hoặc mật khẩu không đúng.')
      return
    }
    const account = accounts.find(
      (item) => item.username.toLowerCase() === username.trim().toLowerCase(),
    )
    if (!account) {
      setError('Tài khoản không tồn tại.')
      return
    }
    onLogin({ username: account.username, role: account.role })
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand">
          <div className="brand-mark login-brand-mark"><ShieldCheck size={24} /></div>
          <div><div className="eyebrow">SECURE AGENTIC BI</div><h1>Console Login</h1></div>
        </div>
        <p className="login-description">Đăng nhập để truy cập hệ thống theo vai trò được phân quyền.</p>
        <form className="login-form" onSubmit={submit}>
          <label>Tài khoản<input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Nhập tên người dùng" autoComplete="username" /></label>
          <label>Mật khẩu<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Nhập mật khẩu" autoComplete="current-password" /></label>
          {error && <div className="login-error"><AlertTriangle size={14} /> {error}</div>}
          <button className="login-button" type="submit"><LockKeyhole size={16} /> ĐĂNG NHẬP</button>
        </form>
        <div className="account-list">
          {accounts.map((account) => (
            <button type="button" key={account.username} onClick={() => { setUsername(account.username); setPassword('123456'); setError('') }}>
              <UserRound size={13} /><span>{account.username}</span><strong>{account.role}</strong>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
