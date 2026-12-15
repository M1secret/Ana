/* ==========================================================================
   CONFIGURAÇÃO FÁCIL — PERSONALIZE AQUI ❤️
   Edite os textos, nomes, data, música e fotos abaixo como quiser.
   ========================================================================== */
const CONFIG = {
  // Nomes do casal (aparece discretamente no topo)
  coupleNames: "Nós Dois",

  // Data de início do namoro (ex.: "15/10/2026" ou deixe "" para ocultar)
  startDate: "15/10/2026",

  // Assinatura ao final da cartinha
  signature: "Com todo o meu carinho ♥",

  // Mensagem da cartinha (cada item é um parágrafo)
  letterParagraphs: [
    "Hoje completamos 2 meses... Pode parecer pouco tempo para algumas pessoas, mas para mim são 2 meses de momentos, sorrisos, carinho e lembranças que quero guardar.",
    "Talvez ainda tenhamos muita coisa para viver, muitos momentos para compartilhar e muitas histórias para construir.",
    "Mas hoje quero apenas lembrar o quanto é especial ter você comigo.",
    "Feliz 2 meses de nós! ❤️"
  ],

  // Mensagem da cena final
  finalMessage:
    "Que sejam apenas os primeiros de muitos meses. Eu gosto muito de você! ❤️",
  finalCelebration: "Feliz 2 meses de namoro!",

  // Música de fundo local (fixa em assets/, sem depender de serviços externos):
  music: {
    enabled: true,
    title: "Vênus · VMZ",
    src: "assets/venus-vmz.mp4",
    autoStartOnFirstClick: true,
    volume: 0.55
  },

  // Fotos do casal (em assets/)
  photos: [
    { src: "assets/foto1.jpg", caption: "Nosso sorriso ❤️" },
    { src: "assets/foto2.jpg", caption: "Com você tudo brilha ✨" }
  ],

  // Citações e inspirações de Enrolados e filmes de romance (Cena 4)
  movieQuotes: [
    {
      movie: "✨ Enrolados",
      quote: "“E enfim a luz brilhou… tudo ficou mais bonito depois que você chegou.”"
    },
    {
      movie: "🎬 Questão de Tempo",
      quote: "“Cada dia comum ao seu lado tem jeito de cena favorita de filme.”"
    },
    {
      movie: "🎬 Diário de uma Paixão",
      quote: "“Os melhores momentos são os que a gente não planeja, só vive junto.”"
    },
    {
      movie: "🎬 Antes do Amanhecer",
      quote: "“Se existe magia no mundo, ela mora nas nossas conversas que nunca cansam.”"
    },
    {
      movie: "🎬 La La Land",
      quote: "“Entre mil caminhos possíveis, o meu preferido continua cruzando com o seu.”"
    },
    {
      movie: "🎬 Simplesmente Acontece",
      quote: "“Às vezes tudo o que a gente precisava já estava bem aqui, esperando o nosso tempo.”"
    }
  ]
};

/* ==========================================================================
   ELEMENTOS DO DOM E ESTADO
   ========================================================================== */
const state = {
  currentScene: 1,
  isTransitioning: false,
  isTyping: false,
  skipTyping: false,
  quoteIndex: 0,
  finaleIntervalId: null,
  isMusicPlaying: false
};

const els = {
  body: document.body,
  starsLayer: document.getElementById("starsLayer"),
  ambientLayer: document.getElementById("ambientLayer"),
  particlesLayer: document.getElementById("particlesLayer"),
  coupleBadgeText: document.getElementById("coupleBadgeText"),
  letterDateTag: document.getElementById("letterDateTag"),
  letterBody: document.getElementById("letterBody"),
  letterFooter: document.getElementById("letterFooter"),
  letterSignature: document.getElementById("letterSignature"),
  coupleLockets: document.getElementById("coupleLockets"),
  polaroidGallery: document.getElementById("polaroidGallery"),
  finalePhotos: document.getElementById("finalePhotos"),
  btnToScene2: document.getElementById("btnToScene2"),
  envelopeBtn: document.getElementById("envelopeBtn"),
  envelopeHint: document.getElementById("envelopeHint"),
  btnToScene4: document.getElementById("btnToScene4"),
  finaleHeartBtn: document.getElementById("finaleHeartBtn"),
  finalMessage: document.getElementById("finalMessage"),
  finalCelebration: document.getElementById("finalCelebration"),
  cinemaMovieTag: document.getElementById("cinemaMovieTag"),
  cinemaQuoteText: document.getElementById("cinemaQuoteText"),
  nextQuoteBtn: document.getElementById("nextQuoteBtn"),
  replayBtn: document.getElementById("replayBtn"),
  musicToggle: document.getElementById("musicToggle"),
  musicLabel: document.getElementById("musicLabel"),
  bgMusic: document.getElementById("bgMusic"),
  scenes: Array.from(document.querySelectorAll(".scene")),
  dots: Array.from(document.querySelectorAll(".scene-dot"))
};

