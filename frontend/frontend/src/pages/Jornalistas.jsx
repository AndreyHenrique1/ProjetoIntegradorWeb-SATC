import { useState } from 'react'
import { IconChevronDown, IconPlus, IconSearch, IconTrash, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'

const vazio = { nome: '', email: '', telefone: '', codVeiculo: '', editoria: '', cidade: '', status: 'true' }

export default function Jornalistas() {
  const { dados: jornalistas, carregando, erro, recarregar } = useBuscar('/contatos/jornalista')
  const { dados: veiculos } = useBuscar('/contatos/veiculo')
  const [busca, setBusca] = useState('')
  const [veiculo, setVeiculo] = useState('todos')
  const [editoria, setEditoria] = useState('todas')
  const [form, setForm] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  const editorias = [...new Set(jornalistas.map((j) => j.editoria))]

  const lista = jornalistas.filter(
    (j) =>
      (j.nome.toLowerCase().includes(busca.toLowerCase()) || j.email.toLowerCase().includes(busca.toLowerCase())) &&
      (veiculo === 'todos' || String(j.codVeiculo) === veiculo) &&
      (editoria === 'todas' || j.editoria === editoria),
  )

  function editar(j) {
    setForm({
      codigo: j.codigo,
      nome: j.nome,
      email: j.email,
      telefone: j.telefone,
      codVeiculo: String(j.codVeiculo),
      editoria: j.editoria,
      cidade: j.cidade,
      status: String(j.status),
    })
  }

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = { ...form, codVeiculo: Number(form.codVeiculo), status: form.status === 'true' }
    if (form.codigo) await api('/contatos/jornalista/' + form.codigo, 'PUT', corpo)
    else await api('/contatos/jornalista', 'POST', corpo)
    setForm(null)
    recarregar()
  }

  async function excluir() {
    await api('/contatos/jornalista/' + excluindo.codigo, 'DELETE')
    setExcluindo(null)
    recarregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Contatos</p>
          <h1 className="display-xl">Jornalistas</h1>
          <p className="body-sm pagina-descricao">Contatos de imprensa e os veículos onde trabalham.</p>
        </div>
        <button className="botao botao-primario body-sm-strong" onClick={() => setForm(vazio)}>
          <IconPlus size={16} /> Novo jornalista
        </button>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="seletor">
            <select className="body-sm" value={veiculo} onChange={(e) => setVeiculo(e.target.value)}>
              <option value="todos">Todos os veículos</option>
              {veiculos.map((v) => (
                <option key={v.codigo} value={v.codigo}>{v.nome}</option>
              ))}
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="seletor">
            <select className="body-sm" value={editoria} onChange={(e) => setEditoria(e.target.value)}>
              <option value="todas">Todas as editorias</option>
              {editorias.map((ed) => (
                <option key={ed} value={ed}>{ed}</option>
              ))}
            </select>
            <IconChevronDown size={16} />
          </span>
          <span className="body-sm lista-total">{lista.length} jornalistas</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Jornalista</th>
              <th>Veículo</th>
              <th>Editoria</th>
              <th>Telefone</th>
              <th>Status</th>
              <th className="tabela-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((j) => (
              <tr key={j.codigo}>
                <td>
                  <p className="body-sm-strong">{j.nome}</p>
                  <p className="caption texto-suave">{j.email}</p>
                </td>
                <td className="body-sm">{j.veiculoNome}</td>
                <td className="body-sm">{j.editoria}</td>
                <td className="body-sm">{j.telefone}</td>
                <td>
                  <span className={'status caption-strong' + (j.status ? ' status-ativo' : '')}>{j.status ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="tabela-acoes">
                  <button className="botao botao-pequeno botao-secundario body-sm-strong" onClick={() => editar(j)}>Editar</button>
                  <button className="botao botao-pequeno botao-perigo body-sm-strong" onClick={() => setExcluindo(j)}>Excluir</button>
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
                <h2 className="display-sm">{form.codigo ? 'Editar jornalista' : 'Novo jornalista'}</h2>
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
                <span className="body-sm-strong">Veículo *</span>
                <span className="seletor">
                  <select className="body-md" name="codVeiculo" value={form.codVeiculo} onChange={mudar}>
                    <option value="">Selecione</option>
                    {veiculos.map((v) => (
                      <option key={v.codigo} value={v.codigo}>{v.nome}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
              <label className="campo">
                <span className="body-sm-strong">Editoria *</span>
                <input className="body-md" name="editoria" value={form.editoria} onChange={mudar} />
              </label>
            </div>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Cidade *</span>
                <input className="body-md" name="cidade" value={form.cidade} onChange={mudar} />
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
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar jornalista</button>
            </div>
          </form>
        </div>
      )}

      {excluindo && (
        <div className="modal-fundo">
          <div className="modal modal-excluir">
            <IconTrash size={24} className="texto-perigo" />
            <div>
              <h2 className="display-sm">Excluir o jornalista {excluindo.nome}?</h2>
              <p className="body-sm texto-suave">Depois de excluir, ele some do cadastro de jornalistas e não dá para desfazer.</p>
            </div>
            <div className="modal-botoes">
              <button className="botao botao-secundario body-sm-strong" onClick={() => setExcluindo(null)}>Cancelar</button>
              <button className="botao botao-perigo body-sm-strong" onClick={excluir}>Excluir jornalista</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
