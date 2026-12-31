'use strict';
/* Estudos PC-AC — página viva. Lê data/catalog.json (gerado pela rotina), monta o cronograma sozinha e reorganiza
   o que faltar a partir de hoje. Progresso: localStorage + sincronização opcional com o Google Drive (appDataFolder). */

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = 'pcac_estado_v1';
const ymd = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const dia0 = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
const addDias = (d, n) => { const x = dia0(d); x.setDate(x.getDate() + n); return x; };
const fmtMin = m => { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '') : m + ' min'; };
const fmtSeg = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const fmtData = d => { const x = new Date(d); return DIAS[x.getDay()] + ' ' + String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'); };

let CFG = {}, CAT = { aulas: [], a_classificar: [] }, PROP = { capitulos: [], cadernos: [] }, BANCO = { questoes: [], cards: [], redacoes: [] };
let ST = vazio(), PLANO = null, TASKS = [], POR_ID = {}, ABA = 'hoje';
// Receita Federal (data/receita.json): bloco extra de 45 min e a fase só da Receita depois da PC-AC. IDs próprios (rf:...), não mexe nos da PC-AC.
let RF = { extra: {}, fase: {} };

function vazio() { return { v: 1, done: {}, pos: {}, quiz: {}, revdia: {}, sims: [], reds: [], cfg: {}, cfgt: 0, t: 0 }; }
function carregarLocal() { try { return Object.assign(vazio(), JSON.parse(localStorage.getItem(LS) || '{}')); } catch { return vazio(); } }
let tSave = 0;
function salvar() { ST.t = Date.now(); try { localStorage.setItem(LS, JSON.stringify(ST)); } catch { } clearTimeout(tSave); tSave = setTimeout(sincronizar, 8000); }
const feita = id => ST.done[id] && !ST.done[id].off;
function marcar(id, on) { ST.done[id] = { t: Date.now(), off: !on }; salvar(); }

/* ---------------- carga ---------------- */
async function json(url, padrao) { try { const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; return await r.json(); } catch { return padrao; } }
async function iniciar() {
  CFG = await json('data/config.json', {});
  CAT = await json('data/catalog.json', CAT);
  PROP = await json('data/materiais_proprios.json', PROP);
  BANCO = await json('data/questoes.json', BANCO);
  RF = await json('data/receita.json', RF);
  ST = carregarLocal();
  document.querySelectorAll('#abas button').forEach(b => b.onclick = () => { ABA = b.dataset.aba; render(); });
  $('#modalFechar').onclick = fecharModal;
  $('#btnLogin').onclick = entrarGoogle;
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h) { ABA = h; render(); } });
  if (location.hash.length > 1) ABA = location.hash.slice(1);
  recalcular(); render();
  initGIS();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(true); });
}
function recalcular() {
  TASKS = construirTarefas(); POR_ID = {}; TASKS.forEach(t => POR_ID[t.id] = t); PLANO = montarPlano();
  // tarefas da Receita só entram no índice (para o histórico de feitos); o progresso da PC-AC continua contando só as da PC-AC
  for (const d of PLANO.dias) for (const b of d.blocos) for (const t of b.tarefas) if (t.kind === 'rf' && !POR_ID[t.id]) POR_ID[t.id] = t;
}

/* ---------------- tarefas ---------------- */
function partir(t, max = 95) {
  if (t.min <= max + 15) return [t];
  const n = Math.ceil(t.min / max), out = [];
  for (let c = 0; c < n; c++) {
    const o = Object.assign({}, t, { id: t.id + '#' + c, min: Math.ceil(t.min / n), titulo: t.titulo + ` (${c + 1}/${n})`, chunk: c, nchunks: n });
    if (t.dur) { o.ini = Math.floor(t.dur * c / n); o.fim = Math.floor(t.dur * (c + 1) / n); }
    if (t.pg) { const tot = t.pg[1] - t.pg[0] + 1; o.pg = [t.pg[0] + Math.floor(tot * c / n), t.pg[0] + Math.ceil(tot * (c + 1) / n) - 1]; o.sub = (t.sub || '').replace(/págs\.[^·]*/, '') + ` págs. ${o.pg[0]}–${o.pg[1]}`; }
    out.push(o);
  }
  return out;
}
function construirTarefas() {
  const out = [];
  for (const a of CAT.aulas || []) {
    for (const p of a.partes) {
      const dur = p.dur_s || 3000, min = Math.ceil(dur / 60 * 1.2);
      partir({ id: p.id, pid: p.id, kind: 'video', tema: a.tema, titulo: a.titulo + (a.partes.length > 1 ? ` — parte ${p.n}` : ''), sub: a.modulo, min, dur, drive: p.drive, fase: 'novo', ord: [a.ordem[0], a.ordem[1], p.n], nota: a.nota }).forEach(t => out.push(t));
    }
    for (const m of a.materiais) {
      const pg = m.paginas; let min, fase, rot;
      if (m.tipo === 'apostila') { min = pg ? pg * 3 : 60; fase = 'fix'; rot = 'Leitura'; }
      else if (m.tipo === 'questoes') { min = pg ? pg * 3.5 : 40; fase = 'fix'; rot = 'Questões'; }
      else { min = pg ? Math.max(10, pg * 1.2) : 15; fase = 'novo'; rot = 'Material da aula'; }
      partir({ id: m.id, kind: 'pdf', tema: m.tema || a.tema, titulo: rot + ': ' + m.nome.replace(/\.pdf$/i, ''), sub: a.modulo + (pg ? ` · ${pg} págs.` : ''), min: Math.round(min), drive: m.drive, fase, ord: [a.ordem[0], a.ordem[1], 99], nota: a.nota }).forEach(t => out.push(t));
    }
  }
  (PROP.capitulos || []).forEach((c, i) => partir({ id: c.id, kind: 'cap', tema: c.tema, titulo: c.titulo, sub: `Apostila OI · págs. ${c.pg_ini}–${c.pg_fim}`, min: c.min, drive: c.drive, pg: [c.pg_ini, c.pg_fim], fase: 'novo', ord: [0, i, 0] }).forEach(t => out.push(t)));
  return out;
}

/* ---------------- plano ---------------- */
const BLOCOS = () => ([
  { id: 'm', nome: 'Bloco 1', cap: CFG.manha ?? 180, ini: '', fim: '', temas: ['Língua Portuguesa', 'Realidade do Acre', 'Informática', 'Arquivologia', 'Noções de Administração', 'Edital verticalizado', 'Redação', 'Noções de Identificação', 'Criminologia Digital'] },
  { id: 't', nome: 'Bloco 2', cap: CFG.tarde ?? 270, ini: '', fim: '', temas: ['Direito Penal', 'Direito Processual Penal', 'Legislação Penal Especial', 'Direito Constitucional', 'Direito Administrativo', 'Legislação Institucional', 'Aulões', 'Noções de Medicina e Odontologia Legal', 'Ciências Forenses e Medicina Legal', 'Criminalística e Documentoscopia', 'Criminologia e Vitimologia'] },
  { id: 'n', nome: 'Bloco 3', cap: CFG.noite ?? 270, ini: '', fim: '', temas: ['Contabilidade Geral', 'Estatística', 'Análise de Dados', 'Raciocínio Lógico', 'TI e Segurança da Informação', 'Prova Discursiva', 'Simulados', 'Biologia', 'Física', 'Química'] },
]);
const ordenar = (a, b) => { for (let i = 0; i < 3; i++) { const d = (a.ord[i] || 0) - (b.ord[i] || 0); if (d) return d; } return (a.chunk || 0) - (b.chunk || 0); };