/* ==========================================================================
   MÚSICA DE FUNDO LOCAL ("Vênus - VMZ" em assets/ + fallback Web Audio)
   ========================================================================== */
const MusicPlayer = (() => {
  let ctx = null;
  let stepTimer = null;
  let stepIndex = 0;
  let mode = "none"; // "file" | "synth" | "none"

  // Melodia suave estilo valsa/lanterna (fallback caso o arquivo não carregue)
  const melody = [
    392.0, 493.88, 587.33, 659.25, 587.33, 493.88,
    440.0, 523.25, 659.25, 587.33, 523.25, 440.0,
    392.0, 493.88, 659.25, 783.99, 659.25, 587.33,
    523.25, 587.33, 493.88, 440.0, 392.0, 0
  ];

  function init() {
    if (!CONFIG.music.enabled || !CONFIG.music.src) return;
    els.bgMusic.volume = CONFIG.music.volume ?? 0.55;
  }

  function playNote(freq) {
    if (!ctx || freq === 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  function startSynthFallback() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    if (!ctx) {
      ctx = new AudioContextClass();
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    clearInterval(stepTimer);
    playNote(melody[stepIndex % melody.length]);
    stepIndex += 1;
    stepTimer = setInterval(() => {
      playNote(melody[stepIndex % melody.length]);
      stepIndex += 1;
    }, 620);
    mode = "synth";
    updateUI(true);
    return true;
  }

  function stopSynth() {
    clearInterval(stepTimer);
    stepTimer = null;
  }

  async function start() {
    if (!CONFIG.music.enabled) return;

    if (CONFIG.music.src) {
      try {
        if (!els.bgMusic.getAttribute("src") && !els.bgMusic.querySelector("source")) {
          els.bgMusic.src = CONFIG.music.src;
        }
        els.bgMusic.volume = CONFIG.music.volume ?? 0.55;
        await els.bgMusic.play();
        mode = "file";
        updateUI(true);
        return;
      } catch {
        // cai para a caixinha de música se falhar
      }
    }

    startSynthFallback();
  }

  function pause() {
    if (mode === "file" && !els.bgMusic.paused) {
      els.bgMusic.pause();
    }
    stopSynth();
    updateUI(false);
  }

  function toggle() {
    if (state.isMusicPlaying) {
      pause();
    } else {
      start();
    }
  }

  function updateUI(playing) {
    state.isMusicPlaying = playing;
    els.musicToggle.classList.toggle("is-playing", playing);
    els.musicToggle.setAttribute("aria-pressed", String(playing));

    const songLabel = CONFIG.music.title || "Música";
    if (playing) {
      els.musicLabel.textContent = mode === "synth" ? "Tocando" : `Tocando · ${songLabel}`;
    } else {
      els.musicLabel.textContent = songLabel;
    }
  }

  return { init, start, pause, toggle, updateUI };
})();

/* ==========================================================================
   CENÁRIO ATMOSFÉRICO (Estrelas, Corações Flutuantes e Lanternas de Enrolados)
   ========================================================================== */
function createLanternElement({ left, w, dur, delay, drift, maxOp }) {
  const wrap = document.createElement("div");
  wrap.className = "lantern";
  wrap.style.left = `${left}%`;
  wrap.style.setProperty("--w", `${w}px`);
  wrap.style.setProperty("--dur", `${dur}s`);
  wrap.style.setProperty("--delay", `${delay}s`);
  wrap.style.setProperty("--drift", `${drift}px`);
  wrap.style.setProperty("--max-op", String(maxOp));

  wrap.innerHTML = `
    <svg viewBox="0 0 40 54" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lanBody" x1="20" y1="4" x2="20" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFE39F" />
          <stop offset="55%" stop-color="#F7B85C" />
          <stop offset="100%" stop-color="#E5894B" />
        </linearGradient>
      </defs>
      <path d="M9 12 C9 6, 31 6, 31 12 L28 45 C28 48, 12 48, 12 45 Z" fill="url(#lanBody)" opacity="0.95"/>
      <ellipse cx="20" cy="45" rx="7.5" ry="2.6" fill="#FFDFA0" opacity="0.9"/>
      <ellipse cx="20" cy="36" rx="5" ry="6" fill="#FFF8D9" opacity="0.72"/>
      <path d="M16 22 C16 20, 18.5 19, 20 20.6 C21.5 19, 24 20, 24 22 C24 24.4, 20 27, 20 27 C20 27, 16 24.4, 16 22 Z" fill="#FFF3D1" opacity="0.55"/>
    </svg>
  `;
  return wrap;
}

function buildAtmosphere() {
  els.starsLayer.innerHTML = "";
  els.ambientLayer.innerHTML = "";

  // Estrelas sutis
  const starCount = 26;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement("span");
    star.className = "star";
    const size = 1.5 + Math.random() * 2.4;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 82}%`;
    star.style.setProperty("--dur", `${3 + Math.random() * 4}s`);
    star.style.setProperty("--delay", `${Math.random() * 4}s`);
    els.starsLayer.appendChild(star);
  }

  // Pequenos corações flutuando lentamente no fundo
  const heartCount = 12;
  const heartChars = ["♥", "♡", "❤"];
  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement("span");
    heart.className = "bg-heart";
    heart.textContent = heartChars[i % heartChars.length];
    heart.style.left = `${4 + Math.random() * 92}%`;
    heart.style.setProperty("--size", `${12 + Math.random() * 12}px`);
    heart.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
    heart.style.setProperty("--delay", `${-Math.random() * 14}s`);
    heart.style.setProperty("--drift", `${(Math.random() - 0.5) * 65}px`);
    heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 32}deg`);
    els.ambientLayer.appendChild(heart);
  }

  // Lanternas flutuantes inspiradas em Enrolados
  const lanternCount = 8;
  for (let i = 0; i < lanternCount; i++) {
    const lantern = createLanternElement({
      left: 6 + Math.random() * 88,
      w: 18 + Math.random() * 15,
      dur: 15 + Math.random() * 11,
      delay: -Math.random() * 16,
      drift: (Math.random() - 0.5) * 56,
      maxOp: 0.72
    });
    els.ambientLayer.appendChild(lantern);
  }
}

