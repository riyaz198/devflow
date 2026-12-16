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

type Member = {
  userId: number
  name: string
  email: string
  role: string
}

export default function WorkspacePage() {
  const { id } = useParams()
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [members, setMembers] = useState<Member[]>([])

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState('DEVELOPER')

  const [error, setError] = useState('')
  const [memberError, setMemberError] = useState('')

  async function loadData() {
    try {
      const [wsRes, projRes, memRes] = await Promise.all([
        api.get('/workspaces'),
        api.get(`/workspaces/${id}/projects`),
        api.get(`/workspaces/${id}/members`),
      ])
      const found = wsRes.data.find((w: Workspace) => String(w.id) === id)
      setWorkspace(found ?? null)
      setProjects(projRes.data)
      setMembers(memRes.data)
    } catch {
      setError('Could not load this workspace')
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  async function handleCreateProject(e: FormEvent) {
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

  async function handleAddMember(e: FormEvent) {
    e.preventDefault()
    setMemberError('')
    try {
      await api.post(`/workspaces/${id}/members`, {
        email: memberEmail,
        role: memberRole,
      })
      setMemberEmail('')
      loadData()
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status
        if (status === 404) setMemberError('No user with that email. They must register first')
        else if (status === 409) setMemberError('This user is already a member')
        else if (status === 403) setMemberError('Only admins can add members')
        else setMemberError('Could not add member')
      } else {
        setMemberError('Could not add member')
      }
    }
  }

  const isAdmin = workspace?.myRole === 'ADMIN'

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

      <Link
        to={`/workspaces/${id}/dashboard`}
        className="ml-3 inline-block rounded bg-indigo-600 px-3 py-1 text-sm font-semibold hover:bg-indigo-500"
      >
        Team dashboard
      </Link>

      {error && (
        <p className="mt-4 max-w-md rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold">Projects</h2>

          {isAdmin && (
            <form onSubmit={handleCreateProject} className="mt-4 rounded-xl bg-slate-800 p-6">
              <h3 className="mb-4 font-semibold">Create project</h3>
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

          {projects.length === 0 ? (
            <p className="mt-4 text-slate-400">No projects yet.</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {projects.map((p) => (
                <Link
                  to={`/workspaces/${id}/projects/${p.id}`}
                  key={p.id}
                  className="block rounded-xl bg-slate-800 p-4 hover:bg-slate-700"
                >
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">{p.description || 'No description'}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Team members</h2>

          {isAdmin && (
            <form onSubmit={handleAddMember} className="mt-4 rounded-xl bg-slate-800 p-6">
              <h3 className="mb-4 font-semibold">Add member</h3>

              {memberError && (
                <p className="mb-4 rounded bg-red-500/20 p-2 text-sm text-red-300">{memberError}</p>
              )}

              <input
                required
                type="email"
                placeholder="Member email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                className="mb-3 w-full rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
                className="mb-4 w-full rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ADMIN">Admin / Manager</option>
                <option value="DEVELOPER">Developer</option>
                <option value="TESTER">Tester</option>
              </select>
              <button className="w-full rounded bg-indigo-600 p-2 font-semibold hover:bg-indigo-500">
                Add member
              </button>
            </form>
          )}

          <div className="mt-4 space-y-3">
            {members.map((m) => (
              <div
                key={m.userId}
                className="flex items-center justify-between rounded-xl bg-slate-800 p-4"
              >
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-slate-400">{m.email}</p>
                </div>
                <span className="rounded bg-indigo-500/20 px-2 py-1 text-xs text-indigo-300">
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}