function montarPlano() {
  const exame = dia0(CFG.prova || '2027-02-28'), hojeD = dia0(new Date());
  const ritmo = ST.cfg.ritmo ?? CFG.ritmo ?? 0.75;
  // fila por tema, em ordem de estudo (aulas e capítulos da apostila intercalados pela posição relativa)
  const porTema = {};
  for (const t of TASKS) { (porTema[t.tema] = porTema[t.tema] || { novo: [], fix: [], totMin: 0 }); const q = porTema[t.tema]; (t.fase === 'novo' ? q.novo : q.fix).push(t); if (t.fase === 'novo') q.totMin += t.min; }
  for (const tm in porTema) {
    const q = porTema[tm], L = q.novo.filter(t => t.kind !== 'cap').sort(ordenar), C = q.novo.filter(t => t.kind === 'cap').sort(ordenar);
    const pos = (arr, i) => (i + 0.5) / arr.length;
    q.novo = [...L.map((t, i) => [pos(L, i), 0, t]), ...C.map((t, i) => [pos(C, i), 1, t])].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    q.fix.sort(ordenar);
    q.feitoMin = q.novo.filter(t => feita(t.id)).reduce((s, t) => s + t.min, 0);
    q.fila = q.novo.filter(t => !feita(t.id)); q.fixFila = q.fix.filter(t => !feita(t.id));
  }
  const restante = () => Object.values(porTema).reduce((s, q) => s + q.fila.reduce((x, t) => x + t.min, 0), 0);
  const alvo = addDias(exame, -(CFG.diasRevisaoFinal ?? 14)); // todo conteúdo novo até aqui; depois, só revisão e simulados
  const dias = []; let idx = 0;
  const blocos = BLOCOS();
  for (let d = hojeD; d < exame; d = addDias(d, 1), idx++) {
    const diasAteAlvo = Math.max(1, Math.round((alvo - d) / 864e5) + 1);
    const vespera = ymd(addDias(d, 1)) === ymd(exame);
    const fimFase = d >= alvo;
    const simDia = !vespera && (fimFase ? idx % 3 === 1 : idx % (CFG.simuladoACada || 5) === (CFG.simuladoACada || 5) - 1);
    let orcamento = fimFase ? 0 : Math.max(150, Math.ceil(restante() / diasAteAlvo * 1.3));
    const dobra = { data: d, tipo: vespera ? 'vespera' : simDia ? 'simulado' : fimFase ? 'revisao' : 'estudo', blocos: [] };
    for (const b of blocos) {
      const blk = { id: b.id, nome: b.nome, ini: b.ini, fim: b.fim, tarefas: [], min: 0 };
      let cap = b.cap;
      if (b.id === 'n') { cap -= 60; }
      if (vespera) {
        if (b.id === 'n') blk.tarefas.push({ id: 'rev:' + ymd(d), kind: 'rev', tema: 'Revisão', titulo: 'Revisão leve + dormir cedo', sub: 'Aba Revisão. Nada novo hoje.', min: 60 });
        else blk.tarefas.push({ id: 'prat:' + ymd(d) + b.id, kind: 'pratica', tema: 'Revisão', titulo: 'Reler resumos, caixas de pegadinha e caderno de erros', sub: 'Sem matéria nova. Descanse.', min: 90 });
        dobra.blocos.push(blk); continue;
      }
      if (simDia) {
        if (b.id === 't') {
          blk.tarefas.push({ id: 'sim:' + ymd(d), kind: 'sim', tema: 'Simulado', titulo: 'Simulado (aba Simulado)', sub: 'Objetivo no formato da IDECAN', min: 150 });
          blk.tarefas.push({ id: 'red:' + ymd(d), kind: 'red', tema: 'Redação', titulo: 'Redação (prova discursiva)', sub: '20 a 30 linhas, tema sorteado na aba Simulado', min: 60 });
          dobra.blocos.push(blk); continue;
        }
        if (b.id === 'n') { cap = 120; blk.tarefas.push({ id: 'err:' + ymd(d), kind: 'pratica', tema: 'Simulado', titulo: 'Corrigir o simulado: refazer os erros e anotar por quê', sub: 'Mande a redação para o Claude corrigir', min: 90 }); }
        if (b.id === 'm') cap = 120;
      }
      let usado = blk.tarefas.reduce((s, t) => s + t.min, 0), usadoNovo = 0;
      const metaNovo = Math.min(cap - usado, Math.round(orcamento * b.cap / blocos.reduce((s, x) => s + x.cap, 0) / 5) * 5 || 0);
      const escolher = (restoMin, qualquer) => {
        let melhor = null, melhorF = 9;
        const temas = qualquer ? Object.keys(porTema) : b.temas;
        for (const tm of temas) {
          const q = porTema[tm]; if (!q || !q.fila.length) continue;
          const prox = q.fila[0];
          if (tm === 'Aulões' && idx < 20) continue;
          if (/opcional/i.test(prox.nota || '') && idx < 40) continue;
          if (prox.min > restoMin + 20 && usadoNovo > 0) continue;
          const f = (q.feitoMin + (q.agendMin || 0)) / Math.max(1, q.totMin);
          if (f < melhorF) { melhorF = f; melhor = tm; }
        }
        return melhor;
      };
      for (let guard = 0; guard < 40 && usadoNovo < metaNovo; guard++) {
        let tm = escolher(metaNovo - usadoNovo, false) || escolher(metaNovo - usadoNovo, true);
        if (!tm) break;
        const q = porTema[tm], t = q.fila.shift();
        blk.tarefas.push(t); usadoNovo += t.min; usado += t.min; q.agendMin = (q.agendMin || 0) + t.min; blk.temaFoco = tm;
      }
      orcamento -= usadoNovo;
      // fixação: materiais complementares do tema do bloco; senão prática com a Revisão
      const foco = blk.temaFoco || b.temas.find(tm => porTema[tm]) || b.temas[0];
      for (let guard = 0; guard < 20 && usado < cap - 15; guard++) {
        const q = porTema[foco] && porTema[foco].fixFila;
        if (q && q.length && q[0].min <= cap - usado + 20) { const t = q.shift(); blk.tarefas.push(t); usado += t.min; continue; }
        const m = Math.min(cap - usado, 75);
        blk.tarefas.push({ id: 'prat:' + ymd(d) + b.id + guard, kind: 'pratica', tema: foco, titulo: `Fixação de ${foco}: questões (aba Revisão) e resumo escrito do que viu`, sub: 'Refaça os erros; escreva 5 linhas do que lembra sem olhar', min: m });
        usado += m;
      }
      if (b.id === 'n') blk.tarefas.push({ id: 'rev:' + ymd(d), kind: 'rev', tema: 'Revisão', titulo: 'Revisão do dia (1 hora): conteúdo sorteado + mini simulado', sub: 'Aba Revisão — o que você errou volta primeiro', min: 60 });
      blk.min = blk.tarefas.reduce((s, t) => s + t.min, 0);
      dobra.blocos.push(blk);
    }
    // Reta final da PC-AC (14/02 até a véspera): Bloco 4, só PC-AC, para absorver o conteúdo que ficou atrasado
    if (fimFase && !vespera) {
      const cap4 = CFG.bloco4 ?? 180, blk = { id: 'q', nome: 'Bloco 4', ini: '', fim: '', tarefas: [], min: 0 };
      let usado = 0;
      for (let guard = 0; guard < 40 && usado < cap4 - 15; guard++) {
        let tm = null, melhorF = 9;
        for (const k in porTema) { const q = porTema[k]; if (!q.fila.length) continue; const f = (q.feitoMin + (q.agendMin || 0)) / Math.max(1, q.totMin); if (f < melhorF) { melhorF = f; tm = k; } }
        if (!tm) break;
        const q = porTema[tm], t = q.fila.shift(); blk.tarefas.push(t); usado += t.min; q.agendMin = (q.agendMin || 0) + t.min; blk.temaFoco = blk.temaFoco || tm;
      }
      if (!blk.tarefas.length) blk.tarefas.push({ id: 'b4:' + ymd(d), kind: 'pratica', tema: 'Revisão', titulo: 'Bloco 4: questões dos temas em que você mais erra', sub: 'Aba Revisão. Nada atrasado para recuperar hoje.', min: 60 });
      blk.min = blk.tarefas.reduce((s, t) => s + t.min, 0);
      dobra.blocos.push(blk);
    }
    // Receita: bloco extra de 45 min, fora das horas da PC-AC (se não der, pula; não empurra a PC-AC)
    const ex = (RF.extra || {})[ymd(d)];
    if (ex) {
      const min = RF.extraMin || 45;
      dobra.blocos.push({ id: 'r', nome: 'Bloco extra · Receita', ini: '', fim: '', min, temaFoco: ex.tema,
        tarefas: [{ id: 'rf:' + ymd(d), kind: 'rf', tema: ex.tema, titulo: ex.titulo, sub: 'Receita Federal · bloco extra; se não der hoje, pule', min }] });
    }
    dias.push(dobra);
  }
  // Receita: depois da PC-AC, os dias da fase só da Receita (até a prova dela)
  if (RF.prova) {
    const ini = dia0(Math.max(hojeD, addDias(exame, 1))), provaRF = dia0(RF.prova);
    for (let d = ini; d <= provaRF; d = addDias(d, 1)) {
      const f = (RF.fase || {})[ymd(d)]; if (!f) continue;
      const dobra = { data: d, tipo: f.tipo, rf: true, blocos: [] };
      for (const b of blocos) {
        const its = f.itens.filter(x => x.b === b.id); if (!its.length) continue;
        const tarefas = its.map((x, i) => ({ id: 'rf:' + ymd(d) + ':' + b.id + i, kind: 'rf', tema: x.tema, titulo: x.titulo, sub: 'Receita Federal', min: x.min }));
        dobra.blocos.push({ id: b.id, nome: b.nome, ini: b.ini, fim: b.fim, tarefas, temaFoco: its[0].tema, min: tarefas.reduce((s, t) => s + t.min, 0) });
      }
      dias.push(dobra);
    }
  }
  const sobra = restante();
  return { dias, sobraMin: sobra, alvo, exame, porTema };
}

