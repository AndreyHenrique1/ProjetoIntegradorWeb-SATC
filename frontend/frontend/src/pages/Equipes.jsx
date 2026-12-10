import { useState } from 'react'
import { IconChevronDown, IconPlus, IconSearch, IconTrash, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'

const telas = ['dashboard', 'agenda', 'clientes', 'veiculos', 'jornalistas', 'historico', 'equipes', 'cargos']

const vazio = {
  nome: '',
  email: '',
  telefone: '',
  codCargo: '',
  senha: '',
  status: 'true',
  permissoes: { dashboard: 'view', agenda: 'edit', clientes: 'edit', veiculos: 'edit', jornalistas: 'edit', historico: 'edit', equipes: 'edit', cargos: 'edit' },
}

export default function Equipes() {
  const { dados: equipe, carregando, erro, recarregar } = useBuscar('/usuario/equipe')
  const { dados: cargos } = useBuscar('/usuario/cargo')
  const [busca, setBusca] = useState('')
  const [cargo, setCargo] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [form, setForm] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  const lista = equipe.filter(
    (p) =>
      (p.nome.toLowerCase().includes(busca.toLowerCase()) || p.email.toLowerCase().includes(busca.toLowerCase())) &&
      (cargo === 'todos' || String(p.codCargo) === cargo) &&
      (status === 'todos' || String(p.status) === status),
  )

  function editar(p) {
    setForm({
      codigo: p.codigo,
      nome: p.nome,
      email: p.email,
      telefone: p.telefone,
      codCargo: String(p.codCargo),
      senha: '',
      status: String(p.status),
      permissoes: p.permissoes,
    })
  }

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = { ...form, codCargo: Number(form.codCargo), status: form.status === 'true' }
    if (!form.senha) delete corpo.senha
    if (form.codigo) await api('/usuario/equipe/' + form.codigo, 'PUT', corpo)
    else await api('/usuario/equipe', 'POST', corpo)
    setForm(null)
    recarregar()
  }

  async function excluir() {
    await api('/usuario/equipe/' + excluindo.codigo, 'DELETE')
    setExcluindo(null)
    recarregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Gestão</p>
          <h1 className="display-xl">Equipes</h1>
          <p className="body-sm pagina-descricao">Integrantes da ALFA e o cargo de cada um.</p>
        </div>
        <button className="botao botao-primario body-sm-strong" onClick={() => setForm(vazio)}>
          <IconPlus size={16} /> Novo integrante
        </button>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="seletor">
            <select className="body-sm" value={cargo} onChange={(e) => setCargo(e.target.value)}>
              <option value="todos">Todos os cargos</option>
              {cargos.map((c) => (
                <option key={c.codigo} value={c.codigo}>{c.nome}</option>
              ))}
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="seletor">
            <select className="body-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todos">Todos os status</option>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="body-sm lista-total">{lista.length} integrantes</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Integrante</th>
              <th>Cargo</th>
              <th>Telefone</th>
              <th>Na equipe desde</th>
              <th>Status</th>
              <th className="tabela-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.codigo}>
                <td>
                  <p className="body-sm-strong">{p.nome}</p>
                  <p className="caption texto-suave">{p.email}</p>
                </td>
                <td className="body-sm">{p.cargoNome}</td>
                <td className="body-sm">{p.telefone}</td>
                <td className="body-sm">{new Date(p.dataCadastro).toLocaleDateString('pt-BR')}</td>
                <td>
                  <span className={'status caption-strong' + (p.status ? ' status-ativo' : '')}>{p.status ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="tabela-acoes">
                  <button className="botao botao-pequeno botao-secundario body-sm-strong" onClick={() => editar(p)}>Editar</button>
                  <button className="botao botao-pequeno botao-perigo body-sm-strong" onClick={() => setExcluindo(p)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {form && (
        <div className="modal-fundo">
          <form className="modal" onSubmit={salvar}>
            <div className="modal-cabecalho">
              <div>
                <h2 className="display-sm">{form.codigo ? 'Editar integrante' : 'Novo integrante'}</h2>
                <p className="caption texto-suave">Os campos com * são obrigatórios.</p>
              </div>
              <button type="button" className="modal-fechar" onClick={() => setForm(null)}>
                <IconX size={16} />
              </button>
            </div>

            <label className="campo">
              <span className="body-sm-strong">Nome *</span>
              <input className="body-md" name="nome" value={form.nome} onChange={mudar} />
            </label>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">E-mail *</span>
                <input className="body-md" name="email" value={form.email} onChange={mudar} />
              </label>
              <label className="campo">
                <span className="body-sm-strong">Telefone *</span>
                <input className="body-md" name="telefone" value={form.telefone} onChange={mudar} />
              </label>
            </div>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Cargo *</span>
                <span className="seletor">
                  <select className="body-md" name="codCargo" value={form.codCargo} onChange={mudar}>
                    <option value="">Selecione</option>
                    {cargos.map((c) => (
                      <option key={c.codigo} value={c.codigo}>{c.nome}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
              <label className="campo">
                <span className="body-sm-strong">Status</span>
                <span className="seletor">
                  <select className="body-md" name="status" value={form.status} onChange={mudar}>
                    <option value="true">Ativo</option>
                    <option value="false">Inativo</option>
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
            </div>
            <label className="campo">
              <span className="body-sm-strong">Senha {form.codigo ? '' : '*'}</span>
              <input className="body-md" type="password" name="senha" value={form.senha} onChange={mudar} />
            </label>

            <div className="campo">
              <span className="body-sm-strong">Permissões</span>
              <div className="permissoes">
                {telas.map((tela) => (
                  <label key={tela} className="permissao">
                    <span className="body-sm">{tela}</span>
                    <span className="seletor">
                      <select
                        className="body-sm"
                        value={form.permissoes[tela]}
                        onChange={(e) => setForm({ ...form, permissoes: { ...form.permissoes, [tela]: e.target.value } })}
                      >
                        <option value="none">Sem acesso</option>
                        <option value="view">Visualizar</option>
                        <option value="edit">Editar</option>
                      </select>
                      <IconChevronDown size={16} />
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="modal-botoes">
              <button type="button" className="botao botao-secundario body-sm-strong" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar integrante</button>
            </div>
          </form>
        </div>
      )}

      {excluindo && (
        <div className="modal-fundo">
          <div className="modal modal-excluir">
            <IconTrash size={24} className="texto-perigo" />
            <div>
              <h2 className="display-sm">Excluir o integrante {excluindo.nome}?</h2>
              <p className="body-sm texto-suave">Depois de excluir, ele some da equipe e não dá para desfazer.</p>
            </div>
            <div className="modal-botoes">
              <button className="botao botao-secundario body-sm-strong" onClick={() => setExcluindo(null)}>Cancelar</button>
              <button className="botao botao-perigo body-sm-strong" onClick={excluir}>Excluir integrante</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
