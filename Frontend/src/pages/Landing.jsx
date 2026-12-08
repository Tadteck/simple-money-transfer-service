
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Zap, Globe, Wallet } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="flex justify-between items-center px-6 md:px-16 py-5 border-b">
        <h1 className="text-2xl font-bold text-blue-800">Wiremit.</h1>
        <div className="flex gap-3">
          <Link to="/login" className="px-5 py-2 text-blue-700 font-semibold">Login</Link>
          <Link to="/register" className="bg-blue-700 text-white px-5 py-2 rounded-lg">Get Started</Link>
        </div>
      </nav>

      <section className="bg-[#102b55] text-white px-6 md:px-16 py-24 md:py-32">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-blue-300 font-semibold mb-4">SIMPLE. FAST. SECURE.</p>
            <h2 className="text-4xl md:text-6xl font-bold leading-tight">
              Send money with confidence.
            </h2>
            <p className="text-blue-100 mt-6 text-lg">
              A simple way to transfer money to your saved recipients.
              Know your fees before you send.
            </p>
            <div className="flex gap-4 mt-8">
              <Link to="/register" className="bg-blue-500 px-6 py-3 rounded-lg font-semibold flex items-center gap-2">
                Get Started <ArrowRight size={18}/>
              </Link>
              <Link to="/login" className="border border-white px-6 py-3 rounded-lg">Login</Link>
            </div>
          </div>
          <div className="bg-white text-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="bg-blue-100 text-blue-800 p-4 rounded-xl w-fit"><Wallet size={30}/></div>
            <p className="text-slate-500 mt-6">Example transfer</p>
            <h3 className="text-4xl font-bold mt-2">$100.00</h3>
            <div className="border-t mt-6 pt-5 space-y-3">
              <p className="flex justify-between"><span>Transfer fee</span><b>$3.00</b></p>
              <p className="flex justify-between text-lg"><span>Total</span><b className="text-blue-700">$103.00</b></p>
            </div>
            <p className="text-xs text-slate-400 mt-5">3% fee, minimum USD 2.00</p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center">Why choose Wiremit?</h2>
        <div className="grid md:grid-cols-3 gap-8 mt-10">
          {[
            [ShieldCheck, 'Reliable transfers', 'Your transfer details are recorded securely.'],
            [Zap, 'Simple process', 'Create and track transfers with ease.'],
            [Globe, 'Clear fees', 'Know the transfer fee and total before sending.']
          ].map(([Icon, title, description]) => (
            <div key={title} className="p-7 bg-slate-50 rounded-2xl">
              <Icon className="text-blue-700" size={32}/>
              <h3 className="font-bold text-xl mt-4">{title}</h3>
              <p className="text-slate-500 mt-2">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#102b55] text-blue-100 text-center p-6">
        © 2026 Wiremit Money Transfer Service
      </footer>
    </div>
  )
}
