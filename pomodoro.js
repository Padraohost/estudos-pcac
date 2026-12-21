'use strict';
/* Pomodoro no canto inferior esquerdo. Estado salvo no navegador; continua contando se a página recarregar. */
(function () {
  const K = 'pcac_pomo_v1';
  const hojeK = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let P = Object.assign({ foco: 25, curta: 5, longa: 15, ciclos: 0, fase: 'foco', fim: 0, resta: 25 * 60, rodando: false, mini: false, cfgOn: false, hoje: {} },
    (() => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch { return {}; } })());
  const el = document.createElement('div'); el.id = 'pomo'; document.body.appendChild(el);
  const dur = f => (f === 'foco' ? P.foco : f === 'curta' ? P.curta : P.longa) * 60;
  const nome = { foco: 'Foco', curta: 'Pausa curta', longa: 'Pausa longa' };
  const salvarP = () => { try { localStorage.setItem(K, JSON.stringify(P)); } catch { } };
  const restante = () => P.rodando ? Math.max(0, Math.round((P.fim - Date.now()) / 1000)) : P.resta;
  const fmt = r => String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
  function bip() {
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.15); });
    } catch { }
  }
  function proxima() {
    if (P.fase === 'foco') { P.ciclos++; P.hoje[hojeK()] = (P.hoje[hojeK()] || 0) + 1; P.fase = P.ciclos % 4 === 0 ? 'longa' : 'curta'; } else P.fase = 'foco';
    P.resta = dur(P.fase); P.fim = Date.now() + P.resta * 1000; P.rodando = true; bip(); salvarP();
    try { if (window.Notification && Notification.permission === 'granted') new Notification(P.fase === 'foco' ? 'Hora de focar' : 'Hora da pausa', { body: nome[P.fase] }); } catch { }
    desenhar();
  }
  function desenhar() {
    const n = P.hoje[hojeK()] || 0;
    el.className = (P.fase === 'foco' ? 'foco' : 'pausa') + (P.mini ? ' mini' : '');
    el.innerHTML = `<div class="pt"><div><div class="tempo">${fmt(restante())}</div><div class="fase">${nome[P.fase]} · hoje: ${n} 🍅</div></div><button class="min" id="pMin" title="${P.mini ? 'Expandir' : 'Minimizar'}">${P.mini ? '▢' : '–'}</button></div>
    <div class="bt"><button id="pGo">${P.rodando ? 'Pausar' : 'Iniciar'}</button><button class="sec" id="pPula" title="Pular fase">⏭</button><button class="sec" id="pRes" title="Zerar">↺</button><button class="sec" id="pCfg" title="Ajustes">⚙</button></div>
    <div class="cfg ${P.cfgOn ? 'on' : ''}">Foco <input id="cF" type="number" min="1" max="120" value="${P.foco}"> pausa <input id="cC" type="number" min="1" max="60" value="${P.curta}"> longa <input id="cL" type="number" min="1" max="90" value="${P.longa}"></div>`;
    el.querySelector('#pMin').onclick = () => { P.mini = !P.mini; salvarP(); desenhar(); };
    el.querySelector('#pGo').onclick = () => {
      if (P.rodando) { P.resta = restante(); P.rodando = false; }
      else { P.fim = Date.now() + P.resta * 1000; P.rodando = true; try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch { } }
      salvarP(); desenhar();
    };
    el.querySelector('#pPula').onclick = () => { P.fase = P.fase === 'foco' ? 'curta' : 'foco'; P.resta = dur(P.fase); P.fim = Date.now() + P.resta * 1000; salvarP(); desenhar(); };
    el.querySelector('#pRes').onclick = () => { P.rodando = false; P.fase = 'foco'; P.resta = dur('foco'); salvarP(); desenhar(); };
    el.querySelector('#pCfg').onclick = () => { P.cfgOn = !P.cfgOn; salvarP(); desenhar(); };
    ['#cF', '#cC', '#cL'].forEach(s => el.querySelector(s).onchange = () => {
      const f = v => Math.max(1, parseInt(v) || 1);
      P.foco = f(el.querySelector('#cF').value); P.curta = f(el.querySelector('#cC').value); P.longa = f(el.querySelector('#cL').value);
      if (!P.rodando) P.resta = dur(P.fase); salvarP(); desenhar();
    });
  }
  setInterval(() => {
    if (P.rodando && restante() <= 0) { proxima(); return; }
    const t = el.querySelector('.tempo'); if (t) t.textContent = fmt(restante());
    document.title = P.rodando ? fmt(restante()) + ' · ' + nome[P.fase] : 'Estudos PC-AC';
  }, 1000);
  desenhar();
})();
