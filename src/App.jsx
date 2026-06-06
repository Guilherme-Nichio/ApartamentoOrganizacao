import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { isConfigured } from './lib/supabase'
import { ToastProvider } from './components/Toast'
import { IconNest } from './components/Icons'
import Marketplace from './pages/Marketplace'
import ItemDetail from './pages/ItemDetail'
import Admin from './pages/Admin'

function Topbar() {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark"><IconNest size={22} color="#c9a24a" /></span>
          <span>
            <div className="brand-name">Ninho</div>
            <div className="brand-sub">tijolo por tijolo</div>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end>Cofre</NavLink>
          <NavLink to="/admin">Gestão</NavLink>
        </nav>
      </div>
    </header>
  )
}

function SetupScreen() {
  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <div className="hero">
        <span className="hero-eyebrow">Quase lá</span>
        <h1>Falta conectar o <em>Supabase</em></h1>
      </div>
      <div className="panel" style={{ marginTop: 22 }}>
        <p style={{ color: 'var(--ink-soft)', marginBottom: 16 }}>
          O app está funcionando, mas ainda não encontrou as credenciais do banco de dados.
          Crie um arquivo <code>.env</code> (copie do <code>.env.example</code>) e preencha:
        </p>
        <div className="pix-box" style={{ marginBottom: 16 }}>
          <div className="pix-code" style={{ maxHeight: 'none' }}>
            VITE_SUPABASE_URL=https://seu-projeto.supabase.co<br />
            VITE_SUPABASE_ANON_KEY=sua-chave-anon<br />
            VITE_ADMIN_PIN=1234
          </div>
        </div>
        <ol className="steps">
          <li>Crie um projeto grátis em supabase.com</li>
          <li>Rode o arquivo <b>supabase-schema.sql</b> no SQL Editor</li>
          <li>Copie a URL e a chave anon em Project Settings → API</li>
          <li>Cole no <b>.env</b> e rode <b>npm run dev</b> de novo</li>
        </ol>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-faint)' }}>
          O passo a passo completo está no arquivo <b>README.md</b>.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const loc = useLocation()
  return (
    <ToastProvider>
      <div className="app">
        <Topbar />
        <main style={{ flex: 1 }}>
          {!isConfigured ? (
            <SetupScreen />
          ) : (
            <Routes>
              <Route path="/" element={<Marketplace />} />
              <Route path="/item/:id" element={<ItemDetail />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Marketplace />} />
            </Routes>
          )}
        </main>
        <footer className="footer">
          <div className="container">
            Feito com carinho pra montar o nosso ninho · <Link to="/admin">Gestão</Link>
          </div>
        </footer>
      </div>
    </ToastProvider>
  )
}