function addExtraFinaleLanterns() {
  if (els.ambientLayer.dataset.finaleBoosted === "true") return;
  els.ambientLayer.dataset.finaleBoosted = "true";

  for (let i = 0; i < 9; i++) {
    const lantern = createLanternElement({
      left: 5 + Math.random() * 90,
      w: 16 + Math.random() * 18,
      dur: 13 + Math.random() * 9,
      delay: -Math.random() * 10,
      drift: (Math.random() - 0.5) * 60,
      maxOp: 0.94
    });
    lantern.dataset.finaleOnly = "true";
    els.ambientLayer.appendChild(lantern);
  }
}

function removeExtraFinaleLanterns() {
  delete els.ambientLayer.dataset.finaleBoosted;
  els.ambientLayer.querySelectorAll('[data-finale-only="true"]').forEach((node) => {
    node.remove();
  });
}

function spawnSparkles(x, y, count = 14) {
  const colors = ["#ffe699", "#ff9ebb", "#ffd1e0", "#f7c96b", "#ffffff"];

  for (let i = 0; i < count; i++) {
    const isHeart = i % 3 === 0;
    const node = document.createElement("span");
    node.className = isHeart ? "sparkle sparkle--heart" : "sparkle";

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const distance = 36 + Math.random() * 88;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 18;

    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.setProperty("--tx", `${tx}px`);
    node.style.setProperty("--ty", `${ty}px`);
    node.style.setProperty("--dur", `${0.95 + Math.random() * 0.7}s`);

    if (isHeart) {
      node.textContent = "❤";
      node.style.color = colors[i % colors.length];
      node.style.setProperty("--size", `${11 + Math.random() * 8}px`);
    } else {
      const size = 4 + Math.random() * 5;
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      node.style.background = colors[i % colors.length];
      node.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
    }

    els.particlesLayer.appendChild(node);
    setTimeout(() => node.remove(), 1750);
  }
}

/* ==========================================================================
   PERSONALIZAÇÃO INICIAL E GALERIA DE FOTOS OPCIONAL
   ========================================================================== */
