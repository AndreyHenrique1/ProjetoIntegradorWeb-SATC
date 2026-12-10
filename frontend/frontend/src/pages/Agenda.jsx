import { useState } from 'react'
import { IconChevronDown, IconChevronLeft, IconChevronRight, IconPlus, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'
import './Agenda.css'

const dias = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']

function dataDoDia(d) {
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + mes + '-' + dia
}

function hora(texto) {
  return texto ? new Date(texto).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''
}

function paraInput(texto) {
  if (!texto) return ''
  const d = new Date(texto)
  return dataDoDia(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

const vazio = {
  titulo: '',
  codTag: '',
  dataHoraInicio: '',
  dataHoraFim: '',
  codCliente: '',
  codJornalista: '',
  status: 'Pendente',
  participantesEquipe: [],
  anotacoes: '',
}

export default function Agenda() {
  const { dados: compromissos, carregando, erro, recarregar: recarregarCompromissos } = useBuscar('/agenda/compromisso')
  const { dados: tags, recarregar: recarregarTags } = useBuscar('/agenda/tag')
  const { dados: cores } = useBuscar('/agenda/tag/cores')
  const { dados: clientes } = useBuscar('/contatos/cliente')
  const { dados: jornalistas } = useBuscar('/contatos/jornalista')
  const { dados: equipe } = useBuscar('/usuario/equipe')
  const [dia, setDia] = useState(() => new Date())
  const [form, setForm] = useState(null)
  const [tagsAberto, setTagsAberto] = useState(false)
  const [tagForm, setTagForm] = useState(null)

  function carregar() {
    recarregarCompromissos()
    recarregarTags()
  }

  const domingo = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() - dia.getDay())
  const semana = dias.map((_, i) => new Date(domingo.getFullYear(), domingo.getMonth(), domingo.getDate() + i))

  const doDia = (d) => compromissos.filter((c) => dataDoDia(new Date(c.dataHoraInicio)) === dataDoDia(d))
  const hoje = doDia(dia)
  const proximos = compromissos.filter((c) => dataDoDia(new Date(c.dataHoraInicio)) > dataDoDia(dia)).slice(0, 3)

  function mudarSemana(n) {
    setDia(new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + n))
  }

  function editar(c) {
    setForm({
      codigo: c.codigo,
      titulo: c.titulo,
      codTag: String(c.codTag),
      dataHoraInicio: paraInput(c.dataHoraInicio),
      dataHoraFim: paraInput(c.dataHoraFim),
      codCliente: String(c.codCliente || ''),
      codJornalista: String(c.codJornalista || ''),
      status: c.status,
      participantesEquipe: c.participantesEquipe.map((p) => p.codigo),
      anotacoes: c.anotacoes || '',
    })
  }

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function marcar(codigo) {
    const lista = form.participantesEquipe.includes(codigo)
      ? form.participantesEquipe.filter((c) => c !== codigo)
      : [...form.participantesEquipe, codigo]
    setForm({ ...form, participantesEquipe: lista })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = {
      ...form,
      codTag: Number(form.codTag),
      codCliente: form.codCliente ? Number(form.codCliente) : null,
      codJornalista: form.codJornalista ? Number(form.codJornalista) : null,
      dataHoraInicio: form.dataHoraInicio.replace('T', ' ') + ':00',
      dataHoraFim: form.dataHoraFim ? form.dataHoraFim.replace('T', ' ') + ':00' : '',
    }
    if (form.codigo) await api('/agenda/compromisso/' + form.codigo, 'PUT', corpo)
    else await api('/agenda/compromisso', 'POST', corpo)
    setForm(null)
    carregar()
  }

  async function salvarTag(e) {
    e.preventDefault()
    const corpo = { ...tagForm, status: tagForm.status === 'true' }
    if (tagForm.codigo) await api('/agenda/tag/' + tagForm.codigo, 'PUT', corpo)
    else await api('/agenda/tag', 'POST', corpo)
    setTagForm(null)
    carregar()
  }

  async function excluirTag(t) {
    await api('/agenda/tag/' + t.codigo, 'DELETE')
    carregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">
            Semana de {semana[0].toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} a{' '}
            {semana[6].toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
          </p>
          <h1 className="display-xl">Agenda</h1>
        </div>
        <div className="agenda-acoes">
          <button className="agenda-seta" onClick={() => mudarSemana(-7)}>
            <IconChevronLeft size={16} />
          </button>
          <button className="agenda-seta" onClick={() => mudarSemana(7)}>
            <IconChevronRight size={16} />
          </button>
          <button className="botao botao-contorno body-sm-strong" onClick={() => setDia(new Date())}>Hoje</button>
          <button className="botao botao-contorno body-sm-strong" onClick={() => setTagsAberto(true)}>Tags</button>
          <button className="botao botao-primario body-sm-strong" onClick={() => setForm(vazio)}>
            <IconPlus size={16} /> Novo compromisso
          </button>
        </div>
      </div>

      <div className="agenda-semana">
        {semana.map((d, i) => (
          <button key={i} className={'agenda-dia' + (dataDoDia(d) === dataDoDia(dia) ? ' agenda-dia-ativo' : '')} onClick={() => setDia(d)}>
            <span className="caption-strong">{dias[i]}</span>
            <span className="display-md">{String(d.getDate()).padStart(2, '0')}</span>
            <span className="caption">{doDia(d).length ? doDia(d).length + ' compromissos' : 'Livre'}</span>
          </button>
        ))}
      </div>

      {carregando && <p className="body-sm texto-suave">Carregando...</p>}
      {erro && <p className="body-sm texto-erro">{erro}</p>}

      <div className="agenda-corpo">
        <section className="agenda-painel">
          <div className="agenda-painel-topo">
            <h2 className="display-sm">{dia.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
            <span className="etiqueta caption-strong">{hoje.length} compromissos</span>
          </div>

          {hoje.map((c) => (
            <button key={c.codigo} className="agenda-item" onClick={() => editar(c)}>
              <span className="agenda-horario">
                <span className="body-sm-strong">{hora(c.dataHoraInicio)}</span>
                <span className="caption texto-suave">{hora(c.dataHoraFim)}</span>
              </span>
              <span className="agenda-barra" />
              <span className="agenda-texto">
                <span className="body-sm-strong">{c.titulo}</span>
                <span className="caption texto-suave">{c.clienteNome}</span>
              </span>
              <span className="etiqueta caption-strong">{c.tagNome}</span>
              <span className="agenda-responsavel body-sm texto-suave">{c.participantesEquipe.map((p) => p.nome).join(', ')}</span>
            </button>
          ))}
        </section>

        <aside className="agenda-painel agenda-proximos">
          <h2 className="display-sm">Próximos dias</h2>
          {proximos.map((c) => (
            <div key={c.codigo} className="agenda-proximo">
              <p className="caption-strong agenda-proximo-data">
                {new Date(c.dataHoraInicio).toLocaleDateString('pt-BR')} · {hora(c.dataHoraInicio)}
              </p>
              <p className="body-sm-strong">{c.titulo}</p>
              <p className="caption texto-suave">{c.clienteNome}</p>
            </div>
          ))}
        </aside>
      </div>

      {form && (
        <div className="modal-fundo">
          <form className="modal" onSubmit={salvar}>
            <div className="modal-cabecalho">
              <div>
                <h2 className="display-sm">{form.codigo ? 'Editar compromisso' : 'Novo compromisso'}</h2>
                <p className="caption texto-suave">Os campos com * são obrigatórios.</p>
              </div>
              <button type="button" className="modal-fechar" onClick={() => setForm(null)}>
                <IconX size={16} />
              </button>
            </div>

            <label className="campo">
              <span className="body-sm-strong">Título *</span>
              <input className="body-md" name="titulo" value={form.titulo} onChange={mudar} />
            </label>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Tag *</span>
                <span className="seletor">
                  <select className="body-md" name="codTag" value={form.codTag} onChange={mudar}>
                    <option value="">Selecione</option>
                    {tags.map((t) => (
                      <option key={t.codigo} value={t.codigo}>{t.nome}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
              <label className="campo">
                <span className="body-sm-strong">Status</span>
                <span className="seletor">
                  <select className="body-md" name="status" value={form.status} onChange={mudar}>
                    <option value="Agendado">Agendado</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Concluido">Concluído</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
            </div>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Início *</span>
                <input className="body-md" type="datetime-local" name="dataHoraInicio" value={form.dataHoraInicio} onChange={mudar} />
              </label>
              <label className="campo">
                <span className="body-sm-strong">Fim</span>
                <input className="body-md" type="datetime-local" name="dataHoraFim" value={form.dataHoraFim} onChange={mudar} />
              </label>
            </div>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Cliente</span>
                <span className="seletor">
                  <select className="body-md" name="codCliente" value={form.codCliente} onChange={mudar}>
                    <option value="">Nenhum</option>
                    {clientes.map((c) => (
                      <option key={c.codigo} value={c.codigo}>{c.razaoSocial_NomeEmpresa}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
              <label className="campo">
                <span className="body-sm-strong">Jornalista</span>
                <span className="seletor">
                  <select className="body-md" name="codJornalista" value={form.codJornalista} onChange={mudar}>
                    <option value="">Nenhum</option>
                    {jornalistas.map((j) => (
                      <option key={j.codigo} value={j.codigo}>{j.nome}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
            </div>
            <div className="campo">
              <span className="body-sm-strong">Participantes da equipe</span>
              <div className="agenda-participantes">
                {equipe.map((p) => (
                  <label key={p.codigo} className="agenda-participante body-sm">
                    <input type="checkbox" checked={form.participantesEquipe.includes(p.codigo)} onChange={() => marcar(p.codigo)} />
                    {p.nome}
                  </label>
                ))}
              </div>
            </div>
            <label className="campo">
              <span className="body-sm-strong">Anotações</span>
              <textarea className="body-md" name="anotacoes" rows={3} value={form.anotacoes} onChange={mudar} />
            </label>

            <div className="modal-botoes">
              <button type="button" className="botao botao-secundario body-sm-strong" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar compromisso</button>
            </div>
          </form>
        </div>
      )}

      {tagsAberto && (
        <div className="modal-fundo">
          <div className="modal">
            <div className="modal-cabecalho">
              <h2 className="display-sm">Tags</h2>
              <button type="button" className="modal-fechar" onClick={() => setTagsAberto(false)}>
                <IconX size={16} />
              </button>
            </div>

            {!tagForm && (
              <>
                <div className="agenda-tags">
                  {tags.map((t) => (
                    <div key={t.codigo} className="agenda-tag">
                      <span className="agenda-tag-cor" style={{ background: t.cor }} />
                      <span className="agenda-tag-nome body-sm-strong">{t.nome}</span>
                      <button
                        className="botao botao-pequeno botao-secundario body-sm-strong"
                        onClick={() => setTagForm({ codigo: t.codigo, nome: t.nome, cor: t.cor, descricao: t.descricao || '', status: String(t.status) })}
                      >
                        Editar
                      </button>
                      <button className="botao botao-pequeno botao-perigo body-sm-strong" onClick={() => excluirTag(t)}>Excluir</button>
                    </div>
                  ))}
                </div>
                <div className="modal-botoes">
                  <button className="botao botao-primario body-sm-strong" onClick={() => setTagForm({ nome: '', cor: '', descricao: '', status: 'true' })}>
                    <IconPlus size={16} /> Nova tag
                  </button>
                </div>
              </>
            )}

            {tagForm && (
              <form className="agenda-tag-form" onSubmit={salvarTag}>
                <div className="modal-linha">
                  <label className="campo">
                    <span className="body-sm-strong">Nome *</span>
                    <input className="body-md" value={tagForm.nome} onChange={(e) => setTagForm({ ...tagForm, nome: e.target.value })} />
                  </label>
                  <label className="campo">
                    <span className="body-sm-strong">Cor *</span>
                    <span className="seletor">
                      <select className="body-md" value={tagForm.cor} onChange={(e) => setTagForm({ ...tagForm, cor: e.target.value })}>
                        <option value="">Selecione</option>
                        {cores.map((c) => (
                          <option key={c.valor} value={c.valor}>{c.nome}</option>
                        ))}
                      </select>
                      <IconChevronDown size={16} />
                    </span>
                  </label>
                </div>
                <div className="modal-linha">
                  <label className="campo">
                    <span className="body-sm-strong">Descrição</span>
                    <input className="body-md" value={tagForm.descricao} onChange={(e) => setTagForm({ ...tagForm, descricao: e.target.value })} />
                  </label>
                  <label className="campo">
                    <span className="body-sm-strong">Status</span>
                    <span className="seletor">
                      <select className="body-md" value={tagForm.status} onChange={(e) => setTagForm({ ...tagForm, status: e.target.value })}>
                        <option value="true">Ativo</option>
                        <option value="false">Inativo</option>
                      </select>
                      <IconChevronDown size={16} />
                    </span>
                  </label>
                </div>
                <div className="modal-botoes">
                  <button type="button" className="botao botao-secundario body-sm-strong" onClick={() => setTagForm(null)}>Voltar</button>
                  <button type="submit" className="botao botao-primario body-sm-strong">Salvar tag</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
