import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import api from '../api'

type Project = {
  id: number
  name: string
  description: string | null
}

type Workspace = {
  id: number
  name: string
  myRole: string
}

export default function WorkspacePage() {
  const { id } = useParams()
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  async function loadData() {
    try {
      const [wsRes, projRes] = await Promise.all([
        api.get('/workspaces'),
        api.get(`/workspaces/${id}/projects`),
      ])
      const found = wsRes.data.find((w: Workspace) => String(w.id) === id)
      setWorkspace(found ?? null)
      setProjects(projRes.data)
    } catch {
      setError('Could not load this workspace')
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await api.post(`/workspaces/${id}/projects`, { name, description })
      setName('')
      setDescription('')
      loadData()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('Only admins can create projects')
      } else {
        setError('Could not create project')
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <Link to="/dashboard" className="text-sm text-indigo-400 hover:underline">
        Back to dashboard
      </Link>

      <h1 className="mt-4 text-2xl font-bold">{workspace?.name ?? 'Workspace'}</h1>
      {workspace && (
        <span className="mt-2 inline-block rounded bg-indigo-500/20 px-2 py-1 text-xs text-indigo-300">
          Your role: {workspace.myRole}
        </span>
      )}

      {error && (
        <p className="mt-4 max-w-md rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
      )}

      {workspace?.myRole === 'ADMIN' && (
        <form onSubmit={handleCreate} className="mt-8 max-w-md rounded-xl bg-slate-800 p-6">
          <h2 className="mb-4 text-lg font-semibold">Create project</h2>
          <input
            required
            placeholder="Project name"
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
      )}

      <h2 className="mt-8 text-lg font-semibold">Projects</h2>
      {projects.length === 0 ? (
        <p className="mt-2 text-slate-400">No projects yet.</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="rounded-xl bg-slate-800 p-4">
              <h3 className="font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{p.description || 'No description'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}