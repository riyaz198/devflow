import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import api from '../api'

type Task = {
  id: number
  title: string
  description: string | null
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  dueDate: string | null
  assigneeId: number | null
  assigneeName: string | null
}

type Member = {
  userId: number
  name: string
  email: string
  role: string
}

type Workspace = {
  id: number
  name: string
  myRole: string
}

type Project = {
  id: number
  name: string
}

const COLUMNS: { status: Task['status']; label: string }[] = [
  { status: 'TODO', label: 'To Do' },
  { status: 'IN_PROGRESS', label: 'In Progress' },
  { status: 'DONE', label: 'Done' },
]

const PRIORITY_STYLE: Record<Task['priority'], string> = {
  LOW: 'bg-slate-500/20 text-slate-300',
  MEDIUM: 'bg-amber-500/20 text-amber-300',
  HIGH: 'bg-red-500/20 text-red-300',
}

export default function ProjectBoard() {
  const { workspaceId, projectId } = useParams()

  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [project, setProject] = useState<Project | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [tasks, setTasks] = useState<Task[]>([])

  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [assigneeId, setAssigneeId] = useState('')

  const [error, setError] = useState('')

  async function loadData() {
    try {
      const [wsRes, projRes, memRes, taskRes] = await Promise.all([
        api.get('/workspaces'),
        api.get(`/workspaces/${workspaceId}/projects`),
        api.get(`/workspaces/${workspaceId}/members`),
        api.get(`/projects/${projectId}/tasks`),
      ])
      setWorkspace(wsRes.data.find((w: Workspace) => String(w.id) === workspaceId) ?? null)
      setProject(projRes.data.find((p: Project) => String(p.id) === projectId) ?? null)
      setMembers(memRes.data)
      setTasks(taskRes.data)
    } catch {
      setError('Could not load this board')
    }
  }

  useEffect(() => {
    loadData()
  }, [workspaceId, projectId])

  async function handleCreateTask(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await api.post(`/projects/${projectId}/tasks`, {
        title,
        priority,
        dueDate: dueDate || null,
        assigneeId: assigneeId ? Number(assigneeId) : null,
      })
      setTitle('')
      setDueDate('')
      setAssigneeId('')
      loadData()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('Only admins can create tasks')
      } else {
        setError('Could not create task')
      }
    }
  }

  async function moveTask(taskId: number, status: Task['status']) {
    const task = tasks.find((t) => t.id === taskId)
    if (!task || task.status === status) return

    setError('')
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)))

    try {
      await api.patch(`/tasks/${taskId}/status`, { status })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('Only an admin or the assigned person can move this task')
      } else {
        setError('Could not move the task')
      }
      loadData()
    }
  }

  const isAdmin = workspace?.myRole === 'ADMIN'

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <Link
        to={`/workspaces/${workspaceId}`}
        className="text-sm text-indigo-400 hover:underline"
      >
        Back to {workspace?.name ?? 'workspace'}
      </Link>

      <h1 className="mt-4 text-2xl font-bold">{project?.name ?? 'Project board'}</h1>

      {error && (
        <p className="mt-4 max-w-xl rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreateTask}
          className="mt-6 grid max-w-4xl gap-3 rounded-xl bg-slate-800 p-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            required
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500 lg:col-span-2"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="rounded bg-slate-700 p-2 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name}
              </option>
            ))}
          </select>
          <button className="rounded bg-indigo-600 p-2 font-semibold hover:bg-indigo-500 sm:col-span-2 lg:col-span-5">
            Add task
          </button>
        </form>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.status)
          return (
            <div
              key={col.status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const taskId = Number(e.dataTransfer.getData('text/plain'))
                moveTask(taskId, col.status)
              }}
              className="min-h-64 rounded-xl bg-slate-800/60 p-4"
            >
              <h2 className="mb-4 flex items-center justify-between font-semibold">
                {col.label}
                <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
                  {columnTasks.length}
                </span>
              </h2>

              <div className="space-y-3">
                {columnTasks.map((t) => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(t.id))}
                    className="cursor-grab rounded-lg bg-slate-700 p-3 active:cursor-grabbing"
                  >
                    <p className="font-medium">{t.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded px-2 py-0.5 ${PRIORITY_STYLE[t.priority]}`}>
                        {t.priority}
                      </span>
                      {t.dueDate && <span className="text-slate-400">Due {t.dueDate}</span>}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      {t.assigneeName ? `Assigned to ${t.assigneeName}` : 'Unassigned'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}