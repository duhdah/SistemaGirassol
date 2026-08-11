import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function Login({ onLoginSucesso }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [modoCadastro, setModoCadastro] = useState(false)

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (modoCadastro) {
        const { error } = await supabase.auth.signUp({
          email,
          password
        })
        if (error) throw error
        alert('Conta criada com sucesso! Você já pode entrar.')
        setModoCadastro(false)
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        })
        if (error) throw error
        alert('Login realizado com sucesso!')
        if (onLoginSucesso) onLoginSucesso(data.session)
      }
    } catch (err) {
      alert('Erro na autenticação: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={{ color: '#1e293b', margin: '0 0 8px 0', fontSize: '1.8rem' }}>🌻 Sistema Girassol</h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>
            {modoCadastro ? 'Cadastre-se para acessar o sistema' : 'Identifique-se para acessar o sistema'}
          </p>
        </div>

        <form onSubmit={handleAuth} style={formStyle}>
          <div>
            <label style={labelStyle}>E-mail institucional/pessoal:</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="seuemail@exemplo.com"
              required 
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Senha:</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="Sua senha"
              required 
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={loading} style={btnSubmitStyle}>
            {loading 
              ? 'Aguarde...' 
              : (modoCadastro ? 'Confirmar cadastro' : 'Entrar no sistema')
            }
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
          <button 
            type="button" 
            onClick={() => setModoCadastro(!modoCadastro)} 
            style={btnToggleStyle}
          >
            {modoCadastro 
              ? 'Já possui uma conta? Clique aqui para fazer login' 
              : 'Primeiro acesso? Clique aqui para criar uma conta'
            }
          </button>
        </div>
      </div>
    </div>
  )
}

const containerStyle = {
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#f1f5f9',
  padding: '20px'
}

const cardStyle = {
  background: '#ffffff',
  borderRadius: '12px',
  padding: '30px',
  width: '100%',
  maxWidth: '420px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
}

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '15px'
}

const labelStyle = {
  display: 'block',
  fontSize: '0.9rem',
  fontWeight: 'bold',
  color: '#334155',
  marginBottom: '6px'
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '6px',
  border: '1px solid #cbd5e1',
  fontSize: '0.95rem',
  boxSizing: 'border-box'
}

const btnSubmitStyle = {
  background: '#0284c7',
  color: 'white',
  border: 'none',
  padding: '12px',
  borderRadius: '6px',
  fontSize: '1rem',
  fontWeight: 'bold',
  cursor: 'pointer',
  marginTop: '10px',
  transition: 'background 0.2s'
}

const btnToggleStyle = {
  background: 'none',
  border: 'none',
  color: '#2563eb',
  fontSize: '0.85rem',
  cursor: 'pointer',
  textDecoration: 'underline'
}