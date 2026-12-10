import { useState } from 'react'
import { IconChevronDown, IconPlus, IconSearch, IconTrash, IconX } from '@tabler/icons-react'
import { api } from '../services/api'
import { useBuscar } from '../hooks/useBuscar'

const vazio = { nome: '', codTipoVeiculo: '', telefoneDaRedacao: '', abrangencia: '', status: 'true' }

export default function Veiculos() {
  const { dados: veiculos, carregando, erro, recarregar } = useBuscar('/contatos/veiculo')
  const { dados: tipos } = useBuscar('/contatos/tipoVeiculo')
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [form, setForm] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  const lista = veiculos.filter(
    (v) =>
      v.nome.toLowerCase().includes(busca.toLowerCase()) &&
      (tipo === 'todos' || String(v.codTipoVeiculo) === tipo) &&
      (status === 'todos' || String(v.status) === status),
  )

  function editar(v) {
    setForm({
      codigo: v.codigo,
      nome: v.nome,
      codTipoVeiculo: String(v.codTipoVeiculo),
      telefoneDaRedacao: v.telefoneDaRedacao,
      abrangencia: v.abrangencia,
      status: String(v.status),
    })
  }

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function salvar(e) {
    e.preventDefault()
    const corpo = { ...form, codTipoVeiculo: Number(form.codTipoVeiculo), status: form.status === 'true' }
    if (form.codigo) await api('/contatos/veiculo/' + form.codigo, 'PUT', corpo)
    else await api('/contatos/veiculo', 'POST', corpo)
    setForm(null)
    recarregar()
  }

  async function excluir() {
    await api('/contatos/veiculo/' + excluindo.codigo, 'DELETE')
    setExcluindo(null)
    recarregar()
  }

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Contatos</p>
          <h1 className="display-xl">Veículos</h1>
          <p className="body-sm pagina-descricao">Jornais, portais, TVs, rádios e revistas com que a ALFA se relaciona.</p>
        </div>
        <button className="botao botao-primario body-sm-strong" onClick={() => setForm(vazio)}>
          <IconPlus size={16} /> Novo veículo
        </button>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="seletor">
            <select className="body-sm" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="todos">Todos os tipos</option>
              {tipos.map((t) => (
                <option key={t.codigo} value={t.codigo}>{t.nome}</option>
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
          <span className="body-sm lista-total">{lista.length} veículos</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Veículo</th>
              <th>Tipo</th>
              <th>Status</th>
              <th className="tabela-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((v) => (
              <tr key={v.codigo}>
                <td className="body-sm-strong">{v.nome}</td>
                <td>
                  <span className="etiqueta caption-strong">{v.tipoVeiculoNome}</span>
                </td>
                <td>
                  <span className={'status caption-strong' + (v.status ? ' status-ativo' : '')}>{v.status ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td className="tabela-acoes">
                  <button className="botao botao-pequeno botao-secundario body-sm-strong" onClick={() => editar(v)}>Editar</button>
                  <button className="botao botao-pequeno botao-perigo body-sm-strong" onClick={() => setExcluindo(v)}>Excluir</button>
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
                <h2 className="display-sm">{form.codigo ? 'Editar veículo' : 'Novo veículo'}</h2>
                <p className="caption texto-suave">Os campos com * são obrigatórios.</p>
              </div>
              <button type="button" className="modal-fechar" onClick={() => setForm(null)}>
                <IconX size={16} />
              </button>
            </div>

            <label className="campo">
              <span className="body-sm-strong">Nome do veículo *</span>
              <input className="body-md" name="nome" value={form.nome} onChange={mudar} />
            </label>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Tipo *</span>
                <span className="seletor">
                  <select className="body-md" name="codTipoVeiculo" value={form.codTipoVeiculo} onChange={mudar}>
                    <option value="">Selecione</option>
                    {tipos.map((t) => (
                      <option key={t.codigo} value={t.codigo}>{t.nome}</option>
                    ))}
                  </select>
                  <IconChevronDown size={16} />
                </span>
              </label>
              <label className="campo">
                <span className="body-sm-strong">Telefone da redação *</span>
                <input className="body-md" name="telefoneDaRedacao" value={form.telefoneDaRedacao} onChange={mudar} />
              </label>
            </div>
            <div className="modal-linha">
              <label className="campo">
                <span className="body-sm-strong">Abrangência *</span>
                <input className="body-md" name="abrangencia" value={form.abrangencia} onChange={mudar} />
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
              <button type="submit" className="botao botao-primario body-sm-strong">Salvar veículo</button>
            </div>
          </form>
        </div>
      )}

      {excluindo && (
        <div className="modal-fundo">
          <div className="modal modal-excluir">
            <IconTrash size={24} className="texto-perigo" />
            <div>
              <h2 className="display-sm">Excluir o veículo {excluindo.nome}?</h2>
              <p className="body-sm texto-suave">Depois de excluir, ele some do cadastro de veículos e não dá para desfazer.</p>
            </div>
            <div className="modal-botoes">
              <button className="botao botao-secundario body-sm-strong" onClick={() => setExcluindo(null)}>Cancelar</button>
              <button className="botao botao-perigo body-sm-strong" onClick={excluir}>Excluir veículo</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
