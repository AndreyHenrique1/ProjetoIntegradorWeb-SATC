# Sistema de Gestão Alfa

Projeto Integrador de Sistemas Web, do curso de Engenharia de Software da SATC (2026).

Fizemos esse sistema para a **Alfa Comunicação e Conteúdo**, uma assessoria de comunicação. Antes, a Alfa controlava clientes, jornalistas, veículos e compromissos em ferramentas separadas. Para saber como estava um atendimento, era preciso procurar em vários lugares. A ideia foi juntar tudo num sistema só: os cadastros, a agenda e o histórico de relacionamento com cada cliente e jornalista.

O sistema está no ar e foi validado com a equipe da Alfa no dia 23/11/2026.

**Acesse:** https://projetointegradorweb-satc.onrender.com

> O servidor do Render "dorme" quando fica um tempo sem uso, então o primeiro acesso pode demorar uns 30 a 50 segundos. Depois disso fica normal.

## O que dá para fazer no sistema

- **Login** com e-mail e senha. A senha fica salva com bcrypt e a sessão usa token JWT.
- **Dashboard** com os atendimentos em aberto, as horas do dia, os compromissos de hoje e o total de contatos cadastrados.
- **Cargos e equipe.** Cada integrante tem um cargo e permissões por tela: sem acesso, só visualizar ou visualizar e editar.
- **Clientes, veículos e jornalistas.** Os veículos têm tipos, e cada jornalista fica ligado a um veículo. Todas as listas têm busca e filtro por status.
- **Agenda** com calendário do mês, tags coloridas e status do compromisso (agendado, pendente, concluído ou cancelado). Num compromisso dá para colocar o cliente, o jornalista e quem da equipe participa.
- **Pendências,** que podem ser marcadas como realizadas pela própria agenda.
- **Histórico de relacionamento** com filtros por período, funcionário, cliente, veículo, tag e status. Também dá para exportar em PDF.

## Tecnologias

| Parte | O que usamos |
| --- | --- |
| Front-end | HTML, CSS e JavaScript puro |
| Back-end | Node.js com Express 5 |
| Banco de dados | MySQL 8 (driver mysql2) |
| Login | JWT e bcrypt |
| Validação de CPF/CNPJ | @fnando/cpf e @fnando/cnpj |
| Hospedagem | Render |

No começo a ideia era usar React no front. Só que o sistema tem poucas telas e é quase tudo cadastro, então resolvemos fazer em JavaScript puro, sem nenhuma dependência no front. O código ficou separado por camadas (telas, chamadas da API e utilitários), então dá para migrar aos poucos no futuro, se precisar.

## Estrutura das pastas

```text
backend/
  src/
    app.js          sobe o Express, serve o front e registra as rotas
    config/         conexão com o MySQL
    controllers/    regras de cada módulo
    middleware/     verificação do token JWT
    routes/         rotas da API
frontend/frontend/
  index.html        dashboard
  login.html
  pages/            telas de usuários, contatos e agenda
  css/
  js/api/           um arquivo por módulo, chamando a API com fetch
  js/pages/         lógica de cada tela
  js/utils/         máscaras, formatação e funções de interface
```

O front não precisa de build. O próprio Express serve a pasta `frontend/frontend` junto com a API, então no Render é um serviço só.

## Como rodar na sua máquina

Você vai precisar do Node.js (versão LTS) e do MySQL 8.

**1.** Clone o repositório e instale as dependências do back-end:

```bash
git clone https://github.com/AndreyHenrique1/ProjetoIntegradorWeb-SATC.git
cd ProjetoIntegradorWeb-SATC/backend
npm install
```

**2.** No MySQL, crie o banco `bancoalfa` rodando o script `database/bancoalfa.sql`.

**3.** Por padrão, o back-end conecta em `localhost` com o usuário `root`, a senha `123456` e o banco `bancoalfa` (está em `backend/src/config/database.js`). Se o seu MySQL estiver diferente, defina estas variáveis de ambiente antes de rodar:

| Variável | Para que serve |
| --- | --- |
| `DB_HOST` e `DB_PORT` | endereço e porta do MySQL |
| `DB_USER` e `DB_PASSWORD` | usuário e senha do banco |
| `DB_NAME` | nome do banco |
| `JWT_SECRET` | chave usada para assinar o token de login |
| `PORT` | porta do servidor (o padrão é 3000) |

Obs: quando o `DB_HOST` está definido, a conexão usa SSL. É assim que funciona com o banco na nuvem.

**4.** Suba o servidor:

```bash
npm run dev
```

**5.** Abra http://localhost:3000/login.html no navegador.

## Rotas da API

Todas as rotas, menos a de login, precisam do header `Authorization: Bearer <token>`.

| Rota | O que faz |
| --- | --- |
| `POST /login` | faz o login e devolve o token |
| `GET /Dashboard` | números do painel inicial |
| `/usuario/cargo` e `/usuario/equipe` | cadastro de cargos e integrantes |
| `/contatos/cliente`, `/contatos/veiculo`, `/contatos/tipoVeiculo` e `/contatos/jornalista` | cadastro dos contatos |
| `/agenda/compromisso` e `/agenda/tag` | compromissos e tags da agenda |
| `GET /agenda/pendencias` e `PUT /agenda/pendencias/:codigo/realizar` | lista as pendências e marca como realizada |
| `GET /contatos/historico` | histórico de relacionamento |

Os cadastros seguem o mesmo padrão: `GET /` lista, `GET /:codigo` busca um, `POST /` cria, `PUT /:codigo` altera e `DELETE /:codigo` exclui.

## Organização da equipe

As tarefas ficaram no Kanban do Jira: [quadro do projeto](https://moraisally3.atlassian.net/jira/software/projects/KAN/boards/1).

Cada funcionalidade ou correção foi feita numa branch própria (`feature/...` ou `fix/...`) antes de ir para a `main`. Nos commits usamos prefixos como `feat:`, `fix:` e `docs:`.

## O que ficou para depois

Na validação, a Alfa pediu algumas melhorias. A importação dos cadastros que a empresa já tinha foi feita. As outras ficaram anotadas para as próximas versões:

- integração com WhatsApp e e-mail
- um canal de comunicação com os clientes dentro do sistema
- controle de horas fora da agenda
- agendamento com menos etapas
- comando por voz

## Equipe

- **Yasmin Rodrigues de Morais**: UI/UX, Scrum Master e QA
- **Dyuli Antunes Simão**: front-end
- **Andrey Henrique João**: back-end e banco de dados

Orientador: Prof. Hyan Dias Tavares
