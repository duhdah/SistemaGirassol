import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'
import Login from './Login'
import CadastroFamilia from './CadastroFamilia'
import DetalhesFamilia from './DetalhesFamilia'
import RegistroCesta from './RegistroCesta'
import RegistroJuridico from './RegistroJuridico'

export default function App() {
  const [session, setSession] = useState(null)
  const [carregandoSessao, setCarregandoSessao] = useState(true)
  const [telaAtiva, setTelaAtiva] = useState('consultar')

  const [familias, setFamilias] = useState([])
  const [nome, setNome] = useState('')
  const [genero, setGenero] = useState('')
  const [moradia, setMoradia] = useState('Situação de rua')
  const [loading, setLoading] = useState(false)

  const [familiaSelecionadaModal, setFamiliaSelecionadaModal] = useState(null)
  const [familiaSelecionada, setFamiliaSelecionada] = useState('')
  const [tipoCesta, setTipoCesta] = useState('Padrão')
  const [obsCesta, setObsCesta] = useState('')

  const [numpecas, setNumpecas] = useState(1)
  const [obsRoupas, setObsRoupas] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setCarregandoSessao(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setCarregandoSessao(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const carregarFamilias = async () => {
    const { data, error } = await supabase
      .from('familia')
      .select('*')
      .order('id', { ascending: false })

    if (!error && data) setFamilias(data)
  }

  useEffect(() => {
    if (session) {
      carregarFamilias()
    }
  }, [session])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  if (carregandoSessao) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif' }}>
        <p>🔄 Carregando Sistema Girassol...</p>
      </div>
    )
  }

  if (!session) {
    return <Login onLoginSucesso={(novaSessao) => setSession(novaSessao)} />
  }

  async function handleCadastrarFamilia(e) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('familia')
      .insert([{ nomecompleto: nome, genero: genero, tipomoradia: moradia, cidade: 'Pelotas' }])

    setLoading(false)

    if (error) {
      alert('Erro ao cadastrar: ' + error.message)
    } else {
      alert('Família cadastrada com sucesso!')
      setNome('')
      setGenero('')
      carregarFamilias()
      setTelaAtiva('consultar') 
    }
  }

  async function handleRegistrarCesta(e) {
    e.preventDefault()
    if (!familiaSelecionada) return alert('Selecione uma família.')

    setLoading(true)
    const { error } = await supabase
      .from('cesta_basica')
      .insert([{ familia_id: familiaSelecionada, tipoCesta: tipoCesta, observacoes: obsCesta }])

    setLoading(false)

    if (error) {
      alert('Erro ao registrar cesta: ' + error.message)
    } else {
      alert('Doação de cesta registrada com sucesso!')
      setFamiliaSelecionada('')
      setObsCesta('')
      setTelaAtiva('menu')
    }
  }

  async function handleRegistrarRoupas(e) {
    e.preventDefault()
    if (!familiaSelecionada) return alert('Selecione uma família.')

    setLoading(true)
    const { error } = await supabase
      .from('doacao_roupas')
      .insert([{ familia_id: familiaSelecionada, npecas: parseInt(numpecas), observacoes: obsRoupas }])

    setLoading(false)

    if (error) {
      alert('Erro ao registrar roupas: ' + error.message)
    } else {
      alert('Doação de roupas registrada com sucesso!')
      setFamiliaSelecionada('')
      setObsRoupas('')
      setTelaAtiva('menu')
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '30px auto', fontFamily: 'sans-serif', padding: '0 20px' }}>
      
      <header style={{ textAlign: 'center', marginBottom: '30px', borderBottom: '2px solid #f1c40f', paddingBottom: '15px' }}>
        <h1 style={{ color: '#2c3e50', margin: '0 0 10px 0', fontSize: '2.5rem' }}>Sistema Girassol</h1>
        <p style={{ color: '#7f8c8d', margin: 0 }}>Gestão de atividades da ONG Alimentar</p>

        {telaAtiva !== 'menu' && (
          <button 
            onClick={() => setTelaAtiva('menu')}
            style={{ marginTop: '15px', background: '#7f8c8d', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}
          >
            ← Voltar ao menu principal
          </button>
        )}
      </header>

      {telaAtiva === 'menu' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
          <button onClick={() => setTelaAtiva('consultar')} className="btn-menu btn-blue">
            Consultar famílias
          </button>
          
          <button onClick={() => setTelaAtiva('cadastrar')} className="btn-menu btn-green">
            Cadastrar nova família
          </button>
          
          <button onClick={() => setTelaAtiva('cesta')} className="btn-menu btn-orange">
            Registrar doação de cesta
          </button>
          
          <button onClick={() => setTelaAtiva('juridico')} className="btn-menu btn-purple">
            Registrar atendimento jurídico
          </button>
          
          <button onClick={() => setTelaAtiva('roupas')} className="btn-menu btn-teal">
            Registrar doação de roupas
          </button>
        </div>
      )}

      {telaAtiva === 'consultar' && (
        <div>
          <h2>Consultar famílias assistidas ({familias.length})</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Clique na família para visualizar a ficha completa.</p>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
            <thead>
              <tr style={{ background: '#34495e', color: 'white' }}>
                <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Representante da Família</th>
                <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>Data do Cadastro</th>
                <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {familias.map((f) => {
                const rawData = f.dataCadastro || f.datacadastro
                const dataFormatada = rawData 
                  ? new Date(rawData).toLocaleDateString('pt-BR') 
                  : 'Data N/I'

                return (
                  <tr 
                    key={f.id} 
                    onClick={() => setFamiliaSelecionadaModal(f)}
                    style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>#{f.id}</td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      <strong style={{ color: '#2563eb' }}>{f.nomeCompleto || f.nomecompleto}</strong>
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                      {dataFormatada}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          setFamiliaSelecionadaModal(f)
                        }}
                        style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Ver detalhes
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {familiaSelecionadaModal && (
            <DetalhesFamilia 
              familia={familiaSelecionadaModal} 
              onFechar={() => setFamiliaSelecionadaModal(null)} 
            />
          )}
        </div>
      )}

      {telaAtiva === 'cadastrar' && (
        <CadastroFamilia onSucesso={() => setTelaAtiva('consultar')} />
      )}

      {telaAtiva === 'cesta' && (
        <RegistroCesta 
          familias={familias} 
          onSucesso={() => setTelaAtiva('menu')} 
        />
      )}

      {telaAtiva === 'roupas' && (
        <div className="card-form">
          <h2>Registrar doação de roupas</h2>
          <form onSubmit={handleRegistrarRoupas}>
            <label>Selecione a família beneficiada:</label>
            <select value={familiaSelecionada} onChange={(e) => setFamiliaSelecionada(e.target.value)} required>
              <option value="">Selecione uma família...</option>
              {familias.map((f) => (
                <option key={f.id} value={f.id}>{f.nomecompleto} (ID: {f.id})</option>
              ))}
            </select>

            <label>Quantidade de peças:</label>
            <input type="number" min="1" value={numpecas} onChange={(e) => setNumpecas(e.target.value)} required />

            <label>Observações/Descrição dos itens:</label>
            <textarea value={obsRoupas} onChange={(e) => setObsRoupas(e.target.value)} placeholder="Ex: 2 casacos M, 3 calças infantis" />

            <button type="submit" disabled={loading} className="btn-submit">Registrar Doação</button>
          </form>
        </div>
      )}

      {telaAtiva === 'juridico' && (
        <RegistroJuridico 
          familias={familias} 
          onSucesso={() => setTelaAtiva('menu')} 
        />
      )}

    </div>
  )
}

const navBtnStyle = (ativo) => ({
  padding: '10px 16px',
  borderRadius: '6px',
  border: '1px solid #cbd5e1',
  background: ativo ? '#0284c7' : '#ffffff',
  color: ativo ? '#ffffff' : '#334155',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.2s'
})

const btnLogoutStyle = {
  background: '#ef4444',
  color: 'white',
  border: 'none',
  padding: '8px 14px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: 'bold'
}