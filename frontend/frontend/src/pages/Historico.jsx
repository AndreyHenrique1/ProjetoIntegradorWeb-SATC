import { useState } from 'react'
import { IconSearch } from '@tabler/icons-react'
import { useBuscar } from '../hooks/useBuscar'

export default function Historico() {
  const { dados: registros, carregando, erro } = useBuscar('/contatos/historico')
  const [busca, setBusca] = useState('')

  const lista = registros.filter(
    (r) =>
      (r.clienteNome || '').toLowerCase().includes(busca.toLowerCase()) ||
      (r.jornalistaNome || '').toLowerCase().includes(busca.toLowerCase()),
  )

  return (
    <>
      <div className="pagina-cabecalho">
        <div>
          <p className="overline pagina-secao">Relacionamento</p>
          <h1 className="display-xl">Histórico</h1>
          <p className="body-sm pagina-descricao">Tudo o que foi feito com cada cliente e contato de imprensa.</p>
        </div>
      </div>

      <section className="lista">
        <div className="lista-filtros">
          <label className="busca">
            <IconSearch size={16} />
            <input className="body-sm" placeholder="Buscar por cliente ou contato" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <span className="body-sm lista-total">{lista.length} registros</span>
        </div>
        {carregando && <p className="body-sm texto-suave">Carregando...</p>}
        {erro && <p className="body-sm texto-erro">{erro}</p>}

        <table className="tabela">
          <thead>
            <tr className="body-sm-strong">
              <th>Data</th>
              <th>Cliente</th>
              <th>Contato</th>
              <th>Tipo</th>
              <th>Responsável</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((r) => (
              <tr key={r.codigo}>
                <td className="body-sm">{new Date(r.dataHoraInicio).toLocaleDateString('pt-BR')}</td>
                <td className="body-sm-strong">{r.clienteNome}</td>
                <td className="body-sm">{r.jornalistaNome} · {r.veiculoNome}</td>
                <td>
                  <span className="etiqueta caption-strong">{r.tagNome}</span>
                </td>
                <td className="body-sm">{r.participantesEquipe.map((p) => p.nome).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
