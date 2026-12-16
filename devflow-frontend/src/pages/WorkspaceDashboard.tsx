import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../api'

type MemberStats = {
  userId: number
  name: string
  todo: number
  inProgress: number
  done: number
}

type Dashboard = {
  totalProjects: number
  totalMembers: number
  todo: number
  inProgress: number
  done: number
  overdue: number
  memberStats: MemberStats[]
}

type Workspace = {
  id: number
  name: string
}

const COLORS = {
  todo: '#94a3b8',
  inProgress: '#f59e0b',
  done: '#22c55e',
}

const tooltipStyle = {
  backgroundColor: '#1e293b',
  border: 'none',
  borderRadius: 8,
  color: '#fff',
}

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="rounded-xl bg-slate-800 p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${color ?? 'text-white'}`}>{value}</p>
    </div>
  )
}

export default function WorkspaceDashboard() {
  const { id } = useParams()
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [wsRes, dashRes] = await Promise.all([
          api.get('/workspaces'),
          api.get(`/workspaces/${id}/dashboard`),
        ])
        setWorkspace(wsRes.data.find((w: Workspace) => String(w.id) === id) ?? null)
        setData(dashRes.data)
      } catch {
        setError('Could not load the dashboard')
      }
    }
    load()
  }, [id])

  const pieData = data
    ? [
        { name: 'To Do', value: data.todo, color: COLORS.todo },
        { name: 'In Progress', value: data.inProgress, color: COLORS.inProgress },
        { name: 'Done', value: data.done, color: COLORS.done },
      ]
    : []

  const totalTasks = data ? data.todo + data.inProgress + data.done : 0

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <Link to={`/workspaces/${id}`} className="text-sm text-indigo-400 hover:underline">
        Back to {workspace?.name ?? 'workspace'}
      </Link>

      <h1 className="mt-4 text-2xl font-bold">Team progress</h1>
      <p className="text-slate-400">{workspace?.name}</p>

      {error && (
        <p className="mt-4 max-w-md rounded bg-red-500/20 p-2 text-sm text-red-300">{error}</p>
      )}

      {data && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <StatCard label="Projects" value={data.totalProjects} />
            <StatCard label="Team members" value={data.totalMembers} />
            <StatCard label="To Do" value={data.todo} color="text-slate-300" />
            <StatCard label="In Progress" value={data.inProgress} color="text-amber-400" />
            <StatCard label="Done" value={data.done} color="text-green-400" />
            <StatCard label="Overdue" value={data.overdue} color="text-red-400" />
          </div>

          {totalTasks === 0 ? (
            <p className="mt-8 text-slate-400">No tasks yet. Add tasks on a project board.</p>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl bg-slate-800 p-4">
                <h2 className="mb-4 font-semibold">Tasks by status</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={95}
                      >
                        {pieData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl bg-slate-800 p-4">
                <h2 className="mb-4 font-semibold">Workload per person</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.memberStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis allowDecimals={false} stroke="#94a3b8" />
                      <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#334155' }} />
                      <Legend />
                      <Bar dataKey="todo" name="To Do" stackId="a" fill={COLORS.todo} />
                      <Bar dataKey="inProgress" name="In Progress" stackId="a" fill={COLORS.inProgress} />
                      <Bar dataKey="done" name="Done" stackId="a" fill={COLORS.done} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}