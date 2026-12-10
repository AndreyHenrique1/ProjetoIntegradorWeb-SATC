import { useState } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router'
import { IconChevronDown } from '@tabler/icons-react'
import logo from '../assets/logo-alfa.svg'
import './Layout.css'

export default function Layout() {
  const [menuAberto, setMenuAberto] = useState(null)
  const sessao = JSON.parse(localStorage.getItem('sessao'))

  if (!sessao) return <Navigate to="/login" />

  const iniciais = sessao.usuario.nome
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')

  return (
    <div className="pagina">
      <header className="header">
        <img className="header-logo" src={logo} alt="ALFA" />

        <nav className="menu">
          <NavLink to="/" end className="menu-item body-sm">Dashboard</NavLink>
          <NavLink to="/agenda" className="menu-item body-sm">Agenda</NavLink>

          <div className="menu-grupo">
            <button type="button" className="menu-item body-sm" onClick={() => setMenuAberto(menuAberto === 'contatos' ? null : 'contatos')}>
              Contatos <IconChevronDown size={16} />
            </button>
            {menuAberto === 'contatos' && (
              <div className="submenu" onClick={() => setMenuAberto(null)}>
                <NavLink to="/clientes" className="submenu-item body-sm">Clientes</NavLink>
                <NavLink to="/veiculos" className="submenu-item body-sm">Veículos</NavLink>
                <NavLink to="/jornalistas" className="submenu-item body-sm">Jornalistas</NavLink>
              </div>
            )}
          </div>

          <NavLink to="/historico" className="menu-item body-sm">Histórico</NavLink>

          <div className="menu-grupo">
            <button type="button" className="menu-item body-sm" onClick={() => setMenuAberto(menuAberto === 'gestao' ? null : 'gestao')}>
              Gestão <IconChevronDown size={16} />
            </button>
            {menuAberto === 'gestao' && (
              <div className="submenu" onClick={() => setMenuAberto(null)}>
                <NavLink to="/equipes" className="submenu-item body-sm">Equipes</NavLink>
                <NavLink to="/cargos" className="submenu-item body-sm">Cargos</NavLink>
              </div>
            )}
          </div>
        </nav>

        <div className="avatar body-sm-strong">{iniciais}</div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  )
}
