import { useState } from 'react'
import { IconChevronDown, IconPlus, IconSearch, IconTrash, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'

export default function Cargos() {
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('todos')
  const [form, setForm] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  const { dados: cargos, carregando, erro, recarregar } = useBuscar('/usuario/cargo')

  const lista = cargos.filter(
    (c) => c.nome.toLowerCase().includes(busca.toLowerCase()) && (status === 'todos' || String(c.status) === status),
  )

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = { nome: form.nome, status: form.status === 'true' }
    if (form.codigo) await api('/usuario/cargo/' + form.codigo, 'PUT', corpo)
    else await api('/usuario/cargo', 'POST', corpo)
    setForm(null)
    recarregar()
  }

  async function excluir() {
    await api('/usuario/cargo/' + excluindo.codigo, 'DELETE')
    setExcluindo(null)
    recarregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Gestão</p>
          <h1 className="display-xl">Cargos</h1>
          <p className="body-sm pagina-descricao">Funções da equipe usadas no cadastro de integrantes.</p>
        </div>
        <button className="botao botao-primario body-sm-strong" onClick={() => setForm({ nome: '', status: 'true' })}>
          <IconPlus size={16} /> Novo cargo
        </button>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por nome do cargo" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="seletor">
            <select className="body-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todos">Todos os status</option>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="body-sm lista-total">{lista.length} cargos</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Cargo</th>
              <th>Integrantes ativos</th>
              <th>Status</th>
              <th className="tabela-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.codigo}>
                <td className="body-sm-strong">{c.nome}</td>
                <td className="body-sm">{c.quantidadeIntegrantes} pessoas</td>
                <td>
                  <span className={'status caption-strong' + (c.status ? ' status-ativo' : '')}>{c.status ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="tabela-acoes">
                  <button className="botao botao-pequeno botao-secundario body-sm-strong" onClick={() => setForm({ codigo: c.codigo, nome: c.nome, status: String(c.status) })}>Editar</button>
                  <button className="botao botao-pequeno botao-perigo body-sm-strong" onClick={() => setExcluindo(c)}>Excluir</button>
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
                <h2 className="display-sm">{form.codigo ? 'Editar cargo' : 'Novo cargo'}</h2>
                <p className="caption texto-suave">Os campos com * são obrigatórios.</p>
              </div>
              <button type="button" className="modal-fechar" onClick={() => setForm(null)}>
                <IconX size={16} />
              </button>
            </div>

            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Nome do cargo *</span>
                <input className="body-md" name="nome" value={form.nome} onChange={mudar} />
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

            <div className="modal-botoes">
              <button type="button" className="botao botao-secundario body-sm-strong" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar cargo</button>
            </div>
          </form>
        </div>
      )}

      {excluindo && (
        <div className="modal-fundo">
          <div className="modal modal-excluir">
            <IconTrash size={24} className="texto-perigo" />
            <div>
              <h2 className="display-sm">Excluir o cargo {excluindo.nome}?</h2>
              <p className="body-sm texto-suave">Depois de excluir, ele some do cadastro de integrantes e não dá para desfazer.</p>
            </div>
            <div className="modal-botoes">
              <button className="botao botao-secundario body-sm-strong" onClick={() => setExcluindo(null)}>Cancelar</button>
              <button className="botao botao-perigo body-sm-strong" onClick={excluir}>Excluir cargo</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
