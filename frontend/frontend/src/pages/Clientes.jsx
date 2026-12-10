import { useState } from 'react'
import { IconChevronDown, IconPlus, IconSearch, IconTrash, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'

const vazio = { razaoSocial_NomeEmpresa: '', cpf_cnpj: '', email: '', telefone: '', endereco: '', status: 'true', observacoes: '' }

export default function Clientes() {
  const { dados: clientes, carregando, erro, recarregar } = useBuscar('/contatos/cliente')
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('todos')
  const [form, setForm] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  const lista = clientes.filter(
    (c) =>
      (c.razaoSocial_NomeEmpresa.toLowerCase().includes(busca.toLowerCase()) || c.email.toLowerCase().includes(busca.toLowerCase())) &&
      (status === 'todos' || String(c.status) === status),
  )

  function editar(c) {
    setForm({
      codigo: c.codigo,
      razaoSocial_NomeEmpresa: c.razaoSocial_NomeEmpresa,
      cpf_cnpj: c.cpfCnpj,
      email: c.email,
      telefone: c.telefone,
      endereco: c.endereco,
      status: String(c.status),
      observacoes: c.observacoes,
    })
  }

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = { ...form, status: form.status === 'true' }
    if (form.codigo) await api('/contatos/cliente/' + form.codigo, 'PUT', corpo)
    else await api('/contatos/cliente', 'POST', corpo)
    setForm(null)
    recarregar()
  }

  async function excluir() {
    await api('/contatos/cliente/' + excluindo.codigo, 'DELETE')
    setExcluindo(null)
    recarregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Contatos</p>
          <h1 className="display-xl">Clientes</h1>
          <p className="body-sm pagina-descricao">Empresas e instituições atendidas pela ALFA.</p>
        </div>
        <button className="botao botao-primario body-sm-strong" onClick={() => setForm(vazio)}>
          <IconPlus size={16} /> Novo cliente
        </button>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="seletor">
            <select className="body-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todos">Todos os status</option>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="body-sm lista-total">{lista.length} clientes</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Cliente</th>
              <th>Telefone</th>
              <th>Status</th>
              <th className="tabela-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.codigo}>
                <td>
                  <p className="body-sm-strong">{c.razaoSocial_NomeEmpresa}</p>
                  <p className="caption texto-suave">{c.email}</p>
                </td>
                <td className="body-sm">{c.telefone}</td>
                <td>
                  <span className={'status caption-strong' + (c.status ? ' status-ativo' : '')}>{c.status ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="tabela-acoes">
                  <button className="botao botao-pequeno botao-secundario body-sm-strong" onClick={() => editar(c)}>Editar</button>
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
                <h2 className="display-sm">{form.codigo ? 'Editar cliente' : 'Novo cliente'}</h2>
                <p className="caption texto-suave">Os campos com * são obrigatórios.</p>
              </div>
              <button type="button" className="modal-fechar" onClick={() => setForm(null)}>
                <IconX size={16} />
              </button>
            </div>

            <label className="campo">
              <span className="body-sm-strong">Nome da empresa *</span>
              <input className="body-md" name="razaoSocial_NomeEmpresa" value={form.razaoSocial_NomeEmpresa} onChange={mudar} />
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
                <span className="body-sm-strong">CPF/CNPJ *</span>
                <input className="body-md" name="cpf_cnpj" value={form.cpf_cnpj} onChange={mudar} />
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
              <span className="body-sm-strong">Endereço *</span>
              <input className="body-md" name="endereco" value={form.endereco} onChange={mudar} />
            </label>
            <label className="campo">
              <span className="body-sm-strong">Observações</span>
              <textarea className="body-md" name="observacoes" rows={3} value={form.observacoes} onChange={mudar} />
            </label>

            <div className="modal-botoes">
              <button type="button" className="botao botao-secundario body-sm-strong" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar cliente</button>
            </div>
          </form>
        </div>
      )}

      {excluindo && (
        <div className="modal-fundo">
          <div className="modal modal-excluir">
            <IconTrash size={24} className="texto-perigo" />
            <div>
              <h2 className="display-sm">Excluir o cliente {excluindo.razaoSocial_NomeEmpresa}?</h2>
              <p className="body-sm texto-suave">Depois de excluir, ele some do cadastro de clientes e não dá para desfazer.</p>
            </div>
            <div className="modal-botoes">
              <button className="botao botao-secundario body-sm-strong" onClick={() => setExcluindo(null)}>Cancelar</button>
              <button className="botao botao-perigo body-sm-strong" onClick={excluir}>Excluir cliente</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
