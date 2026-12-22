/* REGRAS DE SEGURANÇA — ficam no código do site (repositório barko019.github.io),
   que a chave do painel NÃO consegue alterar. O painel só edita os dados (barko19-links-dados).
   Mesmo que alguém roube a chave, não consegue trocar o PIX nem mandar visitantes para sites estranhos. */
window.REGRAS = (function () {
  const LIVEPIX_OFICIAL = 'https://livepix.gg/barko19';
  /* domínios aceitos; para liberar um novo, peça para mexer aqui (exige a conta do GitHub, não a chave) */
  const DOMINIOS = ['kick.com', 'twitch.tv', 'youtube.com', 'youtu.be', 'tiktok.com', 'instagram.com', 'discord.gg', 'discord.com',
    'socialclub.rockstargames.com', 'x.com', 'twitter.com', 'threads.net', 'facebook.com', 'steamcommunity.com', 'store.steampowered.com',
    'open.spotify.com', 'whatsapp.com', 'chat.whatsapp.com', 'barko019.github.io'];
  const PALAVRAS_PIX = /pix|doa[cç][aã]o|doe|apoi|livepix|streamelements|tipa|qr ?code|chave/i;

  function host(u) { try { const x = new URL(u); return x.protocol === 'https:' ? x.hostname.replace(/^www\.|^m\./, '') : null; } catch (e) { return null; } }
  function dominioOk(u) { const h = host(u); return !!h && DOMINIOS.some(d => h === d || h.endsWith('.' + d)); }

  /* devolve null se o item pode aparecer, ou o motivo do bloqueio */
  function bloqueio(it) {
    if (!it || typeof it.url !== 'string') return 'sem link';
    if (it.tipo === 'livepix') return it.url.replace(/\/+$/, '').toLowerCase() === LIVEPIX_OFICIAL ? null : 'o LivePix só pode ser ' + LIVEPIX_OFICIAL;
    if (/livepix/i.test(it.url)) return 'link de LivePix diferente do oficial';
    if (!dominioOk(it.url)) return 'site não autorizado (' + (host(it.url) || 'link inválido') + ')';
    if (PALAVRAS_PIX.test((it.titulo || '') + ' ' + (it.sub || ''))) return 'texto falando de PIX/doação fora do cartão oficial do LivePix';
    return null;
  }
  return { LIVEPIX_OFICIAL, DOMINIOS, bloqueio };
})();
