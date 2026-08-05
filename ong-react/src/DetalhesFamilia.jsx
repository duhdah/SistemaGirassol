import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export default function DetalhesFamilia({ familia, onFechar }) {
  const [dependentes, setDependentes] = useState([])
  const [servicos, setServicos] = useState(null)
  const [cestas, setCestas] = useState([])
  const [cestaExpandida, setCestaExpandida] = useState(null)
  const [juridicoExpandido, setJuridicoExpandido] = useState(null)
  const [juridico, setJuridico] = useState([])
  const [roupas, setRoupas] = useState([])
  const [roupaExpandida, setRoupaExpandida] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    async function carregarDadosRelacionados() {
      setCarregando(true)
      
      const { data: depData } = await supabase
        .from('dependente')
        .select('*')
        .eq('familia_id', familia.id)

      const { data: servData } = await supabase
        .from('usuario_servico')
        .select('*')
        .eq('familia_id', familia.id)
        .single()

      const { data: cestasData } = await supabase
        .from('cesta_basica')
        .select('*')
        .eq('familia_id', familia.id)
        .order('datarecebimento', { ascending: false })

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
          const ordenadas = cestasData.sort((a, b) => {
            const dataA = new Date(a.datarecebimento || a.dataRecebimento || 0)
            const dataB = new Date(b.datarecebimento || b.dataRecebimento || 0)
            return dataB - dataA
          })
          setCestas(ordenadas)
     }
      if (juridicoData) {
          const ordenadosJuridico = juridicoData.sort((a, b) => {
            const dataA = new Date(a.dataatendimento || a.dataAtendimento || 0)
            const dataB = new Date(b.dataatendimento || b.dataAtendimento || 0)
            return dataB - dataA
          })
          setJuridico(ordenadosJuridico)
     }
     if (roupasData) {
          setRoupas(
            roupasData.sort((a, b) => 
              new Date(b.datadoacao || b.dataDoacao || 0) - new Date(a.datadoacao || a.dataDoacao || 0)
            )
          )
     }
      setCarregando(false)
    }
    if (familia) {
      carregarDadosRelacionados()
    }
  }, [familia])

  const formatarData = (dataIso) => {
    if (!dataIso) return 'Não informada'
    const [ano, mes, dia] = dataIso.split('T')[0].split('-')
    return `${dia}/${mes}/${ano}`
  }

  const toggleCesta = (id) => setCestaExpandida(cestaExpandida === id ? null : id)
  const toggleJuridico = (id) => setJuridicoExpandido(juridicoExpandido === id ? null : id)
  const toggleRoupa = (id) => setRoupaExpandida(roupaExpandida === id ? null : id)

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>Informações da família #{familia.id}</h2>
          <button onClick={onFechar} style={btnFecharStyle}>✖ Fechar</button>
        </div>

        {carregando ? (
          <p style={{ padding: '20px 0' }}>Carregando informações completas...</p>
        ) : (
          <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>1. Identificação do responsável</legend>
              <p><strong>Nome completo:</strong> {familia.nomeCompleto || familia.nomecompleto}</p>
              <p><strong>Nome social:</strong> {familia.nomeSocial || familia.nomesocial || 'Não informado'}</p>
              <p><strong>Data de nascimento:</strong> {formatarData(familia.dataNasc || familia.datanasc)}</p>
              <p><strong>Gênero:</strong> {familia.genero}</p>
              <p><strong>Naturalidade:</strong> {familia.naturalidade || 'Não informada'}</p>
              <p><strong>Nome da mãe:</strong> {familia.nomeMae || familia.nomemae || 'Não informado'}</p>
              <p><strong>CPF:</strong> {familia.cpf || familia.CPF || 'Não cadastrado'}</p>
              <p><strong>RG:</strong> {familia.rg || familia.RG || 'Não cadastrado'}</p>
              <p><strong>NIS:</strong> {familia.nis || familia.NIS || 'Não cadastrado'}</p>
              <p><strong>Estado civil:</strong> {familia.estadoCivil || familia.estadocivil || 'Não informado'}</p>
              <p><strong>Telefone:</strong> {familia.telefone || 'Não informado'}</p>
              <p><strong>E-mail:</strong> {familia.email || 'Não informado'}</p>
              <p><strong>Endereço:</strong> {familia.endereco || 'Não informado'}, Nº {familia.numCasa || familia.numcasa || 'S/N'}</p>
              <p><strong>Bairro/Cidade:</strong> {familia.bairro || 'Não informado'} - {familia.cidade}</p>
              <p><strong>Data do cadastramento:</strong> {formatarData(familia.dataCadastro || familia.datacadastro)}</p>
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>2. Composição familiar ({dependentes.length} dependente(s))</legend>
              {dependentes.length === 0 ? (
                <p>Nenhum dependente cadastrado.</p>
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
                        <div 
                          onClick={() => toggleCesta(cesta.id)} 
                          style={cestaHeaderStyle}
                        >
                          <span>📦 Cesta doada no dia <strong>{dataFormatada}</strong> ({cesta.tipoCesta || cesta.tipocesta || 'Padrão'})</span>
                          <span style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 'bold' }}>
                            {estaAberto ? 'Ocultar itens' : 'Clique para ver os itens'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={cestaDetalhesStyle}>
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
                            {estaAberto ? 'Ocultar detalhes' : 'Clique para ver a orientação'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={detalhesBoxStyle}>
                            <p><strong>Modalidade:</strong> {item.modalidade || 'Presencial'} {item.modalidadeoutro ? `(${item.modalidadeoutro})` : ''}</p>
                            {item.horario && <p><strong>Horário:</strong> {item.horario}</p>}
                            
                            {item.relatocaso && (
                              <div style={{ marginTop: '8px' }}>
                                <strong>Relato do caso:</strong>
                                <p style={{ background: '#f8fafc', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0', margin: '4px 0' }}>{item.relatocaso}</p>
                              </div>
                            )}

                            {item.partesenvolvidas && (
                              <p style={{ marginTop: '8px' }}><strong>Partes envolvidas:</strong> {item.partesenvolvidas}</p>
                            )}

                            <div style={{ marginTop: '8px' }}>
                              <strong>Documentos apresentados:</strong>
                              <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                                {item.semdocumentos && <li>Sem documentos apresentados</li>}
                                {item.docrg && <li>RG</li>}
                                {item.doccpf && <li>CPF</li>}
                                {item.doccomprovanteresidencia && <li>Comprovante de residência</li>}
                                {item.doccarteiratrabalho && <li>Carteira de trabalho</li>}
                                {item.doccontrato && <li>Contrato</li>}
                                {item.docprocessojudicial && <li>Processo judicial</li>}
                                {item.docmedicos && <li>Documentos médicos</li>}
                                {item.docoutros && <li>Outros: {item.docoutros}</li>}
                              </ul>
                            </div>

                            {item.orientacaoprestada && (
                              <div style={{ marginTop: '8px' }}>
                                <strong>Orientação jurídica prestada:</strong>
                                <p style={{ background: '#f8fafc', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0', margin: '4px 0' }}>{item.orientacaoprestada}</p>
                              </div>
                            )}

                            <p style={{ marginTop: '8px' }}>
                              <strong>Encaminhamento:</strong> {item.encaminhamento || 'Apenas orientação'} 
                              {item.encaminhamentooutro ? ` (${item.encaminhamentooutro})` : ''}
                            </p>

                            {item.retornodata && (
                              <p style={{ color: '#d97706', fontWeight: 'bold', marginTop: '6px' }}>
                                Retorno agendado: {formatarData(item.retornodata)} {item.retornohorario ? `às ${item.retornohorario}` : ''}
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
              <legend style={legendStyle}>5. Histórico de doações de roupas ({roupas.length})</legend>
              
              {roupas.length === 0 ? (
                <p style={{ color: '#64748b', fontStyle: 'italic', margin: 0 }}>Nenhuma doação de roupas registrada para esta família até o momento.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {roupas.map((item) => {
                    const dataFormatada = formatarData(item.datadoacao || item.dataDoacao)
                    const qtdPecas = item.npecas || item.nPecas || 1
                    const estaAberto = roupaExpandida === item.id

                    return (
                      <div key={item.id} style={roupasCardStyle}>
                        <div onClick={() => toggleRoupa(item.id)} style={roupasHeaderStyle}>
                          <span>Doação realizada no dia <strong>{dataFormatada}</strong> ({qtdPecas} peça(s))</span>
                          <span style={{ fontSize: '0.85rem', color: '#0f766e', fontWeight: 'bold' }}>
                            {estaAberto ? 'Ocultar detalhes' : 'Clique para ver a descrição'}
                          </span>
                        </div>

                        {estaAberto && (
                          <div style={detalhesBoxStyle}>
                            <p><strong>Quantidade de peças:</strong> {qtdPecas} item(ns)</p>
                            <p style={{ marginTop: '6px' }}>
                              <strong>Descrição/Observações dos itens:</strong><br />
                              <span style={{ fontStyle: 'italic', color: '#334155' }}>
                                {item.observacoes || 'Nenhuma descrição detalhada informada.'}
                              </span>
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
              <p><strong>Acesso à alimentação diária:</strong> {familia.acessoAlimentacao || familia.acessoalimentacao}</p>
              <p><strong>Recebe cesta de outra instituição:</strong> {familia.recebeCesta || familia.recebecesta}</p>
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend style={legendStyle}>7. Saúde e observações</legend>
              <p><strong>Problema de saúde:</strong> {familia.problemaSaude || familia.problemasaude || 'Nenhum informado'}</p>
              <p><strong>Medicação em uso:</strong> {familia.medicacao || 'Nenhuma'}</p>
              <p><strong>Uso de substâncias:</strong> {familia.usoSubstancia || familia.usosubstancia || 'Não informado'}</p>
              <p><strong>Como chegou à ONG:</strong> {familia.comoDescobriu || familia.comodescobriu || 'Não informado'}</p>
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
                <p>Nenhum serviço registrado.</p>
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
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.6)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
  padding: '20px'
}

const modalContentStyle = {
  background: '#ffffff',
  borderRadius: '8px',
  padding: '25px',
  width: '100%',
  maxWidth: '750px',
  maxHeight: '85vh',
  overflowY: 'auto',
  boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
}

const btnFecharStyle = {
  background: '#e74c3c',
  color: 'white',
  border: 'none',
  padding: '8px 12px',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: 'bold'
}

const fieldsetStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '12px',
  background: '#f8fafc'
}

const legendStyle = {
  fontWeight: 'bold',
  color: '#334155',
  padding: '0 6px'
}

const cestaCardStyle = {
  border: '1px solid #bae6fd',
  borderRadius: '6px',
  overflow: 'hidden',
  background: '#ffffff'
}

const cestaHeaderStyle = {
  padding: '10px 14px',
  background: '#f0f9ff',
  cursor: 'pointer',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  userSelect: 'none'
}

const cestaDetalhesStyle = {
  padding: '12px 14px',
  borderTop: '1px solid #bae6fd',
  background: '#ffffff'
}

const juridicoCardStyle = {
  border: '1px solid #e9d5ff',
  borderRadius: '6px',
  overflow: 'hidden',
  background: '#ffffff'
}

const juridicoHeaderStyle = {
  padding: '10px 14px',
  background: '#faf5ff',
  cursor: 'pointer',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  userSelect: 'none'
}

const detalhesBoxStyle = {
  padding: '12px 14px',
  borderTop: '1px solid #cbd5e1',
  background: '#ffffff'
}

const roupasCardStyle = {
  border: '1px solid #99f6e4',
  borderRadius: '6px',
  overflow: 'hidden',
  background: '#ffffff'
}

const roupasHeaderStyle = {
  padding: '10px 14px',
  background: '#f0fdfa',
  cursor: 'pointer',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  userSelect: 'none'
}