/* MODO RPG - SARAH E ELIAS */
(function () {
  function iniciarRPG() {
    if (!document.body || document.getElementById("rpg-game")) return;

    const locais = [
      "Praça Central de Fortaleza",
      "Praia de Iracema",
      "Shopping RioMar Fortaleza",
      "Candeia",
      "Parque da Cidade",
      "Mundo das Sombras"
    ];

    const base = {
      personagem: "Sarah",
      nivel: 1,
      xp: 0,
      vida: 100,
      energia: 100,
      dinheiro: 150,
      dia: 1,
      hora: 8,
      local: locais[0],
      missoes: [],
      vitorias: 0,
      radio: false
    };

    let jogo;
    try {
      jogo = Object.assign(
        {},
        base,
        JSON.parse(localStorage.getItem("sarah_rpg_save") || "{}")
      );
    } catch (e) {
      jogo = Object.assign({}, base);
    }

    const salvar = () => {
      localStorage.setItem("sarah_rpg_save", JSON.stringify(jogo));
    };

    const estilo = document.createElement("style");
    estilo.textContent = `
      #rpg-game {
        display:block;
        width:auto;
        margin:22px 10px;
        padding:18px;
        border-radius:18px;
        background:linear-gradient(145deg,#211b35,#39234b);
        color:white;
        font-family:Arial,sans-serif;
        box-shadow:0 5px 20px #0005;
        position:relative;
        z-index:10;
      }
      #rpg-game h2,#rpg-game h3 {color:#ffd5ed}
      #rpg-game button,#rpg-game select {
        padding:11px;
        margin:5px;
        border:0;
        border-radius:10px;
        background:#e9a6d0;
        color:#28162b;
        font-weight:bold;
      }
      #rpg-game button:active {transform:scale(.97)}
      #rpg-game .rpg-card {
        background:#ffffff15;
        padding:13px;
        border-radius:12px;
        margin:10px 0;
      }
      #rpg-game .rpg-stats {
        display:flex;
        gap:8px;
        flex-wrap:wrap;
      }
      #rpg-game .rpg-stats span {
        background:#ffffff20;
        padding:8px;
        border-radius:8px;
      }
      #rpg-game .rpg-small {
        font-size:13px;
        color:#ead8ed;
      }
    `;
    document.head.appendChild(estilo);

    const painel = document.createElement("section");
    painel.id = "rpg-game";

    painel.innerHTML = `
      <h2>⚔️ Sarah e Elias — Modo RPG</h2>
      <p class="rpg-small">
        Aventura, romance, exploração e batalhas.
      </p>
      <div class="rpg-card" id="rpg-status"></div>
      <div>
        <button data-tab="aventura">🗺️ Aventura</button>
        <button data-tab="missoes">📜 Missões</button>
        <button data-tab="combate">⚔️ Combate</button>
        <button data-tab="trabalho">💼 Trabalho</button>
        <button data-tab="celular">📱 Celular</button>
      </div>
      <div class="rpg-card" id="rpg-content"></div>
      <p class="rpg-small" id="rpg-message">
        Sua aventura está começando!
      </p>
    `;

    // CORREÇÃO: adiciona o RPG dentro da página do jogo.
    document.body.appendChild(painel);

    function mensagem(txt) {
      document.getElementById("rpg-message").textContent = txt;
    }

    function avancar(minutos) {
      jogo.hora += minutos / 60;
      while (jogo.hora >= 24) {
        jogo.hora -= 24;
        jogo.dia++;
      }
      salvar();
      atualizarStatus();
    }

    function atualizarStatus() {
      const hora = Math.floor(jogo.hora);
      const minuto = Math.floor((jogo.hora - hora) * 60);

      document.getElementById("rpg-status").innerHTML = `
        <div class="rpg-stats">
          <span>👤 ${jogo.personagem}</span>
          <span>⭐ Nível ${jogo.nivel}</span>
          <span>✨ XP ${jogo.xp}</span>
          <span>❤️ ${jogo.vida}</span>
          <span>⚡ ${jogo.energia}</span>
          <span>💰 R$ ${jogo.dinheiro}</span>
        </div>
        <p>📍 ${jogo.local}</p>
        <p>📅 Dia ${jogo.dia} — 🕒 ${
          String(hora).padStart(2,"0")
        }:${String(minuto).padStart(2,"0")}</p>
      `;
    }

    function ganharXP(valor) {
      jogo.xp += valor;

      while (jogo.xp >= jogo.nivel * 100) {
        jogo.xp -= jogo.nivel * 100;
        jogo.nivel++;
        jogo.vida = 100;
        jogo.energia = 100;
        mensagem("🎉 Subiu para o nível " + jogo.nivel + "!");
      }

      salvar();
      atualizarStatus();
    }

    function mostrarAventura() {
      document.getElementById("rpg-content").innerHTML = `
        <h3>🗺️ Explorar Fortaleza</h3>
        <p>Escolha para onde deseja ir:</p>
        ${locais.map((l,i) =>
          `<button data-local="${i}">${l}</button>`
        ).join("")}
        <div class="rpg-card">
          <h3>🌇 Dia e noite</h3>
          O tempo passa conforme você realiza atividades.
          Visite a Praia de Iracema no fim da tarde!
        </div>
        <div class="rpg-card">
          <h3>💞 Sarah e Elias</h3>
          <p>Explore os lugares juntos e descubra novas aventuras.</p>
        </div>
      `;
    }

    function mostrarMissoes() {
      const lista = [
        ["Conhecer Fortaleza","Visite a Praça Central.",40,25],
        ["Pôr do sol na praia","Visite a Praia de Iracema.",55,30],
        ["Primeiro emprego","Trabalhe na Candeia.",90,45],
        ["Perigo nas sombras","Vença uma batalha.",120,65]
      ];

      document.getElementById("rpg-content").innerHTML =
        "<h3>📜 Quadro de missões</h3>" +
        lista.map((m,i) => `
          <div class="rpg-card">
            <b>${m[0]}</b>
            <p>${m[1]}</p>
            <p>Recompensa: R$ ${m[2]} e ${m[3]} XP</p>
            ${jogo.missoes.includes(i)
              ? "✅ Concluída"
              : `<button data-missao="${i}">Verificar missão</button>`}
          </div>
        `).join("");
    }

    function concluirMissao(i) {
      const locaisMissao = [
        locais[0], locais[1], locais[3], locais[5]
      ];
      const premios = [[40,25],[55,30],[90,45],[120,65]];

      if (jogo.missoes.includes(i)) {
        mensagem("Essa missão já foi concluída.");
        return;
      }

      if (
        jogo.local !== locaisMissao[i] ||
        (i === 2 && !jogo.missoes.includes(0)) ||
        (i === 3 && jogo.vitorias < 1)
      ) {
        mensagem("Ainda falta cumprir o objetivo da missão.");
        return;
      }

      jogo.missoes.push(i);
      jogo.dinheiro += premios[i][0];
      ganharXP(premios[i][1]);
      mensagem("🏆 Missão concluída! Você recebeu sua recompensa.");
      mostrarMissoes();
      salvar();
    }

    function mostrarCombate() {
      document.getElementById("rpg-content").innerHTML = `
        <h3>⚔️ Mundo das Sombras</h3>
        <p>Enfrente uma criatura misteriosa para ganhar experiência.</p>
        <div class="rpg-card">
          👹 Criatura das sombras — 60 pontos de vida
        </div>
        <button data-acao="batalhar">⚔️ Atacar criatura</button>
        <button data-acao="descansar">💗 Recuperar energia</button>
      `;
    }

    function batalhar() {
      if (jogo.energia < 15 || jogo.vida < 20) {
        mensagem("Você precisa recuperar vida e energia antes da batalha.");
        return;
      }

      if (jogo.local !== locais[5]) {
        mensagem("Viaje primeiro para o Mundo das Sombras.");
        return;
      }

      jogo.energia -= 15;
      jogo.vida -= 10;
      jogo.vitorias++;
      jogo.dinheiro += 20;

      ganharXP(35);
      avancar(20);

      mensagem("✨ Você venceu a criatura e ganhou R$ 20!");
      mostrarCombate();
      salvar();
    }

    function mostrarTrabalho() {
      document.getElementById("rpg-content").innerHTML = `
        <h3>💼 Trabalhar na Candeia</h3>
        <p>Faça um turno de trabalho e receba seu salário.</p>
        <p>Salário demonstrativo: R$ 90 por turno.</p>
        <button data-acao="trabalhar">
          Iniciar turno de trabalho
        </button>
      `;
    }

    function trabalhar() {
      if (jogo.local !== locais[3]) {
        mensagem("Você precisa estar na Candeia para trabalhar.");
        return;
      }

      if (jogo.energia < 20) {
        mensagem("Você está cansado. Descanse antes de trabalhar.");
        return;
      }

      jogo.energia -= 20;
      jogo.dinheiro += 90;
      ganharXP(20);
      avancar(120);

      mensagem("💰 Turno concluído! Você recebeu R$ 90.");
      mostrarTrabalho();
      salvar();
    }

    function mostrarCelular() {
      document.getElementById("rpg-content").innerHTML = `
        <h3>📱 Celular do personagem</h3>
        <div class="rpg-card">
          <p>📻 Rádio do jogo</p>
          <p>Escolha o ambiente musical:</p>
          <select id="rpg-radio">
            <option>Romântico</option>
            <option>Alegre</option>
            <option>Triste</option>
            <option>Suspense</option>
            <option>Aventura</option>
          </select>
          <button data-acao="radio">Selecionar música</button>
          <p class="rpg-small">
            Esta versão registra a escolha do ambiente musical;
            ainda não reproduz músicas ou estações FM reais.
          </p>
        </div>
        <div class="rpg-card">
          📞 Contatos: Sarah, Elias e amigos.
          <p>💬 Em breve: mensagens e chamadas interativas.</p>
        </div>
      `;
    }

    function aba(nome) {
      if (nome === "aventura") mostrarAventura();
      if (nome === "missoes") mostrarMissoes();
      if (nome === "combate") mostrarCombate();
      if (nome === "trabalho") mostrarTrabalho();
      if (nome === "celular") mostrarCelular();
    }

    painel.addEventListener("click", function(e) {
      const b = e.target.closest("button");
      if (!b) return;

      if (b.dataset.tab) {
        aba(b.dataset.tab);
        return;
      }

      if (b.dataset.local !== undefined) {
        const destino = locais[Number(b.dataset.local)];

        if (destino === locais[5] && jogo.nivel < 2) {
          mensagem("Alcance o nível 2 para desbloquear essa região.");
          return;
        }

        jogo.local = destino;
        avancar(30);
        mensagem("Você chegou a " + destino + "!");
        mostrarAventura();
        salvar();
      }

      if (b.dataset.missao !== undefined) {
        concluirMissao(Number(b.dataset.missao));
      }

      if (b.dataset.acao === "batalhar") batalhar();

      if (b.dataset.acao === "descansar") {
        jogo.vida = Math.min(100, jogo.vida + 30);
        jogo.energia = Math.min(100, jogo.energia + 40);
        avancar(60);
        mensagem("Você descansou e recuperou suas forças.");
        atualizarStatus();
      }

      if (b.dataset.acao === "trabalhar") trabalhar();

      if (b.dataset.acao === "radio") {
        const escolha = document.getElementById("rpg-radio").value;
        jogo.radio = escolha;
        mensagem("Ambiente musical escolhido: " + escolha + ".");
        salvar();
      }
    });

    const seletor = document.createElement("div");
    seletor.className = "rpg-card";
    seletor.innerHTML = `
      <b>Quem você deseja controlar?</b><br>
      <button data-heroi="Sarah">🌸 Sarah</button>
      <button data-heroi="Elias">💙 Elias</button>
    `;

    painel.insertBefore(
      seletor,
      document.getElementById("rpg-status")
    );

    seletor.addEventListener("click", function(e) {
      const b = e.target.closest("button[data-heroi]");
      if (!b) return;

      jogo.personagem = b.dataset.heroi;
      salvar();
      atualizarStatus();
      mensagem("Você escolheu jogar com " + jogo.personagem + "!");
    });

    atualizarStatus();
    mostrarAventura();
    salvar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarRPG);
  } else {
    iniciarRPG();
  }
})();
  
