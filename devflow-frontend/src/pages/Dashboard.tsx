import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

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
      <p className="mt-6 text-slate-300">
        Welcome, {user.name} ({user.role})
      </p>
    </div>
  )
}