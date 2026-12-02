import './style.css';
import './overrides.css';
import './experience.css';
import './drag.js';

const A = '/assets/';
const app = document.querySelector('#app');

let state = {
  intro: true,
  screen: 'menu',
  mode: null,
  running: false,
  phase: 'idle',
  work: 25,
  rest: 5,
  repeats: 4,
  round: 1,
  seconds: 1500,
  total: 1500,
  pendingPhase: null
};

let aquaPosition = { left: null, top: null };
let phaseTimer = null;

const fmt = seconds => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, '0')}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`;
const points = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(i * 37) % 101}%;--y:${(i * 61) % 97}%;--d:-${(i % 11) * 4.7}s;--dur:${42 + (i % 7) * 7}s;--s:${2 + (i % 4)}px;--o:${.16 + (i % 3) * .035}"></i>`).join('');
const confetti = Array.from({ length: 22 }, (_, i) => `<i style="--x:${((i * 47) % 150) - 75}px;--y:${-55 - ((i * 31) % 105)}px;--r:${(i * 83) % 360}deg;--d:${(i % 7) * .055}s;--w:${3 + (i % 4)}px"></i>`).join('');

const icons = {
  pomodoro: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 8a16 16 0 1 0 15.2 11"/><path d="M34 8h7v7"/><path d="M24 15v10l7 4"/><circle cx="24" cy="25" r="2"/></svg>`,
  countdown: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 7h20M14 41h20"/><path d="M17 8c0 8 3.6 11 7 16-3.4 5-7 8-7 16M31 8c0 8-3.6 11-7 16 3.4 5 7 8 7 16"/><path d="M19.5 35.5h9L24 30z"/></svg>`,
  stopwatch: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M20 6h8M24 6v5M35 12l3 3"/><circle cx="24" cy="27" r="14"/><path d="M24 18v9l6 4"/><circle cx="24" cy="27" r="2"/></svg>`
};

const controlIcons = {
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 9 6-9 6Z"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 8.5A8 8 0 1 1 4 13"/><path d="M4 5v4h4"/></svg>`
};

function ringProgress() {
  if (state.phase === 'complete') return 360;
  if (state.mode === 'stopwatch') return 0;
  if (state.total <= 0) return 0;
  return Math.max(0, Math.min(360, ((state.total - state.seconds) / state.total) * 360));
}

function updateSessionDisplay() {
  const timer = document.querySelector('.session-ring strong');
  const ring = document.querySelector('.session-ring');
  if (timer) timer.textContent = state.mode === 'stopwatch' ? fmt(state.total) : fmt(state.seconds);
  if (ring) ring.style.setProperty('--progress', `${ringProgress()}deg`);
}

document.addEventListener('aqua-position', event => {
  aquaPosition = { left: event.detail.left, top: event.detail.top };
});

function aquaPose() {
  if (state.screen === 'menu') return '1000013629.png';
  if (state.screen === 'settings') return '1000013630.png';
  if (state.mode === 'countdown' && state.phase === 'complete') return '1000013628.png';
  if (state.mode === 'pomodoro') {
    if (state.phase === 'break') return '1000013627.png';
    if (state.phase === 'complete') return state.pendingPhase === 'work' ? '1000013627.png' : '1000013628.png';
    return '1000013636.png';
  }
  return state.running ? '1000013636.png' : '1000013630.png';
}

function companion() {
  const position = aquaPosition.left === null ? '' : `left:${aquaPosition.left}px;top:${aquaPosition.top}px;right:auto;bottom:auto;`;
  const celebrating = state.screen === 'session' && state.phase === 'complete' && (
    state.mode === 'countdown' || (state.mode === 'pomodoro' && state.pendingPhase !== 'work')
  );
  return `<div class="companion-aqua${celebrating ? ' is-celebrating' : ''}" data-aqua style="${position}">
    ${celebrating ? `<div class="confetti" aria-hidden="true">${confetti}</div>` : ''}
    <img src="${A + aquaPose()}" alt="Aqua" draggable="false">
  </div>`;
}

function intro() {
  return `<section class="intro"><div class="intro-image"></div><div class="intro-shade"></div><div class="intro-vignette"></div><div class="intro-kicker">AMARIS SYSTEM // 001<br><span>HIKARU × AMARIS</span></div><div class="intro-name intro-hikaru">Hikaru</div><div class="intro-name intro-irem">Amaris</div><div class="intro-cross">×</div><div class="intro-line intro-line-a"></div><div class="intro-line intro-line-b"></div><div class="intro-hint">dokun / devam et <i>↗</i></div></section>`;
}

