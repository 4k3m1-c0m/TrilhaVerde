import { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { getCurrentPosition, takePhoto } from './lib/native'
import MapView from './components/MapView'
import { Compass, MapPin, Plus, LogOut, Camera, LocateFixed, Leaf, Trash2, X, Mountain, AlertCircle } from 'lucide-react'

const fallbackCenter = [-23.5015, -47.4526] // centro aproximado de Sorocaba; altere se necessário

function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    if (!isSupabaseConfigured) {
      setMessage('Configure o arquivo .env com a URL e a chave pública do Supabase.')
      return
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setMessage('Cadastro realizado! Confira seu e-mail se a confirmação estiver ativada no Supabase.')
      }
    } catch (error) {
      setMessage(error.message || 'Não foi possível realizar a operação.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand-mark"><Leaf size={30} /></div>
        <p className="eyebrow">EXPLORE COM RESPONSABILIDADE</p>
        <h1>Trilha<span>Verde</span></h1>
        <p className="muted auth-subtitle">Seu guia para descobrir mirantes, nascentes e caminhos pela natureza.</p>
        <div className="tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => { setMode('login'); setMessage('') }}>Entrar</button>
          <button className={mode === 'signup' ? 'tab active' : 'tab'} onClick={() => { setMode('signup'); setMessage('') }}>Criar conta</button>
        </div>
        <form onSubmit={handleSubmit} className="form-stack">
          <label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seuemail@exemplo.com" required /></label>
          <label>Senha<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" minLength={6} required /></label>
          {message && <p className="notice"><AlertCircle size={16} />{message}</p>}
          <button className="primary-btn full" disabled={loading}>{loading ? 'Aguarde...' : mode === 'login' ? 'Entrar na minha conta' : 'Cadastrar'}</button>
        </form>
        <p className="auth-foot">Preserve a natureza. Aproveite cada caminho.</p>
      </div>
    </main>
  )
}

