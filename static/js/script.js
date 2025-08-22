const scenes = [
  {
    text: "Bem-vindo à história interativa da Segunda Guerra Mundial.",
    speaker: "Narrador",
    bg: "static/img/guerra.jpg",
    sfx: "static/audio/musica.mp3"
  },
  {
    text: "O conflito começou oficialmente em 1939 na Europa com a invasão da Polônia pela Alemanha.",
    speaker: "Narrador",
    bg: "static/img/Polonia.jpg",
    sfx: "static/audio/marcha.mp3"
  },
  {
    text: "Em 1940, a Alemanha invadiu a França e a Batalha da Grã-Bretanha se seguiu no mesmo ano.",
    speaker: "Narrador",
    bg: "static/img/destruicao.webp",
    sfx: "static/audio/aviao.mp3",
    shake: true
  },
  {
    text: "Em 1941, o ataque a Pearl Harbor marcou a entrada direta dos EUA na guerra.",
    speaker: "Narrador",
    bg: "static/img/USS.jpg",
    sfx: "static/audio/explosao.mp3",
    shake: true
  },
  {
    text: "Mapa: o avanço das forças e a abertura da frente ocidental em 1944.",
    speaker: "Narrador",
    bg: "static/img/map.jpg",
    map: {
      arrows: [
        { top: "42%", left: "28%", width: 110, angle: 0,   animPx: 50 },
        { top: "35%", left: "55%", width: 120, angle: -30, animPx: 60 },
        { top: "58%", left: "40%", width: 90,  angle: 15,  animPx: 40 }
      ]
    },
    sfx: null
  },
  {
    text: "O Dia D, em 6 de junho de 1944, foi o desembarque aliado na Normandia, abrindo a frente ocidental.",
    speaker: "Narrador",
    bg: "static/img/dia_D.avif",
    sfx: "static/audio/tiros.mp3"
  },
  {
    text: "Em 1945, a guerra terminou com a rendição da Alemanha em maio e do Japão em setembro.",
    speaker: "Narrador",
    bg: "static/img/time.jpg",
    sfx: "static/audio/musica.mp3"
  },
  {
    text: "Agora você vai responder um pequeno quiz para testar seu conhecimento!",
    speaker: "Narrador",
    bg: "static/img/WARII.jpg",
    sfx: null
  }
];

/* ========= ESTADO ========= */
let currentScene = 0;
let typingInterval = null;
let typingSkippable = false;
let bgMusicStarted = false;

/* ========= ELEMENTOS ========= */
const textEl = document.getElementById("text");
const speakerEl = document.getElementById("speaker");
const charLeftEl = document.getElementById("charLeft");
const charRightEl = document.getElementById("charRight");
const progressFill = document.getElementById("progressFill");
const sceneBgEl = document.getElementById("sceneBg");
const stageEl = document.getElementById("stage");
const overlayRoot = document.querySelector(".scene-overlay");

/* ========= ÁUDIO ========= */
const audio = {
  bg: new Audio(),
  sfx: null,
};
audio.bg.src = "static/audio/musica.mp3";
audio.bg.loop = true;
audio.bg.volume = 0.25;

// ==========================
// 🔇 Botão de mutar música
const muteBtn = document.getElementById("muteBtn");
let isMuted = false;

muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  audio.bg.muted = isMuted;
  muteBtn.textContent = isMuted ? "🔇" : "🔊";
});

function playBGMusicOnceUserInteracts() {
  if (bgMusicStarted) return;
  bgMusicStarted = true;
  audio.bg.play().catch(() => {
    bgMusicStarted = false;
  });
}

function playSFX(src) {
  if (!src) return;
  if (audio.sfx) {
    audio.sfx.pause();
    audio.sfx = null;
  }
  audio.sfx = new Audio(src);
  audio.sfx.volume = 0.6;
  audio.sfx.play().catch(()=>{});
}

/* ========= EFEITO DE DIGITAÇÃO ========= */
function typeText(el, text, speed = 28) {
  clearInterval(typingInterval);
  el.textContent = "";
  let i = 0;
  typingSkippable = true;

  typingInterval = setInterval(() => {
    el.textContent += text.charAt(i);
    i++;
    if (i >= text.length) {
      clearInterval(typingInterval);
      typingSkippable = false;
    }
  }, speed);
}