/* ---------------- helpers de progresso ---------------- */
function minutosFeitos() { return TASKS.filter(t => t.fase === 'novo' && feita(t.id)).reduce((s, t) => s + t.min, 0); }
function minutosTotal() { return TASKS.filter(t => t.fase === 'novo').reduce((s, t) => s + t.min, 0); }
function feitosPorDia() {
  const m = {};
  for (const [id, v] of Object.entries(ST.done)) { if (v.off) continue; const t = POR_ID[id] || POR_ID[id.split('#')[0]]; const k = ymd(v.t); (m[k] = m[k] || []).push({ id, titulo: t ? t.titulo : id, min: t ? t.min : 0, tema: t ? t.tema : '' }); }
  return m;
}

/* ---------------- render ---------------- */
function render() {
  document.querySelectorAll('#abas button').forEach(b => b.classList.toggle('ativa', b.dataset.aba === ABA));
  const dias = Math.max(0, Math.ceil((dia0(CFG.prova || '2027-02-28') - dia0(new Date())) / 864e5));
  let cont = `prova em ${dias} dias · ${(CFG.prova || '').split('-').reverse().join('/')}`;
  if (RF.prova) { const drf = Math.max(0, Math.ceil((dia0(RF.prova) - dia0(new Date())) / 864e5)); cont = `PC-AC em ${dias} dias · Receita em ${drf} dias`; }
  $('#contagem').textContent = cont;
  const v = { hoje: vHoje, cronograma: vCronograma, aulas: vAulas, revisao: vRevisao, simulado: vSimulado, progresso: vProgresso }[ABA] || vHoje;
  const alvoEl = $('#app'); alvoEl.innerHTML = ''; v(alvoEl);
  location.hash = ABA;
}
function tag(t) { return `<span class="tag">${esc(t)}</span>`; }

function htmlTarefa(t, dataStr) {
  const f = feita(t.id), pronto = t.drive || !['video', 'pdf', 'cap'].includes(t.kind);
  let acao = '';
  if (t.kind === 'video') acao = pronto ? `<button data-abrir="${esc(t.id)}">▶ Assistir</button>` : `<span class="tag">⏳ baixando</span>`;
  else if (t.kind === 'pdf' || t.kind === 'cap') acao = pronto ? `<button class="sec" data-abrir="${esc(t.id)}">📄 Abrir</button>` : `<span class="tag">⏳ enviando</span>`;
  else if (t.kind === 'rev') acao = `<button data-ir="revisao">Revisão</button>`;
  else if (t.kind === 'sim') acao = `<button data-ir="simulado">Simulado</button>`;
  else if (t.kind === 'red') acao = `<button data-ir="simulado" data-red="1">Redação</button>`;
  else if (t.kind === 'pratica') acao = `<button class="sec" data-ir="revisao" data-tema="${esc(t.tema)}">Praticar</button>`;
  const posv = t.pid && ST.pos[t.pid] ? ` · parou em ${fmtSeg(ST.pos[t.pid].s)}` : '';
  const trecho = t.kind === 'video' && t.nchunks ? ` · trecho ${fmtSeg(t.ini)}–${fmtSeg(t.fim)}` : '';
  return `<div class="tarefa ${f ? 'feita' : ''}"><input type="checkbox" data-chk="${esc(t.id)}" ${f ? 'checked' : ''}>
    <div class="espaco"><div class="tt">${esc(t.titulo)}</div><div class="sub">${esc(t.tema)} · ${fmtMin(t.min)}${esc(trecho)}${esc(posv)}${t.sub ? ' · ' + esc(t.sub) : ''}</div></div>${acao}</div>`;
}
function ligarTarefas(raiz) {
  raiz.querySelectorAll('[data-chk]').forEach(c => c.onchange = () => { marcar(c.dataset.chk, c.checked); recalcular(); render(); });
  raiz.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => abrirTarefa(POR_ID[b.dataset.abrir]));
  raiz.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { ABA = b.dataset.ir; REV_TEMA = b.dataset.tema || null; QUER_RED = !!b.dataset.red; render(); });
}
let REV_TEMA = null, QUER_RED = false;

function vHoje(el) {
  const h = dia0(new Date()), d = PLANO.dias.find(x => ymd(x.data) === ymd(h));
  const feitos = feitosPorDia()[ymd(h)] || [];
  const mFeito = feitos.reduce((s, x) => s + x.min, 0);
  const pct = Math.round(minutosFeitos() / Math.max(1, minutosTotal()) * 100);
  let aviso = '';
  if ((CAT.a_classificar || []).length) aviso += `<div class="novo">🆕 ${CAT.a_classificar.length} aula(s) nova(s) na Hotmart que ainda não sei se cabem no edital — veja em <a href="#aulas" data-ir2="aulas">Aulas</a>.</div>`;
  if (PLANO.sobraMin > 0 && !PLANO.dias.length) aviso += `<div class="erro">Não há mais dias até a prova.</div>`;
  const folga = PLANO.dias.length ? '' : '';
  el.innerHTML = `${aviso}
  <div class="card"><div class="linha"><h2 style="margin:0">Hoje, ${fmtData(h)}</h2><span class="espaco"></span><span class="tag">${d ? (d.rf ? 'Receita · ' + ({ estudo: 'dia de estudo', simulado: 'simulado FGV + discursiva', revisao: 'só resumos e erros', vespera: 'véspera da prova', prova: 'dia da prova' }[d.tipo] || d.tipo) : ({ estudo: 'dia de estudo', simulado: 'dia de simulado + redação', revisao: 'fase final: revisão e simulados', vespera: 'véspera da prova' }[d.tipo])) : 'sem plano'}</span></div>
    <div class="peq mut" style="margin:6px 0">Conteúdo novo concluído: ${pct}% · hoje você já fez ${fmtMin(mFeito)} · faltam ${fmtMin(PLANO.sobraMin)} de conteúdo novo</div>
    <div class="barra"><i style="width:${pct}%"></i></div>
    <div class="peq mut" style="margin-top:8px">Não deu para estudar ontem? Sem problema: o que ficou para trás já foi reorganizado nos próximos dias, é só seguir daqui.</div></div>`;
  if (!d) { el.innerHTML += '<p class="vazio">Sem tarefas hoje.</p>'; return; }
  for (const b of d.blocos) {
    el.innerHTML += `<div class="card bloco ${b.id}"><div class="linha"><h3>${b.nome}${b.ini ? ` <span class="mut">${b.ini}–${b.fim}</span>` : ''}</h3><span class="espaco"></span><span class="tag ${b.id}">${fmtMin(b.min)}</span></div>${b.tarefas.map(t => htmlTarefa(t)).join('') || '<div class="vazio">Livre</div>'}</div>`;
  }
  if (feitos.length) el.innerHTML += `<div class="card"><h3>Já feito hoje</h3>${feitos.map(f => `<div class="sub">✓ ${esc(f.titulo)} · ${fmtMin(f.min)}</div>`).join('')}</div>`;
  const prox = PLANO.dias.slice(1, 3);
  el.innerHTML += `<h2>Próximos dias</h2>` + prox.map(x => `<div class="card"><b>${fmtData(x.data)}</b> <span class="mut">· ${x.tipo}</span><div class="peq mut">${x.blocos.map(b => b.nome + ': ' + (b.temaFoco || b.tarefas[0]?.tema || '—')).join(' · ')}</div></div>`).join('');
  ligarTarefas(el);
  el.querySelectorAll('[data-ir2]').forEach(a => a.onclick = e => { e.preventDefault(); ABA = 'aulas'; render(); });
}

