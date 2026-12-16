import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'

type Workspace = {
  id: number
  name: string
  description: string | null
  myRole: string
}

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  async function loadWorkspaces() {
    try {
      const res = await api.get('/workspaces')
      setWorkspaces(res.data)
    } catch {
      setError('Could not load workspaces')
    }
  }

  useEffect(() => {
    loadWorkspaces()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/workspaces', { name, description })
      setName('')
      setDescription('')
      loadWorkspaces()
    } catch {
      setError('Could not create workspace')
    }
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">DevFlow Dashboard</h1>
        <button onClick={logout} className="rounded bg-slate-700 px-4 py-2 hover:bg-slate-600">
          Log out
        </button>
      </div>

      <p className="mt-4 text-slate-300">
        Welcome, {user.name} ({user.role})
      </p>

      <form onSubmit={handleCreate} className="mt-8 max-w-md rounded-xl bg-slate-800 p-6">
        <h2 className="mb-4 text-lg font-semibold">Create workspace</h2>

        {error && (
          <p className="mb-4 rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
        )}

        <input
          required
          placeholder="Workspace name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mb-3 w-full rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mb-4 w-full rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button className="w-full rounded bg-indigo-600 p-2 font-semibold hover:bg-indigo-500">
          Create
        </button>
      </form>

      <h2 className="mt-8 text-lg font-semibold">My workspaces</h2>
      {workspaces.length === 0 ? (
        <p className="mt-2 text-slate-400">No workspaces yet.</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((w) => (
            <Link
              to={`/workspaces/${w.id}`}
              key={w.id}
              className="block rounded-xl bg-slate-800 p-4 hover:bg-slate-700"
            >
              <h3 className="font-semibold">{w.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{w.description || 'No description'}</p>
              <span className="mt-3 inline-block rounded bg-indigo-500/20 px-2 py-1 text-xs text-indigo-300">
                {w.myRole}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}