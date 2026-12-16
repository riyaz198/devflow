import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import api from '../api'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/dashboard')
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Wrong email or password')
      } else {
        setError('Something went wrong. Is the backend running?')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl bg-slate-800 p-8 shadow-lg"
      >
        <h1 className="mb-6 text-center text-3xl font-bold text-white">DevFlow</h1>
        <h2 className="mb-4 text-lg text-slate-300">Log in</h2>

        {error && (
          <p className="mb-4 rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
        )}

        <label className="mb-1 block text-sm text-slate-300">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded bg-slate-700 p-2 text-white outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <label className="mb-1 block text-sm text-slate-300">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-6 w-full rounded bg-slate-700 p-2 text-white outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-indigo-600 p-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Log in'}
        </button>
        <p className="mt-4 text-center text-sm text-slate-400">
  New here?{' '}
  <Link to="/register" className="text-indigo-400 hover:underline">
    Create an account
  </Link>
</p>
      </form>
    </div>
  )
}