function skipTyping(el, fullText) {
  if (!typingSkippable) return false;
  clearInterval(typingInterval);
  el.textContent = fullText;
  typingSkippable = false;
  return true;
}

/* ========= MAPA INTERATIVO ========= */
function clearMap() {
  const old = overlayRoot.querySelector('[data-map="true"]');
  if (old) old.remove();
}

function renderMap(scene) {
  clearMap();
  if (!scene.map || !scene.map.arrows) return;
  const container = document.createElement("div");
  container.dataset.map = "true";
  container.style.position = "absolute";
  container.style.inset = "0";
  container.style.pointerEvents = "none";
  overlayRoot.appendChild(container);

  scene.map.arrows.forEach(a => {
    const arrow = document.createElement("div");
    arrow.style.position = "absolute";
    arrow.style.top = a.top;
    arrow.style.left = a.left;
    arrow.style.width = (a.width || 100) + "px";
    arrow.style.height = "4px";
    arrow.style.background = "red";
    arrow.style.boxShadow = "0 0 10px rgba(255,0,0,.6)";
    arrow.style.transformOrigin = "left center";
    arrow.style.transform = `rotate(${a.angle || 0}deg)`;
    arrow.style.borderRadius = "999px";

    const head = document.createElement("div");
    head.style.position = "absolute";
    head.style.right = "-6px";
    head.style.top = "-6px";
    head.style.width = "0";
    head.style.height = "0";
    head.style.borderLeft = "12px solid red";
    head.style.borderTop = "6px solid transparent";
    head.style.borderBottom = "6px solid transparent";
    arrow.appendChild(head);

    const animPx = a.animPx || 40;
    arrow.animate(
      [
        { transform: `translateX(0) rotate(${a.angle || 0}deg)` },
        { transform: `translateX(${animPx}px) rotate(${a.angle || 0}deg)` }
      ],
      { duration: 1800, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }
    );

    container.appendChild(arrow);
  });
}

/* ========= EXIBIR CENA ========= */
function showScene(index) {
  if (index < 0) index = 0;

  if (index >= scenes.length) {
    openQuiz();
    return;
  }

  currentScene = index;
  const scene = scenes[index];

  playBGMusicOnceUserInteracts();

  if (scene.bg) {
    sceneBgEl.style.background = `url("${scene.bg}") center/cover no-repeat`;
  } else {
    sceneBgEl.style.background = "";
  }

  charLeftEl.style.backgroundImage = scene.charLeft ? `url(${scene.charLeft})` : "";
  charRightEl.style.backgroundImage = scene.charRight ? `url(${scene.charRight})` : "";
  charLeftEl.classList.toggle("visible", !!scene.charLeft);
  charRightEl.classList.toggle("visible", !!scene.charRight);

  speakerEl.textContent = scene.speaker || "Narrador";
  typeText(textEl, scene.text || "");

  const pct = ((currentScene + 1) / scenes.length) * 100;
  progressFill.style.width = pct + "%";

  playSFX(scene.sfx);

  if (scene.shake) {
    stageEl.classList.add("shake");
    setTimeout(() => stageEl.classList.remove("shake"), 600);
  } else {
    stageEl.classList.remove("shake");
  }

  renderMap(scene);
}

/* ========= CONTROLES ========= */
const btnNext = document.getElementById("btnNext");
const btnPrev = document.getElementById("btnPrev");

btnNext.addEventListener("click", () => {
  if (skipTyping(textEl, scenes[currentScene].text)) return;
  showScene(currentScene + 1);
});

btnPrev.addEventListener("click", () => {
  if (skipTyping(textEl, scenes[currentScene].text)) return;
  showScene(currentScene - 1);
});

