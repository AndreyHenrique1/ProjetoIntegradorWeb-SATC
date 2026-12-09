// Monta topo e menu lateral e liga o comportamento comum das páginas internas.
// O <body> informa: data-raiz (caminho até a pasta frontend, ex.: "../../") e data-ativo (item do menu).
(async () => {
  const $ = (id) => document.getElementById(id);
  let sessao = Auth.exigir();
  if (!sessao) return;

  const raiz = document.body.dataset.raiz || "";
  const ativo = document.body.dataset.ativo || "";

  try {
    const cod = sessao.usuario?.codigo;
    if (cod && typeof EquipeApi?.obter === "function") {
      const atual = await EquipeApi.obter(cod);
      if (atual && atual.permissoes) {
        sessao = Auth.atualizarUsuario({ nome: atual.nome, email: atual.email, codCargo: atual.codCargo, permissoes: atual.permissoes }) || sessao;
      }
    }
  } catch {}

  if (ativo) { const ok = Auth.aplicarTela(ativo); if (!ok) return; }

  const ICONES = {
    home: "ph-squares-four",
    users: "ph-users-three",
    cargos: "ph-briefcase",
    equipes: "ph-user-list",
    book: "ph-address-book",
    clientes: "ph-buildings",
    veiculos: "ph-newspaper",
    jornalistas: "ph-microphone-stage",
    cal: "ph-calendar-dots",
    out: "ph-sign-out",
    chev: "ph-caret-down",
    menu: "ph-list",
    chat: "ph-clock-counter-clockwise"
  };
  const ico = (nome, extra = "") => `<i class="ph ${ICONES[nome]} ico ${extra}" aria-hidden="true"></i>`;

  const MENU = [
    { id: "dashboard", rotulo: "Dashboard", href: "index.html", icone: "home" },
    { rotulo: "Usuários", icone: "users", itens: [
      { id: "cargos", rotulo: "Cargos", href: "pages/usuarios/cargos.html", icone: "cargos" },
      { id: "equipes", rotulo: "Equipes", href: "pages/usuarios/equipes.html", icone: "equipes" }
    ] },
    { rotulo: "Contatos", icone: "book", itens: [
      { id: "clientes", rotulo: "Clientes", href: "pages/contatos/clientes.html", icone: "clientes" },
      { id: "veiculos", rotulo: "Veículos", href: "pages/contatos/veiculos.html", icone: "veiculos" },
      { id: "jornalistas", rotulo: "Jornalistas", href: "pages/contatos/jornalistas.html", icone: "jornalistas" }
    ] },
    { id: "historico", rotulo: "Histórico de relacionamento", href: "pages/contatos/historico.html", icone: "chat" },
    { id: "agenda", rotulo: "Agenda", href: "pages/agenda/agenda.html", icone: "cal" }
  ];

  const podeVerItem = (id) => !id || Auth.podeVer(id);
  const MENU_VIS = MENU.map((m) => m.itens
    ? { ...m, itens: m.itens.filter((i) => podeVerItem(i.id)) }
    : m
  ).filter((m) => m.itens ? m.itens.length : podeVerItem(m.id));

  const atual = (i) => i.id === ativo ? ' aria-current="page"' : "";
  const menuHtml = MENU_VIS.map((m) => m.itens
    ? `<details class="group"${m.itens.some((i) => i.id === ativo) ? " open" : ""}>
         <summary>${ico(m.icone)}${m.rotulo}${ico("chev", "chev")}</summary>
         ${m.itens.map((i) => `<a href="${raiz}${i.href}"${i.id === ativo ? ' class="active"' : ""}${atual(i)}>${ico(i.icone)}${i.rotulo}</a>`).join("")}
       </details>`
    : `<a href="${raiz}${m.href}" class="link${m.id === ativo ? " active" : ""}"${atual(m)}>${ico(m.icone)}${m.rotulo}</a>`
  ).join("");

  $("topbar").innerHTML = `
    <button class="menu-btn" id="menuBtn" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="false">${ico("menu")}</button>
    <a href="${raiz}index.html" class="logo"><img src="${raiz}assets/logo.svg" alt="Alfa – comunicação e conteúdo"></a>
    <div class="avatar" id="avatar" aria-label="Usuário logado"></div>`;
  $("sidebar").innerHTML = `
    <nav aria-label="Menu principal">${menuHtml}</nav>
    <a href="${raiz}login.html" class="link logout" id="sair">${ico("out")}Log out</a>`;

  $("avatar").textContent = Auth.iniciais(sessao.usuario?.nome);
  $("avatar").title = sessao.usuario?.nome || "Usuário logado";
  $("sair").addEventListener("click", (e) => { e.preventDefault(); if (confirm("Deseja mesmo sair da sua conta?")) Auth.sair(); });

  const sidebar = $("sidebar"), menuBtn = $("menuBtn"), scrim = $("scrim");
  function menu(abrir) {
    sidebar.classList.toggle("open", abrir);
    scrim.hidden = !abrir;
    menuBtn.setAttribute("aria-expanded", abrir);
  }
  menuBtn.addEventListener("click", () => menu(!sidebar.classList.contains("open")));
  scrim.addEventListener("click", () => menu(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && menu(false));
})();