function NewPointModal({ onClose, onSave }) {
  const [name, setName] = useState('')
  const [difficulty, setDifficulty] = useState('Leve')
  const [coords, setCoords] = useState(null)
  const [photo, setPhoto] = useState('')
  const [loadingGps, setLoadingGps] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function locate() {
    setError('')
    setLoadingGps(true)
    try {
      setCoords(await getCurrentPosition())
    } catch (err) {
      setError(err.message || 'Não foi possível obter a localização.')
    } finally {
      setLoadingGps(false)
    }
  }

  async function photograph() {
    setError('')
    try {
      setPhoto(await takePhoto())
    } catch (err) {
      setError(err.message || 'Não foi possível tirar a foto.')
    }
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!coords) return setError('Capture sua localização antes de salvar.')
    setSaving(true)
    try {
      await onSave({ nome_ponto: name.trim(), dificuldade: difficulty, foto_base64: photo || null, ...coords })
      onClose()
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o ponto.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section className="modal">
        <div className="modal-head"><div><p className="eyebrow">NOVO REGISTRO</p><h2>Salvar waypoint</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X /></button></div>
        <form onSubmit={submit} className="form-stack">
          <label>Nome do ponto<input value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Mirante da Pedra" required maxLength={70} /></label>
          <label>Dificuldade
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option>Leve</option><option>Moderada</option><option>Difícil</option>
            </select>
          </label>
          <div className="native-actions">
            <button type="button" className="secondary-btn" onClick={locate} disabled={loadingGps}><LocateFixed size={18} />{loadingGps ? 'Localizando...' : coords ? 'GPS capturado' : 'Capturar GPS'}</button>
            <button type="button" className="secondary-btn" onClick={photograph}><Camera size={18} />{photo ? 'Trocar foto' : 'Adicionar foto'}</button>
          </div>
          {coords && <p className="success-text">Localização: {coords.latitude.toFixed(6)}, {coords.longitude.toFixed(6)}</p>}
          {photo && <img src={photo} className="photo-preview" alt="Prévia do ponto" />}
          {error && <p className="notice"><AlertCircle size={16} />{error}</p>}
          <button className="primary-btn full" disabled={saving}>{saving ? 'Salvando...' : 'Salvar ponto da trilha'}</button>
        </form>
      </section>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [points, setPoints] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const [center, setCenter] = useState(fallbackCenter)

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => setSession(currentSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user) loadPoints()
    else setPoints([])
  }, [session])

  async function loadPoints() {
    const { data, error } = await supabase.from('pontos_trilha').select('*').order('created_at', { ascending: false })
    if (error) setNotice(error.message)
    else setPoints(data || [])
  }

  async function savePoint(point) {
    const { data, error } = await supabase.from('pontos_trilha').insert({
      ...point,
      user_id: session.user.id,
    }).select().single()
    if (error) throw error
    setPoints(current => [data, ...current])
    setSelected(data)
    setCenter([data.latitude, data.longitude])
    setNotice('Ponto salvo com sucesso!')
  }

  async function deletePoint(id) {
    const { error } = await supabase.from('pontos_trilha').delete().eq('id', id)
    if (error) return setNotice(error.message)
    setPoints(current => current.filter(point => point.id !== id))
    setSelected(null)
    setNotice('Ponto excluído.')
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  const countLabel = useMemo(() => `${points.length} ${points.length === 1 ? 'ponto salvo' : 'pontos salvos'}`, [points.length])

  if (authLoading) return <div className="loading-screen">Carregando TrilhaVerde...</div>
  if (!session) return <AuthScreen />

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark small"><Leaf size={21} /></div><div><strong>Trilha<span>Verde</span></strong><small>GUIA DE TRILHAS</small></div></div>
        <button className="logout-btn" onClick={logout}><LogOut size={17} /><span>Sair</span></button>
      </header>
      <main className="dashboard">
        <section className="welcome-row">
          <div><p className="eyebrow">SEU GUIA DIGITAL</p><h1>Explore novos caminhos.</h1><p className="muted">Registre lugares especiais e encontre seus pontos no mapa.</p></div>
          <button className="primary-btn add-btn" onClick={() => setShowModal(true)}><Plus size={19} />Novo ponto</button>
        </section>
        {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice('')}><X size={15} /></button></div>}
        <section className="stats-row">
          <div className="stat-card"><div className="stat-icon"><MapPin /></div><div><strong>{points.length}</strong><span>Pontos registrados</span></div></div>
          <div className="stat-card"><div className="stat-icon"><Compass /></div><div><strong>{countLabel}</strong><span>Na sua coleção</span></div></div>
        </section>
        <section className="map-section">
          <div className="section-heading"><div><p className="eyebrow">MAPA INTERATIVO</p><h2>Pontos mapeados</h2></div><span className="map-hint"><Mountain size={16} /> OpenStreetMap</span></div>
          <MapView points={points} center={center} onSelect={setSelected} />
        </section>
        <section className="points-section">
          <div className="section-heading"><div><p className="eyebrow">SEUS REGISTROS</p><h2>Meus pontos</h2></div><span className="muted">{points.length} encontrados</span></div>
          {points.length === 0 ? (
            <div className="empty-state"><div className="empty-icon"><MapPin size={25} /></div><h3>Nenhum ponto por aqui ainda</h3><p>Quando encontrar um mirante, nascente ou lugar especial, salve sua localização.</p><button className="secondary-btn" onClick={() => setShowModal(true)}><Plus size={17} />Adicionar primeiro ponto</button></div>
          ) : (
            <div className="point-grid">{points.map(point => (
              <article className={`point-card ${selected?.id === point.id ? 'selected' : ''}`} key={point.id} onClick={() => { setSelected(point); setCenter([point.latitude, point.longitude]) }}>
                {point.foto_base64 ? <img src={point.foto_base64} alt={point.nome_ponto} /> : <div className="point-placeholder"><Mountain size={28} /></div>}
                <div className="point-info"><div className="point-title"><h3>{point.nome_ponto}</h3><span className="difficulty">{point.dificuldade}</span></div><p><MapPin size={14} />{Number(point.latitude).toFixed(5)}, {Number(point.longitude).toFixed(5)}</p>
                  <button className="delete-btn" onClick={e => { e.stopPropagation(); deletePoint(point.id) }}><Trash2 size={14} />Excluir</button>
                </div>
              </article>
            ))}</div>
          )}
        </section>
      </main>
      <footer className="footer">TrilhaVerde Guia <span>•</span> Explore, registre e preserve.</footer>
      {showModal && <NewPointModal onClose={() => setShowModal(false)} onSave={savePoint} />}
    </div>
  )
}