document.addEventListener("keydown", (e) => {
  // Verifica se o usuário está digitando em algum campo de entrada
  const isTypingInField = document.activeElement && (
    document.activeElement.tagName === 'INPUT' || 
    document.activeElement.tagName === 'TEXTAREA' || 
    document.activeElement.contentEditable === 'true'
  );
  
  // Se estiver digitando em um campo, não executa os controles de navegação
  if (isTypingInField) return;
  
  if (e.key === "ArrowRight" || e.key === " ") {
    e.preventDefault();
    if (skipTyping(textEl, scenes[currentScene].text)) return;
    showScene(currentScene + 1);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    if (skipTyping(textEl, scenes[currentScene].text)) return;
    showScene(currentScene - 1);
  }
});

document.querySelector(".dialogue").addEventListener("click", () => {
  skipTyping(textEl, scenes[currentScene].text);
});

/* ========= QUIZ ========= */
const quiz = document.getElementById("quiz");
const quizClose = document.getElementById("quizClose");
const quizSubmit = document.getElementById("quizSubmit");
const quizResult = document.getElementById("quizResult");

const quizData = [
  {
    question: "1) Em que ano começou oficialmente a Segunda Guerra Mundial na Europa?",
    options: ["1939", "1941", "1945"],
    correct: "1939",
    explanation: "A Segunda Guerra Mundial começou oficialmente em 1º de setembro de 1939, quando a Alemanha invadiu a Polônia."
  },
  {
    question: "2) Qual evento marcou a entrada direta dos EUA na guerra?",
    options: ["Pearl Harbor", "Batalha Stalingrado", "Dia D"],
    correct: "Pearl Harbor",
    explanation: "O ataque a Pearl Harbor em 7 de dezembro de 1941 forçou os EUA a entrar diretamente na guerra."
  },
  {
    question: "3) Qual foi o resultado do Dia D (6 de junho de 1944)?",
    options: ["Desembarque na Normandia", "Rendição japonesa", "Ataque químico"],
    correct: "Desembarque na Normandia",
    explanation: "O Dia D resultou no desembarque aliado na Normandia e na abertura da frente ocidental na Europa."
  }
];

function openQuiz() {
  clearMap();
  // Escurece o fundo da apresentação
  stageEl.style.filter = "brightness(0.3)";
  quiz.style.display = "grid";
}

quizClose.addEventListener("click", () => {
  quiz.style.display = "none";
  // Restaura o brilho normal da apresentação
  stageEl.style.filter = "brightness(1)";
});