function vCronograma(el) {
  const passados = feitosPorDia(), hojeK = ymd(new Date());
  let html = `<div class="card"><b>Visão geral</b><div class="peq mut">Conteúdo novo termina por volta de ${fmtData(PLANO.alvo)}; depois, revisão e simulados até ${fmtData(addDias(PLANO.exame, -1))}.
    Tudo o que você não fizer num dia vai para os próximos automaticamente.${RF.prova ? `<br>Receita Federal: bloco extra de 45 min de segunda a sábado até 13/02 (se não der, pule; ele não empurra a PC-AC). De 14/02 até a prova da PC-AC, só PC-AC, com um Bloco 4 para o que ficou atrasado. Depois da PC-AC, de 01/03 a 20/03, só Receita, com prova em ${fmtData(RF.prova)}.` : ''}</div></div><h2>Dias já feitos</h2>`;
  const ks = Object.keys(passados).sort();
  html += ks.length ? ks.map(k => `<div class="dia"><b>${k.split('-').reverse().slice(0, 2).join('/')}</b><span class="espaco peq mut">${passados[k].length} tarefas · ${fmtMin(passados[k].reduce((s, x) => s + x.min, 0))}</span></div>`).join('') : '<div class="vazio peq">Ainda nada concluído.</div>';
  html += '<h2>Próximos dias</h2>';
  html += PLANO.dias.map(d => { const k = ymd(d.data); const foco = d.blocos.map(b => b.temaFoco || (b.tarefas[0] && b.tarefas[0].tema) || '').filter(Boolean).join(' · '); const tot = d.blocos.reduce((s, b) => s + b.min, 0);
    return `<details class="card"><summary class="${k === hojeK ? 'hoje' : ''}"><b>${fmtData(d.data)}</b> <span class="tag">${d.tipo}</span> <span class="peq mut">${esc(foco)} · ${fmtMin(tot)}</span></summary>${d.blocos.map(b => `<h3 style="margin-top:10px">${b.nome}${b.ini ? ' ' + b.ini + '–' + b.fim : ''}</h3>${b.tarefas.map(t => `<div class="sub">• ${esc(t.titulo)} <span class="mut">(${fmtMin(t.min)})</span></div>`).join('')}`).join('')}</details>`; }).join('');
  el.innerHTML = html;
}

function vAulas(el) {
  const filtro = (sessionStorage.getItem('filtroAulas') || '').toLowerCase();
  const temas = {};
  for (const a of CAT.aulas) (temas[a.tema] = temas[a.tema] || []).push(a);
  let html = `<div class="card linha"><input id="busca" placeholder="Buscar aula…" value="${esc(filtro)}" style="flex:1;background:var(--card2);border:1px solid var(--linha);border-radius:10px;padding:8px 10px"><span class="peq mut">${CAT.aulas.length} aulas · atualizado ${esc((CAT.gerado || '').replace('T', ' '))}</span></div>`;
  if ((CAT.a_classificar || []).length) html += `<div class="novo"><b>🆕 Aulas novas na Hotmart (ainda não baixadas)</b><div class="peq">Não sei se cabem no edital; me avise no chat para eu incluir ou ignorar.</div>${CAT.a_classificar.map(c => `<div class="sub">• ${esc(c.modulo)} — ${esc(c.aula)} (${esc(c.motivo)})</div>`).join('')}</div>`;
  const caps = {}; for (const c of PROP.capitulos || []) (caps[c.tema] = caps[c.tema] || []).push(c);
  const todosTemas = [...new Set([...Object.keys(temas), ...Object.keys(caps)])].sort();
  for (const tm of todosTemas) {
    const aulas = (temas[tm] || []).filter(a => !filtro || (a.titulo + ' ' + a.modulo).toLowerCase().includes(filtro));
    const cp = (caps[tm] || []).filter(c => !filtro || c.titulo.toLowerCase().includes(filtro));
    if (!aulas.length && !cp.length) continue;
    html += `<details class="card" ${filtro ? 'open' : ''}><summary><b>${esc(tm)}</b> <span class="peq mut">${aulas.length} aulas${cp.length ? ' · ' + cp.length + ' capítulos da apostila' : ''}</span></summary>`;
    for (const a of aulas) {
      html += `<div class="tarefa"><div class="espaco"><div class="tt">${esc(a.titulo)}</div><div class="sub">${esc(a.modulo)} · ${fmtMin((a.dur_s || 0) / 60)}${a.nota ? ' · ' + esc(a.nota) : ''}</div></div>
        ${a.partes.map(p => p.drive ? `<button data-vid="${esc(p.id)}">▶${a.partes.length > 1 ? ' ' + p.n : ''}</button>` : '<span class="tag">⏳</span>').join(' ')}
        ${a.materiais.map(m => m.drive ? `<button class="sec" data-pdfm="${esc(m.id)}" title="${esc(m.nome)}">📄</button>` : '').join(' ')}</div>`;
    }
    for (const c of cp) html += `<div class="tarefa"><div class="espaco"><div class="tt">${esc(c.titulo)}</div><div class="sub">Apostila OI · págs. ${c.pg_ini}–${c.pg_fim} · ${fmtMin(c.min)}</div></div><button class="sec" data-cap="${esc(c.id)}">📄</button></div>`;
    html += '</details>';
  }
  el.innerHTML = html;
  $('#busca').oninput = e => { sessionStorage.setItem('filtroAulas', e.target.value); vAulas(el); const b = $('#busca'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); };
  const porPart = {}, porMat = {};
  for (const a of CAT.aulas) { for (const p of a.partes) porPart[p.id] = { a, p }; for (const m of a.materiais) porMat[m.id] = { a, m }; }
  el.querySelectorAll('[data-vid]').forEach(b => b.onclick = () => { const { a, p } = porPart[b.dataset.vid]; abrirVideo({ id: p.id, pid: p.id, titulo: a.titulo + (a.partes.length > 1 ? ' — parte ' + p.n : ''), drive: p.drive, dur: p.dur_s, kind: 'video' }); });
  el.querySelectorAll('[data-pdfm]').forEach(b => b.onclick = () => { const { a, m } = porMat[b.dataset.pdfm]; abrirPdf({ id: m.id, titulo: m.nome, drive: m.drive, kind: 'pdf' }); });
  el.querySelectorAll('[data-cap]').forEach(b => b.onclick = () => { const c = PROP.capitulos.find(x => x.id === b.dataset.cap); abrirPdf({ id: c.id, titulo: c.titulo, drive: c.drive, kind: 'cap', pg: [c.pg_ini, c.pg_fim] }); });
}

