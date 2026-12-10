import { useState } from 'react'
import { useNavigate } from 'react-router'
import { IconEye, IconEyeOff } from '@tabler/icons-react'
import logo from '../assets/logo-alfa.svg'
import './Login.css'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [entrando, setEntrando] = useState(false)

async function entrar(e) {
  e.preventDefault()
  setErro('')
  setEntrando(true)

  const resposta = await fetch(import.meta.env.VITE_API_URL + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha }),
  })
  const dados = await resposta.json()

  if (!resposta.ok) {
    setErro(dados.mensagem)
    setEntrando(false)
    return
  }

  localStorage.setItem('sessao', JSON.stringify(dados))
  navigate('/')
}

  return (
    <div className="login-pagina">
      <form className="login-form" onSubmit={entrar}>
        <img className="login-logo" src={logo} alt="ALFA" />

        <div>
          <h1 className="display-xl">Acesse sua conta</h1>
          <p className="login-subtitulo body-md">Informe seu e-mail e sua senha para entrar.</p>
        </div>

        <div className="login-campos">
          {erro && <p className="texto-erro body-sm">{erro}</p>}
          <label className="login-campo">
            <span className="body-sm-strong">E-mail</span>
            <input className="login-input body-md" type="email" placeholder="Digite seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="login-campo">
            <span className="body-sm-strong">Senha</span>
            <span className="login-input-senha">
              <input className="login-input body-md" type={mostrarSenha ? 'text' : 'password'} placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
              <button type="button" className="login-olho" onClick={() => 
                setMostrarSenha(!mostrarSenha)}>{mostrarSenha ? <IconEyeOff size={20} /> : <IconEye size={20} />}
              </button>
            </span>
          </label>
        </div>

        <button type="submit" className="login-botao body-sm-strong" disabled={entrando}>
          {entrando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="login-rodape body-sm">Ainda não tem acesso? Peça ao seu gestor.</p>
      </form>
    </div>
  )
}