/* ========= FUNÇÃO PARA REINICIAR O PROJETO ========= */
function restartProject() {
  currentScene = 0;
  clearMap();
  quiz.style.display = "none";
  
  // Restaura o brilho normal da apresentação
  stageEl.style.filter = "brightness(1)";
  
  const finalStats = document.getElementById("finalStats");
  if (finalStats) finalStats.style.display = "none";
  
  quizResult.innerHTML = "";
  document.querySelectorAll('input[type="radio"]').forEach(input => {
    input.checked = false;
  });
  document.querySelectorAll('.q').forEach(q => {
    q.style.backgroundColor = "#141419";
    q.style.borderColor = "rgba(255,255,255,0.08)";
  });
  
  showScene(0);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ========= RELATÓRIO FINAL COM SCROLL ========= */
quizSubmit.addEventListener("click", () => {
  let score = 0;
  
  // Container com scroll para o feedback
  let detailedFeedback = `
    <div style='
      margin-top: 16px; 
      padding: 10px;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      background: rgba(0,0,0,0.2);
    '>`;
  
  quizData.forEach((questionData, i) => {
    const questionElement = document.querySelector(`fieldset[data-q="${i}"]`);
    const selected = document.querySelector(`input[name=q${i}]:checked`);
    
    if (selected && selected.value === questionData.correct) {
      score++;
      questionElement.style.backgroundColor = "rgba(34, 197, 94, 0.1)";
      questionElement.style.borderColor = "rgba(34, 197, 94, 0.3)";
      
      detailedFeedback += `
        <div style="margin: 8px 0; padding: 10px; background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 8px;">
          <strong style="color: #22c55e;">✓ Questão ${i + 1}: Correto!</strong><br>
          <span style="color: #eaeaea;">${questionData.explanation}</span>
        </div>
      `;
    } else {
      questionElement.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
      questionElement.style.borderColor = "rgba(239, 68, 68, 0.3)";
      
      const userAnswer = selected ? selected.value : "Não respondida";
      detailedFeedback += `
        <div style="margin: 8px 0; padding: 10px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px;">
          <strong style="color: #ef4444;">✗ Questão ${i + 1}: Incorreto</strong><br>
          <span style="color: #ef4444;">Sua resposta: ${userAnswer}</span><br>
          <span style="color: #22c55e;">Resposta correta: ${questionData.correct}</span><br>
          <span style="color: #eaeaea;">${questionData.explanation}</span>
        </div>
      `;
    }
  });
  
  detailedFeedback += "</div>";
  
  quizResult.innerHTML = `
    <div style="text-align: center; margin-bottom: 12px;">
      <h3 style="margin: 0; color: #eaeaea;">Resultado: ${score} de ${quizData.length} questões corretas</h3>
    </div>
    ${detailedFeedback}
  `;

  setTimeout(() => {
    quiz.style.display = "none";
    // Restaura o brilho normal da apresentação
    stageEl.style.filter = "brightness(1)";
    showFinalStats(score, quizData.length);
  }, 7000);
});

function showFinalStats(score, total) {
  let panel = document.getElementById("finalStats");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "finalStats";
    panel.setAttribute("role", "dialog");
    panel.style.position = "fixed";
    panel.style.inset = "0";
    panel.style.display = "grid";
    panel.style.placeItems = "center";
    panel.style.background = "rgba(0,0,0,0.8)";
    panel.style.zIndex = "60";
    panel.innerHTML = `
      <div style="width:min(800px,92vw);background:linear-gradient(180deg,#121216,#0f0f13);border:1px solid rgba(255,255,255,0.1);border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,0.55);padding:18px;color:#eaeaea;text-align:center">
        <h2 style="margin:0 0 8px">Resumo da Experiência</h2>
        <p id="finalMessage" style="margin:0 0 16px"></p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="pull" id="seeFeedback">Enviar opinião</button>
          <button class="pull_btn-sucess" id="restartBtn" style="background:#22c55e;border-color:#22c55e;">🔄 Voltar ao início</button>
          <button class="pull_btn-danger" id="closeFinal">Fechar</button>
        </div>
      </div>`;
    document.body.appendChild(panel);
  } else {
    panel.style.display = "grid";
  }

  const finalMessage = panel.querySelector("#finalMessage");
  let msg = "";
  if (score === total) {
    msg = "Excelente! Você dominou os principais eventos da Segunda Guerra.";
  } else if (score >= Math.ceil(total / 2)) {
    msg = "Muito bom! Você acertou bastante, mas ainda pode revisar alguns pontos.";
  } else {
    msg = "Você precisa estudar mais, mas não desanime! A história sempre ensina.";
  }
  finalMessage.textContent = `Você acertou ${score} de ${total} perguntas. ${msg}`;

  panel.querySelector("#closeFinal").onclick = () => { 
    panel.style.display = "none"; 
  };
  
  // Botão para reiniciar
  panel.querySelector("#restartBtn").onclick = () => {
    panel.style.display = "none";
    restartProject();
  };

  // Botão "Enviar opinião" - fecha o painel e vai para o feedback
  panel.querySelector("#seeFeedback").onclick = () => {
    // Fecha o painel de estatísticas finais
    panel.style.display = "none";
    
    // Garante que o feedback existe
    initFeedbackFeature();
    
    // Scroll suave para o feedback
    setTimeout(() => {
      const target = document.getElementById("feedback");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.animate(
          [
            { outline: "2px solid rgba(255,59,59,0)" },
            { outline: "2px solid #ff3b3b" },
            { outline: "2px solid rgba(255,59,59,0)" }
          ],
          { duration: 1200 }
        );
      }
    }, 100);
  };
}

