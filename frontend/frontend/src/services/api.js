const API = import.meta.env.VITE_API_URL

export function api(caminho, metodo = 'GET', corpo) {
  const token = JSON.parse(localStorage.getItem('sessao')).token
  return fetch(API + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: corpo ? JSON.stringify(corpo) : undefined,
  }).then(async (r) => {
    const dados = await r.json()
    if (!r.ok) throw new Error(dados.mensagem) 
    return dados
  })
}