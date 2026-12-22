/* site.js — página de links do Barko19 */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ARR = '<span class="arr"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';

/* fundo: vertical no celular, horizontal no computador */
const v = $('bgv'), horiz = innerWidth / innerHeight >= 1;
v.poster = horiz ? 'img/fundo_h.jpg' : 'img/fundo_v.jpg';
v.src = horiz ? 'img/fundo_h.mp4' : 'img/fundo_v.mp4';
v.addEventListener('canplay', () => v.classList.add('ok'), { once: true });
v.play().catch(() => {});
addEventListener('scroll', () => document.documentElement.style.setProperty('--scroll', Math.min(scrollY / (innerHeight * .5), 1).toFixed(3)), { passive: true });

/* som */
if (localStorage.getItem('b19-mudo') === '1') { SFX.mute(true); $('snd').textContent = '🔇'; }
$('snd').onclick = e => { e.stopPropagation(); const m = SFX.mute(); localStorage.setItem('b19-mudo', m ? '1' : '0'); $('snd').textContent = m ? '🔇' : '🔊'; };
addEventListener('pointerdown', () => { $('hint').style.opacity = 0; v.play().catch(() => {}); }, { once: true });
setTimeout(() => $('hint').style.opacity = 0, 6000);

function cartao(it) {
  const T = TIPOS[it.tipo] || TIPOS.link, a = document.createElement('a');
  a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; a.dataset.press = ''; a.dataset.hoverSound = '';
  if (it.tipo === 'livepix') {
    a.className = 'pix';
    a.innerHTML = `<span class="pi">${T.svg}</span><span><div class="n">${esc(it.titulo)}</div><div class="h">${esc(it.sub)}</div></span><span class="go">LivePix</span>`;
    a.addEventListener('click', () => {
      SFX.ding(); MK.burst(a.querySelector('.pi'), { color: '#32bcad', n: 12, r: 52, len: 16 });
      for (let i = 0; i < 7; i++) {
        const h = document.createElement('span'); h.className = 'heart'; h.textContent = '♥'; h.style.left = 30 + Math.random() * 60 + '%'; h.style.top = '60%'; a.append(h);
        h.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'translateY(-30px) scale(1)', offset: .3 },
          { opacity: 0, transform: `translate(${(Math.random() - .5) * 60}px,-90px) scale(.8) rotate(${(Math.random() - .5) * 60}deg)` }],
          { duration: 1100 + Math.random() * 400, delay: i * 60, easing: MK.E.out }).finished.then(() => h.remove());
      }
    });
  } else if (it.tipo === 'video') {
    a.className = 'vid'; const id = ytId(it.url);
    a.innerHTML = `<span class="th">${id ? `<img src="https://img.youtube.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">` : ''}<i>${T.svg}</i></span><span><div class="k">${esc(it.sub || 'Vídeo novo')}</div><div class="n">${esc(it.titulo)}</div></span>`;
    a.addEventListener('click', () => { MK.burst(a.querySelector('.th i'), { color: '#ff2d2d', n: 10, r: 40, len: 12 }); SFX.whoosh(.25); });
  } else {
    a.className = 'lk'; a.style.setProperty('--c', T.cor);
    a.innerHTML = `<span class="ico">${T.svg}</span><span><div class="n">${esc(it.titulo)}</div><div class="h">${esc(it.sub)}</div></span>${ARR}`;
    a.addEventListener('click', () => { MK.burst(a.querySelector('.ico'), { color: T.cor, n: 10, r: 46, len: 14 }); SFX.whoosh(.25); });
  }
  return a;
}

function impacto() { SFX.thump(); MK.ring($('logo'), { size: 1.6 }); MK.burst($('logo'), { color: '#fff', n: 12, r: 140, len: 28 }); }
$('logo').addEventListener('click', e => { MK.press($('logo'), e); impacto(); });

(async function () {
  let cfg;
  // dados vêm do repositório barko19-links-dados (a API do GitHub entrega na hora; o raw é reserva)
  try { const r = await fetch('https://api.github.com/repos/Barko019/barko19-links-dados/contents/links.json', { headers: { Accept: 'application/vnd.github.raw' }, cache: 'no-cache' }); if (!r.ok) throw 0; cfg = await r.json(); if (!Array.isArray(cfg.itens)) throw 0; }
  catch (e) { try { cfg = await (await fetch('https://raw.githubusercontent.com/Barko019/barko19-links-dados/main/links.json?t=' + Date.now())).json(); } catch (e2) { cfg = { frase: '', itens: [] }; } }
  $('tag').textContent = cfg.frase || '';
  const itens = (cfg.itens || []).filter(i => i.ativo !== false && !REGRAS.bloqueio(i));
  itens.forEach(it => $('links').append(cartao(it)));
  MK.bind();

  // abertura: logo cai com impacto, frase palavra por palavra, cartões em cascata
  const logo = $('logo'); logo.style.opacity = 1;
  await logo.animate([{ transform: 'translateY(-40px) scale(1.6)', filter: 'blur(18px)', opacity: 0 },
    { transform: 'translateY(0) scale(.94,1.04)', filter: 'blur(0)', opacity: 1, offset: .65 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }],
    { duration: 700, easing: MK.E.out, fill: 'both' }).finished;
  impacto();
  if (cfg.frase) await MK.words($('tag'), { gap: 90 });
  const els = [...$('links').children]; els.forEach(e => e.style.opacity = 1);
  await MK.stagger(els, { gap: 85, y: 30 });
  $('foot').style.opacity = 1; MK.in($('foot'), { y: 10, blur: 6 });

  // selo AO VIVO (a Kick libera a consulta para este site)
  if (cfg.kick_ao_vivo && /^[\w-]{2,30}$/.test(cfg.kick_ao_vivo)) fetch('https://kick.com/api/v2/channels/' + encodeURIComponent(cfg.kick_ao_vivo)).then(r => r.json()).then(d => {
    if (d && d.livestream && d.livestream.is_live) { const l = $('live'); l.href = 'https://kick.com/' + cfg.kick_ao_vivo; l.classList.add('on'); MK.in(l, { y: 0, scale: .8, sound: 'pop' }); }
  }).catch(() => {});
})();
