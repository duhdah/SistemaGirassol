import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export default function DetalhesFamilia({ familia, onFechar, onFamiliaAtualizada }) {
  const [dependentes, setDependentes] = useState([])
  const [servicos, setServicos] = useState(null)
  const [cestas, setCestas] = useState([])
  const [juridico, setJuridico] = useState([])
  const [roupas, setRoupas] = useState([])

  const [modoEdicao, setModoEdicao] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)

  const [dadosForm, setDadosForm] = useState(JSON.parse(JSON.stringify(familia || {})))

  const [cestaExpandida, setCestaExpandida] = useState(null)
  const [juridicoExpandido, setJuridicoExpandido] = useState(null)
  const [roupaExpandida, setRoupaExpandida] = useState(null)

  useEffect(() => {
    async function carregarDadosRelacionados() {
      setCarregando(true)
      
      try {
        const { data: depData } = await supabase
          .from('dependente')
          .select('*')
          .eq('familia_id', familia.id)

        const { data: servData } = await supabase
          .from('usuario_servico')
          .select('*')
          .eq('familia_id', familia.id)
          .maybeSingle()

        const { data: cestasData } = await supabase
          .from('cesta_basica')
          .select('*')
          .eq('familia_id', familia.id)

        const { data: juridicoData } = await supabase
          .from('atendimento_juridico')
          .select('*')
          .eq('familia_id', familia.id)

        const { data: roupasData } = await supabase
          .from('doacao_roupas')
          .select('*')
          .eq('familia_id', familia.id)

        if (depData) setDependentes(depData)
        if (servData) setServicos(servData)

        if (cestasData) {
          setCestas(cestasData.sort((a, b) => new Date(b.datarecebimento || b.dataRecebimento || 0) - new Date(a.datarecebimento || a.dataRecebimento || 0)))
        }

        if (juridicoData) {
          setJuridico(juridicoData.sort((a, b) => new Date(b.dataatendimento || b.dataAtendimento || 0) - new Date(a.dataatendimento || a.dataAtendimento || 0)))
        }

        if (roupasData) {
          setRoupas(roupasData.sort((a, b) => new Date(b.datarecebimento || b.dataRecebimento || b.datadoacao || 0) - new Date(a.datarecebimento || a.dataRecebimento || a.datadoacao || 0)))
        }

      } catch (err) {
        console.error("Erro ao carregar dados:", err)
      } finally {
        setCarregando(false)
      }
    }

    if (familia) {
      setDadosForm({ ...familia })
      carregarDadosRelacionados()
    }
  }, [familia])

  const handleCancelarEdicao = () => {
    setDadosForm(JSON.parse(JSON.stringify(familia)))
    setModoEdicao(false)
  }

  const handleSalvarEdicao = async (e) => {
    e.preventDefault()
    setSalvando(true)

    try {
      const payload = {
        nomecompleto: dadosForm.nomecompleto || dadosForm.nomeCompleto,
        nomesocial: dadosForm.nomesocial || dadosForm.nomeSocial || null,
        datanasc: dadosForm.datanasc || dadosForm.dataNasc || null,
        genero: dadosForm.genero,
        naturalidade: dadosForm.naturalidade || null,
        nomemae: dadosForm.nomemae || dadosForm.nomeMae || null,
        cpf: dadosForm.cpf || dadosForm.CPF || null,
        rg: dadosForm.rg || dadosForm.RG || null,
        nis: dadosForm.nis || dadosForm.NIS || null,
        estadocivil: dadosForm.estadocivil || dadosForm.estadoCivil || null,
        telefone: dadosForm.telefone || null,
        email: dadosForm.email || null,
        endereco: dadosForm.endereco || null,
        numcasa: dadosForm.numcasa || dadosForm.numCasa || null,
        bairro: dadosForm.bairro || null,
        cidade: dadosForm.cidade,
        profissao: dadosForm.profissao || null,
        escolaridade: dadosForm.escolaridade || null,
        empregado: dadosForm.empregado,
        renda: dadosForm.renda ? parseFloat(dadosForm.renda) : 0,
        tipomoradia: dadosForm.tipomoradia || dadosForm.tipoMoradia,
        observacoes: dadosForm.observacoes || null
      }

      const { error } = await supabase
        .from('familia')
        .update(payload)
        .eq('id', familia.id)

      if (error) throw error

      alert('Dados da família atualizados com sucesso!')
      setModoEdicao(false)

      if (onFamiliaAtualizada) {
        await onFamiliaAtualizada()
      }
    } catch (err) {
      alert('Erro ao atualizar dados: ' + err.message)
    } finally {
      setSalvando(false)
    }
  }

  const formatarData = (dataIso) => {
    if (!dataIso) return 'Não informada'
    const [ano, mes, dia] = dataIso.split('T')[0].split('-')
    return `${dia}/${mes}/${ano}`
  }

  const handleChange = (campo, valor) => {
    setDadosForm(prev => ({ ...prev, [campo]: valor }))
  }

  const toggleCesta = (id) => setCestaExpandida(cestaExpandida === id ? null : id)
  const toggleJuridico = (id) => setJuridicoExpandido(juridicoExpandido === id ? null : id)
  const toggleRoupa = (id) => setRoupaExpandida(roupaExpandida === id ? null : id)

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>
            Ficha da família #{familia.id}
          </h2>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!modoEdicao ? (
              <button onClick={() => setModoEdicao(true)} style={btnEditarStyle}>
                Editar dados
              </button>
            ) : (
              <button onClick={() => setModoEdicao(false)} style={btnCancelarStyle}>
                ↩ Cancelar edição
              </button>
            )}
            <button onClick={onFechar} style={btnFecharStyle}>✖ Fechar</button>
          </div>
        </div>

        {carregando ? (
          <p style={{ padding: '20px 0', textAlign: 'center' }}>Carregando informações completas...</p>
        ) : (
          <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>1. Identificação do responsável</legend>
              
              {!modoEdicao ? (
                <div style={verticalContainerStyle}>
                  <p><strong>Nome completo:</strong> {dadosForm.nomecompleto || dadosForm.nomeCompleto}</p>
                  <p><strong>Nome social:</strong> {dadosForm.nomesocial || dadosForm.nomeSocial || 'Não informado'}</p>
                  <p><strong>Data de nascimento:</strong> {formatarData(dadosForm.datanasc || dadosForm.dataNasc)}</p>
                  <p><strong>Gênero:</strong> {dadosForm.genero}</p>
                  <p><strong>CPF:</strong> {dadosForm.cpf || dadosForm.CPF || 'Não cadastrado'}</p>
                  <p><strong>RG:</strong> {dadosForm.rg || dadosForm.RG || 'Não cadastrado'}</p>
                  <p><strong>Telefone:</strong> {dadosForm.telefone || 'Não informado'}</p>
                  <p><strong>Endereço:</strong> {dadosForm.endereco || 'Não informado'}, Nº {dadosForm.numcasa || dadosForm.numCasa || 'S/N'}</p>
                  <p><strong>Bairro / Cidade:</strong> {dadosForm.bairro || 'Não informado'} - {dadosForm.cidade}</p>
                </div>
              ) : (
                <form onSubmit={handleSalvarEdicao} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={verticalContainerStyle}>
                    <div>
                      <label style={labelEditStyle}>Nome completo*:</label>
                      <input type="text" value={dadosForm.nomecompleto || dadosForm.nomeCompleto || ''} onChange={e => handleChange('nomecompleto', e.target.value)} required style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Nome social:</label>
                      <input type="text" value={dadosForm.nomesocial || dadosForm.nomeSocial || ''} onChange={e => handleChange('nomesocial', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Data de nascimento:</label>
                      <input type="date" value={(dadosForm.datanasc || dadosForm.dataNasc || '').split('T')[0]} onChange={e => handleChange('datanasc', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Gênero*:</label>
                      <select value={dadosForm.genero || ''} onChange={e => handleChange('genero', e.target.value)} required style={inputEditStyle}>
                        <option value="Feminino">Feminino</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>
                    <div>
                      <label style={labelEditStyle}>CPF:</label>
                      <input type="text" value={dadosForm.cpf || dadosForm.CPF || ''} onChange={e => handleChange('cpf', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>RG:</label>
                      <input type="text" value={dadosForm.rg || dadosForm.RG || ''} onChange={e => handleChange('rg', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Telefone:</label>
                      <input type="text" value={dadosForm.telefone || ''} onChange={e => handleChange('telefone', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Endereço:</label>
                      <input type="text" value={dadosForm.endereco || ''} onChange={e => handleChange('endereco', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Nº Casa:</label>
                      <input type="text" value={dadosForm.numcasa || dadosForm.numCasa || ''} onChange={e => handleChange('numcasa', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Bairro:</label>
                      <input type="text" value={dadosForm.bairro || ''} onChange={e => handleChange('bairro', e.target.value)} style={inputEditStyle} />
                    </div>
                    <div>
                      <label style={labelEditStyle}>Cidade:</label>
                      <input type="text" value={dadosForm.cidade || ''} onChange={e => handleChange('cidade', e.target.value)} style={inputEditStyle} />
                    </div>
                  </div>

                  <button type="submit" disabled={salvando} style={btnSalvarStyle}>
                    {salvando ? 'Gravando alterações...' : 'Salvar alterações'}
                  </button>
                </form>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>2. Composição familiar ({dependentes.length} dependente(s))</legend>
              {dependentes.length === 0 ? (
                <p style={{ margin: 0 }}>Nenhum dependente cadastrado.</p>
              ) : (
                <ul style={{ paddingLeft: '20px', margin: 0 }}>
                  {dependentes.map(dep => (
                    <li key={dep.id} style={{ marginBottom: '5px' }}>
                      <strong>{dep.nome}</strong> - {dep.parentesco || 'Parentesco N/A'} | Nasc: {formatarData(dep.dataNasc || dep.datanasc)} | Ocupação: {dep.ocupacao || 'N/A'}
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>3. Histórico de cestas básicas ({cestas.length})</legend>
              {cestas.length === 0 ? (
                <p style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>Nenhuma cesta básica registrada para esta família até o momento.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {cestas.map((cesta) => {
                    const dataFormatada = formatarData(cesta.datarecebimento || cesta.dataRecebimento)
                    const estaAberto = cestaExpandida === cesta.id

                    return (
                      <div key={cesta.id} style={cestaCardStyle}>
                        <div onClick={() => toggleCesta(cesta.id)} style={cestaHeaderStyle}>
                          <span>Cesta doada no dia <strong>{dataFormatada}</strong> ({cesta.tipoCesta || cesta.tipocesta || 'Padrão'})</span>
                          <span style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 'bold' }}>
                            {estaAberto ? '▲ Ocultar itens' : '▼ Clique para ver os itens'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={detalhesBoxStyle}>
                            <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#1e293b' }}>Itens Entregues:</p>
                            <ul style={{ margin: 0, paddingLeft: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '4px' }}>
                              {cesta.arroz > 0 && <li>Arroz: <strong>{cesta.arroz} kg</strong></li>}
                              {cesta.feijao > 0 && <li>Feijão: <strong>{cesta.feijao} kg</strong></li>}
                              {cesta.massa > 0 && <li>Massa: <strong>{cesta.massa} pct(s)</strong></li>}
                              {cesta.oleo > 0 && <li>Óleo: <strong>{cesta.oleo} garrafa(s)</strong></li>}
                              {cesta.leite > 0 && <li>Leite: <strong>{cesta.leite} L</strong></li>}
                              {cesta.cafe > 0 && <li>Café: <strong>{cesta.cafe} pct(s)</strong></li>}
                              {cesta.farinha > 0 && <li>Farinha de Trigo: <strong>{cesta.farinha} kg</strong></li>}
                              {cesta.bolacha > 0 && <li>Bolacha: <strong>{cesta.bolacha} pct(s)</strong></li>}
                              {cesta.sal > 0 && <li>Sal: <strong>{cesta.sal} kg</strong></li>}
                              {cesta.acucar > 0 && <li>Açúcar: <strong>{cesta.acucar} kg</strong></li>}
                              {cesta.molhotomate > 0 && <li>Molho de Tomate: <strong>{cesta.molhotomate} pct(s)</strong></li>}
                            </ul>
                            {cesta.observacoes && (
                              <p style={{ margin: '10px 0 0 0', fontSize: '0.9rem', color: '#475569', fontStyle: 'italic' }}>
                                <strong>Extras:</strong> {cesta.observacoes}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>4. Histórico de orientações jurídicas ({juridico.length})</legend>
              {juridico.length === 0 ? (
                <p style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>Nenhum atendimento jurídico registrado para esta família até o momento.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {juridico.map((item) => {
                    const dataFormatada = formatarData(item.dataatendimento || item.dataAtendimento)
                    const pessoa = item.pessoaatendida || item.pessoaAtendida || 'Pessoa N/I'
                    const estaAberto = juridicoExpandido === item.id

                    return (
                      <div key={item.id} style={juridicoCardStyle}>
                        <div onClick={() => toggleJuridico(item.id)} style={juridicoHeaderStyle}>
                          <span>Atendimento em <strong>{dataFormatada}</strong> - Atendido(a): <strong>{pessoa}</strong></span>
                          <span style={{ fontSize: '0.85rem', color: '#6b21a8', fontWeight: 'bold' }}>
                            {estaAberto ? '▲ Ocultar detalhes' : '▼ Clique para ver a orientação'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={detalhesBoxStyle}>
                            <p><strong>Modalidade:</strong> {item.modalidade || 'Presencial'} {item.modalidadeoutro ? `(${item.modalidadeoutro})` : ''}</p>
                            {item.relatocaso && <p style={{ marginTop: '6px' }}><strong>Relato:</strong> {item.relatocaso}</p>}
                            {item.orientacaoprestada && <p style={{ marginTop: '6px' }}><strong>Orientação:</strong> {item.orientacaoprestada}</p>}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>5. Histórico de doações de roupas ({roupas.length})</legend>
              {roupas.length === 0 ? (
                <p style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>Nenhuma doação de roupas registrada para esta família até o momento.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {roupas.map((item) => {
                    const dataFormatada = formatarData(item.datarecebimento || item.dataRecebimento || item.datadoacao)
                    const qtdPecas = item.npecas || item.nPecas || 1
                    const estaAberto = roupaExpandida === item.id

                    return (
                      <div key={item.id} style={roupasCardStyle}>
                        <div onClick={() => toggleRoupa(item.id)} style={roupasHeaderStyle}>
                          <span>Doação realizada no dia <strong>{dataFormatada}</strong> ({qtdPecas} peça(s))</span>
                          <span style={{ fontSize: '0.85rem', color: '#0f766e', fontWeight: 'bold' }}>
                            {estaAberto ? '▲ Ocultar detalhes' : '▼ Clique para ver a descrição'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={detalhesBoxStyle}>
                            <p><strong>Quantidade de peças:</strong> {qtdPecas} item(ns)</p>
                            <p style={{ marginTop: '6px' }}>
                              <strong>Observações:</strong> {item.observacoes || 'Nenhuma descrição detalhada informada.'}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>6. Situação socioeconômica</legend>
              <p><strong>Profissão/Escolaridade:</strong> {familia.profissao || 'N/I'} | {familia.escolaridade || 'N/I'}</p>
              <p><strong>Empregado:</strong> {familia.empregado} | <strong>Renda:</strong> R$ {familia.renda || '0,00'}</p>
              <p><strong>Benefício social:</strong> {familia.beneficio || 'Nenhum'}</p>
              <p><strong>Tipo de moradia:</strong> {familia.tipoMoradia || familia.tipomoradia}</p>
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>7. Saúde e observações</legend>
              <p><strong>Problema de saúde:</strong> {familia.problemaSaude || familia.problemasaude || 'Nenhum informado'}</p>
              <p><strong>Medicação em uso:</strong> {familia.medicacao || 'Nenhuma'}</p>
              <p><strong>Observações:</strong> {familia.observacoes || 'Sem observações'}</p>
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>8. Atendimento e serviços ativos</legend>
              {servicos ? (
                <ul style={{ paddingLeft: '20px', margin: 0 }}>
                  {servicos.alimentandoVidas && <li>Marmitas (Alimentando Vidas)</li>}
                  {servicos.sementesLuz && <li>Serviço de convivência (Sementes de Luz)</li>}
                  {servicos.saudeSolidaria && <li>Empréstimo hospitalar (Saúde Solidária)</li>}
                  {servicos.orientacaoJuridica && <li>Orientação jurídica</li>}
                  {servicos.assistenciaSocial && <li>Assistência social</li>}
                  {servicos.doacaoRoupas && <li>Doação de roupas</li>}
                  {servicos.doacaoCestas && <li>Doação de cestas básicas</li>}
                  {servicos.internacao && <li>Encaminhamento para internação</li>}
                </ul>
              ) : (
                <p style={{ margin: 0 }}>Nenhum serviço registrado.</p>
              )}
            </fieldset>

          </div>
        )}
      </div>
    </div>
  )
}

const modalOverlayStyle = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.6)',
  display: 'flex', justifyContent: 'center', alignItems: 'center',
  zIndex: 1000, padding: '20px'
}

const modalContentStyle = {
  background: '#ffffff', borderRadius: '8px', padding: '25px',
  width: '100%', maxWidth: '750px', maxHeight: '85vh',
  overflowY: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
}

const btnEditarStyle = {
  background: '#d97706', color: 'white', border: 'none',
  padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'
}

const btnCancelarStyle = {
  background: '#64748b', color: 'white', border: 'none',
  padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'
}

const btnSalvarStyle = {
  background: '#16a34a', color: 'white', border: 'none',
  padding: '12px', borderRadius: '6px', cursor: 'pointer',
  fontWeight: 'bold', fontSize: '1rem', width: '100%', marginTop: '10px'
}

const btnFecharStyle = {
  background: '#e74c3c', color: 'white', border: 'none',
  padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'
}

const fieldsetStyle = {
  border: '1px solid #cbd5e1', borderRadius: '6px',
  padding: '12px', background: '#f8fafc'
}

const legendStyle = {
  fontWeight: 'bold', color: '#334155', padding: '0 6px'
}

const cestaCardStyle = { border: '1px solid #bae6fd', borderRadius: '6px', overflow: 'hidden', background: '#ffffff' }
const cestaHeaderStyle = { padding: '10px 14px', background: '#f0f9ff', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }

const juridicoCardStyle = { border: '1px solid #e9d5ff', borderRadius: '6px', overflow: 'hidden', background: '#ffffff' }
const juridicoHeaderStyle = { padding: '10px 14px', background: '#faf5ff', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }

const roupasCardStyle = { border: '1px solid #99f6e4', borderRadius: '6px', overflow: 'hidden', background: '#ffffff' }
const roupasHeaderStyle = { padding: '10px 14px', background: '#f0fdfa', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }

const detalhesBoxStyle = { padding: '12px 14px', borderTop: '1px solid #cbd5e1', background: '#ffffff' }

const verticalContainerStyle = { display: 'flex', flexDirection: 'column', gap: '8px' }

const labelEditStyle = { display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#334155', marginBottom: '3px' }

const inputEditStyle = { width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }