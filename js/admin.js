/* admin.js — painel de links do Barko19 */
/* anti-clickjacking: o painel não abre dentro de outro site */
if (top !== self) { document.documentElement.innerHTML = ''; throw new Error('painel em moldura bloqueado'); }
const REPO = 'Barko019/barko19-links-dados', ARQ = 'links.json', API = `https://api.github.com/repos/${REPO}/contents/${ARQ}`;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let token = localStorage.getItem('b19-token') || sessionStorage.getItem('b19-token') || '', sha = '', cfg = null, sujo = false, aberto = -1;
MK.bind();

function toast(msg, err) { const t = $('toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.animate([{ opacity: 0, transform: 'translate(-50%,-14px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'translate(-50%,0)', filter: 'blur(0)', offset: .12 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .85 }, { opacity: 0, transform: 'translate(-50%,-8px)' }], { duration: err ? 9000 : 3600, easing: 'ease-out', fill: 'both' }); }
function marcar() { sujo = true; $('salvar').disabled = false; $('st').textContent = 'Alterações não salvas.'; }
const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, '')), c => c.charCodeAt(0)));
const b64enc = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(r); };
const gh = (url, opt = {}) => fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', ...(opt.headers || {}) } });

async function carregar() {
  const r = await gh(API + '?t=' + Date.now(), { cache: 'no-store' });
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error('Chave inválida ou sem acesso ao repositório ' + REPO);
  if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
  const j = await r.json(); sha = j.sha; cfg = JSON.parse(b64dec(j.content));
}
async function entrar() {
  try {
    await carregar(); if ($('lembrar').checked) localStorage.setItem('b19-token', token); else sessionStorage.setItem('b19-token', token);
    $('login').hidden = true; $('app').hidden = false; $('bar').hidden = false;
    $('frase').value = cfg.frase || ''; $('kick').value = cfg.kick_ao_vivo || '';
    render(true);
  } catch (e) { localStorage.removeItem('b19-token'); sessionStorage.removeItem('b19-token'); $('login').hidden = false; $('app').hidden = $('bar').hidden = true; if (token) toast(e.message, true); }
}
$('entrar').onclick = () => { token = $('tok').value.trim(); entrar(); };
$('tok').onkeydown = e => { if (e.key === 'Enter') $('entrar').click(); };
$('sair').onclick = () => { localStorage.removeItem('b19-token'); sessionStorage.removeItem('b19-token'); location.reload(); };
$('frase').oninput = e => { cfg.frase = e.target.value; marcar(); };
$('kick').oninput = e => { cfg.kick_ao_vivo = e.target.value.trim(); marcar(); };