function menu() {
  return `<section class="menu"><div class="menu-copy"><span>FOCUS SYSTEM</span><h1>Bugün neye<br>odaklanıyoruz?</h1></div><div class="mode-orbit">
    <button class="mode-card" data-mode="pomodoro"><span class="mode-symbol">${icons.pomodoro}</span><b>pomodoro</b><small>çalış / mola</small></button>
    <button class="mode-card" data-mode="countdown"><span class="mode-symbol">${icons.countdown}</span><b>geri sayım</b><small>hedefe kadar</small></button>
    <button class="mode-card" data-mode="stopwatch"><span class="mode-symbol">${icons.stopwatch}</span><b>kronometre</b><small>akışına bırak</small></button>
  </div><div class="menu-footer"><span>01 — 03</span><span>bir seçenek seç</span></div></section>`;
}

function pomodoroSettings() {
  return `<section class="pomodoro-setup"><button class="back" data-action="back">← menü</button>
    <div class="setup-grid">
      <div class="setup-copy"><span class="setup-index">P / 01</span><h1>Odak<br>döngünü kur.</h1>
        <div class="cycle-line"><span><i></i>çalışma</span><b></b><span><i></i>mola</span><b></b><span><i></i>tekrar</span></div>
      </div>
      <div class="setup-panel">
        <div class="setup-fields">
          <label><span>çalışma</span><div><input id="work" type="number" min="0" max="180" value="${state.work}"><em>dk</em></div></label>
          <label><span>mola</span><div><input id="rest" type="number" min="0" max="60" value="${state.rest}"><em>dk</em></div></label>
          <label><span>tur</span><div><input id="repeats" type="number" min="1" max="12" value="${state.repeats}"><em>kez</em></div></label>
        </div>
        <div class="preset-row"><span>hazır ritimler</span><button data-preset="25,5,4">25 / 5</button><button data-preset="50,10,3">50 / 10</button><button data-preset="15,3,4">15 / 3</button></div>
        <button class="launch-session" data-action="start"><span>oturumu başlat</span><i>↗</i></button>
      </div>
    </div>
  </section>`;
}

function countdownSettings() {
  return `<section class="settings-page"><button class="back" data-action="back">← menü</button><div class="settings-intro"><span>GERİ SAYIM AYARLARI</span><h1>Ne kadar vaktin var?</h1></div><div class="fields"><label><span>geri sayım süresi</span><div><input id="work" type="number" min="0" value="${state.work}"><em>dakika</em></div></label></div><button class="start-button" data-action="start">oturumu başlat <span>↗</span></button></section>`;
}

function settings() {
  return state.mode === 'pomodoro' ? pomodoroSettings() : countdownSettings();
}

function sessionStatus() {
  if (state.mode !== 'pomodoro') return state.running ? 'odak aktif' : 'duraklatıldı';
  if (state.phase === 'complete') {
    if (state.pendingPhase === 'break') return 'çalışma tamamlandı';
    if (state.pendingPhase === 'work') return 'mola tamamlandı';
    return 'tüm turlar tamamlandı';
  }
  if (state.phase === 'break') return 'mola zamanı';
  return state.running ? 'odak aktif' : 'duraklatıldı';
}

function session() {
  const pomodoro = state.mode === 'pomodoro';
  const stopwatch = state.mode === 'stopwatch';
  const complete = pomodoro && state.phase === 'complete';
  const phaseName = complete ? 'TAMAMLANDI' : state.phase === 'break' ? 'MOLA' : pomodoro ? 'ODAK' : state.mode === 'countdown' ? 'GERİ SAYIM' : 'KRONOMETRE';
  const time = complete ? '✓' : state.mode === 'stopwatch' ? fmt(state.total) : fmt(state.seconds);
  const actions = complete
    ? state.pendingPhase
      ? `<button class="phase-transition" data-action="next-phase"><span>${state.pendingPhase === 'break' ? 'molaya geç' : 'pomodoro’ya geç'}</span><i>↗</i></button>`
      : `<div class="completion-note">Döngü tamamlandı.</div>`
    : `<div class="timer-controls">
        <button class="timer-control timer-control-main" data-action="pause" aria-label="${state.running ? 'Sayacı duraklat' : 'Sayacı devam ettir'}"><span class="timer-control-icon">${state.running ? controlIcons.pause : controlIcons.play}</span><span>${state.running ? 'duraklat' : 'devam et'}</span></button>
        <button class="timer-control timer-control-reset" data-action="reset" aria-label="Sayacı sıfırla"><span class="timer-control-icon">${controlIcons.reset}</span><span>sıfırla</span></button>
      </div>`;

  const orbitDots = stopwatch ? `<span class="stopwatch-orbit" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>` : '';
  return `<section class="session pomodoro-session"><button class="back" data-action="back">← çıkış</button><div class="session-meta"><span>${phaseName}</span>${pomodoro ? `<b>tur ${state.round} / ${state.repeats}</b>` : ''}</div><div class="session-stage"><div class="session-ring${complete ? ' complete-ring' : ''}${stopwatch ? ' stopwatch-ring' : ''}" style="--progress:${ringProgress()}deg">${orbitDots}<div><strong>${time}</strong><span>${sessionStatus()}</span></div></div></div><div class="session-actions">${actions}</div></section>`;
}

