import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function CadastroFamilia({ onSucesso }) {
  const [loading, setLoading] = useState(false)

  const [nomecompleto, setnomecompleto] = useState('')
  const [nomesocial, setnomesocial] = useState('')
  const [datanasc, setdatanasc] = useState('')
  const [naturalidade, setNaturalidade] = useState('')
  const [genero, setGenero] = useState('')
  const [nomemae, setnomemae] = useState('')
  const [cpf, setCpf] = useState('')
  const [rg, setRg] = useState('')
  const [nis, setNis] = useState('')
  const [estadocivil, setestadocivil] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [endereco, setEndereco] = useState('')
  const [numcasa, setnumcasa] = useState('')
  const [bairro, setBairro] = useState('')
  const [cidade, setCidade] = useState('Pelotas')

  const [profissao, setProfissao] = useState('')
  const [escolaridade, setEscolaridade] = useState('')
  const [empregado, setEmpregado] = useState('Não')
  const [renda, setRenda] = useState('')
  const [beneficio, setBeneficio] = useState('')
  const [tipomoradia, settipomoradia] = useState('Situação de rua')
  const [acessoalimentacao, setacessoalimentacao] = useState('Sim')
  const [recebecesta, setrecebecesta] = useState('Não')
  const [problemasaude, setproblemasaude] = useState('')
  const [medicacao, setMedicacao] = useState('')
  const [usosubstancia, setusosubstancia] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [comodescobriu, setcomodescobriu] = useState('')

  const [dependentes, setDependentes] = useState([])
  const [novodep, setnovodep] = useState({ nome: '', datanasc: '', parentesco: '', ocupacao: '' })

  const [servicos, setServicos] = useState({
    alimentandovidas: false,
    sementesluz: false,
    saudesolidaria: false,
    orientacaojuridica: false,
    assistenciasocial: false,
    doacaoroupas: false,
    doacaocestas: false,
    internacao: false
  })

  const adicionarDependente = () => {
    if (!novodep.nome) return alert('Digite ao menos o nome do dependente.')
    setDependentes([...dependentes, novodep])
    setnovodep({ nome: '', datanasc: '', parentesco: '', ocupacao: '' })
  }

  const removerDependente = (index) => {
    setDependentes(dependentes.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: familiaCriada, error: erroFamilia } = await supabase
        .from('familia')
        .insert([{
          nomecompleto,
          nomesocial: nomesocial || null,
          datanasc: datanasc || null,
          naturalidade: naturalidade || null,
          genero,
          nomemae: nomemae || null,
          cpf: cpf || null,
          rg: rg || null,
          nis: nis || null,
          estadocivil: estadocivil || null,
          telefone: telefone || null,
          email: email || null,
          endereco: endereco || null,
          numcasa: numcasa || null,
          bairro: bairro || null,
          cidade,
          profissao: profissao || null,
          escolaridade: escolaridade || null,
          empregado,
          renda: renda ? parseFloat(renda) : 0,
          beneficio: beneficio || null,
          tipomoradia,
          acessoalimentacao,
          recebecesta,
          problemasaude: problemasaude || null,
          medicacao: medicacao || null,
          usosubstancia: usosubstancia || null,
          observacoes: observacoes || null,
          comodescobriu: comodescobriu || null
        }])
        .select()
        .single()

      if (erroFamilia) throw erroFamilia

      const familiaId = familiaCriada.id

      const { error: erroServicos } = await supabase
        .from('usuario_servico')
        .insert([{
          familia_id: familiaId,
          ...servicos
        }])

      if (erroServicos) throw erroServicos

      if (dependentes.length > 0) {
        const payloadDependentes = dependentes.map(dep => ({
          familia_id: familiaId,
          nome: dep.nome,
          datanasc: dep.datanasc || null,
          parentesco: dep.parentesco || null,
          ocupacao: dep.ocupacao || null
        }))

        const { error: erroDep } = await supabase
          .from('dependente')
          .insert(payloadDependentes)

        if (erroDep) throw erroDep
      }

      alert('Cadastro completo realizado com sucesso!')
      if (onSucesso) onSucesso()

    } catch (err) {
      alert('Erro ao salvar cadastro: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card-form" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h2>📋 Cadastro de Usuário / Família</h2>

      <form onSubmit={handleSubmit}>
        <fieldset style={fieldsetStyle}>
          <legend style={legendStyle}>1. Identificação do Responsável</legend>
          
          <div style={verticalContainerStyle}>
            <div>
              <label>Nome completo*:</label>
              <input type="text" value={nomecompleto} onChange={e => setnomecompleto(e.target.value)} required />
            </div>
            <div>
              <label>Nome social (Se houver):</label>
              <input type="text" value={nomesocial} onChange={e => setnomesocial(e.target.value)} />
            </div>
            <div>
              <label>Data de Nascimento:</label>
              <input type="date" value={datanasc} onChange={e => setdatanasc(e.target.value)} />
            </div>
            <div>
              <label>Gênero*:</label>
              <select value={genero} onChange={e => setGenero(e.target.value)} required>
                <option value="">Selecione...</option>
                <option value="Feminino">Feminino</option>
                <option value="Masculino">Masculino</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            <div>
              <label>Naturalidade:</label>
              <input type="text" value={naturalidade} onChange={e => setNaturalidade(e.target.value)} />
            </div>
            <div>
              <label>Nome da mãe:</label>
              <input type="text" value={nomemae} onChange={e => setnomemae(e.target.value)} />
            </div>
            <div>
              <label>CPF:</label>
              <input type="text" maxLength="11" value={cpf} onChange={e => setCpf(e.target.value)} placeholder="Apenas números" />
            </div>
            <div>
              <label>RG:</label>
              <input type="text" value={rg} onChange={e => setRg(e.target.value)} />
            </div>
            <div>
              <label>NIS:</label>
              <input type="text" value={nis} onChange={e => setNis(e.target.value)} />
            </div>
            <div>
              <label>Estado civil:</label>
              <input type="text" value={estadocivil} onChange={e => setestadocivil(e.target.value)} placeholder="Ex: Solteiro(a), Casado(a)" />
            </div>
            <div>
              <label>Telefone:</label>
              <input type="text" value={telefone} onChange={e => setTelefone(e.target.value)} />
            </div>
            <div>
              <label>E-mail:</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <div style={{ ...verticalContainerStyle, marginTop: '10px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label>Endereço:</label>
              <input type="text" value={endereco} onChange={e => setEndereco(e.target.value)} />
            </div>
            <div>
              <label>Nº:</label>
              <input type="text" value={numcasa} onChange={e => setnumcasa(e.target.value)} />
            </div>
            <div>
              <label>Bairro:</label>
              <input type="text" value={bairro} onChange={e => setBairro(e.target.value)} />
            </div>
            <div>
              <label>Cidade:</label>
              <input type="text" value={cidade} onChange={e => setCidade(e.target.value)} />
            </div>
          </div>
        </fieldset>

        <fieldset style={fieldsetStyle}>
          <legend style={legendStyle}>2. Composição Familiar (Dependentes)</legend>

          <div style={verticalContainerStyle}>
            <input type="text" placeholder="Nome do dependente" value={novodep.nome} onChange={e => setnovodep({ ...novodep, nome: e.target.value })} />
            <input type="date" value={novodep.datanasc} onChange={e => setnovodep({ ...novodep, datanasc: e.target.value })} />
            <input type="text" placeholder="Parentesco (ex: Filho)" value={novodep.parentesco} onChange={e => setnovodep({ ...novodep, parentesco: e.target.value })} />
            <input type="text" placeholder="Ocupação/Escola" value={novodep.ocupacao} onChange={e => setnovodep({ ...novodep, ocupacao: e.target.value })} />
          </div>
          <button type="button" onClick={adicionarDependente} style={{ marginTop: '10px', background: '#3498db', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>
            + Adicionar dependente
          </button>

          {dependentes.length > 0 && (
            <ul style={{ marginTop: '15px', paddingLeft: '20px' }}>
              {dependentes.map((dep, index) => (
                <li key={index} style={{ marginBottom: '5px' }}>
                  <strong>{dep.nome}</strong> - {dep.parentesco || 'Sem parentesco'} ({dep.ocupacao || 'Sem ocupação'})
                  <button type="button" onClick={() => removerDependente(index)} style={{ marginLeft: '10px', color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>[remover]</button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <fieldset style={fieldsetStyle}>
          <legend style={legendStyle}>3. Situação socioeconômica</legend>
          <div style={verticalContainerStyle}>
            <div>
              <label>Profissão:</label>
              <input type="text" value={profissao} onChange={e => setProfissao(e.target.value)} />
            </div>
            <div>
              <label>Escolaridade:</label>
              <input type="text" value={escolaridade} onChange={e => setEscolaridade(e.target.value)} />
            </div>
            <div>
              <label>Empregado:</label>
              <select value={empregado} onChange={e => setEmpregado(e.target.value)}>
                <option value="Sim">Sim</option>
                <option value="Não">Não</option>
              </select>
            </div>
            <div>
              <label>Renda familiar (R$):</label>
              <input type="number" step="0.01" value={renda} onChange={e => setRenda(e.target.value)} />
            </div>
            <div>
              <label>Recebe benefício (Qual?):</label>
              <input type="text" value={beneficio} onChange={e => setBeneficio(e.target.value)} placeholder="Ex: Bolsa Família, BPC, Não" />
            </div>
            <div>
              <label>Tipo de moradia*:</label>
              <select value={tipomoradia} onChange={e => settipomoradia(e.target.value)}>
                <option value="Situação de rua">Situação de rua</option>
                <option value="Alugada">Alugada</option>
                <option value="Própria">Própria</option>
                <option value="Cedida">Cedida</option>
                <option value="Ocupação irregular">Ocupação irregular</option>
              </select>
            </div>
            <div>
              <label>Possui acesso à alimentação básica diariamente?</label>
              <select value={acessoalimentacao} onChange={e => setacessoalimentacao(e.target.value)}>
                <option value="Sim">Sim</option>
                <option value="Não">Não</option>
              </select>
            </div>
            <div>
              <label>Recebe cesta básica ou alimentos de outra instituição?</label>
              <select value={recebecesta} onChange={e => setrecebecesta(e.target.value)}>
                <option value="Sim">Sim</option>
                <option value="Não">Não</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset style={fieldsetStyle}>
          <legend style={legendStyle}>4. Saúde e observações</legend>
          <div style={verticalContainerStyle}>
            <div>
              <label>Possui algum problema de saúde? Se sim, qual?</label>
              <input type="text" value={problemasaude} onChange={e => setproblemasaude(e.target.value)} placeholder="Não ou descreva" />
            </div>
            <div>
              <label>Faz uso de medicação? Se sim, qual?</label>
              <input type="text" value={medicacao} onChange={e => setMedicacao(e.target.value)} placeholder="Não ou descreva" />
            </div>
            <div>
              <label>Faz uso de substância psicoativa? Se sim, qual?</label>
              <input type="text" value={usosubstancia} onChange={e => setusosubstancia(e.target.value)} placeholder="Não ou descreva quais" />
            </div>
            <div>
              <label>Como chegou até a ONG?</label>
              <input type="text" value={comodescobriu} onChange={e => setcomodescobriu(e.target.value)} placeholder="Ex: Redes sociais, indicação" />
            </div>
          </div>
          <div style={{ marginTop: '10px' }}>
            <label>Observações gerais:</label>
            <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} rows="3" />
          </div>
        </fieldset>

        <fieldset style={fieldsetStyle}>
          <legend style={legendStyle}>5. Atendimento e serviços utilizados na ONG</legend>
          
          <div style={verticalContainerStyle}>
            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.alimentandovidas} onChange={e => setServicos({ ...servicos, alimentandovidas: e.target.checked })} /> 
              Entrega de marmitas (Alimentando Vidas)
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.sementesluz} onChange={e => setServicos({ ...servicos, sementesluz: e.target.checked })} /> 
              Serviço de convivência (Sementes de Luz)
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.saudesolidaria} onChange={e => setServicos({ ...servicos, saudesolidaria: e.target.checked })} /> 
              Empréstimo de materiais hospitalares (Saúde Solidária)
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.orientacaojuridica} onChange={e => setServicos({ ...servicos, orientacaojuridica: e.target.checked })} /> 
              Orientação jurídica
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.assistenciasocial} onChange={e => setServicos({ ...servicos, assistenciasocial: e.target.checked })} /> 
              Assistência social
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.doacaoroupas} onChange={e => setServicos({ ...servicos, doacaoroupas: e.target.checked })} /> 
              Doação de roupas
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.doacaocestas} onChange={e => setServicos({ ...servicos, doacaocestas: e.target.checked })} /> 
              Doação de cestas básicas
            </label>

            <label style={checkboxLabelStyle}>
              <input type="checkbox" style={checkboxInputStyle} checked={servicos.internacao} onChange={e => setServicos({ ...servicos, internacao: e.target.checked })} /> 
              Internação para tratamento
            </label>
          </div>
        </fieldset>

        <button type="submit" disabled={loading} className="btn-submit" style={{ marginTop: '20px' }}>
          {loading ? 'Salvando cadastro...' : 'Finalizar cadastro'}
        </button>
      </form>
    </div>
  )
}

const fieldsetStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
  padding: '15px',
  marginBottom: '20px',
  background: '#ffffff'
}

const legendStyle = {
  fontWeight: 'bold',
  color: '#1e293b',
  padding: '0 8px'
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
  color: '#1e293b',
  textAlign: 'left',
  width: 'auto'       
}

const checkboxInputStyle = {
  width: '18px',
  height: '18px',
  cursor: 'pointer',
  flexShrink: 0            
}