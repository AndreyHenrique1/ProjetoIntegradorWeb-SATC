import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'
import './styles/tokens.css'
import './index.css'
import './styles/telas.css'
import Layout from './layout/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Agenda from './pages/Agenda.jsx'
import Clientes from './pages/Clientes.jsx'
import Veiculos from './pages/Veiculos.jsx'
import Jornalistas from './pages/Jornalistas.jsx'
import Historico from './pages/Historico.jsx'
import Equipes from './pages/Equipes.jsx'
import Cargos from './pages/Cargos.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="veiculos" element={<Veiculos />} />
          <Route path="jornalistas" element={<Jornalistas />} />
          <Route path="historico" element={<Historico />} />
          <Route path="equipes" element={<Equipes />} />
          <Route path="cargos" element={<Cargos />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