function applyCustomization() {
  const badgeParts = [CONFIG.coupleNames, CONFIG.startDate].filter(Boolean);
  els.coupleBadgeText.textContent = badgeParts.join(" · ") || "2 Meses";

  els.letterDateTag.textContent = CONFIG.startDate
    ? `Desde ${CONFIG.startDate}`
    : "2 Meses";

  els.letterSignature.textContent = CONFIG.signature;
  els.finalMessage.textContent = CONFIG.finalMessage;
  els.finalCelebration.textContent = CONFIG.finalCelebration;

  if (!CONFIG.music.enabled) {
    els.musicToggle.style.display = "none";
  } else {
    MusicPlayer.updateUI(false);
  }

  // Renderiza fotos do casal nas Cenas 1, 3 e 4
  if (Array.isArray(CONFIG.photos) && CONFIG.photos.length > 0) {
    // Cena 1: mini-retratos sobrepostos
    els.coupleLockets.innerHTML = "";
    CONFIG.photos.slice(0, 2).forEach((photo, idx) => {
      const locket = document.createElement("div");
      locket.className = "couple-locket";
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || `Foto do casal ${idx + 1}`;
      locket.appendChild(img);
      els.coupleLockets.appendChild(locket);
    });
    els.coupleLockets.hidden = false;

    // Cena 3: galeria Polaroid abaixo da carta
    els.polaroidGallery.innerHTML = "";
    CONFIG.photos.forEach((photo, idx) => {
      const figure = document.createElement("figure");
      figure.className = "polaroid";
      figure.style.setProperty("--tilt", `${idx % 2 === 0 ? -2.2 : 2.2}deg`);

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "Foto do casal";
      img.loading = "lazy";

      figure.appendChild(img);

      if (photo.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = photo.caption;
        figure.appendChild(cap);
      }

      els.polaroidGallery.appendChild(figure);
    });
    els.polaroidGallery.hidden = false;

    // Cena 4: mini polaroides na noite das lanternas
    els.finalePhotos.innerHTML = "";
    CONFIG.photos.slice(0, 2).forEach((photo, idx) => {
      const frame = document.createElement("div");
      frame.className = "finale-photo";
      frame.style.setProperty("--tilt", `${idx % 2 === 0 ? -5 : 5}deg`);
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || `Lembrança do casal ${idx + 1}`;
      frame.appendChild(img);
      els.finalePhotos.appendChild(frame);
    });
    els.finalePhotos.hidden = false;
  }

  renderMovieQuote(0);
}

function renderMovieQuote(index) {
  const quotes = CONFIG.movieQuotes;
  if (!quotes || quotes.length === 0) return;

  state.quoteIndex = (index + quotes.length) % quotes.length;
  const item = quotes[state.quoteIndex];

  els.cinemaQuoteText.style.opacity = "0";
  setTimeout(() => {
    els.cinemaMovieTag.textContent = item.movie;
    els.cinemaQuoteText.textContent = item.quote;
    els.cinemaQuoteText.style.opacity = "1";
  }, 160);
}

/* ==========================================================================
   TRANSIÇÃO ENTRE CENAS
   ========================================================================== */
function goToScene(nextNumber) {
  if (state.isTransitioning || state.currentScene === nextNumber) return;
  state.isTransitioning = true;

  const currentEl = document.getElementById(`scene${state.currentScene}`);
  const nextEl = document.getElementById(`scene${nextNumber}`);

  if (currentEl) {
    currentEl.classList.add("scene--leaving");
    currentEl.classList.remove("scene--active");
    currentEl.setAttribute("aria-hidden", "true");
  }

  // Atualiza tema visual (Noite das Lanternas na Cena 4)
  if (nextNumber === 4) {
    els.body.classList.remove("theme-day");
    els.body.classList.add("theme-twilight");
    addExtraFinaleLanterns();
  } else {
    els.body.classList.remove("theme-twilight");
    els.body.classList.add("theme-day");
    stopFinaleAura();
  }

  // Atualiza bolinhas de progresso
  els.dots.forEach((dot) => {
    const dotNum = Number(dot.dataset.dot);
    dot.classList.toggle("scene-dot--active", dotNum === nextNumber);
  });

  setTimeout(() => {
    if (currentEl) currentEl.classList.remove("scene--leaving");
    if (nextEl) {
      nextEl.classList.add("scene--active");
      nextEl.setAttribute("aria-hidden", "false");
    }

    state.currentScene = nextNumber;
    state.isTransitioning = false;

    if (nextNumber === 3) {
      startLetterTyping();
    } else if (nextNumber === 4) {
      startFinaleAura();
    }
  }, 380);
}