const opts = sel => Object.entries(TIPOS).map(([k, t]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${t.nome}</option>`).join('');
function render(entrada) {
  const L = $('list'); L.innerHTML = '';
  cfg.itens.forEach((it, i) => {
    const T = TIPOS[it.tipo] || TIPOS.link, r = document.createElement('div');
    r.className = `row ${it.tipo}${it.ativo === false ? ' off' : ''}${i === aberto ? ' open' : ''}`; r.dataset.i = i;
    r.innerHTML = `<div class="handle" title="Arraste para mudar a ordem">☰</div><div class="ic">${T.svg}</div>
      <div class="sum"><b>${esc(it.titulo) || '(sem título)'}</b><span>${esc(it.url) || 'sem link'}</span></div>
      <div class="acts"><button class="tg${it.ativo === false ? '' : ' on'}" title="Mostrar no site"></button><button class="ib e" title="Editar">✎</button><button class="ib x" title="Apagar">🗑</button></div>
      <div class="ed"><div><label>Tipo</label><select data-k="tipo">${opts(it.tipo)}</select></div><div><label>Título</label><input data-k="titulo" value="${esc(it.titulo)}"></div>
      <div class="full"><label>Link (https://...)</label><input data-k="url" value="${esc(it.url)}"></div>
      <div class="full"><label>${it.tipo === 'video' ? 'Etiqueta (ex.: VÍDEO NOVO)' : 'Linha de baixo'}</label><input data-k="sub" value="${esc(it.sub)}"></div></div>`;
    r.querySelector('.tg').onclick = e => { it.ativo = it.ativo === false; e.currentTarget.classList.toggle('on', it.ativo); r.classList.toggle('off', !it.ativo); SFX.press(); marcar(); };
    r.querySelector('.e').onclick = () => { aberto = aberto === i ? -1 : i; r.classList.toggle('open', aberto === i); SFX.pop(2); document.querySelectorAll('.row').forEach(o => o !== r && o.classList.remove('open')); };
    r.querySelector('.x').onclick = () => { if (!confirm(`Apagar "${it.titulo}"?`)) return; MK.out(r, { dur: 300 }).then(() => { cfg.itens.splice(i, 1); aberto = -1; render(); marcar(); }); SFX.whoosh(.25); };
    r.querySelectorAll('[data-k]').forEach(inp => inp.oninput = inp.onchange = () => {
      it[inp.dataset.k] = inp.value.trim(); marcar();
      if (inp.dataset.k === 'tipo') { aberto = i; if (!it.titulo || Object.values(TIPOS).some(t => t.nome === it.titulo)) it.titulo = TIPOS[it.tipo].nome; render(); }
      else { r.querySelector('.sum b').textContent = it.titulo || '(sem título)'; r.querySelector('.sum span').textContent = it.url || 'sem link'; }
    });
    arrastar(r.querySelector('.handle'), r);
    L.append(r);
  });
  if (entrada) MK.stagger(L.children, { gap: 50, y: 18 });
}

/* arrastar para reordenar (mouse e toque) */
function arrastar(h, row) {
  h.addEventListener('pointerdown', e => {
    e.preventDefault(); h.setPointerCapture(e.pointerId);
    let from = +row.dataset.i, y0 = e.clientY; row.classList.add('drag'); SFX.pop(0);
    const move = ev => {
      row.style.transform = `translateY(${ev.clientY - y0}px) scale(1.02)`;
      const rows = [...$('list').children], me = rows.indexOf(row), b = row.getBoundingClientRect(), mid = b.top + b.height / 2;
      const prev = rows[me - 1], next = rows[me + 1];
      const troca = (o, antes) => { const ob = o.getBoundingClientRect(); antes ? $('list').insertBefore(row, o) : $('list').insertBefore(row, o.nextSibling);
        const nb = row.getBoundingClientRect(); y0 += nb.top - b.top; row.style.transform = `translateY(${ev.clientY - y0}px) scale(1.02)`;
        const ob2 = o.getBoundingClientRect(); o.animate([{ transform: `translateY(${ob.top - ob2.top}px)` }, { transform: 'none' }], { duration: 220, easing: MK.E.out }); SFX.hover(rows.indexOf(o)); };
      if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) troca(prev, true);
      else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) troca(next, false);
    };
    const up = () => {
      h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
      const to = [...$('list').children].indexOf(row);
      row.animate([{ transform: row.style.transform }, { transform: 'none' }], { duration: 260, easing: MK.E.spring }); row.style.transform = ''; row.classList.remove('drag');
      if (to !== from) { const [it] = cfg.itens.splice(from, 1); cfg.itens.splice(to, 0, it); aberto = -1; marcar(); SFX.press(); setTimeout(render, 270); }
    };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
}

$('add').onclick = () => { cfg.itens.push({ tipo: 'link', titulo: '', sub: '', url: 'https://', ativo: true }); aberto = cfg.itens.length - 1; render(); marcar();
  const r = $('list').lastChild; MK.in(r, { sound: 'pop' }); r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.querySelector('[data-k="titulo"]').focus(); };

$('salvar').onclick = async () => {
  const ruim = cfg.itens.find(i => i.ativo !== false && REGRAS.bloqueio(i));
  if (ruim) { toast(`"${ruim.titulo || 'sem título'}" bloqueado: ${REGRAS.bloqueio(ruim)}`, true); SFX.press(); return; }
  $('salvar').disabled = true; $('st').textContent = 'Salvando…';
  const body = JSON.stringify(cfg, null, 2) + '\n';
  try {
    let r = await gh(API, { method: 'PUT', body: JSON.stringify({ message: 'Atualiza links pelo painel', content: b64enc(body), sha }) });
    if (r.status === 409) { const atual = await gh(API + '?t=' + Date.now(), { cache: 'no-store' }).then(x => x.json()); sha = atual.sha;
      r = await gh(API, { method: 'PUT', body: JSON.stringify({ message: 'Atualiza links pelo painel', content: b64enc(body), sha }) }); }
    if (r.status === 403 || r.status === 404) throw new Error('A chave não tem permissão de gravar. No GitHub, edite a chave: repositório barko019.github.io e Contents = Read and write. Depois é só clicar em Salvar de novo.');
    if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
    sha = (await r.json()).content.sha; sujo = false;
    SFX.pop(3); toast('Salvo! Publicando no site…'); $('st').textContent = 'Salvo. Conferindo…';
    aguardarNoAr(JSON.stringify(cfg));
  } catch (e) { $('salvar').disabled = false; $('st').textContent = 'Erro ao salvar.'; toast(e.message, true); }
};
/* confere o links.json público até ele ficar igual ao que foi salvo */
async function aguardarNoAr(alvo) {
  const t0 = Date.now();
  while (Date.now() - t0 < 4 * 60e3) {
    await MK.wait(3000); if (sujo) return;
    try { const no = await (await gh(API + '?t=' + Date.now(), { headers: { Accept: 'application/vnd.github.raw' }, cache: 'no-store' })).json();
      if (JSON.stringify(no) === alvo) { SFX.ding(); MK.burst($('salvar'), { n: 10, r: 60 }); toast('Já está no site! Atualize a página para ver.'); $('st').textContent = 'No ar ✓'; return; } } catch (e) {}
  }
  $('st').textContent = 'Salvo. O GitHub está demorando para publicar; confira o site em alguns minutos.';
}
addEventListener('beforeunload', e => { if (sujo) { e.preventDefault(); e.returnValue = ''; } });

if (token) entrar(); else $('login').hidden = false;