/* ---------------- player ---------------- */
function abrirModal(titulo, html) { $('#modalTitulo').textContent = titulo; $('#modalConteudo').innerHTML = html; $('#modal').hidden = false; document.body.style.overflow = 'hidden'; }
function fecharModal() { const v = $('#modalConteudo video'); if (v) { guardarPos(v); v.pause(); v.removeAttribute('src'); v.load(); } $('#modalConteudo').innerHTML = ''; $('#modal').hidden = true; document.body.style.overflow = ''; if (window.__aoFechar) { window.__aoFechar(); window.__aoFechar = null; } }
function abrirTarefa(t) { if (!t) return; if (t.kind === 'video') abrirVideo(t); else abrirPdf(t); }
let VEL = parseFloat(localStorage.getItem('pcac_vel') || '1');
let posT = 0;
function guardarPos(v) { const id = v.dataset.pid; if (!id || !isFinite(v.currentTime)) return; ST.pos[id] = { s: Math.floor(v.currentTime), t: Date.now() }; salvar(); }
async function abrirVideo(t) {
  const tok = await garantirToken();
  const iniDef = t.ini || 0, p = ST.pos[t.pid || t.id], inicio = p && p.s >= iniDef && (!t.fim || p.s < t.fim) ? p.s : iniDef;
  if (!tok) {
    abrirModal(t.titulo, `<div class="aviso">Sem login do Google a página usa o player do próprio Drive (sem memória do minuto). Toque em <b>Entrar com Google</b> para ter velocidade e retomada.</div><iframe class="pdf" allow="autoplay; fullscreen" src="https://drive.google.com/file/d/${t.drive}/preview"></iframe><div class="linha" style="margin-top:8px"><button class="ok" id="mFeito">Marcar como concluída</button></div>`);
    $('#mFeito').onclick = () => { marcar(t.id, true); fecharModal(); recalcular(); render(); };
    return;
  }
  abrirModal(t.titulo, `<video id="vid" controls playsinline data-pid="${esc(t.pid || t.id)}"></video>
    <div class="linha vel" style="margin-top:8px"><span class="peq mut">Velocidade</span>${[0.75, 1, 1.25, 1.5, 1.75, 2].map(x => `<button class="sec ${x === VEL ? 'sel' : ''}" data-v="${x}">${x}x</button>`).join('')}<span class="espaco"></span>
    <button class="sec" id="mMenos">−10s</button><button class="sec" id="mMais">+10s</button><button class="ok" id="mFeito">Concluir</button></div>
    <div class="peq mut" id="vInfo" style="margin-top:6px">${t.fim ? `Trecho de hoje: ${fmtSeg(iniDef)} a ${fmtSeg(t.fim)}` : ''}</div>`);
  const v = $('#vid'); let tentou = 0;
  if ('serviceWorker' in navigator) { try { await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 3000))]); } catch { } }
  const carregar = (em) => { const viaSW = !!(navigator.serviceWorker && navigator.serviceWorker.controller); v.src = viaSW ? `${location.pathname.replace(/[^/]*$/, '')}_drive/${t.drive}?t=${encodeURIComponent(TOK)}` : `https://www.googleapis.com/drive/v3/files/${t.drive}?alt=media&access_token=${encodeURIComponent(TOK)}`; v.addEventListener('loadedmetadata', function f() { v.currentTime = em; v.playbackRate = VEL; v.removeEventListener('loadedmetadata', f); v.play().catch(() => { }); }); };
  carregar(inicio);
  v.addEventListener('timeupdate', () => { if (Date.now() - posT > 5000) { posT = Date.now(); guardarPos(v); } if (t.fim && v.currentTime >= t.fim - 1 && !v.dataset.fim) { v.dataset.fim = 1; v.pause(); $('#vInfo').textContent = 'Fim do trecho de hoje. Toque em Concluir.'; } });
  v.addEventListener('ratechange', () => { });
  v.addEventListener('ended', () => { marcar(t.id, true); });
  v.addEventListener('error', async () => {
    if (tentou++ > 0) {
      const cod = v.error ? v.error.code + (v.error.message ? ' · ' + v.error.message : '') : '?'; let diag = '';
      try { const r = await fetch(`https://www.googleapis.com/drive/v3/files/${t.drive}?alt=media`, { headers: { Authorization: 'Bearer ' + TOK, Range: 'bytes=0-1023' } }); diag = 'Drive respondeu ' + r.status; if (!r.ok) { const j = await r.json().catch(() => ({})); diag += ' — ' + ((j.error && (j.error.message || j.error.status)) || ''); } else diag += ' (o arquivo é lido, então o problema é o formato/codec do navegador)'; } catch (e) { diag = 'Falha de rede ao consultar o Drive: ' + e.message; }
      $('#vInfo').innerHTML = `Erro ao carregar o vídeo (código ${cod}). ${esc(diag)}.<br><button class="sec" id="mPrev" style="margin-top:6px">Abrir no player do Drive</button>`;
      $('#mPrev').onclick = () => { v.pause(); v.removeAttribute('src'); v.outerHTML = `<iframe class="pdf" allow="autoplay; fullscreen" src="https://drive.google.com/file/d/${t.drive}/preview"></iframe>`; };
      return;
    }
    const em = v.currentTime || inicio; carregar(em);
  });
  document.querySelectorAll('.vel [data-v]').forEach(b => b.onclick = () => { VEL = parseFloat(b.dataset.v); localStorage.setItem('pcac_vel', VEL); v.playbackRate = VEL; document.querySelectorAll('.vel [data-v]').forEach(x => x.classList.toggle('sel', x === b)); });
  $('#mMenos').onclick = () => v.currentTime = Math.max(0, v.currentTime - 10);
  $('#mMais').onclick = () => v.currentTime += 10;
  $('#mFeito').onclick = () => { guardarPos(v); marcar(t.id, true); fecharModal(); recalcular(); render(); };
  window.__aoFechar = () => { };
}
function abrirPdf(t) {
  abrirModal(t.titulo, `${t.pg ? `<div class="aviso">Vá até as páginas ${t.pg[0]}–${t.pg[1]} deste arquivo.</div>` : ''}<iframe class="pdf" src="https://drive.google.com/file/d/${t.drive}/preview"></iframe><div class="linha" style="margin-top:8px"><button class="ok" id="mFeito">Marcar como concluída</button></div>`);
  $('#mFeito').onclick = () => { marcar(t.id, true); fecharModal(); recalcular(); render(); };
}