/* ========= SISTEMA DE FEEDBACK CORRIGIDO ========= */
function initFeedbackFeature() {
  const STORAGE_KEY = "ww2_feedbacks";

  // Verifica se já existe a seção
  if (document.getElementById("feedback")) {
    return;
  }

  const host = document.querySelector("main") || document.body;

  // Cria a seção de feedback
  const section = document.createElement("section");
  section.id = "feedback";
  section.style.maxWidth = "900px";
  section.style.margin = "28px auto";
  section.style.background = "rgba(18,18,21,0.95)";
  section.style.border = "1px solid rgba(255,255,255,0.10)";
  section.style.borderRadius = "14px";
  section.style.padding = "20px";
  section.style.boxShadow = "0 10px 40px rgba(0,0,0,0.35)";
  
  section.innerHTML = `
    <h2 style="margin: 0 0 15px; color: #eaeaea;">Deixe sua opinião</h2>
    
    <form id="feedbackForm" style="display: grid; gap: 12px;">
      <div>
        <label for="nome" style="display: block; margin-bottom: 5px; color: #eaeaea;">Nome</label>
        <input id="nome" name="nome" type="text" placeholder="Seu nome" required style="
          width: 100%;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(10,10,12,0.6);
          color: #eaeaea;
          outline: none;
        ">
      </div>
      
      <div>
        <label for="email" style="display: block; margin-bottom: 5px; color: #eaeaea;">E-mail</label>
        <input id="email" name="email" type="email" placeholder="seu@email.com" required style="
          width: 100%;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(10,10,12,0.6);
          color: #eaeaea;
          outline: none;
        ">
      </div>
      
      <div>
        <label for="mensagem" style="display: block; margin-bottom: 5px; color: #eaeaea;">Mensagem</label>
        <textarea id="mensagem" name="mensagem" rows="4" placeholder="Sua opinião sobre a experiência..." required style="
          width: 100%;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(10,10,12,0.6);
          color: #eaeaea;
          outline: none;
          resize: vertical;
        "></textarea>
      </div>
      
      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px;">
        <button type="submit" class="pull" id="submitFeedback" style="
          padding: 10px 20px;
          background: #ff3b3b;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        ">Enviar Feedback</button>
        
        <button type="button" id="limparFeedbacks" class="pull_btn-danger" style="
          padding: 10px 20px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        " title="Apagar todos os registros">🗑️ Limpar registros</button>
        
        <button type="button" id="voltarInicio" class="pull_btn-sucess" style="
          padding: 10px 20px;
          background: #22c55e;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        " title="Voltar ao início da apresentação">🔄 Voltar ao início</button>
      </div>
    </form>
    
    <p id="feedbackMsg" style="margin: 12px 0 0; font-weight: 700;"></p>
    
    <div id="relatorio" style="margin-top: 20px;">
      <h3 style="margin: 10px 0 15px; color: #eaeaea;">Relatório de Feedbacks <span id="feedbackCount" style="font-size: 0.8em; opacity: 0.7; font-weight: normal;">(0 registros)</span></h3>
      <div id="feedbackList" style="
        max-height: 400px;
        overflow-y: auto;
        padding: 10px;
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 8px;
        background: rgba(0,0,0,0.2);
      "></div>
    </div>
  `;
  
  host.appendChild(section);

  // Funções do sistema de feedback
  const load = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const save = (arr) => localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));

  const list = document.getElementById("feedbackList");
  const msg = document.getElementById("feedbackMsg");
  const form = document.getElementById("feedbackForm"); 
  const feedbackCount = document.getElementById("feedbackCount");

  const setInfo = (text, color) => {
    msg.textContent = text;
    msg.style.color = color;
    setTimeout(() => {
      msg.textContent = "";
    }, 4000);
  };

  const validEmail = (s) => /^\S+@\S+\.\S+$/.test(s);

  // Função para renderizar feedbacks com botão de deletar individual
  const render = () => {
    const data = load();
    list.innerHTML = "";
    
    // Atualiza contador
    feedbackCount.textContent = `(${data.length} registros)`;
    
    if (!data.length) {
      list.innerHTML = `<p style="opacity:.8; color: #eaeaea;">Nenhum feedback enviado ainda.</p>`;
      return;
    }
    
    data.slice().reverse().forEach((f, index) => {
      const realIndex = data.length - 1 - index;
      const card = document.createElement("div");
      card.className = "feedback-card";
      card.style.cssText = `
        background: rgba(26,26,32,0.85);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 12px;
        padding: 12px;
        margin: 10px 0;
        position: relative;
        transition: all 0.3s ease;
      `;
      
      card.innerHTML = `
        <button class="delete-feedback" data-index="${realIndex}" style="
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(239, 68, 68, 0.8);
          color: white;
          border: none;
          border-radius: 50%;
          width: 25px;
          height: 25px;
          cursor: pointer;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: all 0.2s ease;
        " title="Deletar este feedback">×</button>
        
        <div style="display:flex; justify-content:space-between; gap:12px; align-items:center; padding-right: 35px;">
          <h4 style="margin:0; color:#ff3b3b;">${f.nome}</h4>
          <small style="opacity:.75; color: #eaeaea;">${f.data}</small>
        </div>
        <p style="margin:6px 0 2px; opacity:.85; color: #eaeaea;"><strong>Email:</strong> ${f.email}</p>
        <p style="margin:6px 0 0; color: #eaeaea;">${f.mensagem}</p>
      `;
      
      // Hover effect para mostrar o botão de deletar
      card.addEventListener('mouseenter', () => {
        const deleteBtn = card.querySelector('.delete-feedback');
        deleteBtn.style.opacity = '1';
      });
      
      card.addEventListener('mouseleave', () => {
        const deleteBtn = card.querySelector('.delete-feedback');
        deleteBtn.style.opacity = '0';
      });
      
      list.appendChild(card);
    });

    // Adiciona eventos aos botões de deletar
    document.querySelectorAll('.delete-feedback').forEach(btn => {
      btn.addEventListener('click', function() {
        const index = parseInt(this.dataset.index);
        if (confirm('Deseja realmente deletar este feedback?')) {
          const feedbacks = load();
          feedbacks.splice(index, 1);
          save(feedbacks);
          render();
          setInfo('🗑️ Feedback deletado.', 'orange');
        }
      });
    });
  };

  // CORRIGIDO: Submit do formulário funcional


