import { useEffect, useState } from 'react'
import { api } from '../services/api'

export function useBuscar(caminho) {
  const [dados, setDados] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0) 

  useEffect(() => {
    api(caminho)
      .then(setDados)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [caminho, versao]) 

  function recarregar() {
    setCarregando(true)
    setErro('')
    setVersao(versao + 1)
  }

  return { dados, carregando, erro, recarregar }
}