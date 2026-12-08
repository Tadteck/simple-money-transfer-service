import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Wallet, Send, ArrowUpRight, Clock, LayoutDashboard,
  History, Users, LogOut, Bell, Menu, X, RefreshCw, Plus
} from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const accessToken = localStorage.getItem('accessToken')
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null')

  const [customer, setCustomer] = useState(null)
  const [recipients, setRecipients] = useState([])
  const [transfers, setTransfers] = useState([])
  const [amount, setAmount] = useState('')
  const [recipientId, setRecipientId] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [accountReference, setAccountReference] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(false)
  const [recipientLoading, setRecipientLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  })

  const fee = amount && Number(amount) >= 10 && Number(amount) <= 1000
    ? Math.max(Number(amount) * 0.03, 2)
    : 0
  const total = Number(amount || 0) + fee

  async function loadDashboard() {
    setError('')
    try {
      const profileResponse = await fetch('/customers/me', {
        headers: authHeaders(),
      })

      if (profileResponse.status === 401) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        navigate('/login', { replace: true })
        return
      }

      const profile = await profileResponse.json()
      if (!profileResponse.ok) throw new Error(profile.error || 'Could not load profile')

      setCustomer(profile)
      setRecipients(profile.recipients || [])
      if (!recipientId && profile.recipients?.length) {
        setRecipientId(String(profile.recipients[0].id))
      }

      const transferResponse = await fetch(`/customers/${profile.id}/transfers`, {
        headers: authHeaders(),
      })
      if (!transferResponse.ok) throw new Error('Could not load transactions')
      setTransfers(await transferResponse.json())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    if (!accessToken) {
      navigate('/login', { replace: true })
      return
    }
    loadDashboard()
  }, [])

  async function createRecipient(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!recipientName.trim() || !accountReference.trim()) {
      setError('Enter the recipient name and account reference.')
      return
    }

    setRecipientLoading(true)
    try {
      const response = await fetch('/recipients', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ fullName: recipientName, accountReference }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not add recipient')

      setRecipients(previous => [...previous, data])
      setRecipientId(String(data.id))
      setRecipientName('')
      setAccountReference('')
      setMessage('Recipient added successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setRecipientLoading(false)
    }
  }

  async function createTransfer(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!recipientId) {
      setError('Add and select a recipient before sending money.')
      return
    }
    if (!amount || Number(amount) < 10 || Number(amount) > 1000) {
      setError('Enter an amount between $10 and $1,000.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/transfers', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          customerId: customer.id,
          recipientId: Number(recipientId),
          amount: Number(amount).toFixed(2),
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.amount?.[0] || data.error || 'Could not create transfer')
      }

      setMessage(`Transfer #${data.id} created successfully.`)
      setAmount('')
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function cancelTransfer(id) {
    setError('')
    setMessage('')
    try {
      const response = await fetch(`/transfers/${id}/cancel`, {
        method: 'PATCH',
        headers: authHeaders(),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not cancel transfer')
      setMessage(`Transfer #${id} cancelled successfully.`)
      await loadDashboard()
    } catch (err) {
      setError(err.message)
    }
  }

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  const filteredTransfers = filter === 'ALL'
    ? transfers
    : transfers.filter(transfer => transfer.status === filter)
  const totalSent = transfers.reduce((sum, transfer) => sum + Number(transfer.amount), 0)
  const pendingCount = transfers.filter(transfer => transfer.status === 'PENDING').length

  const statusStyle = {
    PENDING: 'bg-amber-100 text-amber-700',
    PAID: 'bg-green-100 text-green-700',
    FAILED: 'bg-red-100 text-red-700',
    CANCELLED: 'bg-slate-200 text-slate-600',
  }

  const displayName = customer?.fullName || storedUser?.fullName || 'User'
  const initials = displayName.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen flex">
      <aside className={`${mobileMenu ? 'block' : 'hidden'} md:block fixed md:static z-20 w-64 min-h-screen bg-[#102b55] text-white p-6`}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-xl"><Wallet size={24} /></div>
            <span className="text-2xl font-bold">Wiremit</span>
          </div>
          <button className="md:hidden" onClick={() => setMobileMenu(false)}><X /></button>
        </div>

        <p className="text-xs uppercase tracking-widest text-blue-300 mb-4">Menu</p>
        <nav className="space-y-3">
          <a href="#dashboard" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600"><LayoutDashboard size={19} /> Dashboard</a>
          <a href="#send" className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-800"><Send size={19} /> Send Money</a>
          <a href="#transactions" className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-800"><History size={19} /> Transactions</a>
          <a href="#recipients" className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-800"><Users size={19} /> Recipients</a>
        </nav>

        <button onClick={logout} className="mt-16 w-full flex items-center gap-3 p-3 rounded-xl border border-blue-700 hover:bg-blue-800">
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setMobileMenu(true)}><Menu /></button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold">Dashboard</h1>
              <p className="text-sm text-slate-500">Welcome back, {displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-full bg-slate-100"><Bell size={19} /></button>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center">{initials}</div>
          </div>
        </header>

        <div id="dashboard" className="p-5 md:p-8 max-w-7xl mx-auto">
          {error && <div className="mb-5 bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>}
          {message && <div className="mb-5 bg-green-50 text-green-700 p-4 rounded-xl">{message}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            <div className="bg-[#17468b] text-white p-6 rounded-2xl shadow-sm">
              <div className="flex justify-between items-center"><span className="text-blue-100">Total transferred</span><Wallet /></div>
              <p className="text-3xl font-bold mt-5">${totalSent.toFixed(2)}</p>
              <p className="text-sm text-blue-200 mt-2">Across your transactions</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center text-slate-500"><span>Total transactions</span><ArrowUpRight /></div>
              <p className="text-3xl font-bold mt-5">{transfers.length}</p>
              <p className="text-sm text-slate-500 mt-2">Recorded transfers</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center text-slate-500"><span>Pending transfers</span><Clock /></div>
              <p className="text-3xl font-bold mt-5">{pendingCount}</p>
              <p className="text-sm text-slate-500 mt-2">Awaiting completion</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <section id="send" className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 text-blue-700 p-3 rounded-xl"><Send /></div>
                <div><h2 className="text-lg font-bold">Send Money</h2><p className="text-sm text-slate-500">Create a new transfer</p></div>
              </div>

              <form onSubmit={createTransfer} className="space-y-5">
                <div><label className="block text-sm font-medium mb-2">Customer</label><input value={displayName} disabled className="w-full p-3 rounded-xl border bg-slate-50 text-slate-500" /></div>
                <div>
                  <label className="block text-sm font-medium mb-2">Select recipient</label>
                  <select value={recipientId} onChange={event => setRecipientId(event.target.value)} className="w-full p-3 rounded-xl border border-slate-200 outline-blue-500" disabled={!recipients.length}>
                    {!recipients.length && <option value="">No recipients yet</option>}
                    {recipients.map(recipient => <option key={recipient.id} value={recipient.id}>{recipient.fullName} ({recipient.accountReference})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Amount (USD)</label>
                  <input type="number" min="10" max="1000" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="Enter amount" className="w-full p-3 rounded-xl border border-slate-200 outline-blue-500" />
                  <p className="text-xs text-slate-400 mt-2">Minimum $10 · Maximum $1,000</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Transfer amount</span><span>${Number(amount || 0).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Transfer fee (3%, min $2)</span><span>${fee.toFixed(2)}</span></div>
                  <div className="border-t pt-3 flex justify-between font-bold text-base"><span>Total to pay</span><span className="text-blue-700">${total.toFixed(2)}</span></div>
                </div>
                <button disabled={loading || !recipients.length} className="w-full bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold p-3 rounded-xl flex items-center justify-center gap-2">
                  <Send size={18} /> {loading ? 'Processing...' : 'Send Transfer'}
                </button>
              </form>

              <form id="recipients" onSubmit={createRecipient} className="mt-6 pt-6 border-t space-y-3">
                <h3 className="text-sm font-bold flex items-center gap-2"><Plus size={16} /> Add recipient</h3>
                <input value={recipientName} onChange={event => setRecipientName(event.target.value)} placeholder="Recipient name" className="w-full p-3 rounded-xl border" />
                <input value={accountReference} onChange={event => setAccountReference(event.target.value)} placeholder="Account reference" className="w-full p-3 rounded-xl border" />
                <button disabled={recipientLoading} className="w-full border border-blue-700 text-blue-700 p-3 rounded-xl font-semibold">{recipientLoading ? 'Adding...' : 'Add Recipient'}</button>
              </form>
            </section>

            <section id="transactions" className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row justify-between gap-3 mb-6">
                <div><h2 className="text-lg font-bold">Recent Transactions</h2><p className="text-sm text-slate-500">Your latest money transfers</p></div>
                <button onClick={loadDashboard} className="flex items-center gap-2 text-blue-700 text-sm font-medium"><RefreshCw size={16} /> Refresh</button>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {['ALL', 'PENDING', 'PAID', 'FAILED', 'CANCELLED'].map(status => (
                  <button key={status} onClick={() => setFilter(status)} className={`px-3 py-2 rounded-lg text-xs font-semibold ${filter === status ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{status}</button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredTransfers.length === 0 && <p className="text-center text-slate-400 py-10">No transactions found.</p>}
                {filteredTransfers.map(transfer => (
                  <div key={transfer.id} className="border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 text-blue-700 p-3 rounded-xl"><ArrowUpRight /></div>
                      <div><p className="font-semibold">{transfer.recipientName}</p><p className="text-xs text-slate-500">Transfer #{transfer.id} · {new Date(transfer.created_at).toLocaleDateString()}</p></div>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-bold">${Number(transfer.total).toFixed(2)}</p>
                      <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-semibold ${statusStyle[transfer.status]}`}>{transfer.status}</span>
                      {transfer.status === 'PENDING' && <button onClick={() => cancelTransfer(transfer.id)} className="ml-3 text-xs text-red-600 hover:underline">Cancel</button>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <footer className="text-center text-xs text-slate-400 py-8">Wiremit Money Transfer Service · 2026</footer>
        </div>
      </main>
    </div>
  )
}