// Função de envio do feedback
form.addEventListener("submit", (e) => {
  e.preventDefault(); // evita envio tradicional
  e.stopPropagation(); // evita propagação do evento

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const mensagem = document.getElementById("mensagem").value.trim();

  // Valida campos vazios
  if (!nome || !email || !mensagem) {
    setInfo("⚠️ Preencha todos os campos.", "orange");
    return;
  }

  // Valida email
  if (!validEmail(email)) {
    setInfo("⚠️ Digite um e-mail válido.", "orange");
    return;
  }

  // Carrega feedbacks existentes
  const feedbacks = load() || [];

  // Cria novo feedback
  const novoFeedback = { 
    nome, 
    email, 
    mensagem, 
    data: new Date().toLocaleString("pt-BR") 
  };
  
  feedbacks.push(novoFeedback);
  save(feedbacks);

  // Mostra mensagem de sucesso
  setInfo("✅ Obrigado! Seu feedback foi registrado com sucesso.", "limegreen");

  // Limpa o formulário
  form.reset();

  // Atualiza a lista de feedbacks
  render();
});

// 🔹 Importante:
// Certifique-se que o botão "Voltar ao Início" tem type="button" e não type="submit":
// <button type="button" id="voltarInicio">Voltar ao Início</button>

  // Botão limpar todos
  document.getElementById("limparFeedbacks").addEventListener("click", () => {
    if (confirm("Apagar TODOS os registros salvos no navegador?")) {
      localStorage.removeItem(STORAGE_KEY);
      render();
      setInfo("🗑️ Todos os registros foram apagados.", "orange");
    }
  });

  // Botão voltar ao início - CORRIGIDO
  document.getElementById("voltarInicio").addEventListener("click", () => {
    if (confirm("Deseja voltar ao início da apresentação?")) {
      restartProject();
    }
  });
  
  
  // Renderiza feedbacks existentes
  render();
}

/* ========= INICIALIZAÇÃO ========= */
// Inicializa a primeira cena
showScene(0);

// Inicializa o sistema de feedback quando o DOM estiver pronto
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initFeedbackFeature, { once: true });
} else {
  initFeedbackFeature();
}