/* ---------------- Revisão (repetição espaçada) ---------------- */
const pesoQ = id => (ST.quiz[id] && ST.quiz[id].p) || 1;
function sortear(lista, n, pesoFn) {
  const l = lista.map(x => ({ x, w: Math.max(0.05, pesoFn(x)) })), out = [];
  while (out.length < n && l.length) { const tot = l.reduce((s, y) => s + y.w, 0); let r = Math.random() * tot, i = 0; for (; i < l.length - 1; i++) { r -= l[i].w; if (r <= 0) break; } out.push(l[i].x); l.splice(i, 1); }
  return out;
}
function registrarResposta(q, acertou) {
  const r = ST.quiz[q.id] || { a: 0, e: 0, p: 1 };
  if (acertou) { r.a++; r.p = Math.max(0.25, +(r.p * 0.6).toFixed(3)); } else { r.e++; r.p = Math.min(12, +(r.p * 2 + 1).toFixed(3)); }
  r.t = Date.now(); ST.quiz[q.id] = r; salvar();
}
const pesoCard = c => { const qs = (c.qids || []).map(id => pesoQ(id)); return qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : 1; };
let SESS = null;
function vRevisao(el) {
  if (!BANCO.questoes.length) { el.innerHTML = '<p class="vazio">O banco de questões ainda não foi carregado.</p>'; return; }
  const hojeK = ymd(new Date()), minHoje = (ST.revdia[hojeK] && ST.revdia[hojeK].m) || 0;
  if (!SESS) {
    const temas = [...new Set(BANCO.cards.map(c => c.tema))].sort();
    el.innerHTML = `<div class="card"><h2 style="margin:0 0 6px">Revisão do dia</h2>
      <div class="peq mut">1 hora por dia. Primeiro 5 conteúdos sorteados (o que você mais erra aparece mais), depois um mini simulado de 10 questões sobre eles. Errou: volta mais cedo. Acertou: volta, mas menos.</div>
      <div class="linha" style="margin-top:10px"><select id="selTema" style="background:var(--card2);border:1px solid var(--linha);border-radius:10px;padding:8px"><option value="">Todos os temas</option>${temas.map(t => `<option ${REV_TEMA === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <button id="btnRev">Começar rodada</button><span class="espaco"></span><span class="tag">hoje: ${fmtMin(minHoje)} de 60 min</span></div></div>
      <div class="card"><b>Seu desempenho por tema</b>${tabelaDesempenho()}</div>`;
    $('#btnRev').onclick = () => { iniciarRodada($('#selTema').value || null); };
    return;
  }
  desenharSessao(el);
}
function iniciarRodada(tema) {
  const cards = BANCO.cards.filter(c => !tema || c.tema === tema);
  const esc5 = sortear(cards, 5, pesoCard);
  let ids = [...new Set(esc5.flatMap(c => c.qids || []))];
  let qs = ids.map(id => BANCO.questoes.find(q => q.id === id)).filter(Boolean);
  if (qs.length < 10) { const extra = BANCO.questoes.filter(q => (!tema || q.tema === tema) && !ids.includes(q.id)); qs = qs.concat(sortear(extra, 10 - qs.length, q => pesoQ(q.id))); }
  qs = sortear(qs, 10, q => pesoQ(q.id) + 0.5);
  SESS = { fase: 'cards', cards: esc5, i: 0, qs, qi: 0, resp: [], t0: Date.now(), tema };
  render();
}
function desenharSessao(el) {
  const S = SESS;
  if (S.fase === 'cards') {
    const c = S.cards[S.i];
    el.innerHTML = `<div class="card"><div class="linha"><span class="tag">Conteúdo ${S.i + 1}/${S.cards.length}</span><span class="tag">${esc(c.tema)}</span><span class="espaco"></span><button class="sec" id="sair">Sair</button></div>
      <div class="cardrev"><h3>${esc(c.titulo)}</h3><ul>${c.pontos.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <div class="linha"><button class="ruim" id="rever">Preciso rever</button><button class="ok" id="sei">Entendi</button></div></div>`;
    const prox = (dif) => { if (dif) (c.qids || []).forEach(id => { const r = ST.quiz[id] || { a: 0, e: 0, p: 1 }; r.p = Math.min(12, +(r.p * 1.5 + 0.5).toFixed(3)); r.t = Date.now(); ST.quiz[id] = r; }); salvar(); S.i++; if (S.i >= S.cards.length) S.fase = 'quiz'; render(); };
    $('#rever').onclick = () => prox(true); $('#sei').onclick = () => prox(false); $('#sair').onclick = () => { SESS = null; render(); };
  } else if (S.fase === 'quiz') {
    desenharQuestao(el, S, () => { S.fase = 'fim'; render(); }, 'Mini simulado');
  } else {
    const ac = S.resp.filter(r => r.ok).length, dur = Math.round((Date.now() - S.t0) / 60000);
    const hojeK = ymd(new Date()); const cur = ST.revdia[hojeK] || { m: 0 }; ST.revdia[hojeK] = { m: cur.m + Math.max(1, dur), t: Date.now() }; salvar();
    const total = ST.revdia[hojeK].m;
    if (total >= 60) marcar('rev:' + hojeK, true);
    el.innerHTML = `<div class="card"><h2>Rodada concluída: ${ac}/${S.resp.length}</h2><div class="peq mut">Tempo: ${dur} min · hoje: ${total}/60 min ${total >= 60 ? '✓ revisão do dia concluída' : '— faça mais uma rodada'}</div>
      ${S.resp.filter(r => !r.ok).map(r => `<div class="card"><div class="peq mut">${esc(r.q.tema)} · ${esc(r.q.topico || '')}</div><div>${esc(r.q.enunciado)}</div><div class="expl"><b>Gabarito ${r.q.gab}.</b> ${esc(r.q.explicacao)}</div></div>`).join('') || '<div class="novo">Gabaritou! Essas voltam com menos frequência.</div>'}
      <div class="linha"><button id="outra">Outra rodada</button><button class="sec" id="fim">Voltar</button></div></div>`;
    $('#outra').onclick = () => iniciarRodada(S.tema); $('#fim').onclick = () => { SESS = null; recalcular(); render(); };
  }
}
function desenharQuestao(el, S, aoFim, rotulo) {
  const q = S.qs[S.qi], dado = S.resp[S.qi];
  el.innerHTML = `<div class="card"><div class="linha"><span class="tag">${rotulo} ${S.qi + 1}/${S.qs.length}</span><span class="tag">${esc(q.tema)}</span><span class="espaco"></span>${S.limite ? `<span class="tag" id="cron"></span>` : ''}<button class="sec" id="sair">Sair</button></div>
    <div class="q"><div class="enun">${esc(q.enunciado)}</div>${Object.entries(q.alts).map(([k, v]) => `<button class="alt ${dado ? (k === q.gab ? 'certa' : k === dado.marcou ? 'errada' : '') : ''}" data-alt="${k}" ${dado ? 'disabled' : ''}><b>${k})</b> ${esc(v)}</button>`).join('')}
    ${dado ? `<div class="expl"><b>${dado.ok ? 'Acertou.' : 'Errou.'} Gabarito ${q.gab}.</b> ${esc(q.explicacao)}${q.fonte ? `<div class="peq mut">Base: ${esc(q.fonte)}</div>` : ''}</div><div class="linha" style="margin-top:8px"><button id="prox">${S.qi + 1 < S.qs.length ? 'Próxima' : 'Ver resultado'}</button></div>` : ''}</div></div>`;
  el.querySelectorAll('[data-alt]').forEach(b => b.onclick = () => { const ok = b.dataset.alt === q.gab; S.resp[S.qi] = { q, marcou: b.dataset.alt, ok }; registrarResposta(q, ok); desenharQuestao(el, S, aoFim, rotulo); });
  const px = $('#prox'); if (px) px.onclick = () => { if (S.qi + 1 < S.qs.length) { S.qi++; desenharQuestao(el, S, aoFim, rotulo); } else aoFim(); };
  $('#sair').onclick = () => { if (confirm('Sair desta sessão? As respostas já dadas ficam salvas.')) { SESS = null; SIM = null; render(); } };
}
function tabelaDesempenho() {
  const por = {};
  for (const q of BANCO.questoes) { const r = ST.quiz[q.id]; const x = (por[q.tema] = por[q.tema] || { a: 0, e: 0, n: 0 }); x.n++; if (r) { x.a += r.a; x.e += r.e; } }
  return '<table><tr><th>Tema</th><th>Questões</th><th>Acertos</th><th>Erros</th><th>Aproveit.</th></tr>' + Object.entries(por).sort().map(([t, x]) => `<tr><td>${esc(t)}</td><td>${x.n}</td><td>${x.a}</td><td>${x.e}</td><td>${x.a + x.e ? Math.round(x.a / (x.a + x.e) * 100) + '%' : '—'}</td></tr>`).join('') + '</table>';
}

/* ---------------- Simulado + Redação ---------------- */
const PESO_PROVA = { 'Língua Portuguesa': 6, 'Raciocínio Lógico': 6, 'Informática': 8, 'Realidade do Acre': 4, 'Direito Constitucional': 3, 'Direito Administrativo': 3, 'Direito Penal': 4, 'Direito Processual Penal': 2, 'Legislação Penal Especial': 1, 'Legislação Institucional': 4, 'Contabilidade Geral': 10, 'Estatística': 10, 'Arquivologia': 10, 'TI e Segurança da Informação': 10, 'Análise de Dados': 10, 'Noções de Administração': 10 };
let SIM = null, REDT = 0;
function vSimulado(el) {
  if (SIM && SIM.fase === 'fazendo') { desenharQuestao(el, SIM, () => { SIM.fase = 'fim'; finalizarSim(); render(); }, 'Simulado'); iniciarCron(); return; }
  if (SIM && SIM.fase === 'fim') { resultadoSim(el); return; }
  const ultimo = ST.sims.slice(-5).reverse();
  el.innerHTML = `<div class="card"><h2 style="margin:0 0 6px">Simulado</h2><div class="peq mut">Questões de múltipla escolha (A–E) distribuídas como na prova (Específicos pesam mais). Prioriza o que você ainda não viu ou errou. Banco atual: ${BANCO.questoes.length} questões — ele cresce com o tempo.</div>
    <div class="linha" style="margin-top:10px"><select id="nq" style="background:var(--card2);border:1px solid var(--linha);border-radius:10px;padding:8px"><option value="20">20 questões</option><option value="30">30 questões</option><option value="50">50 questões</option><option value="100">100 questões (prova completa)</option></select>
    <button id="iniSim">Começar simulado</button></div></div>
    <div class="card" id="redCard"><h2 style="margin:0 0 6px">Redação (prova discursiva)</h2><div id="redArea"></div></div>
    ${ultimo.length ? `<div class="card"><b>Últimos simulados</b><table><tr><th>Data</th><th>Acertos</th><th>Questões</th></tr>${ultimo.map(s => `<tr><td>${ymd(s.t)}</td><td>${s.ac}</td><td>${s.n}</td></tr>`).join('')}</table></div>` : ''}`;
  $('#iniSim').onclick = () => iniciarSim(parseInt($('#nq').value));
  desenharRedacao($('#redArea'));
  if (QUER_RED) { QUER_RED = false; $('#redCard').scrollIntoView(); }
}
function iniciarSim(n) {
  const porTema = {}; BANCO.questoes.forEach(q => (porTema[q.tema] = porTema[q.tema] || []).push(q));
  const temas = Object.keys(porTema), somaP = temas.reduce((s, t) => s + (PESO_PROVA[t] || 3), 0);
  let qs = [];
  for (const t of temas) { const k = Math.max(1, Math.round(n * (PESO_PROVA[t] || 3) / somaP)); qs = qs.concat(sortear(porTema[t], k, q => { const r = ST.quiz[q.id]; return r ? pesoQ(q.id) : 2; })); }
  qs = sortear(qs, Math.min(n, qs.length), () => 1);
  SIM = { fase: 'fazendo', qs, qi: 0, resp: [], t0: Date.now(), limite: n * 2.4 * 60e3 };
  render();
}
let cronTimer = 0;
function iniciarCron() { clearInterval(cronTimer); const e = $('#cron'); if (!e || !SIM) return; const f = () => { const r = Math.max(0, SIM.limite - (Date.now() - SIM.t0)); const x = $('#cron'); if (!x) { clearInterval(cronTimer); return; } x.textContent = '⏱ ' + fmtSeg(r / 1000); }; f(); cronTimer = setInterval(f, 1000); }
function finalizarSim() { const ac = SIM.resp.filter(r => r && r.ok).length; ST.sims.push({ t: Date.now(), n: SIM.resp.length, ac, por: porTemaResp(SIM.resp) }); salvar(); clearInterval(cronTimer); }
function porTemaResp(resp) { const o = {}; resp.forEach(r => { if (!r) return; const x = (o[r.q.tema] = o[r.q.tema] || [0, 0]); x[1]++; if (r.ok) x[0]++; }); return o; }
function resultadoSim(el) {
  const ac = SIM.resp.filter(r => r && r.ok).length, n = SIM.resp.length, por = porTemaResp(SIM.resp);
  el.innerHTML = `<div class="card"><h2>Resultado: ${ac}/${n} (${Math.round(ac / Math.max(1, n) * 100)}%)</h2><table><tr><th>Tema</th><th>Acertos</th></tr>${Object.entries(por).map(([t, [a, b]]) => `<tr><td>${esc(t)}</td><td>${a}/${b}</td></tr>`).join('')}</table>
    <div class="peq mut" style="margin-top:8px">As erradas já ganharam peso na Revisão e voltam primeiro amanhã.</div><div class="linha" style="margin-top:8px"><button id="novo">Novo simulado</button></div></div>
    ${SIM.resp.filter(r => r && !r.ok).map(r => `<div class="card"><div class="peq mut">${esc(r.q.tema)} · ${esc(r.q.topico || '')}</div><div>${esc(r.q.enunciado)}</div><div class="expl"><b>Você marcou ${r.marcou}. Gabarito ${r.q.gab}.</b> ${esc(r.q.explicacao)}</div></div>`).join('')}`;
  $('#novo').onclick = () => { SIM = null; render(); };
}
function desenharRedacao(el) {
  const tema = (ST.cfg.redTema != null && BANCO.redacoes[ST.cfg.redTema]) ? BANCO.redacoes[ST.cfg.redTema] : null;
  const ultima = ST.reds[ST.reds.length - 1];
  el.innerHTML = `${tema ? `<div class="cardrev"><b>Tema:</b> ${esc(tema.tema)}<div class="peq mut" style="margin-top:6px">${esc(tema.comando)}</div></div>` : '<div class="peq mut">Sorteie um tema para começar.</div>'}
    <div class="linha"><button class="sec" id="sortRed">Sortear tema</button><span class="espaco"></span><span class="tag" id="cronRed">00:00</span><button class="sec" id="iniRed">Iniciar cronômetro (60 min)</button></div>
    <textarea id="txtRed" placeholder="Escreva aqui (20 a 30 linhas)…">${esc((ST.cfg.redRascunho) || '')}</textarea>
    <div class="linha" style="margin-top:8px"><span class="peq mut" id="cont">0 palavras</span><span class="espaco"></span><button class="sec" id="copiarRed">Copiar texto (para o Claude corrigir)</button><button id="salvarRed">Salvar redação</button></div>
    ${ultima ? `<div class="peq mut" style="margin-top:6px">Última redação salva: ${ymd(ultima.t)} — ${esc(ultima.tema)}</div>` : ''}`;
  const tx = $('#txtRed', el), cont = () => { $('#cont', el).textContent = (tx.value.trim() ? tx.value.trim().split(/\s+/).length : 0) + ' palavras'; ST.cfg.redRascunho = tx.value; ST.cfgt = Date.now(); };
  tx.oninput = () => { cont(); clearTimeout(REDT); REDT = setTimeout(salvar, 1500); }; cont();
  $('#sortRed', el).onclick = () => { if (!BANCO.redacoes.length) return; ST.cfg.redTema = Math.floor(Math.random() * BANCO.redacoes.length); ST.cfgt = Date.now(); salvar(); desenharRedacao(el); };
  $('#salvarRed', el).onclick = () => { if (!tx.value.trim()) return; ST.reds.push({ t: Date.now(), tema: tema ? tema.tema : 'livre', texto: tx.value }); ST.cfg.redRascunho = ''; ST.cfgt = Date.now(); salvar(); desenharRedacao(el); };
  $('#copiarRed', el).onclick = async () => { try { await navigator.clipboard.writeText(`Corrija minha redação da prova discursiva da PC-AC (IDECAN).\nTema: ${tema ? tema.tema : 'livre'}\n\n${tx.value}`); $('#copiarRed', el).textContent = 'Copiado ✓'; } catch { tx.select(); } };
  let rt = 0, rtimer; $('#iniRed', el).onclick = () => { clearInterval(rtimer); rt = Date.now(); rtimer = setInterval(() => { const s = (Date.now() - rt) / 1000; const e = $('#cronRed', el); if (!e || !document.body.contains(e)) { clearInterval(rtimer); return; } e.textContent = fmtSeg(s); }, 1000); };
}

/* ---------------- Progresso ---------------- */
function vProgresso(el) {
  const tot = minutosTotal(), fe = minutosFeitos();
  const por = {};
  for (const t of TASKS) { if (t.fase !== 'novo') continue; const x = (por[t.tema] = por[t.tema] || { t: 0, f: 0 }); x.t += t.min; if (feita(t.id)) x.f += t.min; }
  const diasTotal = Math.max(1, Math.round((PLANO.alvo - dia0(CFG.inicio || new Date())) / 864e5)), decor = Math.max(0, Math.round((dia0(new Date()) - dia0(CFG.inicio || new Date())) / 864e5));
  const esperado = Math.min(1, decor / diasTotal), real = fe / Math.max(1, tot);
  const dif = Math.round((real - esperado) * tot / 60);
  const sem = {}; for (const [k, v] of Object.entries(feitosPorDia())) { const d = new Date(k + 'T12:00'); const ini = addDias(d, -((d.getDay() + 6) % 7)); const kk = ymd(ini); sem[kk] = (sem[kk] || 0) + v.reduce((s, x) => s + x.min, 0); }
  el.innerHTML = `<div class="card"><h2 style="margin:0 0 6px">Conteúdo novo: ${Math.round(real * 100)}%</h2><div class="barra"><i style="width:${real * 100}%"></i></div>
    <div class="peq mut" style="margin-top:6px">${fmtMin(fe)} de ${fmtMin(tot)} · ritmo: ${dif >= 0 ? `<b style="color:var(--ok)">${fmtMin(dif * 60)} adiantado</b>` : `<b style="color:var(--warn)">${fmtMin(-dif * 60)} atrasado</b>`} em relação ao plano · o plano se ajusta sozinho</div></div>
    <div class="card"><b>Por tema</b>${Object.entries(por).sort().map(([t, x]) => `<div style="margin:8px 0"><div class="linha"><span>${esc(t)}</span><span class="espaco"></span><span class="peq mut">${Math.round(x.f / x.t * 100)}% · ${fmtMin(x.f)}/${fmtMin(x.t)}</span></div><div class="barra"><i style="width:${x.f / x.t * 100}%"></i></div></div>`).join('')}</div>
    <div class="card"><b>Horas estudadas por semana (tarefas marcadas)</b>${Object.entries(sem).sort().map(([k, m]) => `<div class="sub">semana de ${k.split('-').reverse().slice(0, 2).join('/')}: ${fmtMin(m)}</div>`).join('') || '<div class="sub">—</div>'}</div>
    <div class="card"><b>Questões</b>${tabelaDesempenho()}</div>
    <div class="card"><b>Configuração</b><div class="linha" style="margin-top:8px"><label class="peq">Parte do tempo para conteúdo novo (resto é fixação)</label>
      <input type="range" id="ritmo" min="40" max="95" value="${Math.round((ST.cfg.ritmo ?? CFG.ritmo ?? 0.75) * 100)}"><span id="ritmoV" class="tag"></span></div>
      <div class="peq mut" style="margin-top:6px">Sincronização: <span id="syncTxt">${TOK ? 'ativa' : 'desligada — entre com o Google para ver o mesmo progresso no celular e no PC'}</span></div></div>`;
  const r = $('#ritmo'), rv = $('#ritmoV'); rv.textContent = r.value + '%';
  r.oninput = () => { rv.textContent = r.value + '%'; }; r.onchange = () => { ST.cfg.ritmo = r.value / 100; ST.cfgt = Date.now(); salvar(); recalcular(); };
}

/* ---------------- Google: login + sincronização (Drive appDataFolder) ---------------- */
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/drive.readonly';
let TOK = null, TOKEXP = 0, tokenClient = null, arquivoId = null, sincronizando = false;
function initGIS() {
  if (!(window.google && google.accounts && google.accounts.oauth2)) { setTimeout(initGIS, 600); return; }
  if (!CFG.clientId) return;
  tokenClient = google.accounts.oauth2.initTokenClient({ client_id: CFG.clientId, scope: SCOPE, callback: () => { } });
  if (localStorage.getItem('pcac_login')) { $('#btnLogin').textContent = 'Reconectar Google'; }
}
function pedirToken(prompt = '') {
  return new Promise(res => {
    if (!tokenClient) { res(null); return; }
    tokenClient.callback = r => { if (r && r.access_token) { TOK = r.access_token; TOKEXP = Date.now() + (r.expires_in - 90) * 1000; localStorage.setItem('pcac_login', '1'); status('on'); res(TOK); } else { status('err'); res(null); } };
    tokenClient.error_callback = () => { status('err'); res(null); };
    try { tokenClient.requestAccessToken({ prompt }); } catch { res(null); }
  });
}
async function garantirToken() { if (TOK && Date.now() < TOKEXP) return TOK; return pedirToken(''); }
function status(s) { const e = $('#syncStatus'); e.className = s; e.title = { on: 'Conectado e sincronizado', err: 'Sem conexão com o Google', work: 'Sincronizando…' }[s] || ''; if (s === 'on') $('#btnLogin').textContent = 'Conectado ✓'; }
async function entrarGoogle() { const t = await pedirToken(''); if (t) { await sincronizar(true); recalcular(); render(); } }
function merge(a, b) {
  const o = vazio();
  for (const k of ['done', 'pos', 'quiz', 'revdia']) for (const src of [a, b]) for (const [id, v] of Object.entries(src[k] || {})) { const c = o[k][id]; if (!c || (v.t || 0) > (c.t || 0)) o[k][id] = v; }
  for (const k of ['sims', 'reds']) { const m = new Map(); [...(a[k] || []), ...(b[k] || [])].forEach(x => m.set(x.t, x)); o[k] = [...m.values()].sort((x, y) => x.t - y.t); }
  const nova = (a.cfgt || 0) >= (b.cfgt || 0) ? a : b; o.cfg = nova.cfg || {}; o.cfgt = nova.cfgt || 0; o.t = Math.max(a.t || 0, b.t || 0);
  return o;
}
async function drive(url, opt = {}) { const r = await fetch(url, Object.assign({ headers: { Authorization: 'Bearer ' + TOK } }, opt)); if (!r.ok) throw new Error('drive ' + r.status); return r; }
async function sincronizar(forca) {
  if (sincronizando || !TOK || Date.now() >= TOKEXP) return; sincronizando = true; status('work');
  try {
    if (!arquivoId) { const r = await (await drive(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent("name='progresso.json'")}&fields=files(id)`)).json(); arquivoId = r.files[0] && r.files[0].id; }
    let remoto = vazio();
    if (arquivoId) remoto = Object.assign(vazio(), await (await drive(`https://www.googleapis.com/drive/v3/files/${arquivoId}?alt=media`)).json());
    const m = merge(ST, remoto); const mudouLocal = JSON.stringify(m) !== JSON.stringify(ST);
    ST = m; try { localStorage.setItem(LS, JSON.stringify(ST)); } catch { }
    const corpo = JSON.stringify(ST);
    if (!arquivoId) { const b = '-----pcac'; const body = `--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({ name: 'progresso.json', parents: ['appDataFolder'] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${corpo}\r\n--${b}--`; const r = await (await drive('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'multipart/related; boundary=' + b }, body })).json(); arquivoId = r.id; }
    else await drive(`https://www.googleapis.com/upload/drive/v3/files/${arquivoId}?uploadType=media`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' }, body: corpo });
    status('on'); if (mudouLocal && forca) { recalcular(); if (!SESS && !SIM) render(); }
  } catch (e) { status('err'); } finally { sincronizando = false; }
}

iniciar();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
