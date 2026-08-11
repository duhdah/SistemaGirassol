import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function RegistroRoupas({ familias, onSucesso }) {
  const [familiaId, setFamiliaId] = useState('')
  const [dataRecebimento, setDataRecebimento] = useState(new Date().toISOString().split('T')[0])
  const [nPecas, setNPecas] = useState(1)
  const [observacoes, setObservacoes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!familiaId) return alert('Selecione uma família.')

    setLoading(true)

    try {
      const payload = {
        familia_id: parseInt(familiaId),
        datarecebimento: dataRecebimento,
        npecas: parseInt(nPecas) || 1,
        observacoes: observacoes || null
      }

      const { error } = await supabase
        .from('doacao_roupas')
        .insert([payload])

      if (error) throw error

      alert('Doação de roupas registrada com sucesso!')

      setFamiliaId('')
      setNPecas(1)
      setObservacoes('')
      
      if (onSucesso) onSucesso()

    } catch (err) {
      alert('Erro ao registrar doação: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card-form" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ color: '#1e293b', marginBottom: '15px' }}>👕 Registrar Doação de Roupas</h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label><strong>Selecione a família beneficiada*:</strong></label>
          <select value={familiaId} onChange={(e) => setFamiliaId(e.target.value)} required>
            <option value="">Selecione uma família...</option>
            {familias.map((f) => (
              <option key={f.id} value={f.id}>
                #{f.id} - {f.nomeCompleto || f.nomecompleto}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label><strong>Data da doação*:</strong></label>
          <input 
            type="date" 
            value={dataRecebimento} 
            onChange={(e) => setDataRecebimento(e.target.value)} 
            required 
          />
        </div>

        <div>
          <label><strong>Quantidade de peças*:</strong></label>
          <input 
            type="number" 
            min="1" 
            value={nPecas} 
            onChange={(e) => setNPecas(e.target.value)} 
            required 
          />
        </div>

        <div>
          <label><strong>Observações / Descrição dos itens:</strong></label>
          <textarea 
            value={observacoes} 
            onChange={(e) => setObservacoes(e.target.value)} 
            placeholder="Ex: 2 casacos M, 3 calças infantis" 
            rows="3"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-submit" style={{ marginTop: '10px' }}>
          {loading ? 'Registrando...' : 'Registrar doação'}
        </button>
      </form>
    </div>
  )
}