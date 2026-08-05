import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

export default function RegistroJuridico({ familias, onSucesso }) {
  const [loading, setLoading] = useState(false)
  const [familiaId, setFamiliaId] = useState('')
  const [dependentes, setDependentes] = useState([])
  const [pessoaAtendida, setPessoaAtendida] = useState('')

  const [dataAtendimento, setDataAtendimento] = useState(new Date().toISOString().split('T')[0])
  const [horario, setHorario] = useState('')
  const [modalidade, setModalidade] = useState('Presencial')
  const [modalidadeOutro, setModalidadeOutro] = useState('')
  const [relatoCaso, setRelatoCaso] = useState('')
  const [partesEnvolvidas, setPartesEnvolvidas] = useState('')
  const [orientacaoPrestada, setOrientacaoPrestada] = useState('')
  const [encaminhamento, setEncaminhamento] = useState('Apenas orientação jurídica')
  const [encaminhamentoOutro, setEncaminhamentoOutro] = useState('')
  const [retornoData, setRetornoData] = useState('')
  const [retornoHorario, setRetornoHorario] = useState('')

  const [docs, setDocs] = useState({
    semDocumentos: false,
    docRg: false,
    docCpf: false,
    docComprovanteResidencia: false,
    docCarteiraTrabalho: false,
    docContrato: false,
    docProcessoJudicial: false,
    docMedicos: false,
    docOutros: ''
  })

  useEffect(() => {
    async function carregarPessoas() {
      if (!familiaId) {
        setDependentes([])
        setPessoaAtendida('')
        return
      }

      const famEncontrada = familias.find(f => f.id === parseInt(familiaId))
      const nomeResp = famEncontrada ? (famEncontrada.nomeCompleto || famEncontrada.nomecompleto) : ''
      
      const { data } = await supabase
        .from('dependente')
        .select('nome, parentesco')
        .eq('familia_id', familiaId)

      setDependentes(data || [])
      setPessoaAtendida(`${nomeResp} (Responsável)`)
    }

    carregarPessoas()
  }, [familiaId, familias])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!familiaId) return alert('Selecione uma família.')
    if (!pessoaAtendida) return alert('Selecione a pessoa atendida.')

    setLoading(true)

    try {
      const payload = {
        familia_id: parseInt(familiaId),
        pessoaatendida: pessoaAtendida,           
        dataatendimento: dataAtendimento,       
        horario,
        modalidade,
        modalidadeoutro: modalidade === 'Outro' ? modalidadeOutro : null,
        relatocaso: relatoCaso,
        partesenvolvidas: partesEnvolvidas,
        orientacaoprestada: orientacaoPrestada,
        encaminhamento,
        encaminhamentooutro: encaminhamento === 'Encaminhamento para outro órgão' ? encaminhamentoOutro : null,
        retornodata: retornoData || null,
        retornohorario: retornoHorario || null,
        semdocumentos: docs.semDocumentos,
        docrg: docs.docRg,
        doccpf: docs.docCpf,
        doccomprovanteresidencia: docs.docComprovanteResidencia,
        doccarteiratrabalho: docs.docCarteiraTrabalho,
        doccontrato: docs.docContrato,
        docprocessojudicial: docs.docProcessoJudicial,
        docmedicos: docs.docMedicos,
        docoutros: docs.docOutros || null
    }

      const { error } = await supabase
        .from('atendimento_juridico')
        .insert([payload])

      if (error) throw error

      alert('Atendimento jurídico registrado com sucesso!')
      if (onSucesso) onSucesso()

    } catch (err) {
      alert('Erro ao registrar atendimento: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const famAtual = familias.find(f => f.id === parseInt(familiaId))
  const nomeResp = famAtual ? (famAtual.nomeCompleto || famAtual.nomecompleto) : ''

  return (
    <div className="card-form" style={{ maxWidth: '750px', margin: '0 auto' }}>
      <h2>Registrar orientação jurídica</h2>

      <form onSubmit={handleSubmit}>
        <div style={verticalContainerStyle}>
          
          <fieldset style={fieldsetStyle}>
            <legend style={legendStyle}>1. Identificação do assistido</legend>
            <div style={verticalContainerStyle}>
              
              <div>
                <label><strong>Família:</strong></label>
                <select value={familiaId} onChange={e => setFamiliaId(e.target.value)} required>
                  <option value="">Selecione uma família...</option>
                  {familias.map(f => (
                    <option key={f.id} value={f.id}>
                      #{f.id} - {f.nomeCompleto || f.nomecompleto}
                    </option>
                  ))}
                </select>
              </div>

              {familiaId && (
                <div>
                  <label><strong>Pessoa atendida:</strong></label>
                  <select value={pessoaAtendida} onChange={e => setPessoaAtendida(e.target.value)} required>
                    <option value={`${nomeResp} (Responsável)`}>
                      {nomeResp} (Responsável)
                    </option>
                    {dependentes.map((d, index) => (
                      <option key={index} value={`${d.nome} (${d.parentesco || 'Dependente'})`}>
                        {d.nome} ({d.parentesco || 'Dependente'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label>Data do atendimento:</label>
                <input type="date" value={dataAtendimento} onChange={e => setDataAtendimento(e.target.value)} required />
              </div>

              <div>
                <label>Horário:</label>
                <input type="time" value={horario} onChange={e => setHorario(e.target.value)} />
              </div>

              <div>
                <label>Modalidade do atendimento:</label>
                <select value={modalidade} onChange={e => setModalidade(e.target.value)}>
                  <option value="Presencial">Presencial</option>
                  <option value="Telefone">Telefone</option>
                  <option value="Videoconferência">Videoconferência</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              {modalidade === 'Outro' && (
                <div>
                  <label>Especifique a modalidade:</label>
                  <input type="text" value={modalidadeOutro} onChange={e => setModalidadeOutro(e.target.value)} required />
                </div>
              )}

            </div>
          </fieldset>

          <fieldset style={fieldsetStyle}>
            <legend style={legendStyle}>2. Relato do caso e partes envolvidas</legend>
            <div style={verticalContainerStyle}>
              <div>
                <label>Relato do caso:</label>
                <textarea 
                  rows="5" 
                  value={relatoCaso} 
                  onChange={e => setRelatoCaso(e.target.value)} 
                  placeholder="Descreva detalhadamente o caso relatado pela pessoa..." 
                />
              </div>

              <div>
                <label>Partes envolvidas (se houver):</label>
                <textarea 
                  rows="2" 
                  value={partesEnvolvidas} 
                  onChange={e => setPartesEnvolvidas(e.target.value)} 
                  placeholder="Nome das partes contrárias, empresas, órgãos, etc." 
                />
              </div>
            </div>
          </fieldset>

          <fieldset style={fieldsetStyle}>
            <legend style={legendStyle}>3. Documentos apresentados</legend>
            <div style={verticalContainerStyle}>
              
              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.semDocumentos} onChange={e => setDocs({ ...docs, semDocumentos: e.target.checked })} />
                Sem documentos apresentados
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docRg} onChange={e => setDocs({ ...docs, docRg: e.target.checked })} />
                RG
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docCpf} onChange={e => setDocs({ ...docs, docCpf: e.target.checked })} />
                CPF
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docComprovanteResidencia} onChange={e => setDocs({ ...docs, docComprovanteResidencia: e.target.checked })} />
                Comprovante de residência
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docCarteiraTrabalho} onChange={e => setDocs({ ...docs, docCarteiraTrabalho: e.target.checked })} />
                Carteira de trabalho
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docContrato} onChange={e => setDocs({ ...docs, docContrato: e.target.checked })} />
                Contrato
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docProcessoJudicial} onChange={e => setDocs({ ...docs, docProcessoJudicial: e.target.checked })} />
                Processo judicial
              </label>

              <label style={checkboxLabelStyle}>
                <input type="checkbox" style={checkboxInputStyle} checked={docs.docMedicos} onChange={e => setDocs({ ...docs, docMedicos: e.target.checked })} />
                Documentos médicos
              </label>

              <div>
                <label>Outros Documentos:</label>
                <input type="text" value={docs.docOutros} onChange={e => setDocs({ ...docs, docOutros: e.target.value })} placeholder="Especifique se houver" />
              </div>

            </div>
          </fieldset>

          <fieldset style={fieldsetStyle}>
            <legend style={legendStyle}>4. Orientação jurídica e encaminhamento</legend>
            <div style={verticalContainerStyle}>
              
              <div>
                <label>Orientação jurídica prestada:</label>
                <textarea 
                  rows="4" 
                  value={orientacaoPrestada} 
                  onChange={e => setOrientacaoPrestada(e.target.value)} 
                  placeholder="Descreva a orientação e providências sugeridas..." 
                />
              </div>

              <div>
                <label>Encaminhamento:</label>
                <select value={encaminhamento} onChange={e => setEncaminhamento(e.target.value)}>
                  <option value="Apenas orientação jurídica">Apenas orientação jurídica</option>
                  <option value="Encaminhamento para Defensoria Pública">Encaminhamento para Defensoria Pública</option>
                  <option value="Encaminhamento para outro órgão">Encaminhamento para outro órgão</option>
                  <option value="Retorno agendado">Retorno agendado</option>
                </select>
              </div>

              {encaminhamento === 'Encaminhamento para outro órgão' && (
                <div>
                  <label>Qual outro órgão?</label>
                  <input type="text" value={encaminhamentoOutro} onChange={e => setEncaminhamentoOutro(e.target.value)} required />
                </div>
              )}

              {encaminhamento === 'Retorno agendado' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label>Data do retorno:</label>
                    <input type="date" value={retornoData} onChange={e => setRetornoData(e.target.value)} required />
                  </div>
                  <div>
                    <label>Horário do retorno:</label>
                    <input type="time" value={retornoHorario} onChange={e => setRetornoHorario(e.target.value)} />
                  </div>
                </div>
              )}

            </div>
          </fieldset>

          <button type="submit" disabled={loading} className="btn-submit">
            {loading ? 'Salvando...' : 'Registrar orientação jurídica'}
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
  alignItems: 'flex-start',
  textAlign: 'left',
  width: '100%'
}

const checkboxLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
  fontSize: '0.95rem',
  color: '#1e293b'
}

const checkboxInputStyle = {
  width: '18px',
  height: '18px',
  cursor: 'pointer',
  flexShrink: 0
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