import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function RegistroCesta({ familias, onSucesso }) {
  const [familiaId, setFamiliaId] = useState('')
  const [tipocesta, setTipocesta] = useState('Padrão')
  const [observacoes, setObservacoes] = useState('')
  const [loading, setLoading] = useState(false)

  const [itens, setItens] = useState({
    arroz: { checado: false, qtd: 1 },
    feijao: { checado: false, qtd: 1 },
    massa: { checado: false, qtd: 1 },
    oleo: { checado: false, qtd: 1 },
    leite: { checado: false, qtd: 1 },
    cafe: { checado: false, qtd: 1 },
    farinha: { checado: false, qtd: 1 },
    bolacha: { checado: false, qtd: 1 },
    sal: { checado: false, qtd: 1 },
    acucar: { checado: false, qtd: 1 },
    molhotomate: { checado: false, qtd: 1 }
  })

  const handleCheck = (key) => {
    setItens(prev => ({
      ...prev,
      [key]: { ...prev[key], checado: !prev[key].checado }
    }))
  }

  const handleQtdChange = (key, valor) => {
    setItens(prev => ({
      ...prev,
      [key]: { ...prev[key], qtd: parseInt(valor) || 0 }
    }))
  }

  const marcarTodos = (status) => {
    setItens(prev => {
      const novoState = { ...prev }
      Object.keys(novoState).forEach(k => {
        novoState[k].checado = status
      })
      return novoState
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!familiaId) return alert('Selecione uma família!')

    setLoading(true)

    const payload = {
      familia_id: parseInt(familiaId),
      tipocesta,
      observacoes: observacoes || null,
      arroz: itens.arroz.checado ? itens.arroz.qtd : 0,
      feijao: itens.feijao.checado ? itens.feijao.qtd : 0,
      massa: itens.massa.checado ? itens.massa.qtd : 0,
      oleo: itens.oleo.checado ? itens.oleo.qtd : 0,
      leite: itens.leite.checado ? itens.leite.qtd : 0,
      cafe: itens.cafe.checado ? itens.cafe.qtd : 0,
      farinha: itens.farinha.checado ? itens.farinha.qtd : 0,
      bolacha: itens.bolacha.checado ? itens.bolacha.qtd : 0,
      sal: itens.sal.checado ? itens.sal.qtd : 0,
      acucar: itens.acucar.checado ? itens.acucar.qtd : 0,
      molhotomate: itens.molhotomate.checado ? itens.molhotomate.qtd : 0
    }

    try {
      const { error } = await supabase
        .from('cesta_basica')
        .insert([payload])

      if (error) throw error

      alert('Entrega de cesta básica registrada com sucesso!')
      
      setFamiliaId('')
      setObservacoes('')
      marcarTodos(false)
      if (onSucesso) onSucesso()

    } catch (err) {
      alert('Erro ao registrar entrega: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card-form" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <h2>Registrar entrega de cesta básica</h2>

      <form onSubmit={handleSubmit}>
        <div style={verticalContainerStyle}>
          
          <div>
            <label><strong>Selecione a família beneficiada*:</strong></label>
            <select value={familiaId} onChange={e => setFamiliaId(e.target.value)} required>
              <option value="">Selecione...</option>
              {familias.map(f => (
                <option key={f.id} value={f.id}>
                  #{f.id} - {f.nomeCompleto || f.nomecompleto}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px', margin: '10px 0' }}>
            <button type="button" onClick={() => marcarTodos(true)} style={btnAtalhoStyle}>
              Marcar todos os itens
            </button>
            <button type="button" onClick={() => marcarTodos(false)} style={{ ...btnAtalhoStyle, background: '#94a3b8' }}>
              Desmarcar todos
            </button>
          </div>

          <fieldset style={fieldsetStyle}>
            <legend style={legendStyle}>Itens recebidos na entrega</legend>
            <div style={verticalContainerStyle}>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.arroz.checado} onChange={() => handleCheck('arroz')} />
                  <span>Arroz (kg)</span>
                </label>
                {itens.arroz.checado && (
                  <input type="number" min="1" value={itens.arroz.qtd} onChange={e => handleQtdChange('arroz', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.feijao.checado} onChange={() => handleCheck('feijao')} />
                  <span>Feijão (kg)</span>
                </label>
                {itens.feijao.checado && (
                  <input type="number" min="1" value={itens.feijao.qtd} onChange={e => handleQtdChange('feijao', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.massa.checado} onChange={() => handleCheck('massa')} />
                  <span>Massa (pacote(s))</span>
                </label>
                {itens.massa.checado && (
                  <input type="number" min="1" value={itens.massa.qtd} onChange={e => handleQtdChange('massa', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.oleo.checado} onChange={() => handleCheck('oleo')} />
                  <span>Óleo (garrafa(s))</span>
                </label>
                {itens.oleo.checado && (
                  <input type="number" min="1" value={itens.oleo.qtd} onChange={e => handleQtdChange('oleo', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.leite.checado} onChange={() => handleCheck('leite')} />
                  <span>Leite (litros)</span>
                </label>
                {itens.leite.checado && (
                  <input type="number" min="1" value={itens.leite.qtd} onChange={e => handleQtdChange('leite', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.cafe.checado} onChange={() => handleCheck('cafe')} />
                  <span>Café (pacote(s))</span>
                </label>
                {itens.cafe.checado && (
                  <input type="number" min="1" value={itens.cafe.qtd} onChange={e => handleQtdChange('cafe', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.farinha.checado} onChange={() => handleCheck('farinha')} />
                  <span>Farinha de trigo (kg)</span>
                </label>
                {itens.farinha.checado && (
                  <input type="number" min="1" value={itens.farinha.qtd} onChange={e => handleQtdChange('farinha', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.bolacha.checado} onChange={() => handleCheck('bolacha')} />
                  <span>Bolacha (pacote(s))</span>
                </label>
                {itens.bolacha.checado && (
                  <input type="number" min="1" value={itens.bolacha.qtd} onChange={e => handleQtdChange('bolacha', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.sal.checado} onChange={() => handleCheck('sal')} />
                  <span>Sal (kg)</span>
                </label>
                {itens.sal.checado && (
                  <input type="number" min="1" value={itens.sal.qtd} onChange={e => handleQtdChange('sal', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.acucar.checado} onChange={() => handleCheck('acucar')} />
                  <span>Açúcar (kg)</span>
                </label>
                {itens.acucar.checado && (
                  <input type="number" min="1" value={itens.acucar.qtd} onChange={e => handleQtdChange('acucar', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

              <div style={itemRowStyle}>
                <label style={checkboxLabelStyle}>
                  <input type="checkbox" style={checkboxInputStyle} checked={itens.molhotomate.checado} onChange={() => handleCheck('molhotomate')} />
                  <span>Molho de tomate (pacote(s))</span>
                </label>
                {itens.molhotomate.checado && (
                  <input type="number" min="1" value={itens.molhotomate.qtd} onChange={e => handleQtdChange('molhotomate', e.target.value)} style={inputQtdStyle} />
                )}
              </div>

            </div>
          </fieldset>

          <div>
            <label>Itens adicionais:</label>
            <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex: Entregue cesta com acréscimo de leite infantil" rows="2" />
          </div>

          <button type="submit" disabled={loading} className="btn-submit">
            {loading ? 'Salvando entrega...' : 'Registrar entrega'}
          </button>

        </div>
      </form>
    </div>
  )
}

const verticalContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  textAlign: 'left'
}

const itemRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  width: '100%'
}

const checkboxLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
  fontSize: '0.95rem',
  color: '#1e293b',
  textAlign: 'left'
}

const checkboxInputStyle = {
  width: '18px',
  height: '18px',
  cursor: 'pointer',
  flexShrink: 0
}

const inputQtdStyle = {
  width: '65px',
  padding: '4px 8px',
  borderRadius: '4px',
  border: '1px solid #cbd5e1',
  textAlign: 'center',
  fontWeight: 'bold',
  fontSize: '0.9rem'
}

const fieldsetStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
  padding: '15px',
  background: '#ffffff',
  width: '100%',
  boxSizing: 'border-box'
}

const legendStyle = {
  fontWeight: 'bold',
  color: '#1e293b',
  padding: '0 8px'
}

const btnAtalhoStyle = {
  background: '#0284c7',
  color: 'white',
  border: 'none',
  padding: '6px 12px',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.85rem',
  fontWeight: 'bold'
}