function render() {
  if (state.intro) {
    app.innerHTML = intro();
    document.querySelector('.intro').onclick = event => {
      const element = event.currentTarget;
      if (element.classList.contains('leaving')) return;
      element.style.setProperty('--tap-x', `${event.clientX}px`);
      element.style.setProperty('--tap-y', `${event.clientY}px`);
      element.classList.add('leaving');
      setTimeout(() => { state.intro = false; render(); }, 660);
    };
    return;
  }

  const page = state.screen === 'menu' ? menu() : state.screen === 'settings' ? settings() : session();
  app.innerHTML = `<main class="app-screen"><div class="particles">${points}</div><header class="topbar"><div class="brand">amaris<span>·</span></div><div class="date">17 EYLÜL 2026<br><span>PERŞEMBE</span></div></header>${page}${companion()}</main>`;
  bind();
}

function stopPhaseTimer() {
  clearTimeout(phaseTimer);
  phaseTimer = null;
}

function bind() {
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.onclick = () => {
      state.mode = button.dataset.mode;
      state.phase = 'idle';
      state.pendingPhase = null;
      if (state.mode === 'stopwatch') {
        state.screen = 'session';
        state.running = true;
        state.phase = 'work';
        state.seconds = 0;
        state.total = 0;
      } else {
        state.screen = 'settings';
      }
      render();
    };
  });

  document.querySelectorAll('[data-preset]').forEach(button => {
    button.onclick = () => {
      const [work, rest, repeats] = button.dataset.preset.split(',');
      document.querySelector('#work').value = work;
      document.querySelector('#rest').value = rest;
      document.querySelector('#repeats').value = repeats;
    };
  });

  document.querySelector('[data-action="back"]')?.addEventListener('click', () => {
    stopPhaseTimer();
    state.running = false;
    state.phase = 'idle';
    state.pendingPhase = null;
    state.screen = 'menu';
    render();
  });

  document.querySelector('[data-action="start"]')?.addEventListener('click', () => {
    state.work = Math.max(0, +(document.querySelector('#work')?.value || 0));
    state.rest = Math.max(0, +(document.querySelector('#rest')?.value || 0));
    state.repeats = Math.max(1, +(document.querySelector('#repeats')?.value || 1));
    state.round = 1;
    state.seconds = state.work * 60;
    state.total = state.seconds;
    state.running = true;
    state.phase = 'work';
    state.pendingPhase = null;
    state.screen = 'session';
    render();
  });

  document.querySelector('[data-action="pause"]')?.addEventListener('click', () => {
    state.running = !state.running;
    render();
  });

  document.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
    stopPhaseTimer();
    state.running = false;
    state.phase = 'work';
    state.pendingPhase = null;
    state.round = 1;
    state.seconds = state.mode === 'stopwatch' ? 0 : state.work * 60;
    state.total = state.seconds;
    render();
  });

  document.querySelector('[data-action="next-phase"]')?.addEventListener('click', () => {
    if (state.pendingPhase === 'break') {
      state.phase = 'break';
      state.seconds = state.rest * 60;
    } else if (state.pendingPhase === 'work') {
      state.round += 1;
      state.phase = 'work';
      state.seconds = state.work * 60;
    } else {
      return;
    }

    state.total = state.seconds;
    state.pendingPhase = null;
    state.running = true;
    render();
  });
}

function finishInterval() {
  if (state.mode !== 'pomodoro') {
    state.running = false;
    state.phase = 'complete';
    state.pendingPhase = null;
    render();
    return;
  }

  if (state.phase === 'break') {
    state.running = false;
    state.phase = 'complete';
    state.seconds = 0;
    state.pendingPhase = 'work';
    render();
    return;
  }

  state.running = false;
  state.phase = 'complete';
  state.seconds = 0;
  state.pendingPhase = state.round < state.repeats ? 'break' : null;
  render();
}

setInterval(() => {
  if (!state.running || state.intro || state.screen !== 'session') return;

  if (state.mode === 'stopwatch') {
    state.total += 1;
  } else if (state.seconds > 0) {
    state.seconds -= 1;
  } else {
    finishInterval();
    return;
  }

  updateSessionDisplay();
}, 1000);

render();