/* ==========================================================================
   CENA 3 — EFEITO DE DIGITAÇÃO NA CARTINHA
   ========================================================================== */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startLetterTyping() {
  state.isTyping = true;
  state.skipTyping = false;

  els.letterBody.innerHTML = "";
  els.letterFooter.classList.remove("is-revealed");
  els.polaroidGallery.classList.remove("is-revealed");

  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";
  cursor.setAttribute("aria-hidden", "true");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (let pIndex = 0; pIndex < CONFIG.letterParagraphs.length; pIndex++) {
    const text = CONFIG.letterParagraphs[pIndex];
    const p = document.createElement("p");
    p.className = "letter-paragraph is-visible";
    els.letterBody.appendChild(p);

    if (prefersReduced || state.skipTyping) {
      p.textContent = text;
      continue;
    }

    p.appendChild(cursor);

    for (let i = 0; i < text.length; i++) {
      if (state.skipTyping) {
        p.textContent = text;
        break;
      }
      cursor.insertAdjacentText("beforebegin", text[i]);
      const char = text[i];
      const delay = char === "." || char === "," || char === "!" ? 55 : 22;
      await sleep(delay);
    }

    if (!state.skipTyping && pIndex < CONFIG.letterParagraphs.length - 1) {
      await sleep(240);
    }
  }

  cursor.remove();
  state.isTyping = false;
  els.polaroidGallery.classList.add("is-revealed");
  els.letterFooter.classList.add("is-revealed");
}

/* ==========================================================================
   CENA 4 — PARTÍCULAS E BRILHOS AO REDOR DO CORAÇÃO
   ========================================================================== */
function emitHeartAura() {
  const rect = els.finaleHeartBtn.getBoundingClientRect();
  if (!rect.width) return;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  spawnSparkles(cx, cy, 10);
}

function startFinaleAura() {
  stopFinaleAura();
  setTimeout(emitHeartAura, 320);
  state.finaleIntervalId = setInterval(emitHeartAura, 2200);
}

function stopFinaleAura() {
  if (state.finaleIntervalId) {
    clearInterval(state.finaleIntervalId);
    state.finaleIntervalId = null;
  }
}

/* ==========================================================================
   EVENTOS DE INTERAÇÃO
   ========================================================================== */
function bindEvents() {
  // Botão da Cena 1 -> Cena 2
  els.btnToScene2.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);

    if (CONFIG.music.enabled && CONFIG.music.autoStartOnFirstClick && !state.isMusicPlaying) {
      MusicPlayer.start();
    }

    goToScene(2);
  });

  // Envelope da Cena 2 -> Animação de abertura -> Cena 3
  els.envelopeBtn.addEventListener("click", () => {
    if (els.envelopeBtn.classList.contains("is-opening") || state.isTransitioning) return;

    els.envelopeBtn.classList.add("is-opening");
    els.envelopeHint.textContent = "Abrindo sua cartinha...";

    const rect = els.envelopeBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 16);

    setTimeout(() => {
      goToScene(3);
    }, 1250);
  });

  // Toque na carta acelera a digitação caso o usuário queira ler tudo de uma vez
  els.letterBody.addEventListener("click", () => {
    if (state.isTyping) {
      state.skipTyping = true;
    }
  });

  // Botão da Cena 3 -> Cena 4
  els.btnToScene4.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
    goToScene(4);
  });

  // Toque no coração pulsante solta mais brilhos e corações
  els.finaleHeartBtn.addEventListener("click", () => {
    const rect = els.finaleHeartBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
  });

  // Trocar citação de filme de romance
  els.nextQuoteBtn.addEventListener("click", () => {
    renderMovieQuote(state.quoteIndex + 1);
  });

  // Controle discreto de música
  els.musicToggle.addEventListener("click", () => {
    MusicPlayer.toggle();
  });

  // Rever do início
  els.replayBtn.addEventListener("click", () => {
    stopFinaleAura();
    removeExtraFinaleLanterns();
    els.envelopeBtn.classList.remove("is-opening");
    els.envelopeHint.textContent = "Toque no envelope para abrir ✨";
    els.letterBody.innerHTML = "";
    els.letterFooter.classList.remove("is-revealed");
    els.polaroidGallery.classList.remove("is-revealed");
    goToScene(1);
  });
}

/* ==========================================================================
   INICIALIZAÇÃO
   ========================================================================== */
function init() {
  applyCustomization();
  buildAtmosphere();
  MusicPlayer.init();
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
