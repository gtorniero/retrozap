
(()=>{'use strict';const brand='retrozap';const key='btw_meta_subject_'+brand;function currentSubject(){const v=document.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith(key+'='))?.slice(key.length+1);return v&&/^[a-f0-9-]{36}$/.test(v)?v:localStorage.getItem(key)}function subject(){let id=currentSubject();if(!id){id=crypto.randomUUID();localStorage.setItem(key,id);document.cookie=key+'='+id+'; Max-Age=15552000; Secure; SameSite=Lax; Path=/; Domain=.'+brand+'.com.br'}return id;}function context(){try{if(window.RZ_INTERNO)return null;if(localStorage.getItem('btw_capi_choice_v1')!=='yes')return null;let c;if(brand==='retrozap')c={version:1,marketing:localStorage.getItem('rz_marketing_v1')==='sim',at:Date.now()};else c=JSON.parse(localStorage.getItem(brand==='quiddo'?'qd_consent_v1':'sd_consent_v1')||'null');if(c?.marketing!==true||c.version!==1||!Number.isFinite(c.at))return null;const out={version:1,marketing:true,at:c.at,subject:subject()};const click=new URLSearchParams(location.search).get('fbclid');if(click&&/^[A-Za-z0-9_-]{20,200}$/.test(click)&&!document.cookie.split(';').map(x=>x.trim()).some(x=>x.startsWith('_fbc=')&&x.endsWith('.'+click)))document.cookie='_fbc=fb.1.'+Date.now()+'.'+click+'; Max-Age=7776000; Secure; SameSite=Lax; Path=/; Domain=.'+brand+'.com.br';for(const [key,name] of [['fbp','_fbp'],['fbc','_fbc']]){const v=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);if(v&&/^fb\.\d\.\d{10,13}\.[A-Za-z0-9_-]{1,200}$/.test(v))out[key]=v}return out}catch{return null}}function revoke(){let id;try{id=currentSubject()}catch{}if(!id)return;const api=brand==='sportdna'?(window.SPORTDNA_PAYMENTS?.api||'')+'/meta/revoke':'/api/meta/revoke';void fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:id}),keepalive:true}).catch(()=>{});}window.BTWMetaConsent=Object.freeze({context,revoke});window.addEventListener('storage',e=>{if(['rz_marketing_v1','qd_consent_v1','sd_consent_v1',null].includes(e.key)&&!context())revoke()});})();

/* ---------- Aviso de cookies (igual no app e nas páginas de conteúdo) ----------
   Padrão BTW (14/11/2026): uma frase curta + "Saiba mais"; "Aceitar" é o botão principal (cor da marca, à direita,
   foco inicial) e "Recusar" é o secundário, na mesma barra e do mesmo tamanho. Não responder = recusa.
   As chaves rz_cookies, rz_marketing_v1 e btw_capi_choice_v1 e a revogação da Conversions API não mudam. */
function medicaoLigada(){
  try { return localStorage.getItem('rz_cookies') === 'sim' && localStorage.getItem('rz_marketing_v1') === 'sim'; } catch { return false; }
}
// link do rodapé com o estado atual; tocar nele reabre o aviso (revogar é tão fácil quanto aceitar)
function marcaMedicao(){
  const t = 'Cookies: medição ' + (medicaoLigada() ? 'ligada' : 'desligada');
  document.querySelectorAll('[data-ckpref]').forEach(b => { if (b.textContent !== t) b.textContent = t; });
}
function folgaCookies(){
  // o fim da página ganha espaço para o último botão nunca ficar embaixo do aviso (no app, ajustaAcao também sobe a barra fixa)
  const ck = document.querySelector('.cookies');
  const pb = ck && ck.isConnected ? Math.round(ck.getBoundingClientRect().height + 24) + 'px' : '';
  if (document.body.style.paddingBottom !== pb) document.body.style.paddingBottom = pb;
}
function avisoCookies(forcar = false){
  const aberto = document.querySelector('.cookies');
  if (aberto){ if (forcar) try { aberto.querySelector('[data-ck="sim"]').focus(); } catch {} return; }
  try { if (!forcar && localStorage.getItem('btw_capi_choice_v1') && localStorage.getItem('rz_cookies') && localStorage.getItem('rz_marketing_v1')) return; } catch {}
  const antes = document.activeElement, noApp = !!document.querySelector('.app');
  const b = document.createElement('section'); b.className = 'cookies'; b.setAttribute('aria-label', 'Aviso de cookies');
  b.innerHTML = '<p>Usamos cookies do Google e da Meta para medir visitas, anúncios e compras. Sua conversa continua só no seu celular. '
    + (noApp ? '<a href="/privacidade#medicao" target="_blank" rel="noopener">Saiba mais<span class="sr-only"> (abre em outra aba)</span></a>' : '<a href="/privacidade#medicao">Saiba mais</a>')
    + '</p><div class="ck-bts"><button class="ck-bt ck-nao" type="button" data-ck="nao">Recusar</button><button class="ck-bt ck-sim" type="button" data-ck="sim">Aceitar</button></div>';
  b.querySelectorAll('[data-ck]').forEach(bt => bt.onclick = () => {
    const sim = bt.dataset.ck === 'sim';try{localStorage.setItem('btw_capi_choice_v1',sim?'yes':'no')}catch{} if(!sim)window.BTWMetaConsent?.revoke(); try { localStorage.setItem('rz_cookies', bt.dataset.ck); } catch {}
    try { localStorage.setItem('rz_marketing_v1', bt.dataset.ck); window.dispatchEvent(new Event('rz:marketing-consent'));if(sim)window.BTWMetaConsent?.context(); } catch {}
    try { gtag('consent', 'update', {ad_storage: sim ? 'granted' : 'denied', ad_user_data: sim ? 'granted' : 'denied', ad_personalization: sim ? 'granted' : 'denied', analytics_storage: sim ? 'granted' : 'denied'}); } catch {}
    try { window.rzFilaMedicao?.(sim); } catch {} // no app: eventos da tela atual que esperavam a escolha (Aceitar envia, Recusar descarta)
    b.remove(); document.body.classList.remove('has-cookies'); folgaCookies(); marcaMedicao();
    try { if (antes && antes !== document.body && antes.isConnected) antes.focus({preventScroll: true}); } catch {}
  });
  document.body.appendChild(b); document.body.classList.add('has-cookies'); folgaCookies(); // espaço extra para o aviso não cobrir nenhum botão
  try { b.querySelector('[data-ck="sim"]').focus({preventScroll: true}); } catch {}
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ckpref]')) avisoCookies(true); });
addEventListener('resize', folgaCookies);

/* =====================================================================
   CONFIGURAÇÃO — troque só estes valores antes de publicar
   ===================================================================== */
const CONFIG = {
  SITE: 'https://retrozap.com.br',                 // seu domínio
  GA_ID: 'G-R8R1EN0KQN'                          // Google Analytics 4 > Administrador > Fluxos de dados (opcional)
};
const configurado = v => !!v && !/X{4}|^0+$/.test(v);

/* ---------- Analytics (só contagens, nunca nomes ou mensagens) ---------- */
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
// a tag oficial do Google (gtag js + config) fica no <head>; cada tela nova vira page_view sozinha (medição otimizada: mudanças no histórico)
// Antes da escolha no aviso de cookies, os eventos ficam só na memória desta aba (nada é enviado nem gravado).
// Aceitar envia a fila; Recusar (ou não escolher e sair) descarta tudo. Assim a chegada por link compartilhado
// (chegou_de_compartilhamento, ?de=) e o ob2_entrada contam para quem aceita depois de ver a primeira tela.
const FILA_MEDICAO = [], FILA_MAX = 40;
function evento(nome, params = {}){
  // Sem eventos antes de aceitar; não copiar parâmetros livres nem conteúdo do grupo.
  const exemplo = !!params.exemplo || !!state.sample;
  const p = {};
  if (['amigos','familia','trabalho','comunidade','casal'].includes(params.modo)) p.modo = params.modo;
  if (['image','video'].includes(params.tipo)) p.tipo = params.tipo;
  if (['trofeu','spoiler','resumo','video','convite'].includes(params.origem)) p.origem = params.origem;
  // funil do onboarding (ob2_*): só valores de uma lista fechada, nunca texto livre
  if (['iphone','android'].includes(params.aparelho)) p.aparelho = params.aparelho;
  if (['ok','pouca_conversa','formato_invalido','zip_sem_conversa','nao_abriu','erro_leitura','com_midia'].includes(params.resultado)) p.resultado = params.resultado;
  if (['inicio','ja_tenho','caixa','sem_exportar','problema','nao_achei','arquivo_errado'].includes(params.de)) p.de = params.de;
  if (['sem_exportar','nao_achei'].includes(params.qual)) p.qual = params.qual;
  if (Number.isInteger(params.passo) && params.passo > 0 && params.passo < 10) p.passo = params.passo;
  if (['ate_300','300_3000','mais_3000'].includes(params.faixa_msgs)) p.faixa_msgs = params.faixa_msgs;
  if (['zip','txt','outro'].includes(params.tipo)) p.tipo = params.tipo;
  if (typeof params.recarregou === 'boolean') p.recarregou = params.recarregou;
  if (['video','personagens','livre','destaques','second_group','casal'].includes(params.offer_context)) p.offer_context = params.offer_context;
  if (['pix','card'].includes(params.payment_type)) p.payment_type = params.payment_type;
  if (['invalid_email','network','unavailable','rejected','invalid_response'].includes(params.error_category)) p.error_category = params.error_category;
  if (exemplo) p.exemplo = true;
  if (window.RZ_INTERNO) return; // modo interno (?btw_interno=1): nada de GA4, pixel ou GTM
  let escolha = null; try { escolha = localStorage.getItem('rz_cookies'); } catch {}
  if (escolha == null){ if (FILA_MEDICAO.length < FILA_MAX) FILA_MEDICAO.push([nome, p, exemplo]); return; } // ainda sem escolha: espera na memória
  enviaEvento(nome, p, exemplo);
}
function enviaEvento(nome, p, exemplo){
  let analytics = false, marketing = false;
  try { analytics = localStorage.getItem('rz_cookies') === 'sim'; marketing = localStorage.getItem('rz_marketing_v1') === 'sim'; } catch {}
  if (window.RZ_INTERNO) return;
  // a Meta recebe só o nome do evento (e grupo/casal no Lead); nunca os parâmetros livres
  try { if (window.rzMetaEvent && marketing) window.rzMetaEvent(nome, exemplo, {modo: p.modo}); } catch {}
  try { if (analytics && configurado(CONFIG.GA_ID)){ gtag('event', nome, p); if (GA_ECOMMERCE[nome] && !exemplo) gtag('event', GA_ECOMMERCE[nome], itemPremium(nome)); } } catch {}
  try { if (marketing && window.RZ_GTM && !exemplo) dataLayer.push(Object.assign({event: 'rz_' + nome}, p)); } catch {}
}
// chamado pelo aviso de cookies (consentimento.js) logo depois da escolha: Aceitar envia a fila na ordem, Recusar descarta
window.rzFilaMedicao = aceitou => { const fila = FILA_MEDICAO.splice(0); if (aceitou) for (const [nome, p, exemplo] of fila) try { enviaEvento(nome, p, exemplo); } catch {} };
// eventos recomendados de e-commerce do GA4, disparados junto com os nossos (os nossos continuam iguais)
// preço mostrado na oferta: o que o servidor mandou (window.RZ_PRECO, via /api/cobranca) ou o preço cheio; a compra usa o valor real do servidor
const precoPremium = () => { const p = Number(window.RZ_PRECO); return p > 0 && p < 1000 ? p : 13.99; };
const GA_ECOMMERCE = {view_offer: 'view_item', checkout_attempt: 'begin_checkout', pix_gerado: 'add_payment_info', cartao_aberto: 'add_payment_info'};
function itemPremium(nome){
  const preco = precoPremium(), d = {currency: 'BRL', value: preco, items: [{item_id: 'rz-premium', item_name: 'Retrozap Premium', price: preco, quantity: 1}]};
  if (nome === 'pix_gerado') d.payment_type = 'pix';
  if (nome === 'cartao_aberto') d.payment_type = 'card';
  return d;
}
function compraConfirmada(m){
  if (!m || !/^[a-f0-9]{64}$/.test(m.id) || !Number.isFinite(m.valor) || m.valor <= 0 || m.moeda !== 'BRL' || window.RZ_INTERNO) return;
  try {
    if (localStorage.getItem('rz_cookies') !== 'sim' || localStorage.getItem('rz_venda_' + m.id)) return;
    // Não tentar medir em URL sensível; o servidor só fornece m para venda real aprovada.
    if (!window.rzSafeMeasurementPage?.()) return;
    localStorage.setItem('rz_venda_' + m.id, '1');
    gtag('event', 'purchase', {transaction_id:m.id,value:m.valor,currency:'BRL',items:[{item_id:'rz-premium',item_name:'Retrozap Premium',price:m.valor,quantity:1}],page_title:'Retrozap',page_location:location.origin+location.pathname});
    if (localStorage.getItem('rz_marketing_v1') === 'sim'){
      window.rzMetaPurchase?.(m.valor, m.id); // mesmo event_id da Conversions API (deduplicação)
      // para a conversão do Google Ads no GTM: valor e id irreversível da venda, nada mais
      if (window.RZ_GTM) dataLayer.push({event: 'rz_purchase', value: m.valor, currency: 'BRL', transaction_id: m.id});
    }
  } catch {} // Sem armazenamento, não arriscar duplicar venda.
}

/* ---------- Uma página por tela: cada tela conta como página vista ---------- */
function ir(rota){
  // a página anterior é uma rota do próprio site (sem parâmetros), para o GA não perder a origem da visita
  gtag('set', {page_title:'Retrozap',page_location:location.origin+rota,page_referrer:location.origin+location.pathname});
  if (location.pathname !== rota) history.pushState({rota}, '', rota); // o GA conta a troca de tela como page_view
}
window.addEventListener('popstate', () => {
  if (location.pathname === '/') return inicio();
  voltarPilha();
});

/* ---------- Aviso de cookies: fica em consentimento.js (o mesmo das páginas de conteúdo) ---------- */

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const view = $('#view');
const fmt = n => Number(n).toLocaleString('pt-BR');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIAS = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const MODOS = {
  casal:{n:'Casal',e:'💘',c:'#E8336D'},
  amigos:{n:'Amigos',e:'🍻',c:'#FF4F8B'},
  familia:{n:'Família',e:'🏡',c:'#FF7A59'},
  trabalho:{n:'Trabalho',e:'💼',c:'#2EC4F1'},
  comunidade:{n:'Comunidade',e:'🏘️',c:'#A98BFF'}
};
const state = { arquivo:null, grupo:'', modo:'amigos', how: /Android/i.test(navigator.userAgent) ? 'android' : 'iphone', data:null, awards:[], idx:0, sample:false };
function anchor(){} // sem anúncios
// botão Voltar: pilha das telas visitadas
const PILHA = []; let VOLTANDO = false;
// retomar depois de recarregar a página: a conversa fica só neste aparelho (IndexedDB) e a tela atual na aba (sessionStorage)
const SESS = {
  db(){ return new Promise((ok, no) => { try { const r = indexedDB.open('retrozap', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e){ no(e); } }); },
  async put(k, v){ try { const db = await SESS.db(); await new Promise((ok, no) => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').put(v, k); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); } catch {} },
  async get(k){ try { const db = await SESS.db(); return await new Promise(ok => { const r = db.transaction('s').objectStore('s').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); } catch { return null; } },
  async limpa(){ try { sessionStorage.removeItem('rz_tela'); sessionStorage.removeItem('rz_esc'); } catch {} try { const db = await SESS.db(); db.transaction('s', 'readwrite').objectStore('s').clear(); } catch {} },
  tela(k){ try { if (k) sessionStorage.setItem('rz_tela', k); else sessionStorage.removeItem('rz_tela'); } catch {} }
};
const TELAS_RETOMA = /^(turma|prologo|categorias|premio\d+|todas|resumo|fim|final)$/;
// acessibilidade: a cada tela nova, foco no título principal e título da aba atualizado (leitor de tela anuncia a mudança)
let TELA_ATUAL = null;
function anunciaTela(k){
  if (k === TELA_ATUAL) return; const primeira = TELA_ATUAL === null; TELA_ATUAL = k;
  requestAnimationFrame(() => {
    const v = document.getElementById('view'); if (!v) return;
    escondeEmojis(v);
    const h = v.querySelector('h1') || v.querySelector('h2');
    const nome = (h?.textContent || '').replace(/\s+/g, ' ').trim();
    document.title = k === 'inicio' || !nome ? 'Retrospectiva do grupo de WhatsApp 2026 · Retrozap' : `${nome.slice(0, 60)} · Retrozap`;
    if (primeira || document.querySelector('.patro')) return; // no primeiro carregamento não mexe no foco
    if (h){ if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true}); } else v.focus({preventScroll: true});
  });
}
// emojis não são lidos pelo leitor de tela (atrapalham): cada emoji vira um <span aria-hidden>, e sai de aria-label/alt
const EMO_RX = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|⃣|[\u{1F3FB}-\u{1F3FF}]|‍(?:\p{Extended_Pictographic}|\p{Regional_Indicator})️?)*/gu;
const temEmo = s => { EMO_RX.lastIndex = 0; return EMO_RX.test(s); };
function emoTexto(t){
  const pai = t.parentNode; if (!pai || pai.closest?.('[aria-hidden="true"],script,style,textarea,svg')) return;
  const v = t.nodeValue; if (!v || !temEmo(v)) return;
  // botão ou link que só tem emoji (e sem aria-label) fica como está, senão ficaria sem nome
  const ctl = pai.closest?.('button,a,[role="button"]');
  if (ctl && !ctl.getAttribute('aria-label') && !ctl.textContent.replace(EMO_RX, '').trim()) return;
  const frag = document.createDocumentFragment(); let k = 0; EMO_RX.lastIndex = 0;
  for (const m of v.matchAll(EMO_RX)){
    if (m.index > k) frag.appendChild(document.createTextNode(v.slice(k, m.index)));
    const s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.textContent = m[0]; frag.appendChild(s);
    k = m.index + m[0].length;
  }
  if (k < v.length) frag.appendChild(document.createTextNode(v.slice(k)));
  pai.replaceChild(frag, t);
}
/* ---------- Identidade 2: símbolo, medalhas e ícones próprios no lugar de emoji ----------
   Cada ícone é desenhado em SVG (grade 120, traço grosso arredondado). No site e nos cards
   eles aparecem dentro de uma "figurinha" colorida; no meio de um texto, só o desenho. */
const IC_BR = "'Bricolage Grotesque',sans-serif";
const icCor = c => {  // paleta da casa
  return c ? {ink:'#5E0B2B', acc:'#FF4F8B', bgs:['#FFD6E2','#FFB59A','#FFC9D6','#FFE3D3'], ouro:'#FFC23C'}
           : {ink:'#1A0B2E', acc:'#FFF4E0', bgs:['#FFC23C','#FF4F8B','#2EC4F1','#A98BFF','#FF7A59'], ouro:'#FFC23C'};
};
const icBub = (x, i, f) => `<path d="M${18+x} 28h60a12 12 0 0 1 12 12v28a12 12 0 0 1-12 12H${46+x}l-18 16V80H${18+x}A12 12 0 0 1 ${6+x} 68V40a12 12 0 0 1 12-12z" fill="${f}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>`;
const icHeart = (f, i, s = 1, dx = 0, dy = 0, sw = 6) => `<path transform="translate(${dx} ${dy}) scale(${s})" d="M60 98C30 78 14 62 14 44a22 22 0 0 1 46-8 22 22 0 0 1 46 8c0 18-16 34-46 54z" fill="${f}" stroke="${i}" stroke-width="${sw/s}" stroke-linejoin="round"/>`;
const icT = (txt, x, y, s, f) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${IC_BR}" font-weight="800" font-size="${s}" fill="${f}">${txt}</text>`;
const L = (d, i, w = 8) => `<path d="${d}" stroke="${i}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICONES = {
  // marca: medalha de conversa
  '🏆': {marca: true, g: (i, a, c) => { const f = c ? '#E0245E' : '#FFC23C', d = c ? '#FFF3EC' : '#1A0B2E';
    return `<path d="M30 14h60a8 8 0 0 1 8 8v26a38 38 0 0 1-76 0V22a8 8 0 0 1 8-8z" fill="${f}"/><path d="M22 24H12v14a20 20 0 0 0 16 20M98 24h10v14a20 20 0 0 1-16 20" stroke="${f}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="52" y="84" width="16" height="14" fill="${f}"/><rect x="34" y="98" width="52" height="14" rx="6" fill="${f}"/><circle cx="43" cy="46" r="7" fill="${d}"/><circle cx="60" cy="46" r="7" fill="${d}"/><circle cx="77" cy="46" r="7" fill="${d}"/>`; }},
  '🥇': {medalha: 1}, '🥈': {medalha: 2}, '🥉': {medalha: 3}, '🏅': {medalha: 1},
  '🗣️': {g: (i, a) => `${icBub(0, i, i)}${L('M24 46h46M24 60h30', a)}<path d="M80 8h26a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-4v8l-10-8H80a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z" fill="${a}" stroke="${i}" stroke-width="5" stroke-linejoin="round"/>`},
  '💬': {g: (i, a) => `${icBub(10, i, a)}${L('M34 46h44M34 60h28', i, 7)}`},
  '🎙️': {g: (i, a) => `<rect x="44" y="12" width="32" height="56" rx="16" fill="${i}"/>${L('M51 30h18M51 42h18M51 54h18', a, 5)}${L('M32 52a28 28 0 0 0 56 0', i)}${L('M60 80v16M44 104h32', i)}${L('M98 34q8 12 0 26M108 26q14 20 0 42', i, 6)}`},
  '🎤': {g: (i, a) => `<circle cx="74" cy="34" r="22" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M58 50L22 98', i, 12)}${L('M64 40l20-12', i, 4)}`},
  '🎧': {g: (i, a) => `${L('M22 74V60a38 38 0 0 1 76 0v14', i, 9)}<rect x="14" y="66" width="24" height="40" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/><rect x="82" y="66" width="24" height="40" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/>`},
  '🤬': {g: (i, a) => `${icBub(4, i, i)}${icT('#$!@', 54, 67, 34, a)}`},
  '😂': {g: (i, a) => `<path d="M14 46l20 16 26-30 26 30 20-16-8 40H22z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="30" r="5" fill="${i}"/>${icT('KKKK', 60, 112, 26, i)}`},
  '🔥': {g: (i, a) => `<path d="M60 8c8 22 32 30 32 60a32 32 0 0 1-64 0c0-14 8-22 14-30 2 10 6 14 12 16-4-16 0-32 6-46z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><path d="M60 62c4 10 14 14 14 26a14 14 0 0 1-28 0c0-8 6-12 14-26z" fill="${i}"/>`},
  '👻': {g: (i, a) => `<path d="M24 106V54a36 36 0 0 1 72 0v52l-12-10-12 10-12-10-12 10-12-10z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="48" cy="56" rx="6" ry="9" fill="${i}"/><ellipse cx="72" cy="56" rx="6" ry="9" fill="${i}"/><ellipse cx="60" cy="78" rx="6" ry="5" fill="${i}"/>`},
  '🫥': {g: (i, a) => `<circle cx="60" cy="60" r="44" fill="none" stroke="${i}" stroke-width="7" stroke-dasharray="10 12" stroke-linecap="round"/><ellipse cx="46" cy="54" rx="6" ry="9" fill="${i}"/><ellipse cx="74" cy="54" rx="6" ry="9" fill="${i}"/>${L('M46 82h28', i, 6)}`},
  '💌': {g: (i, a) => `${icHeart(a, i, .9, 6, 0)}<path d="M38 74v18a6 6 0 0 0 12 0V80M76 76v24a6 6 0 0 0 12 0V70" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>`},
  '🗑️': {g: (i, a) => `${L('M24 30h72M48 30v-8h24v8', i)}<path d="M32 40h56l-6 66H38z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M50 56v34M70 56v34', i, 6)}`},
  '🖼️': {g: (i, a) => `<path d="M20 16h80v58L74 104H20z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><path d="M74 104V74h26" fill="${i}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="46" cy="44" r="6" fill="${i}"/><circle cx="74" cy="44" r="6" fill="${i}"/>${L('M44 62q16 12 32 0', i, 6)}`},
  '🦉': {g: (i, a) => `<path d="M24 30l14 10h44l14-10v56a36 36 0 0 1-72 0z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="44" cy="62" r="13" fill="${i}"/><circle cx="76" cy="62" r="13" fill="${i}"/><circle cx="44" cy="62" r="5" fill="${a}"/><circle cx="76" cy="62" r="5" fill="${a}"/><path d="M60 72l-7 10h14z" fill="${i}"/>`},
  '🙅': {g: (i, a) => `<rect x="16" y="22" width="88" height="84" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M16 44h88', i, 6)}${L('M36 12v18M84 12v18', i)}${L('M44 60l32 32M76 60l-32 32', i, 9)}`},
  '🍻': {g: (i, a) => `<path d="M14 36h40v58a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round" transform="rotate(-10 34 70)"/><path d="M66 36h40v58a8 8 0 0 1-8 8H74a8 8 0 0 1-8-8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round" transform="rotate(10 86 70)"/>${L('M20 32q10-12 22 0M72 32q10-12 22 0', i, 6)}`},
  '☀️': {g: (i, a) => `<circle cx="60" cy="60" r="24" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M60 10v14M60 96v14M10 60h14M96 60h14M25 25l10 10M85 85l10 10M25 95l10-10M85 35l10-10', i, 8)}`},
  '🙏': {g: (i, a, c) => c ? `${L('M30 12v100', i)}<path d="M34 18c20-10 34 10 70 0v46c-36 10-50-10-70 0z" fill="#FFFFFF" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${icHeart('#FF4F8B', '#FF4F8B', .28, 52, 26)}`
                                   : `<path d="M58 12c-10 18-26 40-26 62v32h26zM62 12c10 18 26 40 26 62v32H62z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>`},
  '📜': {g: (i, a) => `<path d="M30 14h60v80a12 12 0 0 1-12 12H30a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M34 36h40M34 52h40M34 68h28', i, 6)}<path d="M78 94a12 12 0 0 0 24 0V82H78z" fill="${i}"/>`},
  '🎂': {g: (i, a) => `<rect x="16" y="56" width="88" height="50" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M16 76q11 10 22 0t22 0 22 0 22 0', i, 6)}${L('M40 54V38M60 54V34M80 54V38', i, 7)}<path d="M60 14c6 8 6 14 0 16-6-2-6-8 0-16z" fill="${i}"/>`},
  '📰': {g: (i, a) => `<rect x="14" y="20" width="92" height="80" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/><rect x="26" y="34" width="30" height="26" rx="4" fill="${i}"/>${L('M66 38h28M66 52h28M26 74h68M26 88h50', i, 6)}`},
  '📸': {g: (i, a) => `<rect x="12" y="34" width="96" height="66" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/><path d="M42 34l8-14h20l8 14" fill="${i}"/><circle cx="60" cy="67" r="20" fill="${i}"/><circle cx="60" cy="67" r="9" fill="${a}"/>`},
  '🌙': {g: (i, a) => `<path d="M76 14a46 46 0 1 0 30 70A38 38 0 0 1 76 14z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="88" cy="34" r="5" fill="${i}"/>`},
  '📅': {g: (i, a) => `<rect x="16" y="22" width="88" height="84" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/><path d="M16 36a14 14 0 0 1 14-14h60a14 14 0 0 1 14 14v10H16z" fill="${i}"/>${L('M36 12v18M84 12v18', i)}${icT('31', 60, 94, 38, i)}`},
  '📎': {g: (i, a) => L('M78 34L44 68a10 10 0 0 0 14 14l38-38a18 18 0 0 0-26-26L30 58a26 26 0 0 0 36 36l26-26', i, 9)},
  '📚': {g: (i, a) => `<rect x="14" y="20" width="22" height="86" rx="4" fill="${a}" stroke="${i}" stroke-width="6"/><rect x="40" y="30" width="22" height="76" rx="4" fill="${i}"/><rect x="70" y="18" width="22" height="88" rx="4" fill="${a}" stroke="${i}" stroke-width="6" transform="rotate(12 81 62)"/>`},
  '🤙': {g: (i, a) => `${icBub(4, i, a)}${icT('“bora”', 52, 64, 26, i)}`},
  '🏡': {g: (i, a) => `<path d="M14 58L60 18l46 40v48H14z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><rect x="48" y="72" width="24" height="34" rx="4" fill="${i}"/>${icHeart(i, i, .22, 47, 34, 1)}`},
  '🏘️': {g: (i, a) => `<path d="M8 62l26-24 26 24v42H8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><path d="M60 54l26-26 26 26v50H60z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><rect x="26" y="78" width="16" height="26" fill="${i}"/><rect x="78" y="72" width="16" height="32" fill="${i}"/>`},
  '💼': {g: (i, a) => `<rect x="12" y="38" width="96" height="66" rx="12" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M44 38V28a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v10', i, 7)}${L('M12 64h96', i, 6)}<rect x="52" y="56" width="16" height="16" rx="3" fill="${i}"/>`},
  '🪦': {g: (i, a) => `<path d="M26 104V48a34 34 0 0 1 68 0v56z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M12 106h96', i)}${icT('RIP', 60, 72, 26, i)}`},
  '📋': {g: (i, a) => `<rect x="20" y="18" width="80" height="92" rx="12" fill="${a}" stroke="${i}" stroke-width="6"/><rect x="42" y="10" width="36" height="18" rx="6" fill="${i}"/>${L('M36 50h48M36 66h48M36 82h30', i, 6)}`},
  '🔎': {g: (i, a) => `<circle cx="50" cy="50" r="32" fill="${a}" stroke="${i}" stroke-width="8"/>${L('M74 74l30 30', i, 12)}`},
  '🕵️': {g: (i, a) => `<circle cx="50" cy="50" r="34" fill="${a}" stroke="${i}" stroke-width="7"/>${L('M76 76l30 30', i, 12)}${icT('?', 50, 66, 46, i)}`},
  '🤝': {g: (i, a) => `<path d="M8 56l22-20 30 10 30-10 22 20-30 34H38z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M44 60l18 16M56 54l18 16M68 50l14 12', i, 6)}`},
  '🏷️': {g: (i, a) => `<path d="M14 20h46l48 48-40 40-48-48V20z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="38" cy="44" r="8" fill="${i}"/>`},
  '🔊': {g: (i, a) => `<path d="M14 46h22l30-26v80L36 74H14z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M80 44q10 16 0 32M92 32q20 28 0 56', i, 7)}`},
  '👋': {g: (i, a) => `<path d="M34 104c-14-10-22-30-20-46l6-14a6 6 0 0 1 11 3l-2 16 6-46a7 7 0 0 1 14 1l-2 34 6-44a7 7 0 0 1 14 1l-3 44 8-38a7 7 0 0 1 13 3l-6 40 8-22a6 6 0 0 1 11 4l-8 36c-6 26-26 34-56 24z" fill="${a}" stroke="${i}" stroke-width="5" stroke-linejoin="round"/>`},
  '👀': {g: (i, a) => `<ellipse cx="38" cy="60" rx="24" ry="32" fill="${a}" stroke="${i}" stroke-width="6"/><ellipse cx="82" cy="60" rx="24" ry="32" fill="${a}" stroke="${i}" stroke-width="6"/><circle cx="46" cy="64" r="11" fill="${i}"/><circle cx="90" cy="64" r="11" fill="${i}"/>`},
  '💞': {g: (i, a) => `${icHeart(a, i, .7, -2, 4)}${icHeart(i, i, .55, 50, 40, 1)}`},
  '💕': {g: (i, a) => `${icHeart(a, i, .7, -2, 4)}${icHeart(i, i, .55, 50, 40, 1)}`},
  '❤️': {g: (i, a) => icHeart(a, i, .95, 3, 2)},
  '🫶': {g: (i, a) => icHeart(a, i, .95, 3, 2)},
  '👍': {g: (i, a) => `<path d="M40 104V54l20-38a10 10 0 0 1 16 8l-6 26h30a10 10 0 0 1 10 12l-8 34a10 10 0 0 1-10 8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><rect x="12" y="52" width="22" height="54" rx="6" fill="${i}"/>`},
  '☕': {g: (i, a) => `<path d="M16 44h70v34a26 26 0 0 1-26 26H42a26 26 0 0 1-26-26z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M86 52h6a12 12 0 0 1 0 24h-8', i, 7)}${L('M38 14q8 8 0 16M58 14q8 8 0 16', i, 6)}`},
  '🛟': {g: (i, a) => `<circle cx="60" cy="60" r="44" fill="${a}" stroke="${i}" stroke-width="6"/><circle cx="60" cy="60" r="20" fill="none" stroke="${i}" stroke-width="6"/>${L('M30 30l14 14M90 30L76 44M30 90l14-14M90 90L76 76', i, 12)}`},
  '💘': {g: (i, a) => `${icHeart(a, i, .85, 9, 10)}${L('M12 98L104 26', i, 7)}${L('M104 26l-18 2M104 26l-2 18', i, 7)}${L('M12 98l4-14M12 98l14-4M20 92l4-14M20 92l14-4', i, 5)}`},
  '🥰': {g: (i, a) => `${icHeart(a, i, .8, 12, -4)}${L('M46 76v26l-10 6M74 76v26l10 6', i, 7)}<circle cx="48" cy="40" r="5" fill="${i}"/><circle cx="72" cy="40" r="5" fill="${i}"/>${L('M50 54q10 8 20 0', i, 5)}`},
  '⚡': {g: (i, a) => `<path d="M70 8L24 68h32l-8 44 48-62H64z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>`},
  '🐢': {g: (i, a) => `<path d="M16 80a40 40 0 0 1 80 0z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="104" cy="70" r="12" fill="${i}"/>${L('M26 80v14M50 80v14M70 80v14M88 80v14', i, 8)}${L('M40 56l16-14 16 14M56 42v-6', i, 5)}`},
  '🍕': {g: (i, a) => `<path d="M14 26q46-22 92 0L60 112z" fill="#FFC23C" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M14 26q46-22 92 0', i, 12)}<circle cx="48" cy="44" r="8" fill="${a === '#FFF4E0' ? '#FF4F8B' : a}"/><circle cx="72" cy="52" r="8" fill="${a === '#FFF4E0' ? '#FF4F8B' : a}"/><circle cx="58" cy="74" r="7" fill="${a === '#FFF4E0' ? '#FF4F8B' : a}"/>`},
  '🥺': {g: (i, a) => `<circle cx="60" cy="60" r="44" fill="${a}" stroke="${i}" stroke-width="6"/><circle cx="44" cy="56" r="11" fill="${i}"/><circle cx="76" cy="56" r="11" fill="${i}"/><circle cx="47" cy="52" r="4" fill="${a}"/><circle cx="79" cy="52" r="4" fill="${a}"/>${L('M50 84q10-8 20 0', i, 6)}`},
  '🛋️': {g: (i, a) => `<rect x="20" y="30" width="80" height="40" rx="12" fill="${a}" stroke="${i}" stroke-width="6"/><rect x="8" y="56" width="104" height="34" rx="12" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M20 92v14M100 92v14', i)}`},
  '📨': {g: (i, a) => `<rect x="12" y="28" width="96" height="66" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M14 32l46 36 46-36', i, 6)}`},
  '📈': {g: (i, a) => `<rect x="12" y="12" width="96" height="96" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M26 84l22-24 16 14 30-34', i, 9)}${L('M80 40h14v14', i, 9)}`},
  '🚀': {g: (i, a) => `<path d="M60 8c22 14 30 38 22 66H38C30 46 38 22 60 8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="42" r="10" fill="${i}"/><path d="M38 74l-16 14 4-28M82 74l16 14-4-28" fill="${i}"/><path d="M48 80h24l-12 28z" fill="#FF7A59" stroke="${i}" stroke-width="5" stroke-linejoin="round"/>`},
  '🥁': {g: (i, a) => `<path d="M18 52v34c0 10 19 18 42 18s42-8 42-18V52" fill="${a}" stroke="${i}" stroke-width="6"/><ellipse cx="60" cy="52" rx="42" ry="16" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M30 66l16 30M60 70v34M90 66L74 96', i, 5)}${L('M34 40L12 10M86 40l22-30', i, 7)}`},
  '📲': {g: (i, a) => `<rect x="42" y="10" width="56" height="100" rx="12" fill="${a}" stroke="${i}" stroke-width="6"/>${L('M8 60h34M30 48l12 12-12 12', i, 8)}`},
  '🔒': {g: (i, a) => `${L('M34 52V38a26 26 0 0 1 52 0v14', i, 10)}<rect x="20" y="50" width="80" height="58" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/><circle cx="60" cy="76" r="8" fill="${i}"/><rect x="56" y="78" width="8" height="16" rx="4" fill="${i}"/>`},
  '🎉': {g: (i, a) => `<path d="M14 106l26-70 44 44z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M66 30q10-16 26-8M78 50q18-8 30 6M56 18l4-8M96 34l10-4', i, 6)}`},
  '🎬': {g: (i, a) => `<rect x="12" y="44" width="96" height="62" rx="10" fill="${a}" stroke="${i}" stroke-width="6"/><path d="M12 30l92-16 4 24-92 16z" fill="${i}"/>`},
  '🗓️': {g: (i, a) => `<rect x="16" y="22" width="88" height="84" rx="14" fill="${a}" stroke="${i}" stroke-width="6"/><path d="M16 36a14 14 0 0 1 14-14h60a14 14 0 0 1 14 14v10H16z" fill="${i}"/>${L('M36 12v18M84 12v18', i)}${icT('26', 60, 94, 38, i)}`},
  '🍔': {g: (i, a) => `<path d="M16 54a44 34 0 0 1 88 0z" fill="#FFC23C" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><rect x="12" y="62" width="96" height="14" rx="7" fill="${i}"/><path d="M16 84h88v6a14 14 0 0 1-14 14H30a14 14 0 0 1-14-14z" fill="#FFC23C" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>`},
  '🧾': {g: (i, a) => `<path d="M24 10h72v100l-12-8-12 8-12-8-12 8-12-8-12 8z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/>${L('M40 34h40M40 50h40M40 66h24', i, 6)}${icHeart(i, i, .2, 64, 64, 1)}`},
  '✨': {g: (i, a) => `<path d="M48 10l10 34 34 10-34 10-10 34-10-34-34-10 34-10z" fill="${a}" stroke="${i}" stroke-width="6" stroke-linejoin="round"/><path d="M92 70l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="${i}"/>`}
};
// cada ícone com uma cor fixa de figurinha, para não mudar de uma tela para outra
const icNorm = e => String(e || '').replace(/️/g, '');
const IC_KEYS = new Map(Object.keys(ICONES).map(k => [icNorm(k), k]));
const icKey = e => IC_KEYS.get(icNorm(e));
// a taça que fala (símbolo da marca) em qualquer cor
const logoSVG = (f, d) => `<svg viewBox="0 0 120 120" focusable="false"><path d="M30 14h60a8 8 0 0 1 8 8v26a38 38 0 0 1-76 0V22a8 8 0 0 1 8-8z" fill="${f}"/><path d="M22 24H12v14a20 20 0 0 0 16 20M98 24h10v14a20 20 0 0 1-16 20" stroke="${f}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="52" y="84" width="16" height="14" fill="${f}"/><rect x="34" y="98" width="52" height="14" rx="6" fill="${f}"/><circle cx="43" cy="46" r="7" fill="${d}"/><circle cx="60" cy="46" r="7" fill="${d}"/><circle cx="77" cy="46" r="7" fill="${d}"/></svg>`;
function medalhaSVG(n, c){
  const r1 = c ? '#E0245E' : '#FF4F8B', r2 = c ? '#5E0B2B' : '#1A0B2E', ink = r2, met = {1:'#FFC23C', 2:'#D9D3E4', 3:'#E8925E'}[n];
  return `<path d="M32 4h22l12 36H44zM88 4H66L54 40h22z" fill="${r1}"/><path d="M44 4h10l12 36H56zM76 4H66L54 40h10z" fill="${r2}"/><circle cx="60" cy="76" r="38" fill="${met}" stroke="${ink}" stroke-width="6"/><circle cx="60" cy="76" r="27" fill="none" stroke="${ink}" stroke-width="3" opacity=".35"/>${icT(n, 60, 92, 44, ink)}`;
}
// svg completo de um emoji; figurinha = com o quadrado colorido atrás
function iconeSVG(e, {figurinha = true, casal = (typeof state !== 'undefined' && state.modo === 'casal'), cor} = {}){
  const k = icKey(e); if (!k) return null; const it = ICONES[k], P = icCor(casal);
  if (it.medalha) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${medalhaSVG(it.medalha, casal)}</svg>`;
  if (it.marca) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${it.g(0, 0, casal)}</svg>`;
  const idx = [...k].reduce((s, ch) => s + ch.codePointAt(0), 0) % P.bgs.length;
  if (!figurinha){ const olho = icNorm(k) === icNorm('👀'); // olhos no meio do texto: brancos, com pupila escura (como o emoji)
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 140 140" width="120" height="120">${olho ? it.g('#1A0B2E', '#FFFFFF', casal) : it.g(cor || 'currentColor', casal ? '#FF4F8B' : '#FFC23C', casal)}</svg>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 140 140" width="120" height="120"><rect x="-10" y="-10" width="140" height="140" rx="34" fill="${P.bgs[idx]}"/>${it.g(P.ink, P.acc, casal)}</svg>`;
}
// imagens prontas para o canvas (cards e vídeo); carregadas uma vez por casa
const IC_IMG = new Map();
function icImg(e, casal){
  const k = icKey(e); if (!k) return null; const id = k + (casal ? '|c' : '|g'); let im = IC_IMG.get(id);
  if (!im){ im = new Image(); im.decoding = 'async'; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconeSVG(k, {casal})); IC_IMG.set(id, im); }
  return im.complete && im.naturalWidth ? im : null;
}
function icPreparar(){
  const ps = [];
  for (const k of Object.keys(ICONES)) for (const c of [false, true]){ icImg(k, c); const im = IC_IMG.get(k + (c ? '|c' : '|g')); if (im && !im.complete) ps.push(im.decode().catch(() => {})); }
  return Promise.all(ps);
}
let IC_PRONTO = null;
const prontoArte = () => (IC_PRONTO ||= Promise.all([document.fonts.ready, icPreparar()]));
// no site: troca o emoji por ícone (figurinha nos lugares de destaque, desenho simples no meio do texto)
const IC_DESTAQUE = '.em,.em-g,.res-i,.dest,.ph,.mode,.cat,.award,.tt-logo';
function trocaIcones(raiz){
  if (!raiz || raiz.nodeType !== 1) return;
  const SEL = 'span[aria-hidden="true"],.em,.em-g,.logo>span,.tambor';
  const alvos = raiz.matches?.(SEL) ? [raiz] : [];
  raiz.querySelectorAll(SEL).forEach(x => alvos.push(x));
  for (const el of alvos){
    if (el.dataset.ico || el.children.length) continue;
    const t = (el.textContent || '').trim(); if (!t || !icKey(t)) continue;
    const dest = !!el.closest(IC_DESTAQUE) && !icKey(t).match(/🥇|🥈|🥉|🏅/u);
    const k = icKey(t), it = ICONES[k], bt = it.marca && !el.closest('.logo') && el.closest('button,.btn,a');
    // símbolo dentro de botão: na cor do texto do botão, com os pontinhos na cor do fundo
    let sv = iconeSVG(t, {figurinha: dest || !!it.marca || !!it.medalha});
    if (bt){ const cs = getComputedStyle(bt), bg = cs.backgroundColor; sv = logoSVG('currentColor', bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg) ? bg : 'var(--noite)'); }
    el.dataset.ico = '1'; el.classList.add('ico'); if (dest) el.classList.add('ico-fig');
    el.innerHTML = sv.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  }
}
document.addEventListener('DOMContentLoaded', () => trocaIcones(document.body));
try { prontoArte(); } catch {}
// no canvas: desenha o ícone (ou a medalha) centrado em (cx, cy)
function iconeC(c, e, cx, cy, size){
  const casal = state.modo === 'casal', im = icImg(e, casal); if (!im) return false;
  const k = icKey(e), s = ICONES[k].medalha || ICONES[k].marca ? size*1.25 : size*1.2;
  c.drawImage(im, cx - s/2, cy - s/2, s, s); return true;
}
// assinatura nos cards e no vídeo: símbolo + "retrozap"
function marcaC(c, cx, y, tam, cor){
  c.save(); c.font = `800 ${tam}px "Bricolage Grotesque", sans-serif`; c.textBaseline = 'alphabetic';
  const w = c.measureText('retrozap').width, s = tam*1.15, tot = s + tam*.18 + w, x0 = cx - tot/2;
  const im = icImg('🏆', state.modo === 'casal'); if (im) c.drawImage(im, x0, y - tam*.92, s, s);
  c.fillStyle = cor; c.textAlign = 'left'; c.fillText('retrozap', x0 + s + tam*.18, y); c.restore();
}

function emoAttr(el){ for (const a of ['aria-label', 'alt', 'title']){ const v = el.getAttribute?.(a); if (v && temEmo(v)) el.setAttribute(a, v.replace(EMO_RX, '').replace(/\s{2,}/g, ' ').trim()); } }
function escondeEmojis(raiz){
  if (!raiz) return;
  if (raiz.nodeType === 3){ const pai = raiz.parentNode; emoTexto(raiz); return trocaIcones(pai); }
  if (raiz.nodeType !== 1) return;
  emoAttr(raiz); raiz.querySelectorAll('[aria-label],[alt],[title]').forEach(emoAttr);
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), lista = [];
  while (w.nextNode()) if (temEmo(w.currentNode.nodeValue)) lista.push(w.currentNode);
  lista.forEach(emoTexto);
  trocaIcones(raiz);
}
// o que entra na tela depois (revelações, pop-ups, contagens) também passa pelo filtro
try { new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (!(n.nodeType === 1 && n.getAttribute('aria-hidden') === 'true')) escondeEmojis(n); else trocaIcones(n); }); })
  .observe(document.body, {childList: true, subtree: true}); } catch {}
// pop-ups: enquanto um estiver aberto, o resto da página fica inativo (Tab não sai do pop-up)
new MutationObserver(() => {
  const ab = [...document.body.children].filter(e => e.classList?.contains('patro'));
  const topo = ab[ab.length - 1];
  for (const el of document.body.children){
    if (el.tagName === 'SCRIPT' || el.classList.contains('cookies')) continue;
    if (topo && el !== topo){ if (!el.hasAttribute('data-inert')){ el.setAttribute('data-inert', ''); el.inert = true; } }
    else if (el.hasAttribute('data-inert')){ el.removeAttribute('data-inert'); el.inert = false; }
  }
  if (topo && !topo.dataset.a11y){ topo.dataset.a11y = '1'; escondeEmojis(topo); if (!topo.contains(document.activeElement)) (topo.querySelector('h2,[autofocus],button,input') || topo).focus?.({preventScroll: true}); }
}).observe(document.body, {childList: true});
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const ab = document.querySelectorAll('body > .patro'), topo = ab[ab.length - 1]; if (!topo) return;
  const fs = [...topo.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!fs.length) return; const pri = fs[0], ult = fs[fs.length - 1], at = document.activeElement;
  if (e.shiftKey && (at === pri || !topo.contains(at))){ e.preventDefault(); ult.focus(); }
  else if (!e.shiftKey && (at === ult || !topo.contains(at))){ e.preventDefault(); pri.focus(); }
});
function pilha(f, k){
  anunciaTela(k);
  if (TELAS_RETOMA.test(k)) SESS.tela(k); else if (k === 'inicio' || k === 'comecar') SESS.tela('');
  if (VOLTANDO){ VOLTANDO = false; } else if (!PILHA.length || PILHA[PILHA.length-1].k !== k) PILHA.push({f, k});
  const b = document.getElementById('voltar'); if (b) b.hidden = false;
}
function voltarPilha(){
  PILHA.pop(); const t = PILHA[PILHA.length-1];
  if (!t) return inicio();
  VOLTANDO = true; t.f();
}
function voltar(){ history.back(); } // o navegador volta e o popstate redesenha a tela anterior
const ETAPAS = ['Começo', 'Ato I: conhecendo o grupo', 'Ato II: as categorias', 'Ato III: o final'];
function setSteps(n){ document.querySelectorAll('.steps i').forEach((el,i)=>el.classList.toggle('on', i<=n)); const e = document.getElementById('etapa'); if (e) e.textContent = `Etapa ${n + 1} de 4: ${ETAPAS[n] || ''}`; }
function setModo(m){ state.modo=m; if (m !== 'casal') state.ultimoGrupo = m; document.documentElement.style.setProperty('--modo', MODOS[m].c); document.documentElement.classList.toggle('casal', m === 'casal');
  const lg = document.querySelector('.logo>span'); if (lg && typeof logoSVG === 'function') lg.innerHTML = logoSVG(m === 'casal' ? '#E0245E' : '#FFC23C', m === 'casal' ? '#FFF3EC' : '#1A0B2E'); }

/* ---------- parser do export ---------- */
const STRIP = /[‎‏‪-‮⁦-⁩]/g;
const LINE = /^\[?(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?(?:\s?([ap])\.?\s?m\.?)?\]?\s*(?:-\s)?(.*)$/i;
async function parseChat(text, prog){
  const msgs = [], sys = [], grupo = new Set(); let cur = null, perdidas = 0;
  const linhas = text.replace(/\r/g,'').split('\n');
  let mesPrimeiro = false; // exports com data no formato americano (mês/dia)
  for (const raw of linhas.slice(0, 5000)){ const x = raw.replace(STRIP,'').match(LINE); if (!x) continue; if (+x[1] > 12) break; if (+x[2] > 12){ mesPrimeiro = true; break; } }
  const N = linhas.length, PASSO = 6000;
  for (let q = 0; q < N; q++){
    if (q % PASSO === 0 && q){ prog && prog(q/N, msgs.length); await sleep(0); }
    const raw = linhas[q];
    const l = raw.replace(STRIP,'').replace(/[  ]/g,' ');
    const m = l.match(LINE);
    if (m){
      let [, d, mo, y, h, mi, ap, rest] = m;
      y = +y; if (y < 100) y += 2000; h = +h;
      if (ap){ ap = ap.toLowerCase(); if (ap==='p' && h<12) h += 12; if (ap==='a' && h===12) h = 0; }
      if (mesPrimeiro) [d, mo] = [mo, d];
      const i = rest.indexOf(': '), t = new Date(y, +mo-1, +d, h, +mi);
      if (i < 1 || i > 60){ const ev = sysEvent(rest); if (ev) sys.push({...ev, t}); cur = null; continue; } // aviso do sistema (Android)
      // No iPhone, avisos do sistema vêm assinados por uma pessoa (ou pelo nome do grupo) e começam com um caractere invisível (U+200E).
      // Só a linha do aviso sai da contagem; a pessoa continua no grupo.
      const body = rest.slice(i+2), invisivel = /:\s\u200e/.test(raw);
      if (invisivel && kind(body) === 'text'){ const ev = sysEvent(body); if (ev) sys.push({...ev, t}); cur = null; continue; }
      if (/^(?:missed (?:voice|video|group voice|group video) call|chamada de (?:voz|v[ií]deo) perdida|liga[cç][aã]o (?:de voz |de v[ií]deo )?perdida)/i.test(body.trim())){ cur = null; continue; } // chamada não é mensagem
      cur = { t, a:rest.slice(0,i).replace(/^~\s*/,'').trim(), b:body.replace(/\s*<(?:this message was edited|mensagem editada|esta mensagem foi editada)>\s*$/i, '') };
      msgs.push(cur);
    } else if (/^\[?\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4}/.test(l)) perdidas++;
    else if (cur){ cur.b += '\n' + l.replace(/\s*<(?:this message was edited|mensagem editada|esta mensagem foi editada)>\s*$/i, ''); }
  }
  prog && prog(1, msgs.length);
  // fora da cerimônia: o nome do grupo (avisos do iPhone) e assistentes de IA
  const out = msgs.filter(m => !grupo.has(m.a) && !/^meta ?ai$/i.test(m.a));
  out.sys = sys; out.grupo = [...grupo]; out.perdidas = perdidas;
  return out;
}
const SYSRX = [
  [/^(.{1,60}?) (?:saiu|left)\.?$/i, 'saiu'],
  [/^(.{1,60}?) removed (.{1,80})$/i, 'removido'],
  [/^(.{1,60}?) (?:changed their phone number|changed to \+|changed (?:their|his|her) number)/i, 'numero'],
  [/^(.{1,60}?) (?:added|joined using|created group|created this group|changed the (?:subject|group description|group name|group icon|settings))/i, 'outro'],
  [/messages and calls are end-to-end encrypted|is now an admin|disappearing messages|changed this group's|you joined|security code|pinned a message|deleted this group's icon/i, 'outro'],
  [/^(.{1,60}?) removeu (.{1,80})$/i, 'removido'],
  [/^(.{1,60}?) (?:mudou para um novo número|mudou (?:o|de) número)/i, 'numero'],
  [/^(.{1,60}?) (?:adicionou|entrou usando|criou (?:o )?grupo|mudou (?:o nome|a imagem|a descrição|o assunto|as configura))/i, 'outro'],
  [/criptografia de ponta a ponta|agora é (?:um )?admin|mensagens temporárias|apagou a imagem do grupo|fixou uma mensagem|mudou (?:o ícone|a foto) do grupo|você entrou|foi adicionad[oa]|código de segurança|configurações do grupo/i, 'outro']
];
function sysEvent(text){
  const t = text.trim(); if (t.includes('\n')) return null;
  for (const [rx, type] of SYSRX){ const m = t.match(rx); if (m) return {type, who: (type === 'removido' ? m[2] : (m[1] || '')).replace(/^~\s*/,'').replace(/\.$/,'').trim()}; }
  return null;
}
function kind(b){
  const t = b.toLowerCase();
  if (/\((?:arquivo anexado|file attached)\)|<anexado:|<attached:/.test(t)){ // exports "com mídia"
    if (/\.(?:opus|ogg|m4a|aac|mp3)\b|ptt-|-audio-/.test(t)) return 'audio';
    if (/\.webp\b|-sticker-|stk-/.test(t)) return 'sticker';
    if (/\.(?:jpe?g|png|heic|mp4|mov|gif)\b|-photo-|-video-|img-|vid-/.test(t)) return 'photo';
    return 'media';
  }
  if (/figurinha omitida|sticker omitted/.test(t)) return 'sticker';
  if (/^(?:video note omitted|nota de v[ií]deo omitida|v[ií]deo de visualiza[cç][aã]o [uú]nica|null)$/.test(t.trim())) return 'photo';
  if (/^(?:contact card omitted|cart[aã]o de contato omitido|poll:|enquete:|location:|localiza[cç][aã]o:)/.test(t.trim())) return 'media';
  if (/áudio omitido|audio omitted|áudio ocultado/.test(t)) return 'audio';
  if (/imagem ocultada|imagem omitida|image omitted|vídeo omitido|video omitted|gif omitido|gif omitted/.test(t)) return 'photo';
  if (/<mídia oculta>|<media omitted>|<arquivo de mídia oculto>|<anexado:|documento omitido|document omitted|figurinha omitida|contato omitido|localização:/.test(t)) return 'media';
  if (/mensagem foi apagada|mensagem apagada|apagou esta mensagem|message was deleted|you deleted this message/.test(t)) return 'deleted';
  return 'text';
}
const RX = {
  laugh:/k{3,}|(?:ha){2,}|(?:rs){2,}|(?:he){3,}|(?:hi){2,}|hue(?:hue)+|h[au]{2,}h[au]+|😂|🤣|😆|😹/iu,
  bomdia:/\bbom dia\b|\bbdia\b/i,
  boanoite:/\bboa noite\b|\bboa noitinha\b|\bbnoite\b/i,
  parabens:/parab[ée]ns|feliz anivers/i,
  // carinho no grupo (sem "beijos" de tchau); limites com \p{L} porque \b falha em letra com acento
  amo:/(?<!\p{L})(?:amo (?:muito |demais )?(?:vcs|voc[eê]s|vc|voc[eê]|todos|todas|esse grupo|essa galera|essa turma)|te amo|saudades? de (?:vcs|voc[eê]s|todos)|orgulho de (?:vcs|voc[eê]s|voc[eê]|vc)|voc[eê]s s[aã]o (?:demais|incr[ií]veis|os melhores|as melhores|tudo|foda)|amo esse grupo)(?!\p{L})/iu,
  palavrao:/\b(?:porra|caralho|carai|pqp|merda|foda|fdp|cacete|puta)\w*/gi,
  link:/https?:\/\//i,
  furo:/n[aã]o vou conseguir|n[aã]o vou poder|foi mal|fica pra pr[oó]xima|n[aã]o vai dar|vou furar/i,
  org:/\bbora\b|quem vai|vamos marcar|marcamos|onde vai ser/i,
  mae:/chegou bem|chegaram bem|cuidado|ju[ií]zo|avisa quando chegar|se agasalha/i,
  ok:/^(?:ok|okay|blz|beleza|fechado|show|certo|👍|👌)[.!]*$/i,
  reuniao:/\b(?:call|reuni[aã]o|alinhar|alinhamento|meet|pauta)\b/i,
  salva:/resolvido|pode deixar|t[aá] feito|j[aá] fiz|deixa comigo/i,
  aviso:/\baviso\b|comunicado|aten[cç][aã]o|informo|lembrete|lembrando que|manuten[cç][aã]o/i,
  perdido:/algu[eé]m viu|perdi\b|perdeu|achei|[eé] de algu[eé]m|encontr(ei|ado)/i,
  indica:/algu[eé]m indica|indico|recomendo|indica[cç][aã]o|telefone d[eoa]|contato d[eoa]/i,
  vende:/\bvendo\b|vende-se|desapego|doa[cç][aã]o|\bdoo\b|algu[eé]m quer|troco/i,
  barulho:/barulho|\bobra\b|furadeira|som alto|sil[eê]ncio|latindo|martelo/i,
  boasvindas:/bem[- ]vind/i,
  agradece:/obrigad|gratid[aã]o|valeu|agrade[cç]/i,
  fofoca:/n[aã]o v[aã]o acreditar|fiquei sabendo|ficaram sabendo|babado|fofoca|sabiam que|adivinha quem|contar uma coisa/i,
  teamo:/(?<!\p{L})(?:te amo|te adoro|amo (?:muito |demais )?(?:voc[eê]|vc)|amo demais|te amo demais)(?!\p{L})/iu,
  apelido:/(?<!\p{L})(?:amor|mor|mozão|mozao|bb|beb[eê]|vida|gato|gata|lindo|linda|princesa|nen[eé]m|chuchu|xuxu|vidinha|benzinho)(?!\p{L})/iu,
  desculpa:/desculpa|perd[aã]o|me perdoa|foi mal|sinto muito/i,
  fome:/(?<!\p{L})(?:fome|jantar|janta|almo[cç]o|pizza|ifood|comer|lanche|hamb[uú]rguer|sushi|a[cç]a[ií]|sobremesa|chocolate)(?!\p{L})/iu,
  saudade:/saudade/i
};
const CORACOES = /❤️|❤|💕|💖|💗|💘|💞|💓|😍|🥰|😘|💋|🫶/gu;
const GIRIA = /(?<!\p{L})(mano|mana|véi|vei|vey|slk|mds|vish|vixe|oxe|oxente|eita|tmj|sqn|aff|affs|bagulho|parça|mó|topzera|sextou|partiu|crush|cringe|flopou|flopar|tankar|rolê|miga|migo|amg|trampo|firmeza|suave|demorou|pprt|tlgd|nóis|uai|bah|tchê|massa|arretado|visse|mermão|brabo|braba|zica|zoeira|resenha|lacrou|mitou|bora|de boa|deu ruim|tá ligado|ta ligado|sem condições|pode pá|é nóis)(?!\p{L})/giu;
const GIRIA_NORM = {vei:'véi', vey:'véi', affs:'aff', vixe:'vish', 'ta ligado':'tá ligado', oxente:'oxe'};
let DUR = {}; // duração dos áudios (s), só quando o export vem "com mídia"
const AUDIO_MEDIO = 35; // estimativa por áudio quando o export vem "sem mídia"
const DIAS_LONGO = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
// assuntos leves para descrever cada personagem
const TEMAS = [
  ['comida', /\b(comida|comer|almocar|almoco|jantar|janta|pizza|churrasco|churras|hamburguer|sushi|fome|receita|restaurante|lanche|ifood)\b/],
  ['futebol', /\b(futebol|gol|golaco|timao|mengao|palmeiras|corinthians|flamengo|gremio|vasco|cruzeiro|brasileirao|libertadores|copa do mundo)\b/],
  ['rolê e festa', /\b(role|roles|festa|festinha|balada|show|sextou|aniversario|niver)\b/],
  ['cerveja e drinks', /\b(cerveja|cervejinha|breja|vinho|vinhos|drink|drinks|drinque|cachaca|chopp|chope|caipirinha|bebida|bebidas|beber|bebendo)\b/],
  ['trabalho', /\b(trabalho|trampo|reuniao|chefe|cliente|projeto|escritorio|home office|deadline)\b/],
  ['viagem', /\b(viagem|viajar|praia|ferias|voo|aeroporto|hotel|passagem|passagens|airbnb)\b/],
  ['séries e filmes', /\b(serie|series|filme|filmes|netflix|episodio|temporada|novela|cinema|bbb)\b/],
  ['bichos', /\b(cachorro|cachorra|cachorrinho|gatinho|gatinha|pet|veterinario)\b/],
  ['filhos e família', /\b(filho|filha|filhos|escola|sogra|sogro|vovo|cunhado|cunhada)\b/],
  ['treino', /\b(treino|treinar|academia|corrida|correr|crossfit|pilates|musculacao)\b/],
  ['dinheiro', /\b(dinheiro|boleto|salario|grana|fatura|investimento)\b/],
  ['política', /\b(politica|eleicao|governo|presidente|deputado|lula|bolsonaro|stf)\b/]
];
const STOP = new Set('alguem alguém algum alguma nada coisa coisas quero queria acho achei fazer falar falou mesmo sempre nunca porque pouco assim outra outro outros pessoal galera tava tinha ficar dizer disse sabe olha verdade beleza obrigado obrigada valeu vamo vamos aqui lá depois antes agora ainda hoje amanhã ontem semana todos todas tudo cada dele dela vocês voces nosso nossa minha meu seus suas você voce também tambem então entao sobre entre desde mais menos muito muita bem bom boa dia noite para pela pelo como mais mas que isso esse essa este esta aqui ali tem ter tava estou está esta vou vai vamos com uma umas uns por sim não nao tudo todo toda quando onde quem porque pq muito muita bem também tambem então entao ainda depois agora hoje gente cara mano fazer foi ser sou era você voce vocês voces meu minha seu sua dele dela nos nós eles elas acho sabe aí ai pra pro tá ta já ja kkk mensagem omitida oculta figurinha áudio imagem'.split(' '));

async function analyze(msgs, prog){
  const P = {}, hours = Array(24).fill(0), days = Array(7).fill(0), words = {}, full = {}, emo = {}, porDia = {};
  let palavras = 0, risadas = 0, silencio = 0, silIni = null, audioN = 0, audioSeg = 0, audioMedidos = 0;
  const giria = {}, minSem = new Int32Array(7*1440);
  const get = a => P[a] || (P[a] = {name:a,count:0,text:0,chars:0,sticker:0,audio:0,photo:0,media:0,deleted:0,laugh:0,bomdia:0,boanoite:0,pergunta:0,parabens:0,amo:0,palavrao:0,link:0,furo:0,org:0,mae:0,ok:0,reuniao:0,salva:0,aviso:0,perdido:0,indica:0,vende:0,barulho:0,boasvindas:0,agradece:0,fofoca:0,audioMax:0,night:0,after:0,first:0,revive:0,kill:0,teamo:0,apelido:0,desculpa:0,fome:0,saudade:0,coracao:0,mole:0,respT:0,respN:0,h:Array(24).fill(0),emo:{},words:{},y:{},wd:Array(7).fill(0),rep:{},ini:null,fim:null,giria:{},tema:{},emoD:{},wD:{},wCap:{},_dia:''});
  let prev = null, lastDay = '';
  for (let q = 0; q < msgs.length; q++){
    if (q % 5000 === 0 && q){ prog && prog(q/msgs.length); await sleep(0); }
    const m = msgs[q];
    const p = get(m.a), k = kind(m.b), h = m.t.getHours(), wd = m.t.getDay(), ano = m.t.getFullYear();
    minSem[wd*1440 + h*60 + m.t.getMinutes()]++;
    p.count++; p.h[h]++; p.wd[wd]++; p.y[ano] = (p.y[ano]||0) + 1; hours[h]++; days[wd]++;
    if (!p.ini || m.t < p.ini) p.ini = m.t; if (!p.fim || m.t > p.fim) p.fim = m.t;
    if (prev && prev.a !== m.a && m.t - prev.t < 30*60e3) p.rep[prev.a] = (p.rep[prev.a]||0) + 1;
    if (prev && prev.a !== m.a && m.t - prev.t < 12*3600e3){ p.respT += m.t - prev.t; p.respN++; } // tempo para responder
    if (k !== 'text'){ p[k]++; if (k==='media') p.photo++;
      if (k === 'audio'){ audioN++; const f = m.b.match(/[\w-]+\.(?:opus|ogg|m4a|aac|mp3)/i), seg = f && DUR[f[0]];
        if (seg){ audioSeg += seg; audioMedidos++; if (seg > p.audioMax) p.audioMax = seg; } }
    }
    else {
      const b = m.b.trim(); p.text++; p.chars += b.length; palavras += b.split(/\s+/).length;
      const semLink = b.toLowerCase().replace(/(?:https?:\/\/|www\.)\S+|\S+\.(?:com|br|net|org|ly|me|app|gl)\b\S*/g, ' '); // links não viram "jeito de falar"
      if (RX.laugh.test(b)) p.laugh++;
      for (const key of ['bomdia','boanoite','parabens','amo','link','furo','org','mae','reuniao','salva','aviso','perdido','indica','vende','barulho','boasvindas','agradece','fofoca','teamo','apelido','desculpa','fome','saudade']) if (RX[key].test(b)) p[key]++;
      p.coracao += (b.match(CORACOES) || []).length;
      if (RX.amo.test(b) || /❤️|❤|💕|💖|💗|💞|🥰|😍|🫶/u.test(b)) p.mole++;
      if (RX.ok.test(b)) p.ok++;
      if (/\?[\s\p{Extended_Pictographic}\uFE0F]*$/u.test(b)) p.pergunta++; // mensagem que termina em pergunta
      const pw = b.match(RX.palavrao); if (pw) p.palavrao += pw.length;
      for (const g of semLink.match(GIRIA) || []){ const n = GIRIA_NORM[g] || g; giria[n] = (giria[n]||0) + 1; p.giria[n] = (p.giria[n]||0) + 1; }
      if (b.length > 3){ const bn = b.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''); for (const [k, rx] of TEMAS) if (rx.test(bn)) p.tema[k] = (p.tema[k]||0) + 1; }
      // emoji e palavra contam 1 vez por mensagem e guardam em quantos dias diferentes apareceram (uma lista ✅✅✅ ou um evento não vira hábito)
      const dia0 = m.t.toDateString();
      for (const e of new Set(b.match(/\p{Extended_Pictographic}/gu) || [])){ emo[e] = (emo[e]||0)+1; p.emo[e] = (p.emo[e]||0)+1; const dd = p.emoD[e] || (p.emoD[e] = [0, '']); if (dd[1] !== dia0){ dd[0]++; dd[1] = dia0; } }
      if (!RX.laugh.test(b)){
        const orig = b.replace(/(?:https?:\/\/|www\.)\S+|\S+\.(?:com|br|net|org|ly|me|app|gl)\b\S*/gi, ' ').normalize('NFC'), vistos = new Set();
        for (const x of orig.matchAll(/\p{L}{4,}/gu)){ const w = x[0].toLowerCase(); if (STOP.has(w) || /^(?:https?|www|http)$/.test(w) || vistos.has(w)) continue; vistos.add(w);
          words[w] = (words[w]||0)+1; p.words[w] = (p.words[w]||0)+1;
          const dd = p.wD[w] || (p.wD[w] = [0, '']); if (dd[1] !== dia0){ dd[0]++; dd[1] = dia0; }
          // maiúscula no meio da frase = nome próprio (pessoa, lugar, apelido)
          const antes = orig.slice(0, x.index).trimEnd(); if (antes && !/[.!?…:]$/.test(antes) && x[0][0] !== w[0]) p.wCap[w] = (p.wCap[w]||0)+1; }
        const n = b.toLowerCase().replace(/[!?.]+$/,'');
        if (n.split(/\s+/).length >= 2 && n.length <= 40 && !RX.link.test(n)) full[n] = (full[n]||0)+1;
      }
    }
    if (h < 5) p.night++;
    if (h >= 19 || wd === 0 || wd === 6) p.after++;
    const dk = new Date(+m.t - 5*3600e3).toDateString(); if (dk !== lastDay){ p.first++; lastDay = dk; } // o dia começa às 5h (quem manda boa-noite 0h10 não vira despertador)
    const dia = `${m.t.getFullYear()}-${String(m.t.getMonth()+1).padStart(2,'0')}-${String(m.t.getDate()).padStart(2,'0')}`; porDia[dia] = (porDia[dia]||0) + 1;
    if (prev && m.t - prev.t > silencio){ silencio = m.t - prev.t; silIni = prev.t; }
    // Puxa-Assunto: quem manda a 1ª mensagem depois de 6h+ de silêncio (inclusive de um dia para o outro),
    // fora da madrugada (a partir das 7h), e alguém responde em até 2h (calibrado em 25/10 com grupos reais)
    if (prev && m.t - prev.t >= 6*3600e3 && m.t.getHours() >= 7){
      for (let j = q + 1; j < msgs.length && j <= q + 40 && msgs[j].t - m.t <= 2*3600e3; j++) if (msgs[j].a !== m.a){ p.revive++; break; } }
    if (prev && m.t - prev.t >= 3*3600e3) get(prev.a).kill++;
    prev = m;
  }
  for (const p of Object.values(P)) p.naoTexto = p.audio + p.sticker + p.photo; // áudio + figurinha + foto/vídeo/mídia
  const people = Object.values(P).sort((a,b)=>b.count-a.count);
  // export do Android "sem mídia": o WhatsApp escreve "<Mídia oculta>" para tudo, então não dá para separar áudio, foto e figurinha
  const midiaGen = msgs.reduce((t, m) => t + (/<m[íi]dia oculta>|<media omitted>|<arquivo de m[íi]dia oculto>/i.test(m.b) ? 1 : 0), 0), totAud = people.reduce((t, p) => t + p.audio + p.sticker, 0);
  const semTipo = midiaGen >= 5 && midiaGen > totAud * 3;
  const top = o => Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  return { msgs, people, hours, days, total:msgs.length,
    start:new Date(msgs.reduce((a,m) => Math.min(a, +m.t), Infinity)), end:new Date(msgs.reduce((a,m) => Math.max(a, +m.t), -Infinity)),
    emoji:top(emo), word:top(words), lema:top(full),
    temas: Object.entries(words).sort((a,b) => b[1]-a[1]).slice(0, 3).map(e => e[0]),
    palavras, recorde: top(porDia), silencio, silIni, giria: top(giria), pico: picoSemana(days, minSem),
    semTipo, midiaGen, audioN, audioMedidos, audioSeg: audioMedidos ? audioSeg + (audioN - audioMedidos)*(audioSeg/audioMedidos) : audioN*AUDIO_MEDIO };
}
function picoSemana(days, minSem){
  const wd = days.indexOf(Math.max(...days)); let melhorH = 0, mh = -1;
  for (let h = 0; h < 24; h++){ let s = 0; for (let i = 0; i < 60; i++) s += minSem[wd*1440 + h*60 + i]; if (s > mh){ mh = s; melhorH = h; } }
  let mm = 0; for (let i = 1; i < 60; i++) if (minSem[wd*1440 + melhorH*60 + i] > minSem[wd*1440 + melhorH*60 + mm]) mm = i;
  return {wd, h: melhorH, m: mm, txt: `${DIAS_LONGO[wd]}, às ${String(melhorH).padStart(2,'0')}:${String(mm).padStart(2,'0')}`};
}

/* ---------- prêmios ---------- */
// títulos com (a) são aplicados logo abaixo da lista: for (const a of AW) a.n = gtit(a.n)
const AW = [
 {m:['amigos','familia','trabalho','comunidade'],e:'🗣️',n:'O Tagarela',crit:'Mais mensagens enviadas',k:'count',u:'mensagens',mech:'podio',p:'{w} mandou {v} mensagens. Respira, {w}.'},
 {m:['amigos'],e:'🖼️',n:'Figurinha de Ouro',crit:'Mais figurinhas enviadas',k:'sticker',u:'figurinhas',mech:'palpite',p:'{v} figurinhas. {w} se comunica por hieróglifos modernos.'},
 {m:['amigos'],e:'😂',n:'Rei do Kkkk',crit:'Quem mais ri: % das mensagens com kkk, haha ou rs (quem tem 100+ mensagens)',k:'laugh',pct:true,u:'das mensagens com risada',det:p => `${fmt(p.laugh)} risadas`,mech:'palpite',p:'{v} das mensagens de {w} têm risada. Plateia profissional.'},
 {m:['amigos'],e:'🤬',n:'Boca-Suja',crit:'Palavrões a cada 100 mensagens (quem tem 100+ mensagens)',k:'palavrao',rate:true,u:'a cada 100 mensagens',det:p => `${fmt(p.palavrao)} palavrões no total`,mech:'raspadinha',p:'{v} palavrões a cada 100 mensagens. A mãe de {w} está decepcionada.'},
 {m:['amigos','familia'],e:'🦉',n:'Coruja da Madrugada',crit:'Mais mensagens entre 0h e 5h',k:'night',u:'mensagens de madrugada',mech:'palpite',p:'{v} mensagens entre 0h e 5h. {w}, vai dormir.'},
 {m:['amigos'],e:'🙅',n:'Rei do Furo',crit:'"Não vou conseguir", "foi mal", "fica pra próxima"',k:'furo',u:'desculpas',mech:'palpite',p:'{v} furos registrados em cartório. Nunca foi o trânsito, {w}.'},
 {m:['amigos'],e:'🍻',n:'Organizador do Rolê',crit:'"Bora", "quem vai", "vamos marcar"',k:'org',u:'convocações',mech:'podio',p:'{w} convocou o grupo {v} vezes. Sem essa pessoa, ninguém saía de casa.'},
 {m:['amigos','familia'],e:'🔥',n:'Puxa-Assunto',crit:'Manda a primeira mensagem depois de 6h+ de grupo parado (e alguém responde)',k:'revive',u:'ressurreições',mech:'palpite',p:'{w} ressuscitou o grupo {v} vezes. Desfibrilador humano.'},
 {m:['amigos'],e:'🪦',n:'Mata-Conversa',crit:'Mensagem seguida de 3h+ de silêncio',k:'kill',u:'conversas encerradas',mech:'raspadinha',p:'{v} conversas morreram depois de uma mensagem de {w}. Sem ressentimentos. Ou com.'},
 {m:['amigos'],e:'👻',n:'O Fantasma',crit:'Menos mensagens no grupo',k:'count',low:true,u:'mensagens',mech:'raspadinha',p:'Só {v} mensagens. {w} lê tudo e não fala nada. Respeitamos o mistério.'},
 {m:['amigos'],e:'💌',n:'Coração Mole',crit:'Mensagens de carinho: "amo vocês", "saudade de vocês", "vocês são demais", ❤️ 🥰',k:'mole',min:5,u:'mensagens de carinho',mech:'palpite',p:'{v} mensagens de carinho. Por trás da zoeira, {w} é puro sentimento.'},
 {m:['amigos'],e:'🗑️',n:'Apaga Mensagens',crit:'Mais mensagens apagadas (inclui as de quem exportou)',k:'deleted',u:'mensagens apagadas',mech:'raspadinha',p:'{w} apagou {v} mensagens. O que será que tinha ali?'},
 {m:['amigos','familia'],e:'🎙️',n:'Podcaster do Grupo',crit:'Mais áudios enviados (e a fatia de cada um)',k:'audio',u:'áudios',fatia:true,mech:'podio',p:'{v} áudios, {s} de todos os áudios do grupo. {w} tem episódio novo toda semana.'},
 {m:['amigos','trabalho'],e:'📜',n:'Escritor de Textão',crit:'Maior média de caracteres por mensagem',k:'avg',u:'caracteres por mensagem',mech:'palpite',p:'Média de {v} caracteres por mensagem. {w} escreve como quem manda e-mail.'},
 {m:['familia'],e:'☀️',n:'Tio do Bom Dia',crit:'Mais "bom dia" enviados',k:'bomdia',u:'bons dias',mech:'palpite',p:'{v} bons dias. O sol só nasce depois da mensagem de {w}.'},
 {m:['familia'],e:'🙏',n:'Mãe Coruja',crit:'"Chegou bem?", "cuidado", "juízo"',k:'mae',u:'preocupações',mech:'raspadinha',p:'{v} vezes cuidando de todo mundo. {w} é o GPS da família.'},
 {m:['familia'],e:'🎂',n:'Rei do Parabéns',crit:'Mais "parabéns" e "feliz aniversário"',k:'parabens',u:'parabéns',mech:'podio',p:'{w} nunca esquece um aniversário. {v} parabéns enviados.'},
 {m:['comunidade'],e:'📋',n:'Síndico de Plantão',crit:'Mais avisos, comunicados e lembretes',k:'aviso',u:'avisos',mech:'podio',p:'{v} avisos. {w} é o mural de recados oficial.'},
 {m:['comunidade'],e:'🔎',n:'Achados e Perdidos',crit:'"Alguém viu?", "perdi", "achei"',k:'perdido',u:'buscas',mech:'palpite',p:'{w} procurou ou achou alguma coisa {v} vezes. Detetive da comunidade.'},
 {m:['comunidade'],e:'🤝',n:'Rei da Indicação',crit:'"Alguém indica?", "recomendo", "contato de"',k:'indica',u:'indicações',mech:'podio',p:'{v} indicações. {w} tem o contato de todo mundo.'},
 {m:['comunidade'],e:'🏷️',n:'Classificados do Grupo',crit:'"Vendo", "desapego", "doação"',k:'vende',u:'anúncios',mech:'raspadinha',p:'{v} anúncios. {w} transformou o grupo numa feirinha.'},
 {m:['comunidade'],e:'🔊',n:'Fiscal do Barulho',crit:'"Barulho", "obra", "som alto"',k:'barulho',u:'reclamações de barulho',mech:'palpite',p:'{w} reclamou de barulho {v} vezes. O silêncio agradece.'},
 {m:['comunidade'],e:'👋',n:'Comitê de Boas-Vindas',crit:'Mais "bem-vindo" aos novos membros',k:'boasvindas',u:'boas-vindas',mech:'palpite',p:'{v} boas-vindas. Ninguém entra no grupo sem um abraço de {w}.'},
 {m:['comunidade'],e:'🙏',n:'Mais Agradecido',crit:'"Obrigado", "valeu", "gratidão"',k:'agradece',u:'agradecimentos',mech:'raspadinha',p:'{v} agradecimentos. {w} é a educação em pessoa.'},
 {m:['comunidade'],e:'📰',n:'Repórter da Comunidade',crit:'Mais links e notícias compartilhados',k:'link',u:'links',mech:'palpite',p:'{v} links. {w} é a rádio local da comunidade.'},
 {m:['familia'],e:'📰',n:'Repórter da Família',crit:'Mais links compartilhados',k:'link',u:'links',mech:'palpite',p:'{v} links. {w} é a agência de notícias da família.'},
 {m:['familia'],e:'📸',n:'Fotógrafo Oficial',crit:'Mais fotos e vídeos',k:'photo',u:'fotos e vídeos',mech:'podio',p:'{v} fotos e vídeos. {w} documenta tudo.'},
 {m:['familia','comunidade'],e:'👀',n:'Visualiza e Não Responde',crit:'Menos mensagens no grupo',k:'count',low:true,u:'mensagens',mech:'palpite',p:'Só {v} mensagens. {w} está sempre online, mas nunca aqui.'},
 {m:['familia'],e:'💞',n:'Quem Mais Ama',crit:'"Te amo", "amo vcs", "beijos"',k:'amo',u:'declarações',mech:'podio',p:'{v} declarações. {w} é o abraço do grupo.'},
 {m:['trabalho'],e:'👍',n:'Rei do "Ok"',crit:'Respostas curtas: "ok", "blz", 👍',k:'ok',u:'respostas curtas',mech:'palpite',p:'{v} vezes "ok". {w} é eficiência pura.'},
 {m:['trabalho','familia','comunidade'],e:'☕',n:'Madrugador',crit:'Primeira mensagem do dia mais vezes',k:'first',u:'dias abrindo o grupo',mech:'podio',p:'{w} abriu o grupo em {v} dias. Antes do café, já tinha mandado mensagem.'},
 {m:['trabalho'],e:'🌙',n:'Fora do Expediente',crit:'Mensagens depois das 19h e nos fins de semana',k:'after',u:'mensagens fora do horário',mech:'palpite',p:'{v} mensagens fora do expediente. {w}, desliga o celular.'},
 {m:['trabalho'],e:'📅',n:'Mestre das Reuniões',crit:'"Call", "reunião", "alinhar"',k:'reuniao',u:'convocações',mech:'palpite',p:'{w} falou de reunião {v} vezes. Isso podia ter sido um e-mail.'},
 {m:['trabalho'],e:'🛟',n:'Salva-Vidas',crit:'"Resolvido", "pode deixar", "tá feito"',k:'salva',u:'resgates',mech:'podio',p:'{v} problemas resolvidos. {w} carrega o time nas costas.'},
 {m:['trabalho'],e:'🎙️',n:'Locutor Corporativo',crit:'Mais áudios no grupo do trabalho',k:'audio',u:'áudios',mech:'raspadinha',p:'{v} áudios no grupo do trabalho. Corajoso, {w}.'},
 {m:['amigos','familia','trabalho','comunidade','casal'],e:'📎',n:'Inimigo do Texto',crit:'Mais áudios, figurinhas, fotos e vídeos (tudo que não é texto)',k:'naoTexto',u:'mídias',fatia:true,mech:'podio',p:'{v} mídias, {s} de tudo que não é texto. {w} não digita, {w} se expressa.'},
 {m:['casal'],e:'🗣️',n:'Tagarela do Casal',crit:'Mais mensagens enviadas',k:'count',u:'mensagens',mech:'palpite',p:'{w} mandou {v} mensagens. Quem ama fala. Muito.'},
 {m:['casal'],e:'💘',n:'Mais Romântico',crit:'"Te amo", "te adoro", "meu amor"',k:'teamo',u:'declarações',mech:'raspadinha',p:'{v} declarações de amor. {w} é poesia ambulante.'},
 {m:['casal'],e:'🥰',n:'Coração Ambulante',crit:'Mais emojis de coração ❤️😍🥰',k:'coracao',u:'corações',mech:'palpite',p:'{v} corações enviados. O teclado de {w} só tem emoji apaixonado.'},
 {m:['casal'],e:'☀️',n:'Despertador do Amor',crit:'Quem manda a primeira mensagem do dia',k:'first',u:'dias puxando o papo',mech:'palpite',p:'{w} abriu a conversa em {v} dias. Bom dia com amor é com {w}.'},
 {m:['casal'],e:'⚡',n:'Resposta Relâmpago',crit:'Quem responde mais rápido',k:'resp',low:true,u:'min em média para responder',mech:'raspadinha',p:'{w} responde em {v} min, em média. Celular na mão 24 horas.'},
 {m:['casal'],e:'🐢',n:'Visualiza e Demora',crit:'Quem demora mais para responder',k:'resp',u:'min em média para responder',mech:'palpite',p:'Média de {v} min para responder. {w}, a gente vê o "online".'},
 {m:['casal'],e:'😂',n:'Risada Fácil',crit:'Mais mensagens com risada',k:'laugh',u:'risadas',mech:'palpite',p:'{v} risadas. {w} ri até de piada ruim (principalmente das suas).'},
 {m:['casal'],e:'🍕',n:'Fominha',crit:'Mais papo de comida',k:'fome',u:'mensagens sobre comida',mech:'raspadinha',p:'{v} mensagens sobre comida. Com {w}, todo programa termina em comida.'},
 {m:['casal'],e:'🙏',n:'Pede Desculpas',crit:'"Desculpa", "perdão", "foi mal"',k:'desculpa',u:'pedidos de desculpa',mech:'palpite',p:'{w} pediu desculpas {v} vezes. Quem ama, se desculpa (às vezes).'},
 {m:['casal'],e:'🕵️',n:'Mil Perguntas',crit:'Mais mensagens com pergunta (que terminam em "?")',k:'pergunta',u:'perguntas',mech:'palpite',p:'{v} perguntas. {w} quer saber de tudo, e quer saber agora.'},
 {m:['casal'],e:'🎙️',n:'Podcaster do Casal',crit:'Mais áudios enviados (e a fatia de cada um)',k:'audio',u:'áudios',fatia:true,mech:'podio',p:'{v} áudios. {w} acha que mensagem de texto é coisa do passado.'},
 {m:['casal'],e:'🦉',n:'Coruja do Casal',crit:'Mais mensagens entre 0h e 5h',k:'night',u:'mensagens de madrugada',mech:'palpite',p:'{v} mensagens de madrugada. {w}, vai dormir (e deixa o outro dormir).'},
 {m:['casal'],e:'💬',n:'Apelido Fofo',crit:'"Amor", "bb", "vida", "neném"...',k:'apelido',u:'apelidos carinhosos',mech:'raspadinha',p:'{v} apelidos carinhosos. {w} esqueceu o nome verdadeiro do outro.'},
 {m:['casal'],e:'🥺',n:'Saudade Mode',crit:'Mais "saudade"',k:'saudade',u:'saudades',mech:'palpite',p:'{v} vezes "saudade". {w} sente falta até indo ao mercado.'},
 {m:['casal'],e:'🖼️',n:'Rei da Figurinha',crit:'Mais figurinhas enviadas',k:'sticker',u:'figurinhas',mech:'palpite',p:'{v} figurinhas. A conversa de vocês é um álbum da Copa.'},
 {m:['casal'],e:'📸',n:'Fotógrafo do Casal',crit:'Mais fotos e vídeos',k:'photo',u:'fotos e vídeos',mech:'palpite',p:'{v} fotos e vídeos. {w} registra cada momento.'}
];
for (const a of AW) a.n = gtit(a.n);
// taxas: só concorre quem tem volume (100+ mensagens de texto ou 5% do grupo) e pelo menos 3 ocorrências
let VOL_MIN = 100;
function val(a, p){
  const vol = p.text >= VOL_MIN && p[a.k] >= 3;
  if (a.pct) return vol ? Math.round(p[a.k]/p.text*100) : null;
  if (a.rate) return vol ? Math.round(p[a.k]/p.text*1000)/10 : null;
  if (a.k === 'avg') return p.text >= 20 ? Math.round(p.chars/p.text) : null;
  if (a.k === 'resp') return p.respN >= 10 ? Math.max(1, Math.round(p.respT/p.respN/60000)) : null;
  return p[a.k];
}
// reservas: entram, na ordem, no lugar de categorias que não atingem o mínimo
const RESERVAS = {
  amigos:['Figurinha de Ouro','Coruja da Madrugada','Organizador do Rolê','Rei do Furo'],
  familia:['Coruja da Madrugada','Madrugador'],
  trabalho:['Coruja da Madrugada'],
  comunidade:['Repórter da Comunidade'],
  casal:['Coruja do Casal','Apelido Fofo','Saudade Mode','Rei da Figurinha','Fotógrafo do Casal']
};
// contagem: vencedor com 5+ e o grupo com 10+ no total (taxas e "menos mensagens" têm regras próprias)
const MIN_VENC = 5, MIN_TOTAL = 10;
// grupo pequeno: categorias que podem completar a cerimônia (as que saíram de vez nunca voltam)
const EXTRAS_FORA = new Set(['Mata-Conversa', 'Escritor de Textão', 'Mãe Coruja', 'Síndico de Plantão', 'Achados e Perdidos', 'Classificados do Grupo', 'Inimigo do Texto'].map(gtit));
const EXTRAS_OK = new Set(['Coruja da Madrugada', 'Figurinha de Ouro', 'Organizador do Rolê', 'Rei do Furo', 'Tio do Bom Dia', 'Rei do Parabéns', 'Fotógrafo Oficial', 'Madrugador', 'Rei do "Ok"', 'Mais Agradecido', 'Quem Mais Ama', 'Rei da Indicação'].map(gtit));
const porContagem = a => !a.rate && !a.pct && !a.low && a.k !== 'avg' && a.k !== 'resp';
function buildAwards(d, soLista){
  const list = [];
  // grupo pequeno (até 5 pessoas): mínimos menores e categorias extras, para nunca sair com 1 ou 2 prêmios
  const peq = d.people.length <= 5 && state.modo !== 'casal', minV = peq ? 3 : MIN_VENC, minT = peq ? 5 : MIN_TOTAL;
  VOL_MIN = Math.min(100, Math.max(peq ? 15 : 30, Math.round(d.total*.05))); // 5% do grupo, entre 30 e 100 mensagens (15 no grupo pequeno)
  const corte = +d.end - 182*864e5; // Fantasma: só quem está no grupo há 6+ meses
  const doModo = a => a.m.includes(state.modo);
  for (const a of AW.filter(a => doModo(a) || (peq && !a.m.includes('casal')))){
    if (a.low && d.people.length < 3 && state.modo !== 'casal') continue;
    const ranked = d.people.filter(p => !(a.low && (isFone(p.name) || !p.ini || +p.ini > corte))).map(p => ({name:p.name, v:val(a,p), p})).filter(r => r.v !== null) // número desconhecido nunca é o Fantasma
      .sort((x,y) => a.low ? x.v - y.v : y.v - x.v);
    if (!ranked.length || (!a.low && ranked[0].v <= 0) || (a.min && ranked[0].v < a.min)) continue;
    const total = d.people.reduce((s,p) => s + (a.rate || a.pct || a.k==='avg' ? 0 : p[a.k]), 0);
    if (porContagem(a) && a.k !== 'count' && (ranked[0].v < minV || total < minT)) continue;
    // Fantasma de verdade: no máximo metade da fatia justa (grupo de 4 → até 12,5% das mensagens); senão entra uma reserva
    if (a.low && a.k === 'count' && state.modo !== 'casal' && ranked[0].v / Math.max(1, d.total) > .5 / Math.max(1, d.people.filter(p => p.count > 0).length)) continue;
    // empate técnico: os dois primeiros com o mesmo valor
    // empate técnico: valores iguais ou, em contagem grande (50+), diferença de até 3%
    const empate = ranked[1] && state.modo !== 'casal' && (ranked[1].v === ranked[0].v || (!a.low && !a.rate && !a.pct && ranked[0].v >= 50 && (ranked[0].v - ranked[1].v) / ranked[0].v <= .03));
    const winner = empate ? {...ranked[0], name: `${primeiro(ranked[0].name)} e ${primeiro(ranked[1].name)}`, empate: [ranked[0].name, ranked[1].name]} : ranked[0];
    list.push({...a, ranked, winner, total, empate});
  }
  // cerimônia = as categorias escolhidas para o modo, na ordem; a que não atingiu o mínimo dá lugar a uma reserva
  // Android sem mídia: categorias de áudio e figurinha viram o Inimigo do Texto (o WhatsApp não diz o que é cada mídia)
  const deMidia = n => AW.some(a => a.n === n && (a.k === 'audio' || a.k === 'sticker'));
  const troca = n => d.semTipo && deMidia(n) ? gtit('Inimigo do Texto') : n;
  const tem = n => list.some(a => a.n === n);
  const base = [...new Set(PRINCIPAIS[state.modo].map(gtit).map(troca))];
  const reservas = (RESERVAS[state.modo] || []).map(gtit).map(troca).filter(n => tem(n) && !base.includes(n));
  const escolhidas = base.map(n => tem(n) ? n : reservas.shift()).filter(Boolean);
  const shown = escolhidas.map(n => list.find(a => a.n === n)).filter(Boolean);
  // ainda poucas? completa com outras categorias que tenham vencedor (primeiro as do próprio modo), até 6
  const ALVO = 6;
  if (shown.length < ALVO){
    const ja = new Set(shown.map(a => a.n)), mesmaChave = a => shown.some(s => s.k === a.k && !!s.low === !!a.low);
    const pode = a => doModo(a) ? !EXTRAS_FORA.has(a.n) : EXTRAS_OK.has(a.n);
    const extra = list.filter(a => !ja.has(a.n) && pode(a) && !mesmaChave(a) && !(d.semTipo && (a.k === 'audio' || a.k === 'sticker'))).sort((x, y) => doModo(y) - doModo(x));
    for (const a of extra){ if (shown.length >= ALVO) break; if (mesmaChave(a)) continue; shown.push(a); }
  }
  if (soLista) return shown;
  state.bonus = []; state.bonusShown = true; state.noBonus = false;
  return comHonra(shown, d);
}
function comHonra(lista, d){
  const shown = lista.filter(a => !a.honra);
  const won = new Set(shown.map(a => a.winner.name));
  const rest = d.people.filter(p => !won.has(p.name));
  return shown;
}
const PRINCIPAIS = {
  casal:['Tagarela do Casal','Mais Romântico','Coração Ambulante','Despertador do Amor','Fominha','Pede Desculpas','Mil Perguntas','Podcaster do Casal'],
  amigos:['O Tagarela','Podcaster do Grupo','Boca-Suja','Rei do Kkkk','Puxa-Assunto','O Fantasma','Coração Mole','Apaga Mensagens'],
  familia:['O Tagarela','Tio do Bom Dia','Rei do Parabéns','Repórter da Família','Fotógrafo Oficial','Visualiza e Não Responde','Quem Mais Ama','Puxa-Assunto','Podcaster do Grupo'],
  trabalho:['O Tagarela','Rei do "Ok"','Fora do Expediente','Mestre das Reuniões','Salva-Vidas','Locutor Corporativo','Madrugador'],
  comunidade:['O Tagarela','Rei da Indicação','Fiscal do Barulho','Comitê de Boas-Vindas','Mais Agradecido','Repórter da Comunidade','Visualiza e Não Responde','Madrugador']
};

/* ---------- telas ---------- */
/* ---------- tutorial animado: celular desenhado mostrando como exportar a conversa ---------- */
const VIDEO_EXPORTAR = '/assets/como-exportar-v1';
const TT_BOLHAS = `<div class="tt-chat">
  <div class="tt-b">Bora churras sábado? 🍖</div>
  <div class="tt-b me">Bora! Eu levo o carvão</div>
  <div class="tt-b">Quem leva a picanha? 👀</div>
  <div class="tt-b me">kkkkkk de novo isso</div>
</div>`;
const TT_SITE = (ok, fim) => `<div class="tt-url">🔒 retrozap.com.br</div>
  <div class="tt-site">
    <div class="tt-logo">retrozap 🏆</div>
    ${fim ? `<div class="tt-fim"><div style="font-size:44px">🏆</div><b>Prontos para a premiação!</b></div>`
    : `<div class="tt-drop${ok ? ' ok' : ' alvo'}">${ok ? '✅<span>Conversa do WhatsApp.zip</span>' : '📲<span>Toque para escolher o arquivo</span>'}</div>
       <div class="tt-cta${ok ? ' alvo' : ' off'}">🏆 Fazer a retrospectiva</div>`}
  </div>`;
// modo casal: troca os textos de grupo por textos de conversa a dois
const casalTxt = t => state.modo !== 'casal' ? t : String(t).replace(/Turma do Churras/g, 'Amor 💕').replace(/🍖/g, '💕').replace(/toque para dados do grupo/g, 'toque para dados do contato')
  .replace(/Toque no nome do grupo/g, 'Toque no nome da pessoa').replace(/Grupo · 6 membros/g, 'Contato').replace(/Bora churras sábado\?/g, 'Jantar hoje?').replace(/Bora! Eu levo o carvão/g, 'Bora! Eu escolho o lugar').replace(/Quem leva a picanha\?/g, 'Pizza ou japa?').replace(/kkkkkk de novo isso/g, 'Pizza, óbvio 😂').replace(/No grupo desde/g, 'Na conversa desde').replace(/a média do grupo/g, 'a média do casal')
  .replace(/\bdo grupo\b/g, 'da conversa').replace(/\bo grupo\b/g, 'a conversa').replace(/\bno grupo\b/g, 'na conversa');
const TAGLINE = () => state.modo === 'casal' ? 'Toda história de amor merece um troféu · retrozap.com.br' : 'Todo grupo tem uma história · retrozap.com.br';
const nomePadrao = () => state.modo === 'casal' ? 'Nós dois' : 'Nosso grupo';
const TT_CENAS = {
  android: [
    {p:0, cap:'Toque nos três pontinhos ⋮', x:90, y:6.5, h:`<div class="tt-bar a"><span>←</span><i class="tt-av">🍖</i><b>Turma do Churras</b><span class="tt-r alvo">⋮</span></div>${TT_BOLHAS}`},
    {p:1, cap:'Toque em Mais', x:72, y:41, h:`<div class="tt-bar a"><span>←</span><i class="tt-av">🍖</i><b>Turma do Churras</b><span class="tt-r">⋮</span></div>${TT_BOLHAS}
      <div class="tt-menu"><div>Dados do grupo</div><div>Mídia do grupo</div><div>Pesquisar</div><div>Silenciar</div><div>Papel de parede</div><div class="alvo">Mais ›</div></div>`},
    {p:1, cap:'Toque em Exportar conversa', x:66, y:30.5, h:`<div class="tt-bar a"><span>←</span><i class="tt-av">🍖</i><b>Turma do Churras</b><span class="tt-r">⋮</span></div>${TT_BOLHAS}
      <div class="tt-menu"><div>Denunciar</div><div>Sair do grupo</div><div>Limpar conversa</div><div class="alvo">Exportar conversa</div><div>Adicionar atalho</div></div>`},
    {p:2, cap:'Escolha Sem mídia', x:30, y:57, h:`<div class="tt-bar a"><span>←</span><i class="tt-av">🍖</i><b>Turma do Churras</b><span class="tt-r">⋮</span></div>${TT_BOLHAS}
      <div class="tt-veu"></div><div class="tt-dlg"><b>Exportar conversa</b><p>Incluir mídia deixa o arquivo bem maior.</p><div class="tt-bts"><span class="alvo">SEM MÍDIA</span><span>INCLUIR MÍDIA</span></div></div>`},
    {p:3, cap:'Salve em Arquivos (Downloads)', x:62, y:84, h:`<div class="tt-bar a"><span>←</span><i class="tt-av">🍖</i><b>Turma do Churras</b><span class="tt-r">⋮</span></div>${TT_BOLHAS}
      <div class="tt-veu"></div><div class="tt-sheet"><small>Compartilhar</small><div class="tt-ics"><span><i>☁️</i>Drive</span><span><i>✉️</i>E-mail</span><span class="alvo"><i>📁</i>Arquivos</span><span><i>📶</i>Bluetooth</span></div></div>`},
    {p:4, cap:'No Retrozap, escolha o arquivo', x:50, y:45, h:TT_SITE(false)},
    {p:4, cap:'Pronto! 🎉', h:TT_SITE(true, true), fim:true}
  ],
  iphone: [
    {p:0, cap:'Toque no nome do grupo', x:50, y:7, h:`<div class="tt-bar i"><span>‹</span><b class="alvo">Turma do Churras<small>toque para dados do grupo</small></b><span class="tt-r">📞</span></div>${TT_BOLHAS}`},
    {p:1, cap:'Role até o fim e toque em Exportar conversa', x:50, y:66, w:1400, h:`<div class="tt-bar i"><span>‹</span><b>Dados do grupo</b><span class="tt-r"></span></div>
      <div class="tt-info"><div class="tt-rol"><i class="tt-av g">🍖</i><b>Turma do Churras</b><small>Grupo · 6 membros</small>
      <div class="tt-lst"><div>Mídia, links e docs</div><div>Favoritas</div><div>Silenciar</div><div>Papel de parede</div></div>
      <div class="tt-lst"><div class="alvo az">Exportar conversa</div><div class="az">Limpar conversa</div></div>
      <div class="tt-lst"><div class="vm">Sair do grupo</div></div></div></div>`},
    {p:2, cap:'Escolha Sem mídia', x:50, y:79, h:`<div class="tt-bar i"><span>‹</span><b>Dados do grupo</b><span class="tt-r"></span></div>
      <div class="tt-veu"></div><div class="tt-acs"><div class="tt-ac"><div>Anexar mídia</div><div class="alvo">Sem mídia</div></div><div class="tt-ac"><div><b>Cancelar</b></div></div></div>`},
    {p:3, cap:'Toque em Salvar em Arquivos', x:50, y:86, h:`<div class="tt-bar i"><span>‹</span><b>Dados do grupo</b><span class="tt-r"></span></div>
      <div class="tt-veu"></div><div class="tt-sheet i"><small>Conversa do WhatsApp.zip</small><div class="tt-ics"><span><i>💬</i>Mensagens</span><span><i>✉️</i>Mail</span><span><i>📝</i>Notas</span></div>
      <div class="tt-lst"><div>Copiar</div><div class="alvo">Salvar em Arquivos</div></div></div>`},
    {p:3, cap:'E toque em Salvar', x:86, y:6.5, h:`<div class="tt-bar i"><span class="az">Cancelar</span><b>Arquivos</b><span class="tt-r az alvo" style="font-weight:700">Salvar</span></div>
      <div class="tt-info"><div class="tt-lst"><div>☁️ iCloud Drive</div><div>📱 No meu iPhone</div><div>📥 Downloads ✓</div></div></div>`},
    {p:4, cap:'No Retrozap, escolha o arquivo', x:50, y:45, h:TT_SITE(false)},
    {p:4, cap:'Pronto! 🎉', h:TT_SITE(true, true), fim:true}
  ]
};
let TT_RUN = 0;
const TT_CALMO = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function tutorialHTML(){
  return `<div class="tt" aria-hidden="true">
    <div class="tt-phone"><div class="tt-scr" id="ttScr"></div><i class="tt-dedo" id="ttDedo"></i></div>
    <p class="tt-cap" id="ttCap"></p>
  </div>
  <div class="tt-ctl"><button class="tt-pp" id="ttPP" type="button"></button><button class="tt-pp" id="ttDeNovo" type="button">↺ Ver de novo</button></div>`;
}
function tutorial(how){
  const id = ++TT_RUN, cenas = TT_CENAS[how], scr = $('#ttScr'), dedo = $('#ttDedo'), cap = $('#ttCap'), pp = $('#ttPP'), dn = $('#ttDeNovo');
  const lis = view.querySelectorAll('ol.how li');
  let i = 0, tocando = !TT_CALMO(), tm = null;
  const vivo = () => id === TT_RUN && scr.isConnected;
  const espera = ms => new Promise(r => { tm = setTimeout(r, ms); });
  const pinta = c => {
    scr.innerHTML = casalTxt(c.h); cap.textContent = casalTxt(c.cap);
    lis.forEach((li, k) => li.classList.toggle('on', k === c.p));
    dedo.classList.remove('tap');
    dedo.style.opacity = c.fim ? 0 : 1;
  };
  const botao = () => { pp.textContent = tocando ? '⏸ Pausar animação' : '▶ Ver animação'; pp.setAttribute('aria-pressed', String(!tocando)); };
  async function ciclo(){
    while (vivo() && tocando){
      const c = cenas[i];
      pinta(c);
      if (!c.fim){
        await espera(c.w || 1100); if (!vivo() || !tocando) return;
        { const a = scr.querySelector('.alvo'), ph = scr.parentNode.getBoundingClientRect();
          if (a){ const r = a.getBoundingClientRect(); dedo.style.left = (r.left + r.width/2 - ph.left) + 'px'; dedo.style.top = (r.top + r.height/2 - ph.top) + 'px'; } }
        await espera(800); if (!vivo() || !tocando) return;
        dedo.classList.add('tap'); scr.querySelector('.alvo')?.classList.add('apertou');
        await espera(900);
      } else await espera(3000);
      if (!vivo() || !tocando) return;
      i = (i + 1) % cenas.length;
    }
  }
  pinta(cenas[0]); dedo.style.left = '50%'; dedo.style.top = '92%';
  botao();
  pp.onclick = () => { tocando = !tocando; clearTimeout(tm); botao(); if (tocando) ciclo(); };
  // ver de novo: a espera pendente nunca termina (clearTimeout), então o ciclo antigo para e um novo começa do zero
  dn.onclick = () => { clearTimeout(tm); i = 0; pinta(cenas[0]); dedo.style.left = '50%'; dedo.style.top = '92%'; tocando = true; botao(); tm = setTimeout(() => { if (vivo() && tocando) ciclo(); }, 800); };
  // começa depois de 2 s, para dar tempo de ver a primeira tela
  if (tocando) tm = setTimeout(() => { if (vivo() && tocando) ciclo(); }, 2000);
}
/* ---------- cobrança: 1º grupo grátis; casal grátis até o fim, com o Quadro de troféus grátis (04/12: o resto das imagens, o vídeo, personagens e categoria livre são Premium); depois R$ 13,99 (Pix ou cartão) libera ilimitado neste navegador ---------- */
const TESTE_COBRANCA = /[?&]teste_cobranca=1/.test(location.search);
// ?zerar=1: este navegador volta a ser visitante novo (apaga grupos feitos e código de acesso guardados aqui)
if (/[?&]zerar=1/.test(location.search)) { try { localStorage.removeItem('rz_grupos'); localStorage.removeItem('rz_acesso'); } catch {} }
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
// identidade do grupo: a primeira mensagem (continua igual quando o grupo cresce)
function idGrupo(){
  const r = state.raw || [], m = r.reduce((a, x) => (!a || x.t < a.t) ? x : a, null);
  const s = m ? `${+m.t}|${m.a}` : String(r.length); let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
async function precisaPagar(){
  if (state.sample || lsGet('rz_acesso') || state.modo === 'casal') return false; // casal é grátis até o fim; cobra só as outras mídias (fimTela)
  let grupos = []; try { grupos = JSON.parse(lsGet('rz_grupos') || '[]'); } catch {}
  const id = idGrupo();
  if (grupos.includes(id)) return false;
  let cfg = null;
  try { const r = await fetch('/api/cobranca', {cache: 'no-store'}); if (r.ok) cfg = await r.json(); } catch {}
  const ativa = cfg && cfg.pronto && (cfg.modo === 'ligada' || (cfg.modo === 'teste' && TESTE_COBRANCA));
  if (!ativa || grupos.length === 0){
    if (!grupos.includes(id)){ grupos.push(id); lsSet('rz_grupos', JSON.stringify(grupos.slice(-50))); }
    return false;
  }
  return true;
}
// ambiente de teste (prévia fora do site oficial): alterna Grátis/Premium e simula o Pix
// AdSense: IDs dos blocos (AdSense > Anúncios > Por bloco de anúncios). Vazio = sem anúncio nesse lugar. Premium nunca vê anúncio.
const ANUNCIOS = {inicio: '', categorias: '', intervalo: '', fim: ''};
// ?simular_anuncios=1 mostra caixas de exemplo no lugar dos anúncios (para ver o layout; nada é carregado do Google)
const SIMULA_ANUNCIOS = /[?&]simular_anuncios=1/.test(location.search);
// Anúncio só depois do resultado: nunca no início (landing dos anúncios pagos), nas categorias, no intervalo comercial,
// na oferta ou no pagamento. Para ligar o bloco do fim, basta preencher ANUNCIOS.fim.
const ANUNCIO_PERMITIDO = ['fim'];
function anuncio(onde){
  if (!ANUNCIO_PERMITIDO.includes(onde)) return '';
  const slot = ANUNCIOS[onde];
  const semPremium = !lsGet('rz_acesso') && state.planoTeste !== 'premium'; // grupo de exemplo também vê anúncio
  if (SIMULA_ANUNCIOS && semPremium) return `<div class="anuncio"><p class="small" style="margin:0">Publicidade</p><div class="ad-sim">Anúncio de exemplo<br><small>${onde} · responsivo</small></div></div>`;
  if (!slot || !semPremium || AMBIENTE_TESTE) return '';
  return `<div class="anuncio" data-anuncio><p class="small" style="margin:0">Publicidade</p><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-4039247360984618" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`;
}
// o script do AdSense só carrega quando um bloco manual aparece numa tela permitida (sem ?client=, para não ligar os anúncios automáticos no app)
function carregaAdSense(){
  if (window.RZ_ADSENSE || window.RZ_INTERNO || lsGet('rz_acesso') || AMBIENTE_TESTE) return false;
  window.RZ_ADSENSE = 1; const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'; document.head.appendChild(s); return true;
}
function ativaAnuncios(){
  const blocos = view.querySelectorAll('[data-anuncio] ins:not([data-adsbygoogle-status])'); if (!blocos.length) return;
  carregaAdSense(); blocos.forEach(() => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {} });
}
const AMBIENTE_TESTE = !/(^|\.)retrozap\.com\.br$|^retrozap-v2\.[^.]+\.workers\.dev$|^localhost$|^127\./.test(location.hostname) || (/^localhost$|^127\./.test(location.hostname) && /[?&]plano_teste=1/.test(location.search)); // nunca no site oficial
if (AMBIENTE_TESTE) state.planoTeste = 'gratis';
const premiumLocal = () => state.planoTeste ? state.planoTeste === 'premium' : !!(state.sample || lsGet('rz_acesso'));
// premium liberado? (grupo de exemplo, código de acesso guardado ou cobrança desligada)
async function premiumLiberado(){
  if (state.planoTeste) return state.planoTeste === 'premium';
  if (state.sample || lsGet('rz_acesso')) return true;
  try { const r = await fetch('/api/cobranca', {cache: 'no-store'}); if (!r.ok) return true; const c = await r.json();
    return !(c.pronto && (c.modo === 'ligada' || (c.modo === 'teste' && TESTE_COBRANCA))); } catch { return true; }
}
// Preço mostrado no paywall. Quem decide o valor cobrado é o servidor (fonte/build/pix.js e worker/index.js, PRECO e
// PROMO_LANCAMENTO): o paywall troca o preço e mostra "De R$ 13,99 por R$ 8,99 · até 31/12" quando /api/cobranca manda `promo`.
const PRECO_TXT = '13,99';
// linha da promoção vinda do servidor ({de, por, fim}); sem promoção válida, nada
function linhaPromo(p){
  if (!p || !/^\d{1,3},\d{2}$/.test(p.de || '') || !/^\d{1,3},\d{2}$/.test(p.por || '') || !/^\d{4}-\d{2}-\d{2}$/.test(p.fim || '')) return '';
  return `De R$\u00a0${p.de} por R$\u00a0${p.por} · até\u00a0${p.fim.slice(8, 10)}/${p.fim.slice(5, 7)}`;
}
let QR_LIB = null;
const carregaQR = () => QR_LIB || (QR_LIB = new Promise((ok, falha) => { const s = document.createElement('script'); s.src = '/assets/qrcode.js'; s.onload = () => ok(window.qrcode); s.onerror = falha; document.head.appendChild(s); }));
function paywall(seguir, ctx){
  const antes = document.activeElement, m = document.createElement('div');
  const offerContext = ['video','personagens','livre','destaques','casal'].includes(ctx) ? ctx : 'second_group';
  // Só categorias fechadas; exemplos e simulações nunca entram no funil real.
  const mede = (nome, params = {}) => { if (!AMBIENTE_TESTE && !TESTE_COBRANCA && !/[?&]teste_cartao=1/.test(location.search) && !state.sample && typeof evento === 'function') evento(nome, {...params, offer_context: offerContext}); };
  let vivo = true, tm = null;
  m.className = 'patro'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','pwT');
  const fecha = () => { vivo = false; clearTimeout(tm); m.remove(); try { antes?.focus(); } catch {} };
  const libera = codigo => {
    lsSet('rz_acesso', codigo); document.documentElement.classList.add('premium'); // some com os anúncios na hora
    try { if (typeof evento === 'function') evento('acesso_liberado'); } catch {}
    caixa.innerHTML = `<div class="lemb-ic" aria-hidden="true">🎉</div>
      <h2 id="pwT" style="font-size:26px;margin:0">Liberado!</h2>
      <p class="lemb-tx">Agora é ilimitado neste navegador, com todos os personagens, a categoria livre e o vídeo. Para usar em outro celular, digite este código ou o e-mail que você usou no Pix:</p>
      <div class="pw-cod">${esc(codigo)}</div>
      <button type="button" class="btn btn-ghost" id="pwCopC">Copiar código</button>
      <button type="button" class="btn btn-main" id="pwSeg">Continuar a retrospectiva 🏆</button>`;
    caixa.querySelector('#pwCopC').onclick = e => { navigator.clipboard?.writeText(codigo).then(() => { e.target.textContent = 'Copiado ✓'; }).catch(() => {}); };
    caixa.querySelector('#pwSeg').onclick = () => { fecha(); seguir(); };
    caixa.querySelector('#pwSeg').focus();
  };
  m.innerHTML = `<div class="patro-box lemb pw" aria-live="polite"></div>`;
  const caixa = m.firstElementChild;
  const inicio = () => {
    caixa.innerHTML = `<button type="button" class="pw-x" id="pwX" aria-label="Fechar">✕</button>
      <p class="pw-ctx">${{personagens: '🔒 Os outros personagens são Premium', video: '🔒 Baixar o vídeo é Premium', livre: '🔒 A categoria livre é Premium', destaques: '🔒 O resto da retrospectiva 2026 é Premium', casal: '💕 Levem todas as mídias de vocês dois'}[ctx] || '🎁 Seu primeiro grupo foi por nossa conta'}</p>
      <h2 id="pwT" class="pw-tit">Acesso ilimitado.<br><em>Pague 1x só.</em></h2>
      <p class="pw-lanc" id="pwOferta" hidden></p>
      <div class="pw-preco"><b id="pwPreco">R$ ${PRECO_TXT}</b><span>no Pix ou no cartão · menos que o rateio da pizza 🍕</span></div>
      <p class="small pw-calma">Pagamento único. Sem assinatura. Nada sai do seu celular.</p>
      <ul class="pw-lista">
        <li><span aria-hidden="true">♾️</span><div><b>Quantos grupos quiser</b>Família, amigos, trabalho, condomínio, a pelada de quinta...</div></li>
        <li><span aria-hidden="true">🎭</span><div><b>Todos os personagens</b>Ninguém escapa: cada um com seu título, jeito de falar e manias.</div></li>
        <li><span aria-hidden="true">🚫</span><div><b>Sem anúncios</b>Nada de intervalo comercial: só a cerimônia.</div></li>
        <li><span aria-hidden="true">🎬</span><div><b>Vídeo da retrospectiva</b>30 segundos com o ano em números, os troféus e os destaques, pronto para os stories.</div></li>
        <li><span aria-hidden="true">🔎</span><div><b>Categoria livre</b>Você escolhe a palavra e descobre quem mais falou ela.</div></li>
        <li><span aria-hidden="true">💕</span><div><b>Todas as mídias do casal</b>Recibo do amor, boletim, horóscopo, placar, um contra o outro e o vídeo de vocês.</div></li>
        <li><span aria-hidden="true">🚀</span><div><b>Novidades Premium</b>O que entrar no Premium fica liberado para você, sem pagar de novo.</div></li>
        <li><span aria-hidden="true">🔥</span><div><b>Seus grupos nunca mais vão ser os mesmos</b>Prepare-se para agitar (muito) a conversa.</div></li>
      </ul>
      <p class="small" style="margin:0">Liberado na hora · 7 dias para desistir e receber de volta</p>
      <label class="pw-lb" for="pwEm">Seu e-mail (para o comprovante)</label>
      <input id="pwEm" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" class="pw-in">
      <p class="err" role="alert" id="pwErr" hidden></p>
      <button type="button" class="btn btn-main" id="pwPix">🔓 Liberar no Pix por R$ ${PRECO_TXT}</button>
      <div id="pwCartaoBox" hidden><button type="button" class="btn btn-ghost" id="pwCartao" style="width:100%"><span class="pwc"><b>💳 No cartão por R$&nbsp;<span id="pwPc">${PRECO_TXT}</span></b><small>Apple Pay, Google Pay ou cartão</small></span></button></div>
      <p class="small" style="margin:0">Ao pagar, você concorda com os <a href="/termos" target="_blank" rel="noopener">Termos de uso</a>. Vendido por Beyond the Work Ideas · CNPJ 69.746.447/0001-00.</p>
      <label class="pw-lb" for="pwPromo">Código promocional</label><input class="pw-in" id="pwPromo" maxlength="80" autocomplete="off"><button type="button" class="btn btn-ghost" id="pwPromoAplicar">Aplicar código e liberar grátis</button>
      <button type="button" class="pw-lk" id="pwTenho">Já paguei, tenho um código</button>
      <p class="small" style="margin:0">Continua igual: suas mensagens não saem do seu celular. O Pix é processado pelo Mercado Pago e o cartão pelo Stripe.</p>`;
    const lista = caixa.querySelector('.pw-lista'), itens = [...lista.children];
    const principal = document.createElement('ul'); principal.className = 'pw-lista';
    principal.append(itens[{personagens:1,video:3,livre:4,casal:5}[offerContext] ?? 0]);
    // o mesmo pagamento vale para os dois: no paywall do casal, grupos ilimitados; no do 2º grupo, os casais
    const junto = {casal: [0, 'E grupos ilimitados também', 'Amigos, família, trampo, condomínio: quantos quiser, no mesmo pagamento.'],
                   second_group: [5, 'E as mídias do casal também', 'Recibo do amor, boletim, horóscopo e o vídeo de vocês dois, no mesmo pagamento.']}[offerContext];
    if (junto){ const li = itens[junto[0]], d = li.querySelector('div'); d.innerHTML = `<b>${junto[1]}</b>${junto[2]}`; principal.append(li); }
    lista.before(principal);
    const detalhes = document.createElement('details'); detalhes.className = 'pw-beneficios';
    detalhes.innerHTML = '<summary style="cursor:pointer;min-height:44px;padding:12px 0;font-weight:700">Veja tudo o que está incluído</summary>';
    detalhes.append(lista); caixa.querySelector('#pwCartaoBox').after(detalhes);
    caixa.querySelector('#pwX').onclick = fecha;
    caixa.querySelector('#pwTenho').onclick = codigoTela;
    const em = caixa.querySelector('#pwEm'), err = caixa.querySelector('#pwErr'), bt = caixa.querySelector('#pwPix'); let precoPix = PRECO_TXT;
    em.value = lsGet('rz_email') || '';
    caixa.querySelector('#pwPromoAplicar').onclick=async e=>{
      const bt=e.currentTarget,email=em.value.trim(),codigo=caixa.querySelector('#pwPromo').value;
      if(!email||!em.checkValidity()){err.hidden=false;err.textContent='Informe seu e-mail acima.';em.focus();return}
      bt.disabled=true;err.hidden=true;
      try{const r=await fetch('/api/promo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,codigo})});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Código não confirmado.');lsSet('rz_email',email);libera(d.codigo)}catch(e){err.hidden=false;err.textContent=e.message}finally{bt.disabled=false}
    };

    bt.onclick = async () => {
      const email = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ err.hidden = false; err.textContent = 'Confira o e-mail.'; em.focus(); return; }
      lsSet('rz_email', email);
      if (AMBIENTE_TESTE){ state.planoTeste = 'premium'; marcaPlano(); return libera('RZ-TEST-TEST'); } // prévia: pagamento simulado
      bt.disabled = true; bt.textContent = 'Gerando o Pix...'; err.hidden = true;
      mede('checkout_attempt', {payment_type:'pix'}); let errorCategory = 'network';
      try {
        const r = await fetch('/api/pix', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email,meta:window.BTWMetaConsent?.context()})});
        errorCategory = r.status >= 500 ? 'unavailable' : 'invalid_response';
        const j = await r.json();
        if (!r.ok) errorCategory = j.error === 'email' ? 'invalid_email' : r.status >= 500 ? 'unavailable' : 'rejected';
        if (!r.ok || !j.ref) throw new Error(j.error === 'email' ? 'Confira o e-mail.' : 'Não consegui gerar o Pix agora. Tente de novo em instantes.' + (TESTE_COBRANCA ? ` [${r.status}${j.detalhe ? ': ' + j.detalhe : ''}]` : ''));
        try { if (typeof evento === 'function') evento('pix_gerado'); } catch {}
        pixTela(j);
      } catch (e) { mede('checkout_error', {payment_type:'pix',error_category:errorCategory}); bt.disabled = false; bt.textContent = `🔓 Liberar no Pix por R$ ${precoPix}`; err.hidden = false; err.textContent = e.message || 'Sem conexão. Tente de novo.'; }
    };
    // cartão, Apple Pay e Google Pay (Stripe): só aparece quando o servidor tem a chave; chave de teste só com ?teste_cartao=1
    const btc = caixa.querySelector('#pwCartao');
    (AMBIENTE_TESTE ? Promise.resolve({cartao: true}) : fetch('/api/cobranca', {cache: 'no-store'}).then(r => r.json())).then(c => {
      // preço e promoção decididos pelo servidor
      if (bt.isConnected && /^\d{1,3},\d{2}$/.test(c?.preco || '')){
        precoPix = c.preco; window.RZ_PRECO = Number(c.preco.replace(',', '.'));
        caixa.querySelector('#pwPreco').textContent = `R$ ${c.preco}`; if (!bt.disabled) bt.textContent = `🔓 Liberar no Pix por R$ ${c.preco}`;
        const lp = caixa.querySelector('#pwOferta'), t = linhaPromo(c.promo); lp.textContent = t; lp.hidden = !t;
      }
      if (!c?.cartao || (c.cartaoTeste && !/[?&]teste_cartao=1/.test(location.search)) || !btc?.isConnected) return;
      if (c.precoCartao) caixa.querySelector('#pwPc').textContent = c.precoCartao;
      caixa.querySelector('#pwCartaoBox').hidden = false;
    }).catch(() => {});
    btc.onclick = async () => {
      const email = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ err.hidden = false; err.textContent = 'Confira o e-mail.'; em.focus(); return; }
      lsSet('rz_email', email);
      if (AMBIENTE_TESTE){ state.planoTeste = 'premium'; marcaPlano(); return libera('RZ-TEST-TEST'); }
      btc.disabled = true; const txt = btc.innerHTML; btc.textContent = 'Abrindo o pagamento...'; err.hidden = true;
      mede('checkout_attempt', {payment_type:'card'}); let errorCategory = 'network';
      try {
        const r = await fetch('/api/cartao', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email,meta:window.BTWMetaConsent?.context()})});
        errorCategory = r.status >= 500 ? 'unavailable' : 'invalid_response';
        const j = await r.json();
        if (!r.ok) errorCategory = j.error === 'email' ? 'invalid_email' : r.status >= 500 ? 'unavailable' : 'rejected';
        if (!r.ok || !j.url) throw new Error(j.error === 'email' ? 'Confira o e-mail.' : 'Não consegui abrir o pagamento agora. Tente de novo ou use o Pix.' + (j.detalhe ? ` [${j.detalhe}]` : ''));
        try { if (typeof evento === 'function') evento('cartao_aberto'); } catch {}
        lsSet('rz_cartao_ref', j.ref);
        location.href = j.url; // volta para o site e a cerimônia continua de onde parou
      } catch (e) { mede('checkout_error', {payment_type:'card',error_category:errorCategory}); btc.disabled = false; btc.innerHTML = txt; err.hidden = false; err.textContent = e.message || 'Sem conexão. Tente de novo.'; }
    };
    caixa.querySelector('#pwX').focus({preventScroll:true}); requestAnimationFrame(() => { m.scrollTop = 0; });
  };
  const pixTela = j => {
    caixa.innerHTML = `<button type="button" class="pw-x" id="pwX" aria-label="Fechar">✕</button>
      <h2 id="pwT" style="font-size:22px;margin:0">Pague R$ ${/^\d{1,3},\d{2}$/.test(j.preco || '') ? j.preco : PRECO_TXT} no Pix</h2>
      <div class="pw-qr" id="pwQr" role="img" aria-label="QR code do Pix">${j.qr64 ? `<img src="data:image/png;base64,${j.qr64}" alt="">` : ''}</div>
      <p class="small" style="margin:0">Escaneie no app do banco ou use o Pix copia e cola:</p>
      <button type="button" class="btn btn-main" id="pwCop">📋 Copiar código Pix</button>
      ${j.link ? `<a class="pw-lk" href="${esc(j.link)}" target="_blank" rel="noopener">Abrir a página do Pix</a>` : ''}
      <p class="pw-esp"><span class="pw-dot" aria-hidden="true"></span> Aguardando o pagamento... a confirmação chega aqui sozinha.</p>`;
    caixa.querySelector('#pwX').onclick = fecha;
    caixa.querySelector('#pwCop').onclick = e => { navigator.clipboard?.writeText(j.qr).then(() => { e.target.textContent = 'Copiado ✓ Cole no app do banco'; }).catch(() => {}); };
    if (!j.qr64 && j.qr) carregaQR().then(q => { const g = q(0, 'M'); g.addData(j.qr); g.make(); const el = caixa.querySelector('#pwQr'); if (el) el.innerHTML = g.createSvgTag({cellSize: 4, margin: 2, scalable: true}); }).catch(() => {});
    const t0 = Date.now();
    const volta = () => { if (!document.hidden && vivo){ clearTimeout(tm); confere(); } };
    document.addEventListener('visibilitychange', volta);
    const confere = async () => {
      if (!vivo) return;
      // aba escondida (pessoa no app do banco): não consulta; confere assim que ela volta
      if (!document.hidden) try {
        const r = await fetch('/api/pix/status', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({ref: j.ref})});
        const s = await r.json();
        if (s.pago && s.codigo){ try { compraConfirmada(s.medicao); } catch {} return libera(s.codigo); }
      } catch {}
      // consulta a cada 3 s no começo e vai espaçando (menos carga no servidor se viralizar)
      const passou = Date.now() - t0;
      if (passou < 30*60e3) tm = setTimeout(confere, passou < 2*60e3 ? 3000 : passou < 10*60e3 ? 8000 : 20000);
      else { const p = caixa.querySelector('.pw-esp'); if (p) p.textContent = 'O Pix expirou. Feche e gere outro.'; }
    };
    tm = setTimeout(confere, 3000);
  };
  const codigoTela = () => {
    caixa.innerHTML = `<button type="button" class="pw-x" id="pwX" aria-label="Fechar">✕</button>
      <h2 id="pwT" style="font-size:22px;margin:0">Recuperar acesso</h2>
      <label class="pw-lb" for="pwCod">Digite seu código ou o e-mail usado na compra</label>
      <input id="pwCod" class="pw-in" placeholder="RZ-XXXX-XXXX ou voce@email.com" autocapitalize="none" autocomplete="off">
      <p class="err" role="alert" id="pwErr" hidden></p>
      <button type="button" class="btn btn-main" id="pwOk">Liberar</button>
      <button type="button" class="pw-lk" id="pwVolta">← Voltar</button>
      <p class="small" style="margin:0">Não lembra o e-mail? Escreva para <a href="mailto:oi@retrozap.com.br" style="color:var(--areia)">oi@retrozap.com.br</a>.</p>`;
    caixa.querySelector('#pwX').onclick = fecha;
    caixa.querySelector('#pwVolta').onclick = inicio;
    const inp = caixa.querySelector('#pwCod'), err = caixa.querySelector('#pwErr'), bt = caixa.querySelector('#pwOk');
    bt.onclick = async () => {
      const v = inp.value.trim(), porEmail = v.includes('@'), codigo = v.toUpperCase();
      bt.disabled = true; err.hidden = true;
      try {
        const r = await fetch(porEmail ? '/api/recuperar' : '/api/acesso', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(porEmail ? {email: v} : {codigo})});
        const s = await r.json();
        if (!porEmail && s.ok) return libera(codigo);
        err.hidden = false;
        if (porEmail && r.ok && s.ok) {
          err.textContent = 'Se houver uma compra aprovada com esse e-mail, enviaremos seu código. Confira a caixa de entrada e o spam; depois digite o código aqui.';
          inp.value = ''; inp.placeholder = 'RZ-XXXX-XXXX'; inp.focus();
        } else err.textContent = porEmail ? 'Confira o e-mail e tente novamente.' : 'Código não encontrado. Confira e tente de novo.';
      } catch { err.hidden = false; err.textContent = 'Sem conexão. Tente de novo.'; }
      bt.disabled = false;
    };
    inp.focus();
  };
  document.body.appendChild(m);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  inicio();
  mede('view_offer');
}
// volta do pagamento no cartão (Stripe): confere e libera o acesso, mostrando o código
async function confereCartao(ref){
  if (!/^[\w-]{8,60}$/.test(ref)) return;
  try { history.replaceState(history.state, '', location.pathname); } catch {}
  for (let i = 0; i < 8; i++){
    try {
      const r = await fetch('/api/pix/status', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({ref})});
      const s = await r.json();
      if (s.pago && s.codigo){
        lsSet('rz_acesso', s.codigo); lsSet('rz_cartao_ref', ''); document.documentElement.classList.add('premium');
        try { if (typeof evento === 'function') compraConfirmada(s.medicao); } catch {}
        const m = document.createElement('div'); m.className = 'patro'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'ccT');
        m.innerHTML = `<div class="patro-box lemb"><div class="lemb-ic" aria-hidden="true">🎉</div><h2 id="ccT" style="font-size:26px;margin:0">Pagamento confirmado!</h2>
          <p class="lemb-tx">Agora é ilimitado neste navegador. Para usar em outro celular, digite este código ou o e-mail do pagamento:</p>
          <div class="pw-cod">${esc(s.codigo)}</div><button type="button" class="btn btn-main" id="ccOk">Continuar 🏆</button></div>`;
        document.body.appendChild(m); const ok = m.querySelector('#ccOk'); ok.onclick = () => m.remove(); ok.focus();
        return;
      }
    } catch {}
    await sleep(2500);
  }
}
// abre o app do WhatsApp: no Android o Chrome só aceita o formato intent:// (whatsapp:// vazio é ignorado)
function linkAbreWhats(){
  if (/Android/i.test(navigator.userAgent)) return 'intent://send/#Intent;scheme=whatsapp;S.browser_fallback_url=' + encodeURIComponent('https://www.whatsapp.com/download') + ';end';
  return 'whatsapp://send';
}
// página inicial: o que a pessoa vai encontrar + Vamos começar
const ORIGEM = (() => { try { const q = new URLSearchParams(location.search), de = q.get('de'); return de && /^[a-z]{3,12}$/.test(de) ? {de, casal: q.get('m') === 'casal'} : null; } catch { return null; } })();
// anúncio ou link de casal abre direto em Casais: ?m=casal, ou utm_content/utm_campaign com "casal" (ex.: utm_content=rz03-casal)
const ENTRADA_CASAL = (() => { try { const q = new URLSearchParams(location.search); return q.get('m') === 'casal' || /casal/i.test(q.get('utm_content') || '') || /casal/i.test(q.get('utm_campaign') || ''); } catch { return false; } })();
let ORIGEM_VISTA = false;
function inicio(){
  anchor(true);
  ir('/');
  if (!ORIGEM_VISTA){ ORIGEM_VISTA = true; if (ENTRADA_CASAL || ORIGEM?.casal) setModo('casal'); if (ORIGEM) try { if (typeof evento === 'function') evento('chegou_de_compartilhamento', {origem: ORIGEM.de}); } catch {} }
  PILHA.length = 0; SESS.tela(''); anunciaTela('inicio'); const vb = document.getElementById('voltar'); if (vb) vb.hidden = true;
  PILHA.push({f: inicio, k: 'inicio'}); V2.etapa = 'resultado'; V2.saiu = false; v2Salva(); if (!V2.entrou){ V2.entrou = true; v2Ev('ob2_entrada', {modo: state.modo}); }
  setSteps(0); state.data = null; const cs = state.modo === 'casal';
  view.innerHTML = `
  <section class="screen hero">
    ${ORIGEM ? `<div class="chegou" role="note"><span aria-hidden="true">👋</span><span>${cs ? 'Um casal te mandou a retrospectiva deles? <b>Agora é a vez de vocês, e é grátis.</b>' : 'Te mandaram a retrospectiva de um grupo? <b>Agora é a vez do seu, e o primeiro grupo é grátis.</b> Descubra quem é o tagarela, o fantasma e o boca-suja.'}</span></div>` : ''}
    <h1 class="h-home"><span class="eyebrow h-eye">${cs ? 'A retrospectiva do casal no WhatsApp' : 'A retrospectiva do seu grupo de WhatsApp'}<span class="sr-only">:</span></span> ${cs ? 'Vocês dois em 2026.' : 'Seu grupo em 2026.'} <em>Com troféu pra cada um.</em></h1>
    <div class="escolha" role="group" aria-label="O que você quer analisar?">
      <button type="button" class="esc esc-g" data-esc="grupo" aria-pressed="${!cs}"><span class="esc-ic" aria-hidden="true">${logoSVG('#1A0B2E', '#FFC23C')}</span><b>Grupos</b><span>amigos, família, trampo, condomínio</span></button>
      <button type="button" class="esc esc-c" data-esc="casal" aria-pressed="${cs}"><i class="novo">Novo</i><span class="esc-ic" aria-hidden="true"><svg viewBox="0 0 120 120" focusable="false">${icHeart('#FFF3EC', '#5E0B2B', 1, 0, 0, 7)}</svg></span><b>Casais</b><span>vocês dois em troféus</span></button>
    </div>
    <button class="btn btn-main" id="comecar">${cs ? 'Fazer nossa retrospectiva grátis →' : 'Fazer minha retrospectiva grátis →'}</button>
    <p class="gratis-l">${cs ? '<b>Grátis do começo ao fim</b>, com o Quadro de troféus para compartilhar.' : '<b>O primeiro grupo é grátis</b>, do começo ao fim.'} Sem cadastro.</p>
    <div class="v2-prev" aria-label="Exemplo de resultado com conversa fictícia">
      <p class="v2-ex">Exemplo com conversa fictícia</p>
      <div class="v2-trofeu"><span class="v2-ic" aria-hidden="true">🗣️</span><div><small>${cs ? 'Tagarela do Casal' : 'O Tagarela'}</small><b>${cs ? 'Bruno' : 'Pedrão'}</b><span>${cs ? '5.625 mensagens · 54% da conversa' : '1.284 mensagens · 27% do grupo'}</span></div></div>
      <div class="v2-stat"><b>${cs ? '10.341' : '4.812'}</b><span>mensagens em 2026 · <em>Top 8% do Brasil</em></span></div>
      <div class="v2-card" aria-hidden="true"><small>${cs ? 'Recibo do amor' : 'Quadro de troféus'}</small>
        ${(cs ? [['💘','Mais romântico','Ana'],['☀️','Despertador','Bruno'],['🎙️','Podcaster','Ana']] : [['🎙️','Podcaster','Lu'],['😂','Rei do Kkkk','Dani'],['👻','Fantasma','Rafa']]).map(([e, n, w]) => `<div><i>${e}</i><span>${n}</span><b>${w}</b></div>`).join('')}
      </div>
    </div>
    <button class="btn btn-ghost" id="demo">👀 Experimentar com um exemplo</button>
    <div class="badge priv-l"><span class="ok-ic" aria-hidden="true">✓</span><span><b>O arquivo e as mensagens ficam no seu celular. Sem cadastro.</b> A análise é feita aqui no navegador. Só vão para o nosso servidor números gerais da conversa, para o ranking (dá para desligar), e os dados de pagamento, se você comprar. <a href="/privacidade">Entenda</a></span></div>
    ${anuncio('inicio')}
    <nav class="rodape" aria-label="Links do site"><a href="/privacidade" class="seguro">🔒 É seguro?</a><a href="/como-funciona">Como funciona</a><a href="/como-exportar">Como exportar</a><a href="/perguntas-frequentes">Perguntas frequentes</a><a href="/blog/">Blog</a><a href="/ideias">Envie sua ideia</a><a href="/sobre">Sobre</a><a href="/privacidade">Privacidade</a><a href="/termos">Termos de uso</a><a href="/contato">Contato</a><a href="/amigo-secreto">Sorteio de amigo secreto</a><a href="/blog/nomes-para-grupo-de-whatsapp">Nomes para grupo</a><a href="/como-calculamos">Como calculamos</a><button type="button" class="lk-ck" data-ckpref>Cookies: medição desligada</button></nav>
    <p class="small" style="text-align:center;margin:0">© 2026 Retrozap · Beyond the Work Ideas · CNPJ 69.746.447/0001-00</p>
  </section>`;
  $('#comecar').onclick = () => v2Caminho(); ativaAnuncios(); if (typeof marcaMedicao === 'function') marcaMedicao();
  $('#demo').onclick = () => { v2Ev('ob2_demo', {de: 'inicio'}); DUR = {}; run(state.modo === 'casal' ? demoCasal() : demoChat(), true); };
  view.querySelectorAll('[data-esc]').forEach(b => b.onclick = () => { const k = b.dataset.esc; setModo(k === 'casal' ? 'casal' : (state.ultimoGrupo || 'amigos')); const y = scrollY; inicio(); scrollTo(0, y); view.querySelector(`[data-esc="${k}"]`)?.focus({preventScroll: true}); });
  window.scrollTo(0,0);
}
/* ===================== onboarding v2 (02/11): caminho → exportar passo a passo → arquivo → confirmação ===================== */
const V2 = {etapa: 'resultado', passo: 0};
// funil: eventos ob2_* pelo evento() oficial (GA4 com o consentimento do aviso de cookies). Nunca nomes, textos, datas ou nome de arquivo.
const v2Rota = (r, sempre) => { try { if (typeof ir !== 'function') return; if (sempre && location.pathname === r) history.pushState({rota: r}, '', r); ir(r); } catch {} }; // cada passo do exportar vira uma entrada no histórico, para o Voltar do navegador voltar 1 passo
function v2Ev(nome, params = {}){ try { if (typeof evento === 'function') evento(nome, {...params, origem: state.sample ? 'demo' : 'real'}); } catch {} }
let VOLTANDO_V2 = false;
const V2_SALVO = (() => { try { return JSON.parse(sessionStorage.getItem('rz_v2') || 'null'); } catch { return null; } })();
const V2_PASSOS = {
  iphone: [
    {t: () => state.modo === 'casal' ? 'Abra a conversa e toque no <b>nome da pessoa</b>, lá em cima.' : 'Abra o grupo e toque no <b>nome do grupo</b>, lá em cima.', cenas: [0]},
    {t: () => 'Role até o fim, toque em <b>Exportar conversa</b> e escolha <b>Sem mídia</b>.', cenas: [1, 2]},
    {t: () => 'Toque em <b>Salvar em Arquivos</b>, escolha <b>Downloads</b> e toque em <b>Salvar</b>. Não mande para ninguém.', cenas: [3, 4]}
  ],
  android: [
    {t: () => `Abra ${state.modo === 'casal' ? 'a conversa' : 'o grupo'} e toque em <b>⋮</b> › <b>Mais</b> › <b>Exportar conversa</b>.`, cenas: [0, 2]},
    {t: () => 'Escolha <b>Sem mídia</b> e, na tela de compartilhar, salve em <b>Arquivos</b> (Downloads). Se não aparecer, use o <b>Drive</b>. Não mande para ninguém.', cenas: [3, 4]}
  ]
};
function v2Selo(){ return ''; }
function v2Prog(i, n){ return `<div class="v2-prog" role="img" aria-label="Passo ${i} de ${n}"><span style="width:${Math.round(i/n*100)}%"></span></div><p class="v2-pn">Passo ${i} de ${n}</p>`; }
function v2Tipo(){ return `<div class="tipo-conversa" role="group" aria-label="É de um grupo ou de um casal?">
  <button type="button" data-tipo="grupo" aria-pressed="${state.modo !== 'casal'}">🏆 Grupo</button>
  <button type="button" data-tipo="casal" aria-pressed="${state.modo === 'casal'}">💘 Casal</button></div>`; }
function v2LigaTipo(volta){ view.querySelectorAll('[data-tipo]').forEach(b => b.onclick = () => { const k = b.dataset.tipo; setModo(k === 'casal' ? 'casal' : (state.ultimoGrupo || 'amigos')); volta(); view.querySelector(`[data-tipo="${k}"]`)?.focus({preventScroll: true}); }); }

// ETAPA 2 — escolher o caminho
function v2Caminho(){
  anchor(true); v2Rota('/comecar'); pilha(v2Caminho, 'caminho'); setSteps(0); V2.etapa = 'caminho'; v2Salva();
  view.innerHTML = `<section class="screen">
    ${v2Selo()}
    <h1 style="font-size:clamp(28px,8vw,38px)">Você já tem o arquivo da conversa?</h1>
    <p class="lead">É o arquivo que o WhatsApp gera quando você exporta ${state.modo === 'casal' ? 'a conversa' : 'o grupo'}.</p>
    <div class="v2-dois">
      <button type="button" class="v2-op" id="v2Tenho"><span aria-hidden="true">📂</span><b>Já tenho o arquivo</b><small>Escolher agora</small></button>
      <button type="button" class="v2-op" id="v2Exportar"><span aria-hidden="true">📲</span><b>Preciso exportar</b><small>A gente mostra onde tocar</small></button>
    </div>
    <div class="badge priv-l v2-priv"><span class="ok-ic" aria-hidden="true">🔒</span><span><b>Pode ficar tranquilo.</b> O arquivo é aberto aqui no seu celular: a gente não recebe, não lê e não guarda suas mensagens. <a href="/privacidade" target="_blank" rel="noopener">Entenda a privacidade</a></span></div>
  </section>`;
  // já tem: vai para a etapa do arquivo e abre o seletor no mesmo toque
  $('#v2Tenho').onclick = () => { v2Ev('ob2_ja_tenho'); home();
    const abre = () => { V2.viaTenho = true; $('#file')?.click(); V2.viaTenho = false; };
    // Android: a tela do arquivo aparece antes e o seletor abre logo depois (ainda dentro do mesmo toque). Abrir o seletor no
    // meio do toque segurava a resposta da página até a pessoa voltar dele (INP de até 1,8 s em /comecar). No iPhone o
    // seletor só abre se for no mesmo instante do toque, então fica como estava (e o Safari não mede INP).
    if (/Android/i.test(navigator.userAgent)) requestAnimationFrame(() => setTimeout(abre, 0)); else abre(); };
  $('#v2Exportar').onclick = () => { v2Ev('ob2_preciso_exportar'); v2Ev('ob2_aparelho', {aparelho: state.how, detectado: true}); V2.passo = 0; v2Exportar(); };
  window.scrollTo(0, 0);
}

// ETAPA 3 — exportar com orientação, um passo por vez
function v2Exportar(){
  const passoAqui = V2.passo; VOLTANDO_V2 = VOLTANDO; anchor(true); if (!VOLTANDO) v2Rota('/exportar', true); pilha(() => { V2.passo = passoAqui; v2Exportar(); }, 'exportar' + passoAqui); setSteps(0); V2.etapa = 'exportar'; v2Salva();
  const how = state.how, L = V2_PASSOS[how], n = L.length + 1, i = V2.passo, ultimo = i === L.length;
  const cenas = ultimo ? [] : L[i].cenas.map(k => TT_CENAS[how][k]);
  view.innerHTML = `<section class="screen">
    ${v2Selo()}
    <div class="tabs" role="group" aria-label="Seu celular">
      <button type="button" data-h="iphone" aria-pressed="${how==='iphone'}">iPhone</button>
      <button type="button" data-h="android" aria-pressed="${how==='android'}">Android</button>
    </div>
    ${v2Prog(i + 1, n)}
    ${ultimo ? `<h1 style="font-size:clamp(26px,7.5vw,34px)">Agora é no WhatsApp</h1>
      <p class="v2-aviso">Depois de salvar, <b>volte para esta página</b>: ela vai estar te esperando.</p>
      <div class="v2-cola"><h2>No WhatsApp, são ${L.length} passos:</h2><ol class="how v2-resumo">${L.map(p => `<li>${p.t()}</li>`).join('')}</ol>
        <p class="small" style="margin:0">Dica: tire um print desta tela antes de ir.</p></div>
      <a class="btn btn-wa" id="abreWa" href="${linkAbreWhats()}" style="text-decoration:none"><i class="ic-wa" aria-hidden="true"></i>Abrir o WhatsApp</a>
      <button type="button" class="btn btn-ghost" id="v2JaSalvei">Já salvei, escolher o arquivo</button>`
    : `<h1 style="font-size:clamp(24px,7vw,32px)">Vamos te mostrar onde tocar</h1>
      <p class="v2-passo">${L[i].t()}</p>
      <div class="v2-telas${cenas.length > 1 ? ' duo' : ''}" aria-hidden="true">${cenas.map((c, k) => `<div class="tt v2-tt">${cenas.length > 1 ? `<span class="v2-k">${k + 1}</span>` : ''}<div class="tt-phone"><div class="tt-scr">${casalTxt(c.h)}</div><i class="tt-dedo"></i></div></div>`).join('')}</div>
      ${/Exportar conversa/.test(L[i].t()) ? `<details class="naoachei" id="v2SemExportar"><summary>🤔 Não encontrei Exportar conversa</summary>
        <p class="small" style="margin:0">O caminho muda um pouco conforme o aparelho e a versão do WhatsApp. ${how === 'iphone' ? 'No iPhone, a opção costuma ficar no fim da tela de dados da conversa (toque no nome lá em cima e role até o fim).' : 'No Android, costuma ficar em ⋮ › Mais.'} Atualizar o WhatsApp pode ajudar.</p>
        <p class="small" style="margin:0"><b>Não aparece de jeito nenhum?</b> Se ${state.modo === 'casal' ? 'a conversa' : 'o grupo'} estiver com a <b>Privacidade avançada da conversa</b> ligada, o WhatsApp esconde a opção de exportar. Ela fica em ${state.modo === 'casal' ? 'Dados do contato' : 'Dados do grupo'} › Privacidade avançada da conversa${state.modo === 'casal' ? '' : ', e só um admin do grupo pode mudar'}. Se preferir não mexer, dá para fazer com outra conversa ou ver como fica com um exemplo.</p>
        <button type="button" class="btn btn-ghost" id="v2ExDeNovo">👀 Experimentar com um exemplo</button></details>` : ''}`}
    <details class="pb-video"><summary>▶️ Prefiro assistir (45 segundos)</summary>
      <video controls playsinline muted preload="none" poster="${VIDEO_EXPORTAR}.jpg" src="${VIDEO_EXPORTAR}.mp4" aria-label="Vídeo: como exportar a conversa do WhatsApp"></video></details>
    <div class="v2-nav">
      <button type="button" class="btn btn-ghost" id="v2Volta">← Voltar</button>
      ${ultimo ? '' : `<button type="button" class="btn btn-main" id="v2Prox">Próximo →</button>`}
    </div>
  </section>`;
  if (!ultimo) setTimeout(() => view.querySelectorAll('.v2-tt .tt-phone').forEach(ph => { const scr = ph.querySelector('.tt-scr'), d = ph.querySelector('.tt-dedo'), a = scr.querySelector('.alvo'); if (!a) return; const z = parseFloat(getComputedStyle(ph).zoom) || 1, b = ph.getBoundingClientRect(), r = a.getBoundingClientRect(), k = (b.width / ph.offsetWidth) || z; d.style.left = (r.left + r.width/2 - b.left)/k + 'px'; d.style.top = (r.top + r.height/2 - b.top)/k + 'px'; d.style.opacity = 1; a.classList.add('apertou'); }), TT_CALMO() ? 0 : 500);
  view.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { if (state.how === b.dataset.h) return; state.how = b.dataset.h; v2Ev('ob2_aparelho', {aparelho: state.how}); while (PILHA.length && /^exportar/.test(PILHA[PILHA.length-1].k)) PILHA.pop(); V2.passo = 0; v2Exportar(); view.querySelector(`[data-h="${state.how}"]`)?.focus(); });
  $('#v2Volta').onclick = () => voltar();
  $('#v2Prox')?.addEventListener('click', () => { V2.passo++; v2Exportar(); });
  $('#v2ExDeNovo')?.addEventListener('click', () => { v2Ev('ob2_demo', {de: 'sem_exportar'}); DUR = {}; run(state.modo === 'casal' ? demoCasal() : demoChat(), true); });
  $('#abreWa')?.addEventListener('click', () => { state.esperandoWhats = true; V2.saiu = true; v2Salva(); v2Ev('ob2_abriu_whatsapp', {aparelho: state.how}); });
  $('#v2JaSalvei')?.addEventListener('click', () => { v2Ev('ob2_ja_salvei'); state.voltou = true; home(); });
  if (!VOLTANDO_V2) v2Ev('ob2_passo', {passo: i + 1, aparelho: how}); VOLTANDO_V2 = false;
  $('#v2SemExportar')?.addEventListener('toggle', e => { if (e.target.open) v2Ev('ob2_ajuda', {qual: 'sem_exportar', aparelho: how}); });
  view.querySelector('.pb-video')?.addEventListener('toggle', e => { if (e.target.open) v2Ev('ob2_video', {aparelho: how}); });
  window.scrollTo(0, 0);
}
// a volta do WhatsApp cai direto na etapa do arquivo (sem reiniciar a jornada)
function v2Voltou(){ if (!state.esperandoWhats || state.arquivo) return; v2Ev('ob2_voltou', {recarregou: false}); state.esperandoWhats = false; state.voltou = true; home(); const d = view.querySelector('.drop'); d?.scrollIntoView({block: 'center'}); d?.focus?.(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && V2.etapa === 'exportar') v2Voltou(); });

// ETAPA 4 — escolher o arquivo (reaproveita o lembrete, a leitura (readFile) e o parser oficiais)
function home(){
  anchor(true);
  ir('/arquivo'); pilha(home, 'comecar'); setSteps(0); state.data = null; V2.etapa = 'arquivo'; v2Salva();
  const ip = state.how === 'iphone', voltou = state.voltou, recarregou = V2.recarregou;
  V2.recarregou = false;
  view.innerHTML = `<section class="screen">
    ${v2Selo()}
    ${voltou ? '<p class="v2-ok">✅ Bem-vindo de volta!</p>' : ''}
    <h1 style="font-size:clamp(28px,8vw,38px)">${voltou ? 'Agora escolha o arquivo' : 'Escolha o arquivo'}</h1>
    ${recarregou ? '<p class="v2-aviso">A página foi recarregada enquanto você estava no WhatsApp. O arquivo não fica guardado aqui, então é só escolher ele de novo.</p>' : ''}
    <p class="pb-dica">${ip ? '👉 Na tela que abrir, toque em <b>Recentes</b> e escolha o arquivo <b>Conversa do WhatsApp…zip</b> (o de hoje).' : '👉 Na tela que abrir, procure em <b>Recentes</b> ou em <b>Downloads</b> (menu ☰) e escolha o arquivo <b>Conversa do WhatsApp…txt</b> (o de hoje). Salvou no <b>Drive</b>? Procure lá.'}</p>
    ${seletorHTML(ip)}
    <label class="drop" for="file" id="v2Drop">
      <span class="big" aria-hidden="true">📂</span>
      <b id="dropT">Toque para escolher o arquivo</b>
      <span class="small" id="fname">Arquivo .zip ou .txt exportado pelo WhatsApp</span>
      <input type="file" id="file" accept=".zip,.txt,application/zip,application/x-zip-compressed,text/plain">
    </label>
    <p class="small v2-status" id="v2Status" role="status" aria-live="polite"></p>
    <button class="btn btn-main" id="start" hidden>${state.modo === 'casal' ? '💕 Continuar com este arquivo' : '🏆 Continuar com este arquivo'}</button>
    <button type="button" class="btn btn-ghost" id="v2Troca" hidden>Trocar arquivo</button>
    <p class="err" role="alert" id="err" hidden></p>
    <div class="badge priv-l v2-priv"><span class="ok-ic" aria-hidden="true">🔒</span><span><b>Pode ficar tranquilo.</b> O arquivo é aberto aqui no seu celular: a gente não recebe, não lê e não guarda suas mensagens. <a href="/privacidade" target="_blank" rel="noopener">Entenda a privacidade</a></span></div>
    <details class="naoachei" id="naoAchei"><summary>😵 Não achei o arquivo</summary>
      ${ip ? `<ol class="how"><li>Abra o app <b>Arquivos</b> e veja <b>Recentes</b>. Também dá para buscar por "Conversa do WhatsApp" (ou "WhatsApp Chat", se o celular estiver em inglês).</li><li>Se escolheu outro lugar na hora de salvar (como iCloud Drive ou No meu iPhone), procure lá.</li><li>Não está em nenhum lugar? Exporte de novo e, na tela de compartilhar, procure a opção de salvar em Arquivos.</li></ol>`
           : `<ol class="how"><li>Abra o gerenciador de arquivos do celular (o nome muda: <b>Arquivos</b>, <b>Meus arquivos</b>…) e veja <b>Downloads</b> ou <b>Recentes</b>. Busque por "Conversa do WhatsApp".</li><li>Se salvou no Drive ou em outro app, procure lá.</li><li>Não está em nenhum lugar? Exporte de novo. As opções de salvar mudam de aparelho para aparelho: escolha uma que guarde o arquivo no celular ou no Drive.</li></ol>`}
      <button type="button" class="btn btn-ghost" id="v2Rever">Rever como exportar</button>
    </details>
  </section>`;
  state.voltou = false; state.arquivo = null; V2.lendo = false;
  const escolhe = f => {
    if (!f || V2.lendo) return;
    V2.lendo = true; state.arquivo = f; state.bytes = null; $('#err').hidden = true; v2Ev('ob2_arquivo', {tipo: /\.zip$/i.test(f.name) ? 'zip' : /\.txt$/i.test(f.name) ? 'txt' : 'outro'});
    const lb = $('#v2Drop'); lb.classList.add('ok'); lb.setAttribute('aria-disabled', 'true'); $('#file').disabled = true;
    lb.querySelector('.big').textContent = '⏳'; $('#dropT').textContent = 'Verificando o arquivo…'; $('#fname').textContent = f.name;
    $('#v2Status').textContent = 'Lendo o arquivo aqui no seu celular.'; $('#start').hidden = true; $('#v2Troca').hidden = false; $('#v2Errado')?.remove();
    lembrete(() => readFile(f), () => { V2.lendo = false; const st = $('#start'); if (st){ st.hidden = false; st.disabled = false; } $('#v2Status').textContent = 'Arquivo escolhido. Toque em Continuar com este arquivo.'; });
  };
  $('#file').onchange = e => { V2.ficticio = false; escolhe(e.target.files[0]); };
  $('#v2Drop').addEventListener('click', () => v2Ev('ob2_abriu_seletor', {de: V2.viaTenho ? 'ja_tenho' : 'caixa'}));
  $('#start').onclick = () => state.arquivo && !V2.lendo && escolhe(state.arquivo);
  $('#v2Troca').onclick = () => { v2Ev('ob2_trocou_arquivo'); state.arquivo = null; home(); setTimeout(() => $('#file')?.click(), 0); };
  $('#v2Rever').onclick = () => { v2Ev('ob2_rever_exportar', {de: 'nao_achei'}); V2.passo = 0; v2Exportar(); };
  $('#naoAchei')?.addEventListener('toggle', e => { if (e.target.open) v2Ev('ob2_ajuda', {qual: 'nao_achei', aparelho: state.how}); });
  window.scrollTo(0, 0);
}
// depois de um erro, a caixa volta a aceitar outro arquivo (aparelho e tipo de conversa continuam os mesmos)
function v2Destrava(){
  V2.lendo = false; state.arquivo = null; const lb = $('#v2Drop'); if (!lb) return;
  lb.classList.remove('ok'); lb.removeAttribute('aria-disabled'); const fi = $('#file'); if (fi){ fi.disabled = false; fi.value = ''; }
  lb.querySelector('.big').textContent = '📂'; $('#dropT').textContent = 'Toque para escolher outro arquivo'; $('#fname').textContent = 'Arquivo .zip ou .txt exportado pelo WhatsApp';
  $('#v2Status').textContent = ''; $('#v2Troca').hidden = true; $('#start').hidden = true;
}
// mini tela do seletor de arquivos ("Recentes"), no estilo das cenas do exportar, com o arquivo certo em destaque (decorativa)
function seletorHTML(ip){
  const nome = casalTxt(`Conversa do WhatsApp com Turma do Churras.${ip ? 'zip' : 'txt'}`);
  const itens = [[ip ? '🗜️' : '📄', nome, 'hoje · 412 KB', true], ['🖼️', 'IMG_2231.jpg', 'ontem'], ['📄', 'Boleto_condominio.pdf', '12/11']];
  return `<div class="sel-tela" aria-hidden="true"><div class="sel-phone"><div class="sel-scr${ip ? ' i' : ' a'}">
    ${ip ? '<div class="sel-bar"><span class="az">Cancelar</span><b>Recentes</b><span class="az"><b>Abrir</b></span></div>' : '<div class="sel-bar"><span>☰</span><b>Downloads</b><span>⋮</span></div>'}
    <div class="sel-lst">${itens.map(([e, n, d, ok]) => `<div class="${ok ? 'ok' : ''}"><span class="sel-ic">${e}</span><span class="sel-n"><b>${esc(n)}</b><small>${d}</small></span>${ok ? '<i class="sel-dedo"></i>' : ''}</div>`).join('')}</div>
    ${ip ? '<div class="sel-tab"><span class="az">🕘 Recentes</span><span>📁 Navegar</span></div>' : ''}
  </div></div></div>`;
}
// arquivo errado: aviso no topo (onde a pessoa está olhando), com o nome do arquivo escolhido e o do certo.
// O nome do arquivo fica só na tela: não vai para o GA4 nem para lugar nenhum.
function v2ArquivoErrado(nomeEscolhido, tipo){
  const ip = state.how === 'iphone', h = view.querySelector('h1'); if (!h) return;
  view.querySelector('#v2Errado')?.remove();
  const nome = esc(cortaNome(limpaTxt(String(nomeEscolhido || '').split('/').pop()), 60) || 'esse arquivo');
  const tit = tipo === 'com_midia' ? 'Esse arquivo veio com as fotos e os vídeos' : tipo === 'nao_abriu' ? 'Não deu para abrir esse arquivo' : 'Esse não é o arquivo da conversa';
  const tx = tipo === 'com_midia' ? `<b>${nome}</b> foi exportado <b>com mídia</b> e ficou pesado demais para abrir no celular. No WhatsApp, exporte de novo e, quando ele perguntar, toque em <b>Sem mídia</b>. O arquivo fica pequeno e abre na hora. O certo tem este nome:`
    : tipo === 'nao_abriu' ? `O celular não deixou o site abrir <b>${nome}</b>. Escolha de novo, de preferência o arquivo salvo em Downloads. O certo tem este nome e é de hoje:`
    : tipo === 'zip_sem_conversa' ? `Você escolheu <b>${nome}</b>, que não tem as mensagens dentro. O certo tem este nome e é de hoje:`
    : `Você escolheu <b>${nome}</b>, que não é o arquivo que o WhatsApp gera em Exportar conversa. O certo tem este nome e é de hoje:`;
  h.insertAdjacentHTML('afterend', `<div class="v2-errado" id="v2Errado" role="alert" aria-labelledby="v2ErT">
    <h2 id="v2ErT" tabindex="-1">${tit}</h2><p>${tx}</p>
    <div class="v2-certo"><span aria-hidden="true">${ip ? '🗜️' : '📄'}</span><span><b>Conversa do WhatsApp com ${state.modo === 'casal' ? 'nome da pessoa' : 'nome do grupo'}.${ip ? 'zip' : 'txt'}</b><small>Com o celular em inglês, o nome começa com "WhatsApp Chat".</small></span></div>
    <button type="button" class="btn btn-main" id="v2ErOutro">Escolher outro arquivo</button>
    <button type="button" class="btn btn-ghost" id="v2ErRever">Não tenho esse arquivo: rever como exportar</button></div>`);
  $('#v2ErOutro').onclick = () => { v2Ev('ob2_outro_arquivo', {de: 'arquivo_errado'}); $('#file')?.click(); };
  $('#v2ErRever').onclick = () => { v2Ev('ob2_rever_exportar', {de: 'arquivo_errado'}); V2.passo = 0; v2Exportar(); };
  window.scrollTo(0, 0); $('#v2ErT')?.focus({preventScroll: true});
}
const v2Data = t => t.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric'});

// poucas mensagens ou participantes: mostra o que foi encontrado, sem cravar a causa
function v2Problema(msgs){
  V2.lendo = false; anchor(true); v2Rota('/arquivo'); pilha(() => v2Problema(msgs), 'problema'); setSteps(0); V2.etapa = 'problema'; v2Ev('ob2_leitura', {resultado: msgs.length ? 'pouca_conversa' : 'formato_invalido'});
  const pessoas = new Set(msgs.map(m => m.a)).size;
  view.innerHTML = `<section class="screen">
    ${v2Selo()}
    <h1 style="font-size:clamp(26px,7.5vw,34px)">${msgs.length ? 'Esse arquivo tem pouca conversa' : 'Esse arquivo não parece uma conversa do WhatsApp'}</h1>
    ${msgs.length ? `<dl class="v2-achou">
      <div><dt>Mensagens</dt><dd>${fmt(msgs.length)}</dd></div>
      <div><dt>Participantes</dt><dd>${fmt(pessoas)}</dd></div>
      <div class="v2-l"><dt>Período</dt><dd>${v2Data(msgs[0].t)} a ${v2Data(msgs[msgs.length - 1].t)}</dd></div></dl>
      <p class="v2-aviso">Para montar a retrospectiva, precisamos de pelo menos 20 mensagens e 2 participantes.</p>
      <div class="v2-causas"><p class="small" style="margin:0"><b>Por que isso acontece?</b> O WhatsApp só exporta o que está guardado no celular onde você exportou. Algumas causas comuns:</p>
      <ul class="small"><li><b>Celular novo:</b> se você trocou de aparelho sem restaurar o backup, o histórico antigo não veio junto.</li><li><b>${state.modo === 'casal' ? 'Conversa recente' : 'Grupo novo'}:</b> se ${state.modo === 'casal' ? 'a conversa começou' : 'o grupo foi criado ou você entrou'} há pouco tempo, ainda não tem muita coisa.</li><li><b>Conversa apagada:</b> se alguém usou "Limpar conversa" neste celular, as mensagens antigas não estão mais nele.</li></ul>
      <p class="small" style="margin:0">Se outra pessoa ${state.modo === 'casal' ? 'da conversa' : 'do grupo'} tiver o histórico completo, peça para ela exportar, ou espere a conversa crescer.</p></div>`
    : `<p class="v2-aviso">Não encontramos mensagens no formato do WhatsApp. Use o arquivo gerado em <b>Exportar conversa</b> (.zip ou .txt), sem editar.</p>`}
    <button class="btn btn-main" id="v2Outro">Escolher outro arquivo</button>
    <button class="btn btn-ghost" id="v2Rever2">Rever como exportar</button>
    <button class="btn btn-ghost" id="v2Ex2">👀 Experimentar com um exemplo</button>
  </section>`;
  $('#v2Outro').onclick = () => { v2Ev('ob2_outro_arquivo', {de: 'problema'}); state.arquivo = null; home(); setTimeout(() => $('#file')?.click(), 0); };
  $('#v2Rever2').onclick = () => { v2Ev('ob2_rever_exportar', {de: 'problema'}); V2.passo = 0; v2Exportar(); };
  $('#v2Ex2').onclick = () => { v2Ev('ob2_demo', {de: 'problema'}); DUR = {}; run(state.modo === 'casal' ? demoCasal() : demoChat(), true); };
  window.scrollTo(0, 0);
}

// retomada: guarda só a etapa, o aparelho, o tipo de conversa e se a pessoa saiu para o WhatsApp (nunca o arquivo nem o texto)
function v2Salva(){ try { sessionStorage.setItem('rz_v2', JSON.stringify({etapa: V2.etapa, passo: V2.passo, how: state.how, modo: state.modo, saiu: !!V2.saiu})); } catch {} }
{ const _story = story; story = function(){ if (!V2.naRetro){ V2.naRetro = true; v2Ev('ob2_retrospectiva', {modo: state.modo}); } return _story.apply(this, arguments); }; }
function v2Restaura(){
  const r = V2_SALVO;
  if (!r || !['caminho', 'exportar', 'arquivo', 'lido'].includes(r.etapa)) return;
  if (r.how) state.how = r.how; if (r.modo) setModo(r.modo); V2.passo = r.passo || 0; V2.saiu = r.saiu;
  if (r.etapa === 'caminho') return v2Caminho();
  if (r.etapa === 'exportar' && !r.saiu) return v2Exportar();
  // voltou do WhatsApp com a página recarregada, ou estava escolhendo o arquivo: o arquivo precisa ser escolhido de novo
  if (r.saiu) v2Ev('ob2_voltou', {recarregou: true}); state.voltou = !!r.saiu; V2.recarregou = true; V2.saiu = false; home();
}


// duração de cada áudio .opus do zip (só exports "com mídia"): lê a última página Ogg do arquivo
async function duracoes(zip){
  const out = {}, lista = Object.values(zip.files).filter(z => /\.(?:opus|ogg)$/i.test(z.name)).slice(0, 5000);
  for (const z of lista){
    try {
      const b = await z.async('uint8array');
      for (let i = b.length - 27; i >= 0; i--){
        if (b[i]===0x4F && b[i+1]===0x67 && b[i+2]===0x67 && b[i+3]===0x53){
          let g = 0; for (let j = 7; j >= 0; j--) g = g*256 + b[i+6+j];
          if (g > 0 && g < 48000*3600) out[z.name.split('/').pop()] = g/48000; break;
        }
      }
    } catch {}
  }
  return out;
}
// nome do grupo pelo nome do arquivo do export ("Conversa do WhatsApp com X", "WhatsApp Chat - X")
// corta em até n caracteres sem partir emoji/bandeira ao meio
function cortaNome(s, n = 40){
  s = String(s || '');
  let gs; try { gs = [...new Intl.Segmenter('pt-BR', {granularity: 'grapheme'}).segment(s)].map(x => x.segment); } catch { gs = [...s]; }
  const out = []; let len = 0;
  for (const g of gs){ if (len + g.length > n) break; out.push(g); len += g.length; }
  // tira bandeira pela metade (uma letra regional sozinha)
  while (out.length && /^[\u{1F1E6}-\u{1F1FF}]$/u.test(out[out.length - 1])) out.pop();
  return out.join('').trim();
}
function nomeDoArquivo(nome){
  const n = limpaTxt(String(nome || '').split('/').pop()).replace(/\.(zip|txt)$/i, '').trim();
  const m = n.match(/^(?:Conversa do WhatsApp com|Conversa do WhatsApp -|WhatsApp Chat with|WhatsApp Chat -|Chat de WhatsApp con|Chat de WhatsApp -)\s*(.+)$/i);
  return m ? cortaNome(limpaTxt(m[1])) : '';
}
// ou pelo último "mudou o nome do grupo para ..." / "criou o grupo ..."
function nomeDaConversa(text){
  const rx = /(?:mudou o nome(?: do grupo)?(?: de [“"][^”"]*[”"])? para|mudou o assunto(?: de [“"][^”"]*[”"])? para|criou (?:o )?grupo|changed the (?:group name|subject)(?: from [“"][^”"]*[”"])? to|created group) [“"]([^”"\n]{1,40})[”"]/gi;
  let m, ult = ''; while ((m = rx.exec(text))) ult = limpaTxt(m[1]); return ult;
}
/* Conversa exportada COM mídia (fotos e vídeos) vira um .zip de centenas de MB ou GB. Abrir o arquivo
   inteiro na memória derruba a aba no celular (tela preta e recarrega). Aqui o .zip é lido aos pedaços:
   só o índice do fim do arquivo e a conversa (.txt); as fotos e os vídeos nunca são carregados. */
const ZIP_GRANDE = 25*1024*1024;
async function lerZipLeve(f){
  const fatia = async (a, b) => new Uint8Array(await f.slice(a, b).arrayBuffer());
  const u16 = (b, i) => b[i] | (b[i+1] << 8), u32 = (b, i) => (b[i] | (b[i+1] << 8) | (b[i+2] << 16) | (b[i+3] << 24)) >>> 0, u64 = (b, i) => u32(b, i) + u32(b, i + 4)*4294967296;
  const fimT = Math.min(f.size, 65557 + 20), fim = await fatia(f.size - fimT, f.size);
  let e = -1; for (let i = fim.length - 22; i >= 0; i--) if (u32(fim, i) === 0x06054b50){ e = i; break; }
  if (e < 0) throw new Error('zip sem índice');
  let n = u16(fim, e + 10), cdTam = u32(fim, e + 12), cdIni = u32(fim, e + 16);
  if (n === 0xFFFF || cdTam === 0xFFFFFFFF || cdIni === 0xFFFFFFFF){ // zip64 (mais de 4 GB ou 65 mil arquivos)
    const l = e - 20; if (l < 0 || u32(fim, l) !== 0x07064b50) throw new Error('zip64 sem localizador');
    const r = await fatia(u64(fim, l + 8), u64(fim, l + 8) + 56); if (u32(r, 0) !== 0x06064b50) throw new Error('zip64 sem índice');
    n = u64(r, 32); cdTam = u64(r, 40); cdIni = u64(r, 48);
  }
  if (cdTam > 64*1024*1024) throw new Error('índice grande demais');
  const cd = await fatia(cdIni, cdIni + cdTam), ents = [], dec = new TextDecoder(), dec437 = new TextDecoder('latin1');
  for (let p = 0, k = 0; k < n && p + 46 <= cd.length && u32(cd, p) === 0x02014b50; k++){
    const fl = u16(cd, p + 8), met = u16(cd, p + 10), nl = u16(cd, p + 28), xl = u16(cd, p + 30), cl = u16(cd, p + 32);
    let comp = u32(cd, p + 20), tam = u32(cd, p + 24), loc = u32(cd, p + 42);
    const nome = (fl & 0x800 ? dec : dec437).decode(cd.subarray(p + 46, p + 46 + nl));
    for (let x = p + 46 + nl, fx = x + xl; x + 4 <= fx; ){ const id = u16(cd, x), sz = u16(cd, x + 2); if (id === 1){ let q = x + 4; if (tam === 0xFFFFFFFF){ tam = u64(cd, q); q += 8; } if (comp === 0xFFFFFFFF){ comp = u64(cd, q); q += 8; } if (loc === 0xFFFFFFFF) loc = u64(cd, q); } x += 4 + sz; }
    ents.push({nome, met, comp, tam, loc}); p += 46 + nl + xl + cl;
  }
  const dados = async z => { const h = await fatia(z.loc, z.loc + 30); if (u32(h, 0) !== 0x04034b50) throw new Error('arquivo interno');
    const ini = z.loc + 30 + u16(h, 26) + u16(h, 28), b = await fatia(ini, ini + z.comp);
    if (z.met === 0) return b;
    if (z.met !== 8 || typeof DecompressionStream === 'undefined') throw Object.assign(new Error('sem_descompressao'), {semDec: true});
    return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
  const txts = ents.filter(z => /\.txt$/i.test(z.nome) && !/(^|\/)__MACOSX\//.test(z.nome) && z.tam < 300*1024*1024);
  const ent = txts.find(z => /^(?:.*\/)?(?:_chat|Conversa do WhatsApp|WhatsApp Chat|Chat de WhatsApp)/i.test(z.nome)) || txts.sort((a, b) => b.tam - a.tam)[0];
  if (!ent) return {semConversa: true, midias: ents.length};
  const u8 = await dados(ent), bom16 = (u8[0] === 0xFF && u8[1] === 0xFE) || (u8[0] === 0xFE && u8[1] === 0xFF);
  const text = new TextDecoder(bom16 ? (u8[0] === 0xFF ? 'utf-16le' : 'utf-16be') : 'utf-8').decode(u8);
  // duração dos áudios: só dos que estão guardados sem compressão, lendo o finalzinho de cada um
  const dur = {}, auds = ents.filter(z => /\.(?:opus|ogg)$/i.test(z.nome) && z.met === 0).slice(0, 3000);
  for (const z of auds){ try { const h = await fatia(z.loc, z.loc + 30), ini = z.loc + 30 + u16(h, 26) + u16(h, 28), t = Math.min(z.comp, 8192), b = await fatia(ini + z.comp - t, ini + z.comp);
    for (let i = b.length - 27; i >= 0; i--) if (b[i] === 0x4F && b[i+1] === 0x67 && b[i+2] === 0x67 && b[i+3] === 0x53){ let g = 0; for (let j = 7; j >= 0; j--) g = g*256 + b[i+6+j]; if (g > 0 && g < 48000*3600) dur[z.nome.split('/').pop()] = g/48000; break; } } catch {} }
  return {text, nome: ent.nome, dur, midias: ents.length - 1};
}
async function readFile(f){
  DUR = {}; state.grupo = nomeDoArquivo(f.name);
  const err = $('#err');
  try{
    let text;
    // .zip grande (exportado com mídia): lê só a conversa, sem carregar fotos e vídeos
    if (f.size > ZIP_GRANDE){
      const cab = new Uint8Array(await f.slice(0, 4).arrayBuffer().catch(() => new ArrayBuffer(0)));
      if (cab[0] === 0x50 && cab[1] === 0x4B){
        let z; try { z = await lerZipLeve(f); }
        catch (e) { throw Object.assign(new Error('Esse arquivo foi exportado com as fotos e os vídeos e ficou pesado demais para o celular. No WhatsApp, exporte de novo escolhendo Sem mídia: fica bem menor e abre na hora.'), {amigavel: true, comMidia: true}); }
        if (z.semConversa) throw Object.assign(new Error('Esse .zip não tem a conversa dentro. Use o arquivo que o WhatsApp gera em Exportar conversa (escolhendo Sem mídia).'), {amigavel: true});
        DUR = z.dur; if (!state.grupo) state.grupo = nomeDoArquivo(z.nome);
        try { evento('arquivo_com_midia', {tipo: 'zip'}); } catch {}
        await run(z.text.replace(/^\uFEFF/, ''), false);
        return;
      }
      if (f.size > 300*1024*1024) throw Object.assign(new Error('Esse arquivo é grande demais para ser uma conversa. Exporte de novo no WhatsApp escolhendo Sem mídia.'), {amigavel: true, comMidia: true});
    }
    let buf = state.arquivo === f && state.bytes;
    if (!buf){
      try { buf = await f.arrayBuffer(); }
      catch { throw Object.assign(new Error('O celular não deixou o site abrir esse arquivo. Escolha o arquivo de novo (de preferência salvo em Downloads) e toque em Continuar com este arquivo.'), {amigavel: true}); }
    }
    const u8 = new Uint8Array(buf);
    // zip pelo conteúdo (PK), não pelo nome: no Android o nome às vezes chega sem extensão
    if (u8[0] === 0x50 && u8[1] === 0x4B){
      const zip = await JSZip.loadAsync(buf);
      const txts = Object.values(zip.files).filter(z => !z.dir && /\.txt$/i.test(z.name) && !/(^|\/)__MACOSX\//.test(z.name));
      const entry = txts.find(z => /^(?:.*\/)?(?:_chat|Conversa do WhatsApp|WhatsApp Chat|Chat de WhatsApp)/i.test(z.name)) || txts.sort((a, b) => (b._data?.uncompressedSize || 0) - (a._data?.uncompressedSize || 0))[0];
      if (!entry) throw Object.assign(new Error('Esse .zip não tem a conversa dentro. Use o arquivo que o WhatsApp gera em Exportar conversa (escolhendo Sem mídia).'), {amigavel: true});
      text = await entry.async('string');
      if (!state.grupo) state.grupo = nomeDoArquivo(entry.name);
      DUR = await duracoes(zip);
    } else {
      // texto: UTF-8 (com ou sem BOM) ou UTF-16, que alguns Androids geram
      const bom16 = (u8[0] === 0xFF && u8[1] === 0xFE) || (u8[0] === 0xFE && u8[1] === 0xFF);
      text = new TextDecoder(bom16 ? (u8[0] === 0xFF ? 'utf-16le' : 'utf-16be') : 'utf-8').decode(u8);
    }
    text = text.replace(/^\uFEFF/, '');
    await run(text, false);
  }catch(e){ evento('upload_erro'); V2.lendo = false; const tipo = e && e.amigavel ? (e.comMidia ? 'com_midia' : /zip/.test(e.message) ? 'zip_sem_conversa' : 'nao_abriu') : 'erro_leitura'; v2Ev('ob2_leitura', {resultado: tipo}); if (!document.getElementById('v2Drop')) home(); v2Destrava(); v2ArquivoErrado(f.name, tipo); }
}
function carregando(titulo){
  { const vb = document.getElementById('voltar'); if (vb) vb.hidden = true; }
  anchor(false);
  view.innerHTML = `<section class="loader"><div class="trofinho" aria-hidden="true">${state.modo === 'casal' ? logoSVG('#E0245E', '#FFF3EC') : logoSVG('#FFC23C', '#1A0B2E')}</div><h2 id="lf">${titulo}</h2>
    <div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="pb"></i></div>
    <p class="cd" id="cd">calculando o tempo...</p><p class="small" id="pt"></p><p class="small">Tudo acontecendo no seu celular 🔒</p>${V2.etapa === 'arquivo' ? '<button type="button" class="btn btn-ghost" id="v2Cancela">Cancelar e escolher outro arquivo</button>' : ''}</section>`;
  document.getElementById('v2Cancela')?.addEventListener('click', () => { v2Ev('ob2_cancelou_leitura'); V2.cancelado = true; V2.lendo = false; state.arquivo = null; home(); });
  const t0 = performance.now();
  return (frac, txt) => {
    const pb = $('#pb'); if (!pb) return;
    pb.style.width = Math.round(frac*100) + '%'; pb.parentNode.setAttribute('aria-valuenow', Math.round(frac*100));
    const gasto = performance.now() - t0, falta = frac > .02 ? gasto/frac*(1-frac) : null;
    $('#cd').textContent = frac >= 1 ? 'pronto!' : falta === null ? 'calculando o tempo...' : `faltam ~${Math.max(1, Math.ceil(falta/1000))} s`;
    if (txt) $('#pt').textContent = txt;
  };
}
async function run(text, sample, retomando){
  setSteps(1); state.sample = sample;
  const prog = carregando('Lendo a conversa inteira, do começo ao fim...');
  const t0 = performance.now();
  const msgs = await parseChat(text, (f, n) => prog(f, `${fmt(n)} mensagens lidas`));
  if (performance.now() - t0 < 900) await sleep(900 - (performance.now() - t0));
  if (V2.cancelado){ V2.cancelado = false; return; }
  if (msgs.length < 20 || new Set(msgs.map(m=>m.a)).size < 2){
    if (!sample){ try { evento('arquivo_curto', {n: msgs.length}); } catch {} return v2Problema(msgs); }
    evento('upload_erro'); home(); const err = $('#err'); err.hidden = false;
    const dc = t => t.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit', year:'numeric'});
    err.textContent = msgs.length
      ? `Esse arquivo só tem ${msgs.length} ${msgs.length === 1 ? 'mensagem' : 'mensagens'} (de ${dc(msgs[0].t)} a ${dc(msgs[msgs.length - 1].t)}). O WhatsApp só exporta o que está guardado neste celular: se você trocou de aparelho sem backup ou entrou na conversa há pouco tempo, o histórico antigo não vem. Tente exportar do celular de outra pessoa da conversa.`
      : 'Esse arquivo não parece um export de conversa do WhatsApp. Confira o passo a passo e tente de novo.';
    try { evento('arquivo_curto', {n: msgs.length}); } catch {}
    return;
  }
  if (sample) state.grupo = state.modo === 'casal' ? 'Nosso Cantinho 💕' : 'Turma do Churras'; else if (!state.grupo) state.grupo = nomeDaConversa(text);
  if (!retomando){ SESS.put('conversa', {text, dur: DUR, grupo: state.grupo, modo: state.modo, how: state.how, sample}); try { sessionStorage.removeItem('rz_esc'); } catch {} }
  if (!retomando) evento('upload_ok', {faixa_msgs: msgs.length < 300 ? 'ate_300' : msgs.length <= 3000 ? '300_3000' : 'mais_3000', modo: state.modo, exemplo: !!sample});
  state.finalMedido = false;
  state.raw = msgs; state.alias = {}; state.hidden = new Set(); state.comparar = true; state.ctx = ''; state.intervaloVisto = false; state.spoilerVisto = false; state.livreUsadas = 0; state.palavra26 = null; state.intervaloAd = false;
  state.left = new Set(msgs.sys.filter(e => e.type === 'saiu' || e.type === 'removido').map(e => e.who));
  state.changed = new Set(msgs.sys.filter(e => e.type === 'numero').map(e => e.who));
  const autores = new Set(msgs.map(m => m.a));
  // todo mundo começa marcado, inclusive quem saiu do grupo (o aviso "Saiu do grupo" continua aparecendo)
  if (state.modo === 'casal' && autores.has(state.grupo)) state.grupo = ''; // "Conversa com Fulano" não vira nome do casal
  // conversa de 2 pessoas (em qualquer modo): pergunta se é um casal ou amigos/outra conversa
  if (retomando) return;
  const segue = () => { if (!sample && [...autores].filter(n => !state.hidden.has(n)).length === 2) return perguntaCasal([...autores].filter(n => !state.hidden.has(n)), roster); roster(); };
  if (!sample){ V2.lendo = false; V2.etapa = 'lido'; v2Salva(); v2Ev('ob2_leitura', {resultado: 'ok'}); }
  segue();
}
function perguntaCasal(nomes, seguir){
  const m = document.createElement('div');
  m.className = 'patro'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','pcT'); m.setAttribute('aria-describedby','pcD');
  m.innerHTML = `<div class="patro-box lemb">
    <div class="lemb-ic" aria-hidden="true">👀</div>
    <h2 id="pcT" style="font-size:26px;margin:0">Quem são vocês dois?</h2>
    <p class="lemb-tx" id="pcD">Essa conversa tem só duas pessoas: <b>${esc(nomes[0])}</b> e <b>${esc(nomes[1])}</b>. Casal ganha categorias de casal, o card "Nós dois" e o vídeo do casal. Amigos (ou qualquer outra dupla) seguem com as categorias e o visual dos grupos.</p>
    <button type="button" class="btn btn-main" id="pcSim">💘 Somos um casal</button>
    <button type="button" class="btn btn-ghost" id="pcNao">🤜🤛 Somos amigos (ou outra dupla)</button>
  </div>`;
  document.body.appendChild(m);
  const vai = casal => { if (casal){ setModo('casal'); if (state.grupo === nomes[0] || state.grupo === nomes[1] || !state.grupo) state.grupo = ''; } else if (state.modo === 'casal') setModo('amigos'); m.remove(); seguir(); };
  m.querySelector('#pcSim').onclick = () => vai(true);
  m.querySelector('#pcNao').onclick = () => vai(false);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') vai(false); });
  m.querySelector('#pcSim').focus();
}
const isFone = n => /^\+?[\d\s()\-]{8,}$/.test(n);
function roster(){
  anchor(false);
  ir('/turma');
  pilha(roster, 'turma');
  setSteps(1);
  const raw = state.raw, end = new Date(raw.reduce((a,m) => Math.max(a, +m.t), -Infinity)), info = {};
  for (const m of raw){
    const r = info[m.a] || (info[m.a] = {n:m.a, c:0, first:m.t, last:m.t, h:Array(24).fill(0), voc:{}, ts:[]});
    r.ts.push(+m.t);
    r.c++; if (m.t < r.first) r.first = m.t; if (m.t > r.last) r.last = m.t; r.h[m.t.getHours()]++;
    if (kind(m.b) === 'text') for (const w of (norm(m.b).match(/[\p{L}\p{Extended_Pictographic}]{3,}|\p{Extended_Pictographic}/gu) || [])) if (!STOP.has(w)) r.voc[w] = (r.voc[w]||0) + 1;
  }
  const todos = Object.values(info).sort((a,b) => b.c - a.c);
  for (const r of todos) r.ts.sort((a,b) => a - b);
  // casal: o nome do casal já vem preenchido com os dois primeiros nomes ("Ana & Bruno"); dá para trocar
  if (state.modo === 'casal' && !state.grupo && todos.length >= 2){ const pn = n => (limpaTxt(state.alias?.[n] || n).split(' ').find(w => /\p{L}/u.test(w)) || n); state.grupo = cortaNome(`${pn(todos[0].n)} & ${pn(todos[1].n)}`, 44); }
  const numeros = todos.filter(r => isFone(r.n)), pessoas = todos.filter(r => !isFone(r.n));
  const meses = r => Math.floor((end - r.last) / (30*864e5));
  const mmaa = t => t.toLocaleDateString('pt-BR', {month:'short', year:'numeric'});
  const dentro = todos.filter(r => !state.hidden.has(r.n) && !state.alias[r.n]).length;
  const sug = {}; for (const x of numeros) sug[x.n] = sugerir(x, pessoas, raw);
  // só aparece de cara quem precisa de atenção: sumido, saiu, nome parecido com outro, já juntado ou fora da cerimônia
  const ativos = pessoas.filter(r => !state.alias[r.n]);
  const primeiro = n => norm(limpaTxt(n)).split(/[^\p{L}]+/u).find(w => w.length >= 3) || '';
  const cont = {}; for (const r of ativos){ const p = primeiro(r.n); if (p) cont[p] = (cont[p] || 0) + 1; }
  const parecido = r => cont[primeiro(r.n)] > 1 || ativos.some(x => x !== r && norm(x.n).length >= 4 && norm(r.n).includes(norm(x.n)));
  const atencao = r => state.hidden.has(r.n) || state.left.has(r.n) || meses(r) >= 12 || parecido(r) || pessoas.some(x => state.alias[x.n] === r.n) || state.aberto === r.n;
  const aten = state.modo === 'casal' ? ativos : ativos.filter(atencao), resto = state.modo === 'casal' ? [] : ativos.filter(r => !atencao(r)), turmaOk = state.modo !== 'casal' && !aten.length;
  const membro = r => {
      const i = pessoas.indexOf(r), off = state.hidden.has(r.n), b = [];
      if (state.left.has(r.n)) b.push('🚪 Saiu do grupo');
      { const par = ativos.find(x => x !== r && (primeiro(x.n) && primeiro(x.n) === primeiro(r.n) || (norm(x.n).length >= 4 && (norm(r.n).includes(norm(x.n)) || norm(x.n).includes(norm(r.n)))))); if (par) b.push('👯 Nome parecido com ' + esc(par.n)); }
      const sumido = meses(r) >= 12;
      const juntos = pessoas.filter(x => state.alias[x.n] === r.n), nums = numeros.filter(x => state.alias[x.n] === r.n);
      const total = r.c + juntos.reduce((s,x) => s + x.c, 0) + nums.reduce((s,x) => s + x.c, 0);
      const aberto = state.aberto === r.n;
      const pal = n => norm(n).split(/[^\p{L}]+/u).filter(w => w.length >= 3), meu = pal(r.n);
      const depois = x => x.first > r.last ? 1 : 0;
      const opcoes = pessoas.filter(x => x.n !== r.n && !state.alias[x.n]).sort((x, y) => (pal(y.n).some(w => meu.includes(w)) - pal(x.n).some(w => meu.includes(w))) || (depois(y) - depois(x)) || x.n.localeCompare(y.n));
      return `<div class="mem${off ? ' off' : ''}${sumido && !off ? ' alerta' : ''}">
        <div class="mem-line">
          <input type="checkbox" id="in-${i}" data-in="${i}" ${off ? '' : 'checked'} aria-label="Incluir ${esc(r.n)} na cerimônia">
          <div class="mem-name">
            <b>${esc(r.n)}</b><span class="small">${fmt(total)} mensagens${nums.length ? ' + número antigo' : ''} · última em ${mmaa(r.last)}</span>
            ${b.length ? `<span class="chips">${b.map(x => `<span class="chip warn">${x}</span>`).join('')}</span>` : ''}
            ${sumido ? `<span class="sumido">⚠️ <b>Sem falar há ${meses(r)} meses.</b> ${off ? 'Fora da cerimônia.' : 'Trocou de número ou saiu do grupo?'}
              ${off ? '' : `<span class="sumido-bts"><button type="button" class="btn btn-main mini" data-open="${i}" aria-expanded="${aberto}">${aberto ? 'Cancelar' : '🔗 Trocou de número (duplicado)'}</button><button type="button" class="btn btn-ghost mini" data-tira="${i}">🚪 Saiu: tirar da cerimônia</button></span>`}</span>` : ''}
            ${sumido && !off ? '' : `<button type="button" class="lnk dup" data-open="${i}" aria-expanded="${aberto}">${aberto ? 'Cancelar' : 'Contato duplicado?'}</button>`}
          </div>
        </div>
        ${juntos.length ? `<p class="small">🔗 Inclui ${juntos.map(j => esc(j.n)).join(', ')} · <button type="button" class="lnk" data-sep="${i}">Separar</button></p>` : ''}
        ${aberto ? `<div class="merge">
          <label class="small" for="mg-${i}">${esc(r.n)} é a mesma pessoa que... <span class="small">(junta na hora e fica o nome com mais mensagens)</span></label>
          <select id="mg-${i}" data-mg="${i}"><option value="">Escolher pessoa</option>${opcoes.map(x => `<option>${esc(x.n)}</option>`).join('')}</select>
        </div>` : ''}
      </div>`; };
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Antes de começar · ${state.modo === 'casal' ? 'Confira os nomes' : 'Confira a turma'}</p>
    <h1 style="font-size:36px">${dentro} pessoas na cerimônia</h1>
    <div class="panel"><label class="ask" for="gn">${state.modo === 'casal' ? 'Nome do casal' : 'Nome do grupo'} <span class="small">(aparece nos cards)</span></label>
      <input id="gn" type="text" maxlength="44" value="${esc(state.grupo)}" placeholder="${state.modo === 'casal' ? 'Ex.: Eu e você' : 'Ex.: Família Silva'}" autocomplete="off" style="width:100%;padding:14px 16px;border-radius:14px;border:1.5px solid var(--linha);background:var(--noite);color:var(--areia);font:inherit;font-size:17px"></div>
    ${state.modo === 'casal' ? '' : `<div class="panel"><p class="ask" id="tipoG">Que tipo de grupo é? <span class="small">(muda as categorias)</span></p>
      <div class="modes" role="group" aria-labelledby="tipoG">
        ${Object.entries(MODOS).filter(([k]) => k !== 'casal').map(([k,m]) => `<button type="button" class="mode" data-m="${k}" style="--c:${m.c}" aria-pressed="${state.modo===k}"><span class="em">${m.e}</span>${m.n}</button>`).join('')}
      </div></div>`}
    ${todos.length > 12 ? `<button class="btn btn-main" id="go2" type="button" style="width:100%">Tudo certo, começar →</button><p class="small" style="margin:-4px 0 0;text-align:center">Ou revise a turma abaixo antes.</p>` : ''}
    ${numeros.length ? `${numeros.length > 4 ? `<details class="nums" id="numsD"${state.numAberto ? ' open' : ''}><summary><b>📞 +${numeros.length} números sem nome</b><span class="small">Entram na cerimônia como estão. Toque para revisar ou tirar.</span></summary>
    <div class="btn-row"><button type="button" class="btn btn-ghost mini" id="numFora">Tirar todos os números da cerimônia</button></div>` : '<h2 style="font-size:24px">📞 Números desconhecidos</h2>'}
    <p class="small">Costumam ser alguém que trocou de número. Comparamos quando cada um falou e o jeito de escrever para sugerir quem é.</p>
    <div class="mems">${numeros.map((x,i) => {
      const s = sug[x.n], junto = state.alias[x.n], fora = state.hidden.has(x.n);
      return `<div class="mem${junto || fora ? ' off' : ''}">
        <b>${esc(x.n)}</b><span class="small">${fmt(x.c)} mensagens · de ${mmaa(x.first)} a ${mmaa(x.last)}</span>
        ${junto ? `<p>🔗 Contando como <b>${esc(junto)}</b></p><button type="button" class="btn btn-ghost mini" data-undo="${i}">Desfazer</button>`
        : fora ? `<p>Fora da cerimônia</p><button type="button" class="btn btn-ghost mini" data-undo="${i}">Desfazer</button>`
        : `${s ? `<p class="hint">Parece ser <b>${esc(s.nome)}</b>: ${juntar(s.motivos)}.</p>
            <div class="btn-row"><button type="button" class="btn btn-main mini" data-ok="${i}">✅ É ${esc(s.nome)}</button><button type="button" class="btn btn-ghost mini" data-out="${i}">Tirar da cerimônia</button></div>`
          : `<p class="hint">Não conseguimos descobrir quem é.</p><button type="button" class="btn btn-ghost mini" data-out="${i}">Tirar da cerimônia</button>`}
          <label class="small" for="pick-${i}">${s ? 'Não é? Escolha quem é:' : 'Se souber, escolha quem é:'}</label>
          <select id="pick-${i}" data-pick="${i}"><option value="">Escolher pessoa</option>${pessoas.map(p => `<option>${esc(p.n)}</option>`).join('')}</select>`}
      </div>`; }).join('')}</div>${numeros.length > 4 ? '</details>' : ''}` : ''}
    <h2 style="font-size:24px"${turmaOk ? ' hidden' : ''}>${state.modo === 'casal' ? '💘 Vocês dois' : '👀 Vale conferir'}</h2>
    <p class="small"${turmaOk ? ' hidden' : ''}>${state.modo === 'casal' ? 'Se a mesma pessoa aparece duas vezes (trocou de número), toque em "Contato duplicado?".' : 'Mostramos só quem pode precisar de ajuste: quem sumiu, quem saiu e nomes parecidos (pode ser a mesma pessoa com outro número). O resto já está certo.'}</p>
    <div class="btn-row"${state.modo === 'casal' || turmaOk ? ' hidden' : ''}><button class="btn btn-ghost mini" id="inat">💤 Tirar quem não fala há 12+ meses</button><button class="btn btn-ghost mini" id="todos">Incluir todo mundo</button></div>
    ${aten.length ? `<div class="mems">${aten.map(membro).join('')}</div>` : `<div class="turma-ok"><span class="tok-ic" aria-hidden="true">✅</span><div><b>Turma conferida: tudo certo!</b><span>Ninguém sumido e sem nomes repetidos. É só começar.</span></div></div>`}
    ${resto.length ? `<details class="nums" id="todosD"${state.todosAberto ? ' open' : ''}><summary><b>👥 Ver ${aten.length ? 'os outros ' : 'todos os '}${resto.length} integrantes</b><span class="small">${turmaOk ? 'Só se quiser conferir.' : 'Tudo certo com eles. Toque se quiser conferir.'}</span></summary><div class="mems">${resto.map(membro).join('')}</div></details>` : ''}
    <label class="optin"><input type="checkbox" id="cmp"${state.comparar === false ? '' : ' checked'}><span>📊 ${state.modo === 'casal' ? 'Comparar com outros casais do Retrozap' : 'Comparar meu grupo com outros grupos do Retrozap'}<span class="small">Vem marcado e você pode desmarcar. Só sobem números do ${state.modo === 'casal' ? 'casal' : 'grupo inteiro'}, como o total de mensagens. Nenhuma mensagem, nome ou telefone sai do celular.</span></span></label>
    <p class="small como-calc"><a href="/como-calculamos" target="_blank" rel="noopener">Como o ranking é calculado<span class="sr-only"> (abre em outra aba)</span></a></p>
    <p class="err" role="alert" id="rerr" hidden></p>
    <button class="btn btn-main" id="go">Tudo certo, começar →</button>
  </section>`;
  const redraw = () => { const y = scrollY; roster(); scrollTo(0, y); };
  $('#todosD')?.addEventListener('toggle', e => { state.todosAberto = e.target.open; });
  view.querySelectorAll('.mode').forEach(b => b.onclick = () => { const k = b.dataset.m; evento('modo_escolhido', {modo: k}); setModo(k); redraw(); view.querySelector(`[data-m="${k}"]`)?.focus({preventScroll:true}); });
  $('#numsD')?.addEventListener('toggle', e => { state.numAberto = e.target.open; });
  $('#numFora')?.addEventListener('click', () => { for (const x of numeros) if (!state.alias[x.n]) state.hidden.add(x.n); redraw(); });
  $('#go2')?.addEventListener('click', () => $('#go').click());
  view.querySelectorAll('[data-open]').forEach(bt => bt.onclick = () => { const n = pessoas[+bt.dataset.open].n; state.aberto = state.aberto === n ? null : n; state.mgAlvo = null; redraw(); });
  view.querySelectorAll('[data-mg]').forEach(sl => sl.onchange = () => { if (!sl.value) return;
    const a = state.aberto, b = sl.value, tot = n => pessoas.filter(x => x.n === n || state.alias[x.n] === n).reduce((t, x) => t + x.c, 0);
    const fica = tot(a) >= tot(b) ? a : b, sai = fica === a ? b : a;
    for (const k of Object.keys(state.alias)) if (state.alias[k] === sai) state.alias[k] = fica;
    state.alias[sai] = fica; state.hidden.delete(fica); state.aberto = null; state.mgAlvo = null; redraw(); });
  view.querySelectorAll('[data-tira]').forEach(bt => bt.onclick = () => { state.hidden.add(pessoas[+bt.dataset.tira].n); redraw(); });
  view.querySelectorAll('[data-keep]').forEach(bt => bt.onclick = () => {
    const a = state.aberto, b = state.mgAlvo, fica = bt.dataset.keep === 'a' ? a : b, sai = fica === a ? b : a;
    for (const k of Object.keys(state.alias)) if (state.alias[k] === sai) state.alias[k] = fica;
    state.alias[sai] = fica; state.hidden.delete(fica);
    state.aberto = null; state.mgAlvo = null; redraw();
  });
  view.querySelectorAll('[data-sep]').forEach(bt => bt.onclick = () => { const n = pessoas[+bt.dataset.sep].n; for (const p of pessoas) if (state.alias[p.n] === n) delete state.alias[p.n]; redraw(); });
  view.querySelectorAll('[data-in]').forEach(c => c.onchange = () => { const n = pessoas[+c.dataset.in].n; c.checked ? state.hidden.delete(n) : state.hidden.add(n); redraw(); });
  view.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { const x = numeros[+b.dataset.ok]; state.alias[x.n] = sug[x.n].nome; redraw(); });
  view.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { state.hidden.add(numeros[+b.dataset.out].n); redraw(); });
  view.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => { const n = numeros[+b.dataset.undo].n; delete state.alias[n]; state.hidden.delete(n); redraw(); });
  view.querySelectorAll('[data-pick]').forEach(sl => sl.onchange = () => { if (sl.value){ state.alias[numeros[+sl.dataset.pick].n] = sl.value; redraw(); } });
  $('#inat').onclick = () => { pessoas.forEach(r => { if (meses(r) >= 12) state.hidden.add(r.n); }); redraw(); };
  $('#todos').onclick = () => { state.hidden.clear(); state.alias = {}; redraw(); };
  $('#go').onclick = async () => {
    { const g = $('#go'); g.disabled = true; const pagar = await precisaPagar(); g.disabled = false; if (pagar) return paywall(() => $('#go').click()); }
    const msgs = state.raw.filter(m => !state.hidden.has(m.a) && !state.hidden.has(state.alias[m.a])).map(m => ({t:m.t, a:state.alias[m.a] || m.a, b:m.b}));
    if (new Set(msgs.map(m => m.a)).size < 2){ const e = $('#rerr'); e.hidden = false; e.textContent = 'Deixe pelo menos duas pessoas na cerimônia.'; return; }
    if (state.modo === 'casal' && new Set(msgs.map(m => m.a)).size > 2){ const e = $('#rerr'); e.hidden = false; e.textContent = 'No modo casal, deixe só as duas pessoas da conversa (ou volte e escolha "Um grupo").'; return; }
    try { sessionStorage.setItem('rz_esc', JSON.stringify({alias: state.alias, hidden: [...state.hidden], comparar: state.comparar, grupo: state.grupo, modo: state.modo})); } catch {}
    await analisar();
    story();
  };
  $('#gn').oninput = e => { state.grupo = cortaNome(limpaTxt(e.target.value), 44); };
  $('#cmp').onchange = e => { state.comparar = e.target.checked; };
  window.scrollTo(0,0);
}
const MIN_2026 = 300;
const base = () => state.base26 ? state.d26 : state.data;
// 2026 com quem já estava no grupo antes: mesma data de entrada do histórico e quem não falou nada no ano (conta 0, para o Fantasma)
function completa26(d26, D){
  const ini = new Date(ANO_MOMENTO, 0, 1), por = new Map(D.people.map(p => [p.name, p]));
  for (const p of d26.people){ const h = por.get(p.name); if (h && h.ini) p.ini = h.ini; }
  const tem = new Set(d26.people.map(p => p.name));
  for (const h of D.people) if (!tem.has(h.name) && h.ini && h.ini < ini){
    const z = {}; for (const [k, v] of Object.entries(h)) z[k] = typeof v === 'number' ? 0 : Array.isArray(v) ? [] : v instanceof Date ? v : (v && typeof v === 'object') ? (ArrayBuffer.isView(v) ? new v.constructor(v.length) : {}) : v;
    z.name = h.name; z.ini = h.ini; d26.people.push(z);
  }
}
async function analisar(){
  const msgs = state.raw.filter(m => !state.hidden.has(m.a) && !state.hidden.has(state.alias[m.a])).map(m => ({t:m.t, a:state.alias[m.a] || m.a, b:m.b}));
  msgs.sys = state.raw.sys; msgs.perdidas = state.raw.perdidas;
  const prog = carregando('Analisando todas as mensagens...');
  state.data = await analyze(msgs, f => prog(f, `${fmt(Math.round(f*msgs.length))} de ${fmt(msgs.length)} mensagens analisadas`));
  state.data.perdidas = state.raw.perdidas || 0;
  // o Retrozap é de 2026: troféus, personagens e imagens usam só 2026 (o histórico fica no Ato I e no resumo).
  // Grupo com pouca conversa em 2026 (menos de MIN_2026 mensagens) volta para a conversa toda, com aviso.
  state.d26 = null; const m26 = state.data.msgs.filter(m => m.t.getFullYear() === ANO_MOMENTO);
  if (m26.length >= 20) try { state.d26 = await analyze(m26); completa26(state.d26, state.data); } catch {}
  state.base26 = !!(state.d26 && state.d26.total >= MIN_2026);
  state.compP = comparar(state.data); // em segundo plano; a resposta aparece no Ato I e no Gran Finale
  prog(1); await sleep(300);
  state.awards = buildAwards(base()); state.idx = 0;
}
// volta para a mesma tela depois de recarregar (ou de voltar do WhatsApp no iPhone)
async function retomar(tela){
  let esc = null; try { esc = JSON.parse(sessionStorage.getItem('rz_esc') || 'null'); } catch {}
  if (!tela){ SESS.limpa(); return; } // aba nova: apaga o que tiver sobrado de outra visita
  const c = await SESS.get('conversa'); if (!c?.text) return;
  try {
    DUR = c.dur || {}; state.how = c.how || state.how; setModo((esc && esc.modo) || c.modo || 'amigos'); state.grupo = c.grupo || '';
    await run(c.text, !!c.sample, true);
    if (tela === 'turma' || !esc){ PILHA.length = 0; PILHA.push({f: inicio, k: 'inicio'}); return roster(); }
    state.alias = esc.alias || {}; state.hidden = new Set(esc.hidden || []); state.comparar = esc.comparar; state.grupo = esc.grupo || state.grupo;
    await analisar();
    state.spoilerVisto = true; state.intervaloVisto = true;
    PILHA.length = 0; PILHA.push({f: inicio, k: 'inicio'});
    const m = tela.match(/^premio(\d+)$/);
    if (m){ state.idx = Math.min(+m[1], state.awards.length - 1); return award(); }
    ({prologo: story, categorias: lineup, todas: () => revelarTodas(state.idx), resumo: suspense, fim: () => fimTela(true), final: personagensTela}[tela] || story)();
  } catch { SESS.limpa(); inicio(); }
}
// Sugere quem é um número desconhecido: alguém que começou a falar quando o número parou,
// que quase não falava ao mesmo tempo que ele e que escreve parecido (horários, palavras, emojis).
function sugerir(x, pessoas, raw){
  const ate = (ts, v) => { let lo = 0, hi = ts.length; while (lo < hi){ const md = (lo + hi) >> 1; if (ts[md] <= v) lo = md + 1; else hi = md; } return lo; }; // quantos horários ≤ v
  const cos = (a, b) => { let s = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++){ s += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; } return na && nb ? s / Math.sqrt(na*nb) : 0; };
  const topo = v => new Set(Object.entries(v).sort((a,b) => b[1]-a[1]).slice(0, 25).map(e => e[0]));
  const tx = topo(x.voc), trocas = (raw.sys || []).filter(e => e.type === 'numero');
  let melhor = null;
  for (const p of pessoas){
    const junto = (ate(p.ts, +x.last) - ate(p.ts, +x.first - 1)) / p.c;
    if (junto > .25) continue; // falavam ao mesmo tempo: provavelmente pessoas diferentes
    const tp = topo(p.voc), comuns = [...tx].filter(w => tp.has(w)).length;
    const estilo = .5*cos(x.h, p.h) + .5*(comuns / Math.max(1, Math.min(tx.size, tp.size)));
    const passou = p.first >= new Date(+x.last - 60*864e5);
    const aviso = trocas.some(e => e.who === p.n && Math.abs(e.t - x.last) < 90*864e5);
    const score = (1 - junto)*.3 + estilo*.4 + (passou ? .2 : 0) + (aviso ? .4 : 0);
    const motivos = [];
    if (aviso) motivos.push(`${p.n} avisou que trocou de número nessa época`);
    if (passou) motivos.push(`começou a falar quando este número parou`);
    if (estilo > .45) motivos.push('escreve parecido');
    if (!melhor || score > melhor.score) melhor = {nome:p.n, score, motivos};
  }
  return melhor && melhor.score >= .55 && melhor.motivos.length ? melhor : null;
}

const juntar = arr => arr.length > 1 ? arr.slice(0,-1).join(', ') + ' e ' + arr.at(-1) : (arr[0] || '');
// mensagens por ano (gráfico do Ato I e do card de resumo)
function porAno(d){
  if (d._anos) return d._anos; const o = {};
  for (const m of d.msgs){ const y = m.t.getFullYear(); o[y] = (o[y]||0) + 1; }
  return (d._anos = Object.entries(o).map(([y, n]) => ({y: +y, n})).sort((a, b) => a.y - b.y).slice(-10));
}
const curto = n => n >= 1e6 ? nfmt1(n/1e6) + ' mi' : n >= 1e4 ? fmt(Math.round(n/1000)) + ' mil' : fmt(n);
function graficoAnos(d){
  const L = porAno(d), mx = Math.max(1, ...L.map(x => x.n)), parcial = d.end.getFullYear() === L.at(-1)?.y && d.end.getMonth() < 11;
  return `<div class="anos" role="img" aria-label="Mensagens por ano: ${L.map(x => `${x.y}, ${fmt(x.n)}`).join('; ')}">${L.map(x => `<div class="ano${x.y === ANO_MOMENTO ? ' atual' : ''}" aria-hidden="true"><span class="v">${curto(x.n)}</span><i style="height:${Math.max(3, Math.round(x.n/mx*100))}%"></i><span class="y">${x.y}</span></div>`).join('')}</div>
    ${parcial ? `<p class="small" style="margin:0">${L.at(-1).y} vai até ${d.end.toLocaleDateString('pt-BR', {day:'numeric', month:'long'})}.</p>` : ''}`;
}
// posição no ranking (Top X%), quando o servidor responde; null = não mostra
const topDe = k => { const t = state.comp?.top?.[k]; return t && t <= 50 ? t : null; };
// como mostrar a posição: "Top X%" só quando é bom (até 50%); de 51% a 90% vira "mais X que Y% dos grupos"; pior que isso, ou sem base suficiente, não aparece
const semTipo = () => !!state.data?.semTipo;
const nomeCat = n => semTipo() && /Podcaster|Locutor/.test(n) ? 'Inimigo do Texto' : n;
const DOS = () => state.modo === 'casal' ? 'dos casais' : 'dos grupos';
const UNID_RANK = {total:'mensagens', hist_total:'mensagens', audios:'áudios', hist_audios:'áudios', risadas:'risadas', figurinhas:'figurinhas', madrugada:'mensagens de madrugada', bomdia:'bons dias', amor:'declarações de amor', coracoes:'corações', palavrao:'palavrões', apagadas:'mensagens apagadas'};
function rankTxt(k){
  const t = state.comp?.top?.[k]; if (!t || t >= 100) return null;
  if (k === 'dias'){ const y = 100 - t; return y >= 10 ? (state.modo === 'casal' ? `📅 Conversa mais antiga que a de ${y}% dos casais` : `📅 Grupo mais antigo que ${y}% dos grupos`) : null; }
  if (t <= 50) return `🏅 Top ${t}% ${quemBrasil()}`;
  const y = 100 - t; return y >= 10 && UNID_RANK[k] ? `📊 Mais ${UNID_RANK[k]} que ${y}% ${DOS()}` : null;
}
const quemBrasil = () => state.modo === 'casal' ? 'dos casais do Brasil' : 'do Brasil';
function quemAudio(d){
  const tot = d.people.reduce((s, p) => s + p.audio, 0); if (!tot) return [];
  return d.people.filter(p => p.audio > 0).sort((a, b) => b.audio - a.audio).slice(0, 3).map(p => ({n: p.name, pct: Math.round(p.audio/tot*100)}));
}
// resumo desde o início: mensagens, áudios, páginas + horas para ler, frase mais dita e gíria
function resumoInicio(d){
  const lv = livro(d), au = audios(d), fr = frase(d), desde = d.start.toLocaleDateString('pt-BR', {month:'long', year:'numeric'});
  const dias = Math.max(1, Math.round((d.end - d.start)/864e5) + 1), md = d.total/dias, f = [];
  f.push({e:'💬', big:`${fmt(d.total)} mensagens`, sub:`desde ${desde} · média de ${md >= 10 ? fmt(Math.round(md)) : md.toFixed(1).replace('.', ',')} por dia`, top:'hist_total dias'});
  if (d.semTipo) f.push({e:'📎', big:`${fmt(d.midiaGen)} mídias`, sub:'fotos, vídeos, áudios e figurinhas juntos', curto:'fotos, vídeos, áudios e figurinhas',
    quem: '', nota: true});
  else if (au){ const q = quemAudio(d); f.push({e:'🎧', big:`${fmt(d.audioN)} áudios`, sub:`${au.txt} · ${au.comp.replace(/^[\d.]+ áudios · /, '')}`, top:'hist_audios',
    quem: q.length ? `${state.modo === 'casal' ? 'Quem manda mais' : 'Quem mais manda'}: ${q.map(x => `${x.n} ${x.pct}%`).join(' · ')}` : ''}); }
  f.push({e:'📚', big:`${fmt(lv.pags)} ${lv.pags === 1 ? 'página' : 'páginas'} · ${tempoLeitura(d.palavras)}`, sub:`se ${state.modo === 'casal' ? 'a conversa' : 'o grupo'} virasse livro · ${tempoLeitura(d.palavras)} para ler tudo, sem parar · ${lv.comp}`, curto: lv.comp});
  // frase mais dita: só no casal e com 10+ repetições (em grupo errava mais do que acertava)
  if (state.modo === 'casal' && fr && d.lema && d.lema[1] >= 10) f.push({e:'🗣️', big:fr.txt, sub:fr.sub});
  if (d.giria && d.giria[1] >= 3) f.push({e:'🤙', big:`“${d.giria[0]}”`, sub:`a gíria oficial · ${fmt(d.giria[1])} vezes`});
  return f;
}
const itemRes = x => `<div class="res-i"><span aria-hidden="true">${x.e}</span><div><b>${esc(x.big)}</b><span class="small">${esc(x.sub)}</span>${x.quem ? `<span class="quem">🎙️ ${esc(x.quem)}</span>` : ''}${x.top ? `<span class="pills" data-top="${x.top}" hidden></span>` : ''}</div></div>`;
function preencheTops(){
  if (state.modo === 'casal' && state.compFeito && !state.comp && state.comparar !== false){ const el = view.querySelector('[data-top]');
    if (el && !el.dataset.formacao){ el.dataset.formacao = '1'; el.innerHTML = '<span class="pill igual">🏗️ Ranking dos casais em formação</span>'; el.hidden = false; } return; }
  view.querySelectorAll('[data-top]').forEach(el => { const L = el.dataset.top.split(' ').map(rankTxt).filter(Boolean);
    if (L.length){ el.innerHTML = L.map(t => `<span class="pill pos">${esc(t)}</span>`).join(''); el.hidden = false; } });
}
function story(){
  anchor(true);
  ir('/conhecendo'); evento('prologo_visto');
  pilha(story, 'prologo');
  const d = state.data, P = d.people, tot = d.total, m = state.modo; setSteps(1);
  const nome = classificar(d, m), [em, porque] = PERSONAS[nome];
  const dias = Math.max(1, Math.round((d.end - d.start)/864e5) + 1);
  const anos = Math.floor(dias/365), meses = Math.floor((dias % 365)/30.4);
  const dur = [anos ? `${anos} ${anos > 1 ? 'anos' : 'ano'}` : '', meses ? `${meses} ${meses > 1 ? 'meses' : 'mês'}` : ''].filter(Boolean).join(' e ') || `${dias} dias`;
  const dataLonga = t => t.toLocaleDateString('pt-BR', {day:'numeric', month:'long', year:'numeric'});
  const b = x => `<b>${esc(x)}</b>`;
  const quem = m === 'casal' ? (P[1] ? `${b(P[0].name)} e ${b(P[1].name)}` : b(P[0].name)) : state.grupo ? b(state.grupo) : 'Esse grupo';
  const papo = {casal:'o amor nunca ficou sem assunto', amigos:'a resenha nunca parou', familia:'a família nunca ficou sem assunto', trabalho:'o expediente nunca acabou de verdade', comunidade:'a vizinhança nunca ficou em silêncio'}[m];
  const ps = [m === 'casal' ? `${quem} conversam há ${dur}, e ${papo}.` : `${quem} existe há ${dur}, e ${papo}.`];
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${m === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Ato I · Conhecendo ${m === 'casal' ? 'o casal' : 'o grupo'}</p>
    <div class="persona"><span class="em" aria-hidden="true">${em}</span><div><span class="small">A classificação ${m === 'casal' ? 'do casal' : 'do grupo'} é</span><h1>${nome}</h1><span class="small">${porque}</span></div></div>
    <div class="tale">${ps.map((p,i) => `<p style="animation-delay:${i*.35}s">${p}</p>`).join('')}</div>
    <div class="badge"><span aria-hidden="true">📅</span><span>A primeira mensagem foi em <b>${dataLonga(d.start)}</b>. A última, em <b>${dataLonga(d.end)}</b>.${d.perdidas ? ` ${fmt(d.perdidas)} linhas não puderam ser lidas.` : ''}</span></div>
    ${d.semTipo ? `<div class="badge"><span aria-hidden="true">📱</span><span><b>Export do Android sem mídia.</b> Nesse formato o WhatsApp escreve só "mídia oculta", sem dizer se era áudio, foto ou figurinha. Por isso juntamos tudo em <b>mídias</b> e o Podcaster vira o <b>Inimigo do Texto</b>.</span></div>` : ''}
    <div class="panel"><h2 style="font-size:22px;margin:0">📈 Mensagens ano a ano</h2>${graficoAnos(d)}</div>
    ${m === 'casal' ? `<div class="panel num-livre"><img id="numImg" class="num-mini" alt="">
      <div class="num-tx"><h2>Mostrem o número de vocês</h2><p class="small" style="margin:0">Grátis, em 9:16, pronto para o status e os stories.</p>
      <button type="button" class="btn btn-main" id="numSh">📤 Compartilhar</button></div></div>` : ''}
    <p class="lead" style="text-align:center;font-size:20px"><b style="color:var(--areia)">${m === 'casal' ? 'Quem é mais romântico? Quem ri mais? Quem pede desculpas?' : 'Quem fala mais? Quem some? Quem manda áudio de 5 minutos?'}</b><br>Tudo isso vai ser revelado agora.</p>
    <button class="btn btn-main" id="go">Ver as categorias →</button>
  </section>`;
  $('#go').onclick = () => lineup(); // casal também segue grátis até o fim (04/12)
  if ($('#numImg')){
    // card grátis no meio da cerimônia: já dá para mostrar algo (e o link do site vai junto)
    const desenha = () => { const el = $('#numImg'); if (el?.isConnected){ el.src = drawNumero(); el.alt = altNumero(); } };
    FILA_IMG.push(desenha); rodaFilaImg(); (state.compP || Promise.resolve()).then(() => { FILA_IMG.push(desenha); rodaFilaImg(); });
    $('#numSh').onclick = async () => { await prontoArte(); const url = drawNumero(), blob = paraBlob(url), nome = 'retrozap-numero-do-casal.png', texto = convite('resumo');
      let pode = false; try { pode = !!navigator.canShare?.({files: [new File([blob], nome, {type: 'image/png'})]}); } catch {}
      if (pode){ if (await compartilhaArquivo(blob, nome, texto) === 'ok') oferecerLink(texto); } else openCard(() => url, texto, altNumero()); };
  }
  preencheTops(); (state.compP || Promise.resolve()).then(() => { if (view.querySelector('[data-top]')) preencheTops(); });
  window.scrollTo(0,0);
}
function stats(){ story(); } // os números agora fazem parte do prólogo
const PERSONAS = {
  'Resenha da Madrugada':['🌙','Mais de 12% das mensagens saem entre meia-noite e 5h da manhã.'],
  'Fábrica de Risada':['😂','Mais de 20% das mensagens têm risada.'],
  'Museu da Figurinha':['🖼️','Figurinhas passam de 8% de tudo o que é enviado.'],
  'Rádio do Grupo':['🎙️','Áudios passam de 5% das mensagens.'],
  'Escritório Paralelo':['💼','O grupo fala quase o dobro nos dias úteis do que no fim de semana.'],
  'Resenha Raiz':['🍻','Amigos com conversa equilibrada: nenhum hábito domina.'],
  'Família Unida e Barulhenta':['🏡','Família ativa, sem um hábito que domine a conversa.'],
  'O Time que Não Desliga':['🌙','Mais de 35% das mensagens chegam depois das 19h ou no fim de semana.'],
  'Expediente Raiz':['💼','A conversa acontece no horário comercial; o fim de semana é sagrado.'],
  'Time Engajado':['🚀','Time que conversa com frequência, sem exagero de horário.'],
  'Central de Avisos':['📋','Muitos avisos, lembretes e comunicados.'],
  'Feirinha do Bairro':['🏷️','Anúncios de venda, desapego e doação dominam a conversa.'],
  'Comunidade Ativa':['🏘️','Comunidade que conversa, se ajuda e troca indicações.'],
  'Casal Grudento':['🫶','Mais de 40 mensagens por dia. Vocês não desgrudam.'],
  'Casal Coruja':['🌙','Mais de 12% das mensagens saem de madrugada.'],
  'Casal Meme':['😂','Risada em mais de 20% das mensagens. O amor é uma piada interna.'],
  'Casal Podcast':['🎙️','Áudios passam de 5% das mensagens.'],
  'Casal Romântico':['💘','Declarações de amor em mais de 3% das mensagens.'],
  'Casal Equilibrado':['💞','Amor, rotina e conversa na medida certa.']
};
const PERSONAS_MODO = {
  amigos:['Resenha da Madrugada','Fábrica de Risada','Museu da Figurinha','Rádio do Grupo','Escritório Paralelo','Resenha Raiz'],
  familia:['Resenha da Madrugada','Fábrica de Risada','Museu da Figurinha','Rádio do Grupo','Escritório Paralelo','Família Unida e Barulhenta'],
  trabalho:['O Time que Não Desliga','Expediente Raiz','Time Engajado'],
  comunidade:['Feirinha do Bairro','Central de Avisos','Comunidade Ativa'],
  casal:['Casal Grudento','Casal Coruja','Casal Meme','Casal Podcast','Casal Romântico','Casal Equilibrado']
};
const CONTEXTOS = {
  amigos:['da escola','da faculdade','de infância','do futebol','do trabalho','da balada'],
  familia:['da família toda','dos primos','dos irmãos','de pais e filhos'],
  trabalho:['do time','da empresa','de um projeto','com clientes'],
  comunidade:['do prédio','do bairro','da escola dos filhos','de um hobby','de corrida','de pets'],
  casal:['namorando','casados','ficando','à distância','juntos há anos']
};
function classificar(d, m){
  const P = d.people, tot = d.total, sum = k => P.reduce((s,p) => s + p[k], 0), texts = sum('text') || 1;
  const util = (d.days[1]+d.days[2]+d.days[3]+d.days[4]+d.days[5])/5, fds = (d.days[0]+d.days[6])/2;
  const night = sum('night')/tot, laugh = sum('laugh')/texts, stick = sum('sticker')/tot, audio = sum('audio')/tot, after = sum('after')/tot;
  if (m === 'casal'){ const dias = Math.max(1, (d.end - d.start)/864e5); return tot/dias > 40 ? 'Casal Grudento' : night > .12 ? 'Casal Coruja' : laugh > .2 ? 'Casal Meme' : audio > .05 ? 'Casal Podcast' : sum('teamo')/texts > .03 ? 'Casal Romântico' : 'Casal Equilibrado'; }
  if (m === 'trabalho') return after > .35 ? 'O Time que Não Desliga' : util > fds*2 ? 'Expediente Raiz' : 'Time Engajado';
  if (m === 'comunidade') return sum('vende') > sum('aviso') && sum('vende') > 5 ? 'Feirinha do Bairro' : sum('aviso') > 5 ? 'Central de Avisos' : 'Comunidade Ativa';
  if (night > .12) return 'Resenha da Madrugada';
  if (laugh > .2) return 'Fábrica de Risada';
  if (stick > .08) return 'Museu da Figurinha';
  if (audio > .05) return 'Rádio do Grupo';
  if (util > fds*3){ let exp = 0; for (const x of d.msgs){ const w = x.t.getDay(), h = x.t.getHours(); if (w > 0 && w < 6 && h >= 9 && h < 18) exp++; } if (exp/tot >= .6) return 'Escritório Paralelo'; }
  return m === 'familia' ? 'Família Unida e Barulhenta' : 'Resenha Raiz';
}

function lineup(){
  anchor(true);
  ir('/categorias');
  pilha(lineup, 'categorias');
  setSteps(2);
  const ativos = state.awards.filter(a => !a.honra), bonus = state.bonus || [];
  const linha = (a, tag) => `<div class="cat${tag ? ' bon' : ''}"><span class="em" aria-hidden="true">${a.e}</span><div class="ct"><b>${a.n}</b><span class="small">${esc(a.crit)}</span></div>${tag ? '<span class="st">extra</span>' : ''}</div>`;
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Ato II · As categorias</p>
    <h1 style="font-size:36px">${ativos.length} troféus em disputa. Quem leva?</h1>
    <p class="lead">${state.base26 ? `Os troféus contam só as mensagens de ${ANO_MOMENTO}.` : `Pouca conversa em ${ANO_MOMENTO}, então os troféus contam desde o início.`} Uma por vez: dê seu palpite, raspe ou revele.</p>
    <div class="cats">${ativos.map(a => linha(a)).join('')}</div>
    ${anuncio('categorias')}
    <button class="btn btn-ghost" id="spoil" type="button" style="width:100%">📲 Última chance: ${state.modo === 'casal' ? 'mandar o spoiler' : 'mandar o spoiler no grupo'}</button>
    <button class="btn btn-main" id="go">🥁 Revelar as categorias</button>
  </section>`;
  intervaloComercial(); ativaAnuncios(); popSpoiler(ativos, award); // o pop-up já mostra as categorias: dele vai direto para o 1º prêmio
  $('#spoil').onclick = () => openCard(() => drawSpoiler(ativos), convite('spoiler', ativos.length), `Spoiler${state.grupo ? ' do grupo ' + state.grupo : ''}: os ${ativos.length} troféus em disputa são ${juntar(ativos.map(a => a.n))}. Quem leva cada um?`);
  $('#go').onclick = award;
  window.scrollTo(0,0);
}

// "Agora é a hora": antes da revelação, convida a mandar o spoiler no grupo (uma vez por retrospectiva)
function popSpoiler(ativos, comecar){
  if (state.spoilerVisto || !ativos.length) return; state.spoilerVisto = true;
  const casal = state.modo === 'casal', n = ativos.length, url = drawSpoiler(ativos), antes = document.activeElement, m = document.createElement('div');
  const alt = `Spoiler: os ${n} troféus em disputa são ${juntar(ativos.map(a => a.n))}.`;
  m.className = 'patro'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'spT'); m.setAttribute('aria-describedby', 'spD');
  m.innerHTML = `<div class="patro-box lemb">
    <button type="button" class="pw-x" id="spX" aria-label="Fechar">✕</button>
    <p class="eyebrow" style="margin:0">Antes da revelação</p>
    <h2 id="spT" style="font-size:28px;margin:0">👀 Agora é a hora!</h2>
    <p class="lemb-tx" id="spD">${casal ? `São ${n} troféus em disputa. Mande o spoiler para o seu amor e apostem: quem leva cada um?` : `São ${n} troféus em disputa. Mande o spoiler no grupo, deixe a galera palpitar quem leva cada um e depois volte com os resultados.`}</p>
    <img src="${url}" alt="${esc(alt)}" class="sp-img">
    <button type="button" class="btn btn-main" id="spOk">📤 ${casal ? 'Mandar o spoiler' : 'Mandar o spoiler no grupo'}</button>
    <button type="button" class="btn btn-ghost" id="spNao">Agora não, começar a revelação</button>
  </div>`;
  document.body.appendChild(m);
  const fecha = () => { m.remove(); try { antes?.focus(); } catch {} };
  const ev = n2 => { try { if (typeof evento === 'function') evento(n2); } catch {} };
  ev('spoiler_popup');
  m.querySelector('#spX').onclick = fecha; m.querySelector('#spNao').onclick = () => { fecha(); comecar?.(); };
  m.querySelector('#spOk').onclick = async () => {
    ev('spoiler_popup_clique');
    const blob = paraBlob(url), nome = 'retrozap-spoiler.png', f = new File([blob], nome, {type: 'image/png'});
    let pode = false; try { pode = !!navigator.canShare?.({files: [f]}); } catch {}
    fecha(); comecar?.();
    if (pode){ if (await compartilhaArquivo(blob, nome, convite('spoiler', n)) === 'ok') oferecerLink(convite('spoiler', n)); } else openCard(() => url, convite('spoiler', n), alt);
  };
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  m.addEventListener('click', e => { if (e.target === m) fecha(); });
  m.querySelector('#spOk').focus();
}
function award(){
  anchor(true);
  ir('/premios/' + (state.idx + 1));
  { const i = state.idx; pilha(() => { state.idx = i; award(); }, 'premio' + i); }
  setSteps(2);
  const a = state.awards[state.idx], n = state.awards.length;
  if (a.honra){
    view.innerHTML = `<section class="screen">
      <p class="count">Prêmio ${state.idx+1} de ${n}</p>
      <div class="award"><div class="em" aria-hidden="true">✨</div><h1 class="h-award">${a.n}</h1><p class="crit">${a.crit}</p>
        <div class="chips" style="justify-content:center">${a.people.map(p=>`<span class="chip">${esc(p.name)} · ${fmt(p.count)} msgs</span>`).join('')}</div>
        <p class="frase">Presença confirmada na cerimônia. Todo grupo precisa de vocês.</p></div>
      <div class="nav"><button class="btn btn-main" id="next">Próximo →</button></div></section>`;
    $('#next').onclick = next; return;
  }
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <div class="tp" aria-hidden="true"><span>Troféu ${state.idx+1} de ${n}</span><span>Ato II</span></div><div class="tp-bar" aria-hidden="true"><i style="width:${Math.round((state.idx+1)/n*100)}%"></i></div>
    <p class="sr-only">Ato II · Categoria ${state.idx+1} de ${n}</p>
    <div class="award">
      <div class="em" aria-hidden="true">${a.e}</div>
      <h1 class="h-award">${a.n}</h1>
      <p class="crit">${esc(a.crit)}</p>
      <div id="game" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px"></div>
      <div id="res" class="reveal" aria-live="polite" hidden></div>
    </div>
    ${state.idx >= Math.ceil(n/2) && state.idx < n - 1 ? `<button type="button" class="lnk todas" id="todas">⏩ Revelar as ${n - state.idx} que faltam de uma vez</button>` : ''}
    <div class="acao"><button class="btn btn-main" id="rvl"></button><button class="btn btn-ghost" id="next" style="flex:0 1 auto;max-width:46%">${state.idx === n-1 ? 'Pular para o final' : 'Pular →'}</button></div>
  </section>`;
  view.querySelector('section').classList.add('com-acao');
  $('#next').onclick = next;
  $('#todas')?.addEventListener('click', () => revelarTodas(state.idx));
  const jogo = ({podio, palpite, raspadinha, chute})[a.mech](a, $('#game'));
  $('#rvl').textContent = jogo.txt; $('#rvl').onclick = () => { $('#rvl').disabled = true; jogo.fn(); };
  window.scrollTo(0,0);
}
// "Revelar todas": a partir da metade, mostra de uma vez os vencedores que faltam (com o card de cada um)
function revelarTodas(de){
  anchor(true);
  pilha(() => revelarTodas(de), 'todas');
  setSteps(2);
  try { if (typeof evento === 'function') evento('revelou_todas', {faltavam: state.awards.length - de}); } catch {}
  const L = state.awards.slice(de).filter(a => !a.honra && a.winner);
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Ato II · Os últimos troféus</p>
    <h1 style="font-size:32px">E os vencedores são...</h1>
    <div class="todas-l">${L.map((a, i) => `<div class="todas-i">
      <span class="em" aria-hidden="true">${a.e}</span>
      <div><span class="small">${esc(a.n)}</span><b>${esc(a.winner.name)}</b><span class="small">${esc(vunid(a, a.winner.v))}${a.ranked[1] ? ` · 2º ${esc(a.ranked[1].name)}` : ''}</span></div>
      <button type="button" class="btn btn-ghost mini" data-card="${i}" aria-label="Gerar card de ${esc(a.n)}">📲 Card</button>
    </div>`).join('')}</div>
    <button class="btn btn-main" id="go">Ir para o Gran Finale 🥁</button>
  </section>`;
  view.querySelectorAll('[data-card]').forEach(b => b.onclick = () => { const a = L[+b.dataset.card]; openCard(() => cardAward(a), convite('premio', a), `Card do prêmio ${a.n}: ${a.winner.name}, com ${vunid(a, a.winner.v)}`); });
  $('#go').onclick = () => { state.idx = state.awards.length; suspense(); };
  confetti(); window.scrollTo(0,0);
}
function next(){
  state.idx++;
  const meio = Math.ceil(state.awards.filter(a => !a.honra).length / 2);
  if (state.idx === meio && !state.intervaloAd && anuncio('intervalo')) return intervaloAnuncio();
  if (state.idx < state.awards.length) return award();
  if (state.noBonus) return fimTela(true);
  suspense();
}
// O auge: o resumo do grupo, revelado fato a fato, terminando no card para mandar no WhatsApp
function altResumo(d){
  return `Resumo ${state.modo === 'casal' ? 'do casal' : 'do grupo'}${state.grupo ? ' ' + state.grupo : ''}, desde o início: ` + resumoInicio(d).map(x => `${x.big} (${x.sub})`).join('; ') + `. Mensagens por ano: ${porAno(d).map(x => `${x.y}: ${fmt(x.n)}`).join(', ')}.`;
}

// Ato III · Gran Finale: o nosso 2026 (mensagens, áudios, risadas, assunto, destaques) e o vídeo
function fatosFinale(){
  const so26 = !!state.compD, D = state.data, casal = state.modo === 'casal', f = [];
  const pills = x => [x.vs && {c: x.up === true ? 'sobe' : x.up === false ? 'desce' : 'igual', t: x.vs}, x.rank && {c: 'pos', t: x.rank}].filter(Boolean);
  const PIADA = {
    figurinhas: () => 'Quando faltam palavras, sobra figurinha.', fotos: () => 'Tudo documentado. Nada fica sem prova.', palavrao: () => 'A mãe de alguém aqui está decepcionada.', apagadas: () => 'O que será que tinha ali?', madrugada: () => 'Alguém aqui dorme?', bomdia: () => 'O sol só nasce depois do bom dia do grupo.',
    amor: () => 'Declarações registradas em cartório.', coracoes: () => 'O teclado de vocês só tem coração.',
    total: x => x.up === true ? (casal ? 'Vocês estão mais grudados do que nunca.' : 'O grupo está mais falante do que nunca.') : x.up === false ? 'Menos papo, mais vida real? Duvido.' : casal ? 'Quem ama fala. Muito.' : 'Nem um dia de paz.',
    audios: () => 'E ninguém ouviu em 2x. Mentira.',
    risadas: () => casal ? 'O amor é uma piada interna.' : 'Rir é o idioma oficial do grupo.'};
  // desde o início, no mesmo quadro do número de 2026
  const ri = resumoInicio(D), riMsg = ri.find(x => x.e === '💬'), riAud = ri.find(x => x.e === '🎧' || x.e === '📎');
  const desde = {total: riMsg && {t: riMsg.big, s: riMsg.sub, top: 'hist_total dias'}, audios: riAud && {t: riAud.big, s: riAud.sub, top: riAud.top, quem: riAud.quem}};
  if (so26) for (const x of nums26(4))
    f.push({e: x.e, big: fmt(x.n), num: x.n, sub: `${x.k === 'total' ? 'mensagens' : x.t} em ${ANO_MOMENTO} · ${ate26()}`, pills: pills(x), desde: desde[x.k] || (semTipo() && x.k === 'fotos' ? desde.audios : null), piada: (PIADA[x.k] || PIADA.audios)(x)});
  else { const s = k => D.people.reduce((t, p) => t + (p[k] || 0), 0);
    for (const [e, n, t, k] of [['💬', D.total, 'mensagens', 'total'], ['🎧', s('audio'), 'áudios', 'audios'], ['😂', s('laugh'), 'risadas', 'risadas'], ['🖼️', s('sticker'), 'figurinhas', 'figurinhas']].filter(x => x[1] >= 3).slice(0, 4)) f.push({e, big: fmt(n), num: n, sub: `${t} desde o início`, pills: [], piada: PIADA[k]({})}); }
  // curiosidades desde o início num quadro só: livro, gíria (e a frase do casal)
  const cur = ri.filter(x => x.e === '📚' || x.e === '🤙' || x.e === '🗣️');
  if (cur.length) f.push({e: '📚', lista: cur, titulo: casal ? 'Curiosidades de vocês' : 'Curiosidades do grupo', piada: 'Tudo isso desde a primeira mensagem.'});
  const as = assunto26();
  if (as) f.push({e: as.e, big: as.txt, sub: `o assunto mais falado ${so26 ? 'de ' + ANO_MOMENTO : 'desde o início'} · ${fmt(as.n)} mensagens`, piada: casal ? 'Já sabem o programa do fim de semana.' : 'Os assuntos que nunca morrem.'});
  const ds = destaques26('fantasma');
  if (ds.length) f.push({e: '🏅', destaques: ds, piada: 'Ninguém foi poupado.'});
  return f;
}
function suspense(){
  anchor(false);
  ir('/resumo');
  pilha(suspense, 'resumo');
  setSteps(3);
  const d = state.data, fatos = fatosFinale(), casal = state.modo === 'casal', so26 = !!state.compD;
  let i = -1;
  view.innerHTML = `<section class="screen wr" style="align-items:center;text-align:center">
    ${state.sample ? `<span class="sample">${casal ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <h1 class="sr-only">Gran Finale: o nosso ${ANO_MOMENTO}</h1>
    <p class="eyebrow" aria-hidden="true">Ato III · Gran Finale</p>
    <div class="dots" aria-hidden="true">${fatos.map(() => '<i></i>').join('')}</div>
    <div id="sl" class="slide" aria-live="polite">
      <div class="crown" style="font-size:84px" aria-hidden="true"><span class="tambor">🥁</span></div>
      <h1 style="font-size:34px">${so26 ? `Agora, o nosso ${ANO_MOMENTO}` : 'Agora, os números finais'}</h1>
      <p class="lead">${so26 ? `Como foi ${casal ? 'o ano de vocês' : 'o ano do grupo'}, comparado com os anos anteriores e com ${casal ? 'os casais' : 'os grupos'} do Brasil.` : 'Os números que ninguém pediu, mas que todo mundo vai querer mandar no grupo.'}</p>
    </div>
    <button class="btn btn-main" id="rl" style="width:100%">Começar →</button>
    ${so26 && state.comp ? `<p class="small como-calc fin"><a href="/como-calculamos" target="_blank" rel="noopener">Como calculamos o ranking<span class="sr-only"> (abre em outra aba)</span></a></p>` : ''}
  </section>`;
  const sl = $('#sl'), bt = $('#rl'), dots = view.querySelectorAll('.dots i');
  const conta = (el, alvo, txt) => {
    const t0 = performance.now(), dur = 900;
    const viva = el.closest('[aria-live]'); viva?.setAttribute('aria-busy', 'true');
    const passo = agora => { if (!el.isConnected) return; const p = Math.min(1, (agora - t0)/dur); el.textContent = p < 1 ? fmt(Math.round(alvo*(1 - Math.pow(1 - p, 3)))) + txt.replace(/^[\d.]+/, '') : txt; if (p < 1) requestAnimationFrame(passo); else viva?.removeAttribute('aria-busy'); };
    requestAnimationFrame(passo);
  };
  const mostra = x => {
    sl.innerHTML = x.lista
      ? `<div class="em-g" aria-hidden="true">${x.e}</div><h2 style="font-size:30px">${esc(x.titulo)} <span class="tag-periodo">desde o início</span></h2>
         <div class="res-l" style="text-align:left">${x.lista.map(itemRes).join('')}</div><p class="piada">${esc(x.piada)}</p>`
      : x.destaques
      ? `<div class="em-g" aria-hidden="true">${x.e}</div><h2 style="font-size:30px">Top 3 destaques de ${ANO_MOMENTO}</h2>
         <div class="dest">${x.destaques.map(y => `<div><span aria-hidden="true">${y.e}</span><div><span class="small">${esc(y.t)}</span><b>${esc(y.n)}</b><span class="small">${esc(y.v)}</span></div></div>`).join('')}</div>
         <p class="piada">${esc(x.piada)}</p>`
      : `<div class="em-g" aria-hidden="true">${x.e}</div><div class="big${/^[\d.]+/.test(x.big) ? '' : ' txt'}" id="bg">${esc(x.big)}</div><p class="sub">${esc(x.sub)}</p>
         ${x.pills?.length ? `<div class="pills" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${x.pills.map(p => `<span class="pill ${p.c}">${esc(p.t)}</span>`).join('')}</div>` : ''}
         ${x.desde ? `<div class="desde"><span class="tag-periodo">desde o início</span><b>${esc(x.desde.t)}</b><span class="small">${esc(x.desde.s)}</span>${x.desde.quem ? `<span class="quem">🎙️ ${esc(x.desde.quem)}</span>` : ''}${x.desde.top ? `<span class="pills" data-top="${x.desde.top}" hidden></span>` : ''}</div>` : ''}
         <p class="piada">${esc(x.piada)}</p>`;
    preencheTops();
    if (x.num && /^[\d.]+/.test(x.big)) conta($('#bg'), x.num, x.big);
  };
  bt.onclick = () => {
    i++;
    if (i < fatos.length){ dots[i].classList.add('on'); mostra(fatos[i]); bt.textContent = i === fatos.length - 1 ? 'Continuar: ainda tem mais →' : 'Próximo →'; }
    else if (sl.isConnected) fimTela();
    window.scrollTo(0,0);
  };
  window.scrollTo(0,0);
}
// vídeo de ~30 s (prévia tocando + baixar). Usado no Gran Finale e na seção Para compartilhar.
function videoHTML(casal){
  if (!videoSuportado()) return '';
  return `<figure class="card-fim video-fim"><figcaption>🎬 Vídeo ${casal ? 'do casal' : 'do grupo'} <span class="small">· ${state.data ? Math.round(cenasVideo(state.data).T.fim + 2.6) : 30} segundos · ${state.compD ? 'foco em ' + ANO_MOMENTO : 'desde o início'}</span></figcaption>
    <div class="vwrap"><canvas id="vlive" class="rimg" width="540" height="960" role="img" aria-label="Prévia do vídeo ${casal ? 'do casal' : 'do grupo'}: ${casal ? 'os nomes, as mensagens do ano, os troféus, o boletim e o mapa astral' : 'o nome do grupo, as mensagens do ano, a manchete do tagarela, os troféus e os destaques'}"></canvas><button type="button" class="vpausa" id="vpausa" aria-label="Pausar prévia">❚❚</button></div>
    <p class="small" id="vmsg" role="status" style="margin:0">${premiumLocal() ? 'Um toque: o vídeo fica pronto em segundos e abre as opções do celular (salvar na galeria, WhatsApp, Instagram).' : 'A prévia é grátis. Para salvar e compartilhar o vídeo, é Premium.'}</p>
    <button type="button" class="btn btn-main" id="vger" style="width:100%">${premiumLocal() ? '📤 Salvar ou compartilhar' : '🔒 Salvar ou compartilhar'}</button></figure>`;
}
// um botão só: abre a folha de compartilhar do celular (salvar na galeria, WhatsApp, Instagram...); no computador, baixa o arquivo
async function compartilhaArquivo(blob, nome, texto){
  const f = new File([blob], nome, {type: blob.type});
  let pode = false; try { pode = !!navigator.canShare?.({files: [f]}); } catch {}
  if (pode){
    try { if (texto){ try { await navigator.share({files: [f], text: texto}); try { if (typeof evento === 'function') evento('compartilhou', {tipo: blob.type.split('/')[0]}); } catch {} return 'ok'; } catch (e){ if (e?.name === 'AbortError' || e?.name === 'NotAllowedError') throw e; } }
      await navigator.share({files: [f]}); try { if (typeof evento === 'function') evento('compartilhou', {tipo: blob.type.split('/')[0]}); } catch {} return 'ok'; }
    catch (e){ if (e?.name === 'AbortError') return 'cancelado'; if (e?.name === 'NotAllowedError') return 'sem-gesto'; }
  }
  const dw = (typeof DOWN !== 'undefined' && DOWN) || await window.claude?.use?.('downloads').catch(() => null);
  if (dw){ try { await dw.save({filename: nome, data: blob}); return 'baixou'; } catch {} }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'baixou';
}
function ligaVideo(d, casal, refaz){
  if ($('#vlive')) tocaPrevia($('#vlive'), d);
  if (!$('#vger')) return;
  let vid = null;
  const nome = () => `retrozap-${casal ? 'casal' : 'grupo'}.${vid.ext}`;
  const manda = async () => {
    const bt = $('#vger'), msg = $('#vmsg'), r = await compartilhaArquivo(vid.blob, nome(), convite('video'));
    // o celular só abre o compartilhar logo depois de um toque: se o vídeo demorou, pede mais um toque
    if (r === 'sem-gesto'){ bt.textContent = '📤 Vídeo pronto! Toque para salvar ou compartilhar'; msg.textContent = 'Seu vídeo está pronto.'; return; }
    bt.textContent = '📤 Salvar ou compartilhar de novo';
    msg.textContent = r === 'baixou' ? 'Vídeo baixado! Procure na pasta de downloads.' : r === 'ok' ? 'Pronto! 🎉' : 'Seu vídeo está pronto. Toque de novo quando quiser.';
    if (r === 'ok') oferecerLink(convite('video'));
  };
  $('#vger').onclick = async () => {
    const bt = $('#vger'), msg = $('#vmsg');
    if (vid) return manda();
    if (!premiumLocal() && !state.videoOk){ bt.disabled = true; const ok = await premiumLiberado(); bt.disabled = false;
      if (ok) state.videoOk = true; else return paywall(refaz, 'video'); }
    bt.disabled = true;
    try {
      try { vid = await gravarVideoRapido(d, f => { bt.textContent = `🎬 Preparando o vídeo... ${Math.round(f*100)}%`; }); }
      catch { vid = await gravarVideo(d, t => { bt.textContent = `🎬 Preparando o vídeo... ${Math.max(0, Math.ceil(VID_DUR - t))}s`; }); }
      bt.disabled = false; msg.textContent = 'Pronto!';
      await manda();
    } catch { msg.textContent = 'Não deu para gerar o vídeo neste navegador. Use as imagens.'; bt.textContent = '🎬 Tentar de novo'; bt.disabled = false; }
  };
}
// final: para compartilhar (vídeo e imagens) e extras (categoria livre e personagens)
// categoria livre: a pessoa digita uma palavra e vê quem mais falou (tudo calculado aqui no aparelho)
const LIVRE_MAX = 5;
const livreRestam = () => Math.max(0, LIVRE_MAX - (state.livreUsadas || 0));
// libera palavrões leves (porra, cacete, pqp, merda, droga...) e bloqueia o resto: ofensas, racismo, xenofobia, conteúdo sexual
const palavraProibida = w => PALAVRAO_FORTE.test(norm(w).replace(/[^\p{L}\p{N}]/gu, ''));
function contaPalavra(d, palavra){
  const w = norm(palavra).replace(/[^\p{L}\p{N}]/gu, ''), rx = new RegExp(`(^|[^\\p{L}\\p{N}])${w}(s|es)?(?=[^\\p{L}\\p{N}]|$)`, 'gu'), c = {};
  for (const m of d.msgs){ if (kind(m.b) !== 'text') continue; const n = (norm(m.b).match(rx) || []).length; if (n) c[m.a] = (c[m.a]||0) + n; }
  return Object.entries(c).sort((x, y) => y[1] - x[1]);
}
const FILA_IMG = []; let filaRodando = false;
function imgSobDemanda(el, fz){
  if (!el) return;
  const vai = () => { FILA_IMG.push(() => { if (el.isConnected) el.src = fz(); }); rodaFilaImg(); };
  try { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); vai(); } }, {rootMargin: '900px 0px'}); io.observe(el); } catch { vai(); }
}
function rodaFilaImg(){
  if (filaRodando) return; filaRodando = true;
  const passo = () => { const f = FILA_IMG.shift(); if (!f){ filaRodando = false; return; } prontoArte().then(() => { try { f(); } catch {} setTimeout(passo, 80); }); };
  passo();
}
const liberado = () => premiumLocal() || (!state.planoTeste && !!state.premOk);
function fimTela(semFesta){
  anchor(false);
  ir('/fim'); if (!semFesta && !state.finalMedido){ state.finalMedido = true; evento('final_visto', {modo: state.modo}); }
  pilha(() => fimTela(true), 'fim');
  setSteps(3);
  const d = state.data, casal = state.modo === 'casal' && d.people.length === 2, so26 = !!state.compD, livre = liberado();
  // casal sem Premium (04/12): o Quadro de troféus é grátis; as outras imagens aparecem embaçadas, com cadeado
  const tranca = id => casal && !livre && id !== 3;
  const fig = (id, cap, per, alt, selo) => `<figure class="card-fim${selo ? ' esp' : ''}${tranca(id) ? ' trancado' : ''}">${selo ? `<span class="selo-esp${/TOP BRASIL/.test(selo) ? ' br' : ''}">${selo}</span>` : ''}<figcaption>${cap} <span class="small">· ${per}</span></figcaption>${tranca(id) ? `<div class="rimg-tr"><img id="rimg${id}" class="rimg" alt="" aria-hidden="true"><span class="rimg-cad" aria-hidden="true">🔒</span></div><p class="sr-only">Prévia embaçada. Liberada no acesso ilimitado.</p>` : `<img id="rimg${id}" class="rimg" alt="${esc(alt)}">`}
    <button type="button" class="btn btn-main" id="sv${id}" style="width:100%">${tranca(id) ? '🔓 Liberar esta imagem' : '📤 Salvar ou compartilhar'}</button></figure>`;
  const persos = personagens(base(), campeao().by), ESP = 'Mídia especial';
  view.innerHTML = `<section class="screen wr" style="align-items:center;text-align:center">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">${esc(state.grupo || nomePadrao())}</p>
    <section class="compartilhar" aria-labelledby="cmpT">
      <h1 id="cmpT" style="font-size:clamp(30px,9vw,40px);margin:0">📲 Mídias ${casal ? 'de vocês' : 'do grupo'}</h1>
      <p class="small">Para compartilhar onde quiser: ${casal ? 'um com o outro' : 'no grupo'}, nos stories, no status. Tudo é feito aqui no seu celular.</p>
      ${(() => { const per = so26 ? 'só ' + ANO_MOMENTO : 'desde o início', itens = casal
          ? [videoHTML(casal), fig(6, '🧾 Recibo do amor', per, altRecibo(d), ESP), fig(10, '📋 Boletim do casal', per, altBoletim(), ESP), fig(13, '✨ Horóscopo do casal', 'desde o início', altAstral(), ESP), fig(7, '💞 Placar do casal', per, altPlacar(d)), fig(5, '💞 Nós dois: um contra o outro', per, altCasal(d)), fig(3, '🏆 Quadro de troféus', state.base26 ? 'só ' + ANO_MOMENTO : 'desde o início', altTop10()), fig(1, '📸 Resumo do casal', 'desde o início', altResumo(d)), so26 ? fig(4, `🗓️ O nosso ${ANO_MOMENTO}`, 'só ' + ANO_MOMENTO, altNosso2026()) : '', rankingOk() ? fig(18, 'Top Brasil dos casais', 'só ' + ANO_MOMENTO, altRanking(), 'TOP BRASIL') : ''].filter(Boolean)
          : [videoHTML(casal), fig(14, '📰 Diário da Turma', per, altDiario(), ESP), dadosGrupo().fp && fig(15, '👻 Procura-se', 'desde o início', altProcurado(), ESP), plantaoInfo() ? fig(17, '🚨 Plantão do Zap', 'só ' + ANO_MOMENTO, altPlantao(), 'Rara: só no Top 10%') : '', hitsGrupo().length ? fig(16, '📻 Rádio Turma FM', 'desde o início', altRadio(), ESP) : '', fig(3, '🏆 Quadro de troféus', state.base26 ? 'só ' + ANO_MOMENTO : 'desde o início', altTop10()), fig(9, `💬 ${so26 ? 'O número de ' + ANO_MOMENTO : 'O número do grupo'}`, per, altNumero()), fig(1, '📸 Resumo do grupo', 'desde o início', altResumo(d)), so26 ? fig(4, `🗓️ Nosso ${ANO_MOMENTO}`, 'só ' + ANO_MOMENTO, altNosso2026()) : '', rankingOk() ? fig(18, 'Top Brasil', 'só ' + ANO_MOMENTO, altRanking(), 'TOP BRASIL') : ''].filter(Boolean);
        // grátis: o carrossel abre no Quadro de troféus (dá para mandar na hora) e o vídeo com cadeado vai para o fim
        // (antes do Top Brasil, que é sempre o último). Premium: ordem de sempre, com o vídeo primeiro.
        if (!premiumLocal()){ const q = itens.findIndex(x => x.includes('id="rimg3"')); if (q > 0) itens.unshift(...itens.splice(q, 1));
          const v = itens.findIndex(x => x.includes('video-fim')); if (v >= 0){ const [vid] = itens.splice(v, 1), br = itens.findIndex(x => x.includes('id="rimg18"')); itens.splice(br >= 0 ? br : itens.length, 0, vid); } }
        return `<p class="carr-dica" aria-hidden="true">👉 Arraste para o lado: são ${itens.length} mídias</p><div class="carr-box"><button type="button" class="carr-lado esq" data-carr="-1" aria-label="Mídia anterior">‹</button><div class="carr" id="carr" role="region" aria-roledescription="carrossel" aria-label="Vídeo e imagens para compartilhar" tabindex="0">${itens.map((x, i) => `<div class="carr-i" role="group" aria-roledescription="item" aria-label="${i + 1} de ${itens.length}">${x}</div>`).join('')}</div><button type="button" class="carr-lado dir" data-carr="1" aria-label="Próxima mídia">›</button></div>
        <div class="carr-nav"><button type="button" class="carr-seta" data-carr="-1" aria-label="Anterior">‹ Anterior</button><div class="carr-dots">${itens.map((_, i) => `<button type="button" data-dot="${i}" aria-label="Ver item ${i + 1} de ${itens.length}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div><button type="button" class="carr-seta prox" data-carr="1" aria-label="Próximo">Próximo ›</button></div><p class="carr-n small" aria-hidden="true">1 de ${itens.length}</p><p class="sr-only" id="carrVivo" aria-live="polite"></p>`; })()}
    </section>
    <section class="extras" aria-labelledby="exT">
      <h2 id="exT">Ainda não acabou! 👀</h2>
      <div class="passos">
        <button type="button" class="passo" data-ir="lvT"><span aria-hidden="true">🔎</span><b>Crie categorias extras</b><small>escolha a palavra e veja quem mais falou</small></button>
        <button type="button" class="passo" data-ir="psT"><span aria-hidden="true">🎭</span><b>Descubra os personagens</b><small>${casal ? 'quem é quem nessa relação' : 'quem é quem no grupo'}</small></button>
      </div>
      <div class="panel livre${livre ? '' : ' trancado'}" style="width:100%">
        <h3 id="lvT" style="font-size:24px;margin:0">🔎 Categorias extras${premiumLocal() ? '' : ' <span class="tag-periodo">🔒 Premium</span>'}</h3>
        <p class="small" style="margin:0">Crie sua própria categoria: escolha uma palavra e descubra quem ${casal ? 'de vocês dois' : 'do grupo'} mais falou ela. <span class="tag-periodo">desde o início</span></p>
        ${livre ? '' : '<button type="button" class="btn btn-main destrava" id="livreLock">🔓 Liberar a categoria livre</button>'}
        <div class="lv-corpo"${livre ? '' : ' aria-hidden="true" inert'}>
          <div class="vota" aria-label="Sugestões">${(casal ? ['saudade', 'amor', 'pizza', 'cansado'] : ['cerveja', 'bora', 'trabalho', 'futebol']).map(w => `<button type="button" class="chip" data-sug="${w}">${w}</button>`).join('')}</div>
          <p class="small" id="lvN" style="margin:0">${livreRestam()} de ${LIVRE_MAX} tentativas</p>
          <form id="lvF" class="livre-f"><label for="lvP" class="sr-only">Uma palavra</label><input id="lvP" maxlength="24" autocomplete="off" autocapitalize="none" placeholder="${casal ? 'ex.: saudade' : 'ex.: cerveja'}"><button type="submit" class="btn btn-main">Ver quem ganha</button></form>
          <p class="err" role="alert" id="lvE" hidden></p>
          <div id="lvR" aria-live="polite"></div>
        </div>
      </div>
      <div class="panel" style="width:100%;text-align:left">
        <h3 id="psT" style="font-size:24px;margin:0;text-align:center">🎭 ${casal ? 'Quem é quem' : 'Os personagens do grupo'}${livre ? '' : ' <span class="tag-periodo">🔒 Premium</span>'}</h3>
        <p class="small" style="margin:0;text-align:center">${casal ? 'O jeito de cada um nessa relação.' : 'Os 5 que mais movimentam o grupo, e o que faz cada um ser quem é.'}</p>
        ${(() => { const card = (x, corte) => `<div class="perso${corte ? ' amostra' : ''}">
          <div class="ph"><span class="em" aria-hidden="true">${x.e}</span><div><span class="small">${esc(x.nome)}</span><h3>${x.titulo}</h3></div></div>
          <div class="${corte ? 'corte' : 'perso-c'}"${corte ? ' aria-hidden="true"' : ''}>
          <p class="bio">${esc(casalTxt(x.texto))}</p>
          ${x.fala.length || x.emojis.length ? `<div class="fala"><span class="rot">Jeito de falar</span><div class="chips">${x.fala.map(f => `<span class="chip">${esc(f)}</span>`).join('')}${x.emojis.length ? `<span class="chip emo">${x.emojis.join(' ')}</span>` : ''}</div></div>` : ''}
          <ul>${x.fatos.map(f => `<li>${esc(casalTxt(f))}</li>`).join('')}</ul></div></div>`;
          if (livre) return `<div class="persos">${persos.map(x => card(x, false)).join('')}</div>`;
          // grátis: só o primeiro, com a descrição sumindo pela metade; o resto fica por trás de um botão (sem rolagem infinita)
          const resto = persos.slice(1).map(x => limpaTxt(x.nome).split(' ')[0]);
          return `<div class="persos">${persos[0] ? card(persos[0], true) : ''}</div>
            <p class="sr-only">${persos[0] ? esc(casalTxt(persos[0].texto)) : ''}</p>
            <button type="button" class="btn btn-main" id="persoLock" style="width:100%">🔓 Ver ${casal ? 'os personagens completos' : `todos os ${persos.length} personagens`}</button>
            ${resto.length ? `<p class="small" style="margin:0;text-align:center">Ainda tem ${juntar(resto.map(esc))} esperando o seu título.</p>` : ''}`; })()}
      </div>
    </section>
    ${anuncio('fim')}
    <button class="btn btn-main" id="concluir" style="width:100%">Concluir 🎉</button>
  </section>`;
  // imagens desenhadas sob demanda, uma de cada vez, quando chegam perto da tela (deixa a página e os pop-ups leves)
  [['#rimg10', () => drawBoletim()], ['#rimg13', () => drawAstral()], ['#rimg14', () => drawDiario()], ['#rimg15', () => drawProcurado()], ['#rimg16', () => drawRadio()], ['#rimg17', () => drawPlantao()], ['#rimg18', () => drawRanking()], ['#rimg1', () => drawResumo(d)], ['#rimg3', () => drawTop10()], ['#rimg4', () => drawNosso2026()], ['#rimg5', () => drawCasal(d)], ['#rimg6', () => drawRecibo(d)], ['#rimg7', () => drawPlacar(d)], ['#rimg9', () => drawNumero()]].forEach(([sel, fz]) => imgSobDemanda($(sel), fz));
  ligaVideo(d, casal, () => fimTela(true));
  ativaAnuncios();
  // carrossel: arrastar para o lado, bolinhas e setas mostram onde está
  const car = $('#carr');
  if (car){ const its = [...car.children], dots = [...view.querySelectorAll('[data-dot]')], num = view.querySelector('.carr-n');
    const meio = el => el.offsetLeft + el.offsetWidth/2 - car.clientWidth/2;
    const atual = () => { let m = 0, dm = 1e9; its.forEach((el, k) => { const dd = Math.abs(meio(el) - car.scrollLeft); if (dd < dm){ dm = dd; m = k; } }); return m; };
    const vai = i => { i = Math.max(0, Math.min(its.length - 1, i)); car.scrollTo({left: Math.max(0, meio(its[i])), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); };
    const marca = () => { const i = atual(); dots.forEach((b, k) => b.toggleAttribute('aria-current', k === i)); if (num) num.textContent = `${i + 1} de ${its.length}`; const vv = document.getElementById('carrVivo'), cap = its[i]?.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ').trim(); if (vv && car._mexeu) vv.textContent = `${cap || 'Item'}, ${i + 1} de ${its.length}`; car._mexeu = true; view.querySelectorAll('[data-carr="-1"]').forEach(b => b.disabled = i === 0); view.querySelectorAll('[data-carr="1"]').forEach(b => b.disabled = i === its.length - 1);
};
    car.addEventListener('scroll', () => { clearTimeout(car._t); car._t = setTimeout(marca, 80); }, {passive: true});
    dots.forEach(b => b.onclick = () => vai(+b.dataset.dot));
    view.querySelectorAll('[data-carr]').forEach(b => b.onclick = () => vai(atual() + +b.dataset.carr));
    car.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ e.preventDefault(); vai(atual() + 1); } if (e.key === 'ArrowLeft'){ e.preventDefault(); vai(atual() - 1); } });
    marca();
    // as imagens do carrossel já são desenhadas, uma de cada vez, sem esperar a pessoa arrastar
    [['#rimg6', () => drawRecibo(d)], ['#rimg10', () => drawBoletim()], ['#rimg13', () => drawAstral()], ['#rimg14', () => drawDiario()], ['#rimg15', () => drawProcurado()], ['#rimg16', () => drawRadio()], ['#rimg17', () => drawPlantao()], ['#rimg18', () => drawRanking()], ['#rimg7', () => drawPlacar(d)], ['#rimg3', () => drawTop10()], ['#rimg9', () => drawNumero()], ['#rimg1', () => drawResumo(d)], ['#rimg5', () => drawCasal(d)], ['#rimg4', () => drawNosso2026()]].forEach(([s, fz]) => { const el = $(s); if (el && !el.src){ FILA_IMG.push(() => { if (el.isConnected && !el.src) el.src = fz(); }); } });
    rodaFilaImg(); }
  // celular: abre direto as opções (galeria, WhatsApp...); computador: abre a imagem grande com baixar e copiar
  const liga = (id, fz, nome, alt) => { if (!$('#sv' + id)) return;
    if (tranca(id)){ const abre = () => destrava('casal')(); $('#sv' + id).onclick = abre; const tr = $('#rimg' + id)?.closest('.rimg-tr'); if (tr) tr.onclick = abre; return; } // imagem embaçada e cadeado também abrem a compra
    $('#sv' + id).onclick = async () => { const blob = paraBlob(fz()), f = new File([blob], nome, {type: 'image/png'});
      let pode = false; try { pode = !!navigator.canShare?.({files: [f]}); } catch {}
      if (pode){ const r = await compartilhaArquivo(blob, nome, convite('resumo')); if (r === 'ok') oferecerLink(convite('resumo')); return r; }
      openCard(fz, convite('resumo'), alt); }; };
  liga(1, () => drawResumo(d), 'retrozap-resumo.png', altResumo(d));
  liga(3, () => drawTop10(), 'retrozap-trofeus.png', altTop10());
  liga(4, () => drawNosso2026(), `retrozap-${ANO_MOMENTO}.png`, so26 ? altNosso2026() : '');
  liga(5, () => drawCasal(d), 'retrozap-nos-dois.png', casal ? altCasal(d) : '');
  liga(6, () => drawRecibo(d), 'retrozap-recibo-do-amor.png', casal ? altRecibo(d) : '');
  liga(10, () => drawBoletim(), 'retrozap-boletim-do-casal.png', casal ? altBoletim() : '');
  liga(13, () => drawAstral(), 'retrozap-mapa-astral.png', casal ? altAstral() : '');
  liga(14, () => drawDiario(), 'retrozap-diario.png', casal ? '' : altDiario());
  liga(15, () => drawProcurado(), 'retrozap-procura-se.png', casal ? '' : altProcurado());
  liga(16, () => drawRadio(), 'retrozap-radio.png', casal ? '' : altRadio());
  liga(17, () => drawPlantao(), 'retrozap-plantao.png', casal ? '' : altPlantao());
  liga(18, () => drawRanking(), 'retrozap-ranking.png', rankingOk() ? altRanking() : '');
  liga(7, () => drawPlacar(d), 'retrozap-placar-do-casal.png', casal ? altPlacar(d) : '');
  liga(9, () => drawNumero(), 'retrozap-numero-do-grupo.png', casal ? '' : altNumero());
  const destrava = tipo => () => paywall(() => { const y = scrollY; fimTela(true); scrollTo(0, y); }, tipo);
  $('#livreLock')?.addEventListener('click', destrava('livre'));
  $('#persoLock')?.addEventListener('click', destrava('personagens'));
  // cobrança desligada ou grupo de exemplo: libera os extras sem pagar
  if (!livre) premiumLiberado().then(ok => { if (ok && !state.planoTeste && $('#concluir')){ state.premOk = true; const y = scrollY; fimTela(true); scrollTo(0, y); } });
  view.querySelectorAll('[data-sug]').forEach(bt => bt.onclick = () => { $('#lvP').value = bt.dataset.sug; $('#lvF').requestSubmit(); });
  $('#lvF').onsubmit = e => {
    e.preventDefault(); const er = $('#lvE'), out = $('#lvR'), w = $('#lvP').value.trim();
    er.hidden = true; out.innerHTML = '';
    if (!liberado()) return destrava('livre')();
    if (!w) return;
    if (/\s/.test(w)){ er.hidden = false; er.textContent = 'Só uma palavra 😉'; return; }
    if (norm(w).replace(/[^\p{L}\p{N}]/gu, '').length < 2){ er.hidden = false; er.textContent = 'Escreva uma palavra com pelo menos 2 letras.'; return; }
    if (palavraProibida(w)){ er.hidden = false; er.textContent = 'Essa palavra não dá 😅 Escolha outra (não conta como tentativa).'; return; }
    if (livreRestam() <= 0){ er.hidden = false; er.textContent = `Você já usou as ${LIVRE_MAX} tentativas desta retrospectiva.`; return; }
    try { if (typeof evento === 'function') evento('categoria_livre'); } catch {}
    const r = contaPalavra(d, w), tot = r.reduce((x, y) => x + y[1], 0);
    if (!tot){ out.innerHTML = `<p class="small">Ninguém falou "${esc(w)}". Tenta outra palavra! (não conta como tentativa)</p>`; return; }
    state.livreUsadas = (state.livreUsadas || 0) + 1; $('#lvN').textContent = `${livreRestam()} de ${LIVRE_MAX} tentativas`;
    const md = ['🥇','🥈','🥉'], mx = r[0][1], vez = n => `${fmt(n)} ${n === 1 ? 'vez' : 'vezes'}`;
    out.innerHTML = `<p class="lv-tit">Quem mais falou <b>"${esc(w)}"</b>: ${vez(tot)} no total</p>
      <ol class="lv-l">${r.slice(0, 5).map(([n, v], i) => `<li><span aria-hidden="true">${md[i] || '·'}</span><b>${esc(n)}</b><span class="lv-bar"><i style="width:${Math.max(4, v/mx*100)}%"></i></span><span class="num">${vez(v)}</span></li>`).join('')}</ol>
      <button type="button" class="btn btn-ghost" id="lvC">🃏 Gerar card</button>`;
    $('#lvC').onclick = () => openCard(() => drawCard({emoji:'🔎', title:`Quem mais falou "${w}"`, winner: r[0][0], line: vez(r[0][1]),
      podio: r.length > 1 ? r.slice(1, 3).map(([n, v], i) => `${md[i+1]} ${n} · ${fmt(v)}`) : null}), convite('resumo'), `Categoria livre: quem mais falou "${w}" foi ${r[0][0]}, ${vez(r[0][1])}.`);
  };
  view.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => document.getElementById(b.dataset.ir)?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}));
  $('#concluir').onclick = () => obrigado();
  if (!semFesta){ confetti(); window.scrollTo(0,0); }
}
// pop-up final: novidades por e-mail, presente para o grupo, fazer de novo
const PRESENTE_LINK = 'https://playpartygames.com.br/?utm_source=retrozap&utm_medium=presente&utm_campaign=final';
function obrigado(){
  SESS.limpa();
  const ev = n => { try { if (typeof evento === 'function') evento(n); } catch {} };
  const antes = document.activeElement, m = document.createElement('div');
  m.className = 'patro'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','obT');
  m.innerHTML = '<div class="patro-box lemb pw" aria-live="polite"></div>';
  const caixa = m.firstElementChild;
  const fecha = () => { m.remove(); try { antes?.focus(); } catch {} };
  const denovo = () => { fecha(); state.arquivo = null; state.grupo = ''; state.bonusShown = false; state.noBonus = false; v2Caminho(); };
  const principal = () => {
    caixa.innerHTML = `<button type="button" class="pw-x" id="obX" aria-label="Fechar">✕</button>
      <div class="lemb-ic" aria-hidden="true">🏆</div>
      <h2 id="obT" style="font-size:26px;margin:0">Valeu por usar o Retrozap!</h2>
      <p class="lemb-tx">Esperamos que o grupo tenha se divertido (e se ofendido só um pouquinho).</p>
      <form id="obForm" class="ob-form">
        <label class="pw-lb" for="obEm">📬 Quer saber quando sair a retrospectiva de fim de ano e as novidades? Deixe seu e-mail.</label>
        <div class="ob-linha"><input id="obEm" class="pw-in" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com"><button type="submit" class="btn btn-main" id="obOk">Quero receber</button></div>
        <p class="small" id="obMsg" style="margin:0"></p>
      </form>
      <button type="button" class="btn btn-main ob-denovo" id="obNovo">🔁 Fazer a retrospectiva de outro grupo</button>`;
    caixa.querySelector('#obX').onclick = fecha;
    caixa.querySelector('#obNovo').onclick = denovo;
    caixa.querySelector('#obForm').onsubmit = async e => {
      e.preventDefault();
      const email = caixa.querySelector('#obEm').value.trim(), msg = caixa.querySelector('#obMsg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ msg.textContent = 'Confira o e-mail.'; return; }
      caixa.querySelector('#obOk').disabled = true;
      try {
        const r = await fetch('/api/ideias', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({tipo: 'novidades', texto: 'Quero receber as novidades do Retrozap', contato: email})});
        if (!r.ok) throw 0;
        msg.textContent = 'Pronto! Você vai receber as novidades por e-mail. 📬'; ev('novidades_email');
      } catch { msg.textContent = 'Não consegui salvar agora. Tente de novo.'; caixa.querySelector('#obOk').disabled = false; }
    };
    caixa.querySelector('#obNovo').focus();
  };
  const presente = () => {
    ev('presente_visto');
    caixa.innerHTML = `<button type="button" class="pw-x" id="obX" aria-label="Fechar">✕</button>
      <h2 id="obT" style="font-size:24px;margin:0">🎁 Um presente para o grupo</h2>
      <a href="${PRESENTE_LINK}" target="_blank" rel="noopener sponsored" class="patro-img" id="obImg"><img src="${PATRO_IMG}" alt="Party Games: os melhores jogos em família, casais e amigos. Cupom RETROZAP."></a>
      <p class="lemb-tx">Oferta especial para se divertir com <b>amigos, família e casais</b>. Use o cupom:</p>
      <button type="button" class="pw-cod" id="obCupom" aria-label="Copiar o cupom RETROZAP">RETROZAP</button>
      <a href="${PRESENTE_LINK}" target="_blank" rel="noopener sponsored" class="btn btn-main" id="obIr" style="text-decoration:none">🎲 Ver os jogos da Party Games</a>
      <button type="button" class="pw-lk" id="obVolta">← Voltar</button>
      <p class="small" style="margin:0">Link de parceiro: o Retrozap pode receber uma comissão, sem custo extra para você.</p>`;
    caixa.querySelector('#obX').onclick = fecha;
    caixa.querySelector('#obVolta').onclick = principal;
    caixa.querySelector('#obCupom').onclick = e => { navigator.clipboard?.writeText('RETROZAP').then(() => { e.target.textContent = 'Copiado ✓'; }).catch(() => {}); };
    caixa.querySelectorAll('a').forEach(a => a.addEventListener('click', () => ev('presente_clique')));
    caixa.querySelector('#obIr').focus();
  };
  document.body.appendChild(m);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  m.addEventListener('click', e => { if (e.target === m) fecha(); });
  principal();
}
function maisPremios(){
  anchor(true);
  ir('/bonus');
  pilha(maisPremios, 'bonus');
  setSteps(2);
  const b = state.bonus;
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Ato bônus</p>
    <div class="crown" style="font-size:72px;text-align:center" aria-hidden="true">🎁</div>
    <h1 style="font-size:34px;text-align:center">Ainda tem ${b.length} prêmios guardados</h1>
    <div class="chips" style="justify-content:center">${b.map(a => `<span class="chip">${a.e} ${a.n}</span>`).join('')}</div>
    <button class="btn btn-main" id="mais">🎁 Ver mais prêmios</button>
    <button class="btn btn-ghost" id="pular">Pular para os personagens →</button>
  </section>`;
  $('#mais').onclick = () => {
    state.bonusShown = true; state.noBonus = true;
    const antes = state.awards.filter(a => !a.honra), inicio = antes.length;
    state.awards = comHonra(antes.concat(b), base());
    state.idx = inicio; award();
  };
  $('#pular').onclick = () => { state.bonusShown = true; personagensTela(); };
  window.scrollTo(0,0);
}
// Cada jogo devolve a ação do botão amarelo fixo (sempre no mesmo lugar, embaixo da tela)
function podio(a, g){
  g.innerHTML = `<div class="podium" id="pd"></div>`;
  const order = [1,0,2], heights = {0:150,1:110,2:80};
  $('#pd').innerHTML = order.filter(i => a.ranked[i]).map(i => `<div class="pod p${i+1}" data-i="${i}"><span class="med" aria-hidden="true">${['🥇','🥈','🥉'][i]}</span><span class="who">${esc(a.ranked[i].name)}</span><span class="v">${vfmt(a,a.ranked[i].v)}</span><div class="blk" style="height:${heights[i]}px">${i+1}º</div></div>`).join('');
  return {txt:'🥁 Revelar o pódio', fn: async () => {
    for (const i of [2,1,0]){ const el = g.querySelector(`[data-i="${i}"]`); if (el){ el.classList.add('up'); await sleep(700); } }
    showResult(a);
  }};
}
function palpite(a, g){
  const pool = a.ranked.slice(0,6).map(r=>r.name).sort(() => Math.random()-.5);
  g.innerHTML = `<p class="ask">Quem você acha que levou?</p><div class="opts">${pool.map(n=>`<button class="opt${limpaTxt(n).split(' ').some(w => w.length > 10) || limpaTxt(n).length > 16 ? ' longo' : ''}">${esc(n)}</button>`).join('')}</div>`;
  const marca = b => {
    const certos = a.winner.empate || [a.winner.name], ok = b && certos.includes(b.textContent);
    g.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (certos.includes(o.textContent)) o.classList.add('right'); });
    if (b && !ok) b.classList.add('wrong');
    showResult(a, b ? `<p class="ask">${ok ? (state.modo === 'casal' ? 'Acertou! Você conhece esse casal. 🎯' : 'Acertou! Você conhece esse grupo. 🎯') : 'Errou! Ninguém esperava. Nem a gente. 😅'}</p>` : '');
  };
  g.querySelectorAll('.opt').forEach(b => b.onclick = () => marca(b));
  return {txt:'🥁 Revelar sem palpitar', fn: () => marca(null)};
}
function raspadinha(a, g){
  g.innerHTML = `<p class="ask">Raspe com o dedo para descobrir</p><div class="scratch" aria-hidden="true"><span class="under">${esc(a.winner.name)}</span><canvas></canvas></div>`;
  const cv = g.querySelector('canvas'), box = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  cv.width = box.width*dpr; cv.height = box.height*dpr;
  const c = cv.getContext('2d'); c.scale(dpr,dpr);
  c.fillStyle = CV().ouro; c.fillRect(0,0,box.width,box.height);
  c.fillStyle = corFundo(); c.font = '800 22px "Bricolage Grotesque", sans-serif'; c.textAlign = 'center';
  c.fillText('🪙 RASPE AQUI 🪙', box.width/2, box.height/2+8);
  let down = false, done = false, moves = 0;
  const finish = () => { if (done) return; done = true; cv.remove(); showResult(a); };
  const scratch = e => {
    if (!down || done) return; const r = cv.getBoundingClientRect();
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(e.clientX-r.left, e.clientY-r.top, 26, 0, 7); c.fill();
    if (++moves % 10 === 0){
      const px = c.getImageData(0,0,cv.width,cv.height).data; let clear = 0, tot = 0;
      for (let i=3;i<px.length;i+=64){ tot++; if (px[i]===0) clear++; }
      if (clear/tot > .5) finish();
    }
  };
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); scratch(e); });
  cv.addEventListener('pointermove', scratch);
  cv.addEventListener('pointerup', () => down = false);
  return {txt:'🪙 Raspar tudo', fn: finish};
}
function chute(a, g){
  const max = Math.max(10, Math.ceil(a.total*2/10)*10), start = Math.round(max/4);
  g.innerHTML = `<div class="guess"><p class="ask">Chute: quantas ${a.u} o grupo inteiro mandou?</p>
    <output id="gv">${fmt(start)}</output><label class="small" for="rg">Arraste para chutar</label>
    <input type="range" id="rg" min="0" max="${max}" step="${Math.max(1,Math.round(max/200))}" value="${start}"></div>`;
  $('#rg').oninput = e => $('#gv').textContent = fmt(e.target.value);
  return {txt:'🎯 Chutar e revelar', fn: () => {
    const gv = +$('#rg').value, diff = Math.abs(gv - a.total);
    g.innerHTML = `<p class="ask">O grupo mandou <b style="color:var(--manga)">${fmt(a.total)}</b> ${a.u}. Você chutou ${fmt(gv)}.</p><p class="small">${diff <= a.total*.15 ? 'Na trave! Vidente do grupo 🔮' : 'Errou feio, mas errou com convicção.'}</p>`;
    showResult(a);
  }};
}
const vfmt = (a,v) => a.pct ? v + '%' : a.rate ? v.toLocaleString('pt-BR') : fmt(v);
const vunid = (a, v) => `${vfmt(a, v)} ${a.u}`;
const fatia = (a, v) => a.total ? Math.round(v/a.total*100) + '%' : '';
function detalhe(a, r){ return a.det && r.p ? a.det(r.p) : a.fatia && a.total ? `${fatia(a, r.v)} dos ${a.u}` : ''; }
// empate técnico: o vencedor vira "Ana e Bruno", então o verbo vai para o plural e aparecem os números dos dois
const PLURAL_EMP = [['A mãe de {w} está decepcionada', 'As mães de {w} estão decepcionadas'], ['{w} mandou', '{w} mandaram'], ['{w} convocou', '{w} convocaram'], ['{w} ressuscitou', '{w} ressuscitaram'], ['{w} apagou', '{w} apagaram'],
  ['{w} procurou ou achou', '{w} procuraram ou acharam'], ['{w} reclamou', '{w} reclamaram'], ['{w} abriu', '{w} abriram'], ['{w} falou', '{w} falaram'],
  ['{w} nunca esquece', '{w} nunca esquecem'], ['{w} lê tudo e não fala nada', '{w} leem tudo e não falam nada'], ['{w} é ', '{w} são '], ['{w} se comunica ', '{w} se comunicam '],
  ['{w} tem ', '{w} têm '], ['{w} escreve ', '{w} escrevem '], ['{w} transformou', '{w} transformaram'], ['{w} documenta', '{w} documentam'], ['{w} está ', '{w} estão '],
  ['{w} carrega', '{w} carregam'], ['{w} não digita, {w} se expressa', '{w} não digitam, {w} se expressam'], ['{w} levou', '{w} levaram'], ['{w} responde', '{w} respondem'],
  ['{w} ri ', '{w} riem '], ['{w} pediu', '{w} pediram'], ['{w} quer saber', '{w} querem saber'], ['{w} acha ', '{w} acham '], ['{w} registra', '{w} registram'],
  ['{w} esqueceu', '{w} esqueceram'], ['{w} sente', '{w} sentem'], ['Corajoso, {w}', 'Corajosos, {w}'], ['Sem essa pessoa', 'Sem essas pessoas'],
  ['{w}, vai dormir', '{w}, vão dormir'], ['{w}, desliga', '{w}, desliguem'], ['Respira, {w}', 'Respirem, {w}'],
  ['já tinha mandado', 'já tinham mandado'], ['Desfibrilador humano', 'Desfibriladores humanos'], ['Detetive da comunidade', 'Detetives da comunidade']];
function phrase(a){
  let t = a.p, v = vfmt(a, a.winner.v), s = fatia(a, a.winner.v);
  if (a.empate && a.ranked?.[1]){
    for (const [x, y] of PLURAL_EMP) t = t.replaceAll(x, y);
    const v2 = a.ranked[1].v, fim = a.u && ['.', ','].find(p => t.includes(`{v} ${a.u}${p}`));
    if (v2 !== a.winner.v){ v = `${vfmt(a, a.winner.v)} e ${vfmt(a, v2)}`; if (s) s = `${s} e ${fatia(a, v2)}`; }
    else if (!a.rate && !a.pct && a.k !== 'avg' && fim) t = t.replace(`{v} ${a.u}${fim}`, `{v} ${a.u} cada${fim}`); // "52 mensagens cada."
  }
  return t.replaceAll('{w}', a.winner.name).replaceAll('{v}', v).replaceAll('{s}', s);
}
// casal: os dois lado a lado (ouro e prata), com a diferença em destaque
function duelo(a){
  const r = a.ranked.slice(0, 2); if (r.length < 2 || a.mech === 'podio') return '';
  const dif = Math.abs((r[0].v || 0) - (r[1].v || 0));
  return `<div class="duelo">${r.map((x, i) => `<div class="du du${i+1}"><span class="med" aria-hidden="true">${['🥇','🥈'][i]}</span><b>${esc(x.name)}</b><span class="du-v">${vfmt(a, x.v)}</span><span class="du-u">${esc(a.u)}</span></div>`).join('')}</div>
    ${dif && !a.pct && !a.rate ? `<p class="du-dif">Por <em>${fmt(dif)}</em>.</p>` : ''}`;
}
function showResult(a, extra=''){
  evento('premio_revelado', {premio: a.n});
  const res = $('#res'); res.hidden = false;
  res.closest('.award')?.classList.add('revelado');
  res.innerHTML = `${extra}${a.empate ? '<p class="ask" style="margin:0">🤝 Empate técnico!</p>' : ''}<div class="selo${limpaTxt(a.winner.name).length > 14 ? ' longo' : ''}">${esc(a.winner.name)}</div>
    <p class="frase">${esc(phrase(a))}</p>
    <div class="top3"${a.mech === 'podio' || state.modo === 'casal' ? ' hidden' : ''}>${a.ranked.slice(0,3).map((r,i)=>`<div><span>${['🥇','🥈','🥉'][i]} ${esc(r.name)}</span><span>${vunid(a, r.v)}${detalhe(a, r) ? `<small> · ${esc(detalhe(a, r))}</small>` : ''}</span></div>`).join('')}</div>
    ${state.modo === 'casal' ? duelo(a) : ''}<button class="btn btn-main" id="card" style="width:100%">📲 ${state.modo === 'casal' ? 'Gerar card do troféu' : 'Gerar card para o grupo'}</button>`;
  $('#card').onclick = () => openCard(() => cardAward(a), convite('premio', a), `Card do prêmio ${a.n}: ${a.winner.name}, com ${vunid(a, a.winner.v)}`);
  const nx = $('#next'), rv = $('#rvl'); if (rv) rv.remove();
  if (nx){ nx.classList.replace('btn-ghost','btn-main'); nx.style.flex = '1'; nx.style.maxWidth = 'none'; nx.textContent = state.idx < state.awards.length-1 ? 'Próximo prêmio →' : 'Ir para o Gran Finale 🥁'; }
  confetti();
  // o resultado e o botão do card ficam sempre à vista, sem a pessoa precisar rolar
  requestAnimationFrame(() => { const c = $('#card'); if (!c) return; const r = c.getBoundingClientRect(), barra = ($('.acao')?.getBoundingClientRect().height || 0) + 12;
    if (r.bottom > innerHeight - barra || r.top < 70) scrollBy({top: r.bottom - (innerHeight - barra), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); });
}
/* mecânicas */
function principais(){ const b = state.bonus || []; return state.awards.filter(a => !a.honra && !b.includes(a)).slice(0, 10); }
function campeao(){
  const by = {}; for (const a of state.awards.filter(a => !a.honra)) (by[a.winner.name] = by[a.winner.name] || []).push(a);
  return {by, champ: Object.entries(by).sort((x,y) => y[1].length - x[1].length)[0]};
}
function final(semFesta){
  anchor(true);
  ir('/destaque'); if (!semFesta && !state.finalMedido){ state.finalMedido = true; evento('final_visto', {modo: state.modo}); }
  pilha(() => final(), 'destaque');
  setSteps(3);
  const d = state.data, {champ} = campeao(), b = state.bonus || [], temBonus = b.length && !state.bonusShown;
  view.innerHTML = `<section class="screen final">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Ato III · O destaque</p>
    <div class="crown" aria-hidden="true">👑</div>
    <h1 style="font-size:38px;text-align:center">O destaque do grupo é ${esc(champ[0])}</h1>
    <p class="lead" style="text-align:center">${champ[1].length} troféus: ${champ[1].map(a=>gtit(a.n, champ[0])).join(', ')}. Um verdadeiro monopólio.</p>
    <p class="ask" style="text-align:center;margin:6px 0 0">📲 Imagens para mandar no grupo e nos stories</p>
    <button class="btn btn-main" id="rs">✨ Resumo do grupo em imagem</button>
    ${destaquesBrasil().length ? '<button class="btn btn-main" id="rk">🏅 Ranking do grupo em imagem</button>' : ''}
    <button class="btn btn-main" id="t10">🏆 TOP categorias e ganhadores</button>
    ${temBonus ? `<div class="panel" style="text-align:center;margin-top:8px">
      <div style="font-size:52px" aria-hidden="true">🎁</div>
      <h2 style="font-size:26px;margin:0">Ainda tem ${b.length} prêmios guardados</h2>
      <div class="chips" style="justify-content:center">${b.map(a => `<span class="chip">${a.e} ${a.n}</span>`).join('')}</div>
      <button class="btn btn-main" id="mais">🎁 Ver os prêmios bônus</button>
      <button class="btn btn-ghost" id="pular">Pular para os personagens →</button>
    </div>` : '<button class="btn btn-main" id="vp">Ver os personagens do grupo →</button>'}
  </section>`;
  $('#rs').onclick = () => openCard(() => drawResumo(d), convite('resumo'), altResumo(d));
  $('#rk')?.addEventListener('click', () => openCard(() => drawComparacao(d), convite('ranking'), altComparacao()));
  $('#t10').onclick = () => openCard(() => drawTop10(), convite('resumo'), altTop10());
  if (temBonus){
    $('#mais').onclick = () => {
      state.bonusShown = true; state.noBonus = true;
      const antes = state.awards.filter(a => !a.honra), inicio = antes.length;
      state.awards = comHonra(antes.concat(b), d);
      state.idx = inicio; award();
    };
    $('#pular').onclick = () => { state.bonusShown = true; personagensTela(); };
  } else $('#vp').onclick = () => personagensTela();
  if (!semFesta){ confetti(); window.scrollTo(0,0); }
}
function personagensTela(){
  anchor(true);
  ir('/personagens'); evento('personagens_visto');
  pilha(personagensTela, 'final');
  setSteps(3);
  const d = state.data, {by} = campeao();
  view.innerHTML = `<section class="screen final">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Final · Os personagens</p>
    <h1 style="font-size:36px;text-align:center">Os personagens do grupo</h1>
    <p class="lead">Os 5 que mais movimentam o grupo, e o que faz cada um ser quem é.</p>
    <div class="persos">${personagens(base(), by).map(x => `<div class="perso">
      <div class="ph"><span class="em" aria-hidden="true">${x.e}</span><div><span class="small">${esc(x.nome)}</span><h3>${x.titulo}</h3></div></div>
      <p class="bio">${esc(x.texto)}</p>
      ${x.fala.length || x.emojis.length ? `<div class="fala"><span class="rot">Jeito de falar</span><div class="chips">${x.fala.map(f => `<span class="chip">${esc(f)}</span>`).join('')}${x.emojis.length ? `<span class="chip emo">${x.emojis.join(' ')}</span>` : ''}</div></div>` : ''}
      <ul>${x.fatos.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`).join('')}</div>
    <button class="btn btn-ghost" id="vd">← Voltar às imagens do grupo</button>
    <a class="btn btn-ghost" id="conv" href="https://wa.me/?text=${encodeURIComponent(convite('amigos'))}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">📣 Chamar a galera para fazer o grupo deles</a>
    <button class="btn btn-ghost" id="again">Fazer outro grupo</button>
  </section>`;
  $('#vd').onclick = () => final(true);
  $('#again').onclick = () => { state.arquivo = null; state.grupo = ''; v2Caminho(); };
  confetti(); window.scrollTo(0,0);
}
function altTop10(){ return `Troféus ${state.modo === 'casal' ? 'do casal' : 'do grupo'}${state.grupo ? ' ' + state.grupo : ''}: ${principais().map(a => `${gtit(a.n, a.winner.name)}: ${a.winner.name}`).join('; ')}.`; }
function drawTop10(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), K = K2(), casal = state.modo === 'casal';
  c.fillStyle = K.fundo; c.fillRect(0, 0, W, H);
  c.textAlign = 'left'; marcaC(c, 70 + 128, 150, 44, casal ? K.txt : K.dest);
  c.fillStyle = K.txt; c.font = `800 120px ${BR2}`; espaco(c, -4); c.fillText('Quadro de', 70, 330); c.fillText('troféus', 70, 448); espaco(c, 0);
  c.fillStyle = K.dest; caber(c, `${limpaTxt(state.grupo || nomePadrao())} · ${state.base26 ? ANO_MOMENTO : 'desde o início'}`, 70, 520, 940, 700, 40, DM2);
  const ps = principais(), cols = 2, gap = 28, cw = (W - 140 - gap)/cols, rows = Math.ceil(ps.length/cols);
  const ch = Math.min(250, (1600 - 590 - gap*(rows - 1))/Math.max(rows, 1)), y0 = 590;
  ps.forEach((a, i) => {
    const x = 70 + (i % cols)*(cw + gap), y = y0 + Math.floor(i/cols)*(ch + gap);
    c.fillStyle = K.caixa; c.beginPath(); c.roundRect(x, y, cw, ch, 32); c.fill();
    const ic = Math.min(ch*.62, 130); emojiC(c, a.e, x + 28 + ic/2, y + ch/2, ic*.84);
    const tx = x + 28 + ic + 22, tw = cw - (tx - x) - 22;
    c.textAlign = 'left'; c.fillStyle = K.sub; caber(c, gtit(a.n, a.winner.name), tx, y + ch*.42, tw, 700, Math.round(Math.min(32, ch*.16)), DM2);
    c.fillStyle = K.txt; caber(c, nomeCurto(a.winner.name), tx, y + ch*.74, tw, 800, Math.round(Math.min(56, ch*.27)), BR2);
  });
  c.textAlign = 'center'; c.fillStyle = K.txt; c.font = `700 40px ${DM2}`; c.fillText(K.provoca, W/2, 1830, 980);
  return cv.toDataURL('image/png');
}

function tempoLeitura(palavras){
  const min = palavras / 200; // leitura média de 200 palavras por minuto
  if (min < 60) return Math.max(1, Math.round(min)) + ' min';
  const h = min / 60; return h < 48 ? Math.round(h) + (Math.round(h) === 1 ? ' hora' : ' horas') : Math.round(h/24) + ' dias';
}
/* ---------- resumo do grupo (stories e quadrado) ---------- */
const nfmt1 = x => x < 10 ? x.toFixed(1).replace('.', ',').replace(',0', '') : fmt(Math.round(x));
function duracaoTxt(seg){
  const h = seg/3600;
  if (h >= 1.5) return fmt(Math.round(h)) + ' horas';
  if (h >= 1) return '1 hora';
  return Math.max(1, Math.round(seg/60)) + ' min';
}
// o momento mais marcante de 2026: o dia em que o grupo "parou" (volume acima do normal, gente falando, risadas, fotos)
const ANO_MOMENTO = 2026;
// temas que podem lembrar um ano difícil (saúde, perdas, conflitos): nunca viram "palavra do ano"
const SENSIVEL = /^(morte|morreu|morrer|falec|luto$|velori|enterro|sepult|hospital|internad|internac|cirurgi|cancer|quimio|tumor|doenc|doent|exame|medic|consulta|remedio|diagnost|tratament|terapi|psicolog|psiquiatr|depress|ansied|gravidez|aborto|uti$|covid|virus|dengue|demiss|demitid|desempreg|divorci|separac|brigamos|brigou|briguei|traic|policia|delegac|assalt|roubo$|roubad|acident|enfermeir|clinica|dor$|dores$|sangue|biopsia|ultrassom|fertil|embri)/;
const PALAVRAO_FORTE = /^(caralh|buceta|xoxot|piroc|cuzao|cuzinh|arrombad|fdp$|filhadaput|puta$|putas$|puto$|vadia|vagabund|viad|bicha$|bichas$|boiola|sapatao|traveco|macac|crioul|neguinh|paraiba$|retardad|mongol|aleijad|estupr|nazi|hitler|tesao|gozar|gozei|foder|fodid|fudid|transar|piranh|corno|otari|imbecil|idiot|babac|pica$|rola$|pau$|cu$)/;
const MOMENTOS_ATIVOS = false; // desligado: alto risco de errar o assunto ou destacar um dia difícil
const TEMAS_MOMENTO = [
  ['luto', null, /faleceu|falecimento|morreu|velorio|sepultamento|luto|meus sentimentos|descanse em paz/],
  ['bebe', ['👶', 'chegada de um bebê'], /nasceu|bebe|gravida|gravidez|maternidade|parto|cha de bebe/],
  ['casamento', ['💍', 'casamento à vista'], /casamento|casou|casar|noiv|alianca|pedido de casamento/],
  ['aniversario', ['🎂', 'aniversário'], /parabens|feliz aniversario|niver|muitos anos de vida|felicidades/],
  ['jogo', ['⚽', 'dia de jogo'], /\bgo+l+\b|campeao|titulo|jogo|partida|classificou|final do|juiz|penalti/],
  ['viagem', ['✈️', 'viagem ou rolê'], /viagem|aeroporto|praia|chegamos|voo|hotel|role|festa|show/],
  ['noticia', ['📰', 'notícia que agitou todo mundo'], /noticia|viu isso|urgente|saiu agora|ta sabendo|olha isso/]
];
function momentoMarcante(d){
  if (!MOMENTOS_ATIVOS) return (d._momentos = [], d._momento = null);
  if (d._momento !== undefined) return d._momento;
  const norm = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const dias = {};
  for (const m of d.msgs){
    if (m.t.getFullYear() !== ANO_MOMENTO) continue;
    const k = m.t.getFullYear() + '-' + String(m.t.getMonth()+1).padStart(2,'0') + '-' + String(m.t.getDate()).padStart(2,'0');
    const x = dias[k] || (dias[k] = {k, t: m.t, n: 0, risos: 0, midia: 0, quem: {}, emo: {}, tema: {}});
    x.n++; x.quem[m.a] = (x.quem[m.a] || 0) + 1;
    const tipo = kind(m.b);
    if (tipo === 'photo' || tipo === 'media') x.midia++;
    if (tipo !== 'text') continue;
    if (RX.laugh.test(m.b)) x.risos++;
    for (const e of m.b.match(/\p{Extended_Pictographic}/gu) || []) x.emo[e] = (x.emo[e] || 0) + 1;
    const b = norm(m.b);
    for (const [k2, , rx] of TEMAS_MOMENTO) if (rx.test(b)) x.tema[k2] = (x.tema[k2] || 0) + 1;
  }
  const lista = Object.values(dias);
  if (lista.length < 10) return (d._momento = null); // pouca conversa em 2026 para comparar
  const ns = lista.map(x => x.n).sort((a,b) => a - b), normal = Math.max(1, ns[Math.floor(ns.length/2)]);
  const pessoas = Math.max(2, d.people.length);
  const cands = [];
  for (const x of lista){
    if ((x.tema.luto || 0) >= 2) continue; // dia triste não vira "momento marcante"
    const falaram = Object.keys(x.quem).length, vezes = x.n / normal;
    if (x.n < 20 || vezes < 2.5) continue;
    cands.push({...x, vezes, falaram, score: vezes * (0.6 + falaram/pessoas) + x.risos/Math.max(10, x.n) * 3 + Math.min(x.midia, 30)/10});
  }
  const monta = melhor => {
    const temaTop = Object.entries(melhor.tema).filter(([k]) => k !== 'luto').sort((a,b) => b[1] - a[1])[0];
    let tema = temaTop && temaTop[1] >= 3 ? TEMAS_MOMENTO.find(t => t[0] === temaTop[0])[1] : null;
    if (!tema) tema = melhor.risos / melhor.n > .2 ? ['😂', 'zoeira pura'] : melhor.midia >= 10 ? ['📸', 'chuva de fotos'] : ['💬', 'conversa que não acabava'];
    const quem = Object.entries(melhor.quem).sort((a,b) => b[1] - a[1])[0][0];
    const emoji = Object.entries(melhor.emo).sort((a,b) => b[1] - a[1])[0]?.[0] || '';
    const data = melhor.t.toLocaleDateString('pt-BR', {day: 'numeric', month: 'long'});
    return {data, n: melhor.n, vezes: Math.round(melhor.vezes), falaram: melhor.falaram, risos: melhor.risos, midia: melhor.midia, tema, quem, emoji};
  };
  d._momentos = cands.sort((a,b) => b.score - a.score).slice(0, 3).map(monta);
  return (d._momento = d._momentos[0] || null);
}

function livro(d){
  const pags = Math.max(1, Math.round(d.palavras/300)), hp = d.palavras/77000; // 300 palavras por página; Harry Potter e a Pedra Filosofal ≈ 77 mil palavras
  const comp = hp >= .95 ? `o mesmo que ${nfmt1(hp)} ${Math.round(hp*10) === 10 ? 'livro' : 'livros'} do Harry Potter`
    : d.palavras >= 15000 ? `o mesmo que ${nfmt1(d.palavras/15000)} vezes O Pequeno Príncipe`
    : `${fmt(d.palavras)} palavras escritas`;
  return {pags, txt: `Um livro de ${fmt(pags)} ${pags === 1 ? 'página' : 'páginas'}`, comp};
}
function audios(d){
  if (!d.audioN) return null;
  const exato = d.audioMedidos > 0, h = d.audioSeg/3600;
  const comp = h >= 20 ? `daria para ir e voltar de Lisboa de avião ${h >= 40 ? Math.floor(h/20) + ' vezes' : '1 vez'}`
    : h >= 2 ? `daria para ir de SP ao Rio de avião ${Math.floor(h)} vezes`
    : `o mesmo que ${Math.max(1, Math.round(d.audioSeg/210))} músicas seguidas`;
  return {txt: `${exato ? '' : '≈ '}${duracaoTxt(d.audioSeg)} de áudio`, comp: `${fmt(d.audioN)} áudios · ${comp}`};
}
function frase(d){
  if (d.lema && d.lema[1] >= 3) return {txt: `“${d.lema[0]}”`, sub: `a frase mais dita · ${fmt(d.lema[1])} vezes`};
  if (d.temas.length) return {txt: d.temas.join(' · '), sub: 'os assuntos do grupo'};
  return null;
}
function vibe(d){
  const s = k => d.people.reduce((a,p) => a + (p[k]||0), 0), tot = Math.max(1, d.total), tx = Math.max(1, s('text')), m = state.modo;
  const night = s('night')/tot, after = s('after')/tot, laugh = s('laugh')/tx, fds = (d.days[0] + d.days[6])/tot;
  if (s('furo') >= 3 && s('org') >= 3 && s('furo') >= s('org')*.4) return {txt:'Planejadores de Rolês Cancelados', e:'🙅'};
  if (m === 'trabalho' && after > .35) return laugh > .08 ? {txt:'Procrastinação Produtiva', e:'🛋️'} : {txt:'Networking do Boteco', e:'🍻'};
  const cand = [
    ['Fofoca', s('fofoca')/tx/.008, '🗣️'], ['Caos', laugh/.12, '🤪'], ['Figurinhas', s('sticker')/tot/.08, '🖼️'],
    ['Áudios de 5 Minutos', s('audio')/tot/.05, '🎙️'], ['Bom Dia e Correntes', s('bomdia')/tx/.04, '☀️'], ['Memes', s('link')/tx/.04, '📲'],
    ['Indicações e Desapegos', (s('indica') + s('vende'))/tx/.02, '🏘️'], ['Palavrões', s('palavrao')/tx/.03, '🤬'],
    ['Parabéns', s('parabens')/tx/.02, '🎂'], ['Reuniões', s('reuniao')/tx/.03, '📅'], ['Amor', s('amo')/tx/.02, '💖']
  ].sort((a,b) => b[1] - a[1]);
  const pad = {casal:['Amor e Memes','💕'], amigos:['Zoeira','😎'], familia:['Amor e Correntes','💖'], trabalho:['Prazos e Cafezinho','☕'], comunidade:['Avisos e Vizinhança','🏘️']}[m] || ['Zoeira','😎'];
  let txt = cand[0][1] >= 1 ? cand[0][0] : pad[0], e = cand[0][1] >= 1 ? cand[0][2] : pad[1];
  if (cand[0][1] >= 1 && cand[1][1] >= .8 && !/ e /.test(txt) && !/ e /.test(cand[1][0])) txt += ' e ' + cand[1][0];
  const pico = d.hours.indexOf(Math.max(...d.hours));
  if (night > .06) { txt += ' Madrugada Adentro'; e = '🌙'; }
  else if (pico >= 5 && pico <= 9) { txt += ' Antes do Café'; e = '☀️'; }
  else if (fds > .45) { txt += ' de Fim de Semana'; e = '🎉'; }
  return {txt, e};
}
function destaques(d){
  const ps = d.people.filter(p => p.count > 0), out = [], dono = ps[0];
  out.push({e:'🎤', t:'Fala Mais', n:dono.name, v:`${Math.round(dono.count/Math.max(1,d.total)*100)}% das mensagens`});
  const voz = [...ps].sort((a,b) => (b.audioMax - a.audioMax) || (b.audio - a.audio))[0];
  if (voz && voz.audioMax) out.push({e:'🎙️', t:'Podcast Humano', n:voz.name, v:`áudio de ${Math.floor(voz.audioMax/60)}min ${String(Math.round(voz.audioMax%60)).padStart(2,'0')}s`});
  else if (voz && voz.audio) out.push({e:'🎙️', t:'Podcast Humano', n:voz.name, v:`${fmt(voz.audio)} áudios`});
  const fant = ps[ps.length - 1];
  if (ps.length >= 3 && fant !== dono) out.push({e:'👻', t:'O Fantasma', n:fant.name, v:`só ${fmt(fant.count)} ${fant.count === 1 ? 'mensagem' : 'mensagens'}`});
  return out;
}
const corFundo = () => state.modo === 'casal' ? '#FFF3EC' : '#1A0B2E';
// cores dos cards: noite + ouro no grupo; rosa claro + pink no casal
const CV = () => state.modo === 'casal'
  ? {txt:'#5E0B2B', ouro:'#CC1D59', sub:'#87445C', caixa:'#FFD6E2', brilho:a => `rgba(255,79,139,${a})`, A:'#E0245E', B:'#5E0B2B'}
  : {txt:'#FFF4E0', ouro:'#FFC23C', sub:'#B9A8CC', caixa:'#3D1A5C', brilho:a => `rgba(255,194,60,${a})`, A:'#FFC23C', B:'#2EC4F1'};
function coracao(c, x, y, t){ c.beginPath(); c.moveTo(x, y + t*.35); c.bezierCurveTo(x, y - t*.3, x - t, y - t*.3, x - t, y + t*.25); c.bezierCurveTo(x - t, y + t*.75, x, y + t*1.1, x, y + t*1.35); c.bezierCurveTo(x, y + t*1.1, x + t, y + t*.75, x + t, y + t*.25); c.bezierCurveTo(x + t, y - t*.3, x, y - t*.3, x, y + t*.35); c.fill(); }
// período que o card cobre: a conversa inteira ou só 2026
const mesAno = t => `${MESES[t.getMonth()].slice(0,3)}/${t.getFullYear()}`;
const periodo = () => { const d = state.data; return d ? `DESDE O INÍCIO · ${mesAno(d.start).toUpperCase()} → ${mesAno(d.end).toUpperCase()}` : ''; };
const periodo26 = () => { const d = state.data; return d && d.end.getFullYear() === ANO_MOMENTO ? `SÓ ${ANO_MOMENTO} · JAN → ${MESES[d.end.getMonth()].slice(0,3).toUpperCase()}` : `SÓ ${ANO_MOMENTO}`; };
function fundo(c, W, H, raio){
  // identidade 2: cor chapada, sem degradê nem confete
  c.fillStyle = corFundo(); c.fillRect(0,0,W,H);
}
// texto que encolhe até caber na largura
// remove marcas invisíveis de direção (vêm no nome do arquivo exportado pelo iPhone e desalinham o texto)
function limpaTxt(s){ return String(s || '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '').replace(/[​‌‎‏‪-‮⁦-⁩﻿]/g, '').replace(/\s+/g, ' ').trim(); }
// texto que encolhe até caber na largura, posicionado à mão (o centro automático falha no Safari com emoji)
function caber(c, txt, x, y, maxW, peso, tam, fam){
  txt = limpaTxt(txt);
  let t = tam; do { c.font = `${peso} ${t}px ${fam}`; t -= 2; } while (c.measureText(txt).width > maxW && t > 22);
  const w = Math.min(c.measureText(txt).width, maxW), al = c.textAlign;
  const x0 = al === 'center' ? x - w/2 : (al === 'right' || al === 'end') ? x - w : x;
  c.save(); c.direction = 'ltr'; c.textAlign = 'left'; c.fillText(txt, x0, y, maxW); c.restore();
}
function drawResumo(d){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif';
  fundo(c, W, H, 1100);
  const v = vibe(d), lv = livro(d), au = audios(d), fr = frase(d), desde = d.start.toLocaleDateString('pt-BR', {month:'short', year:'numeric'}).replace('.', '');
  c.textAlign = 'center';
  marcaC(c, W/2, 100, 48, CV().ouro);
  c.fillStyle = CV().sub; c.font = `700 30px ${DM}`; c.fillText(`${state.modo === 'casal' ? 'RESUMO DO CASAL' : 'RESUMO DO GRUPO'} · ${periodo()}`, W/2, 175, 980);
  c.fillStyle = CV().ouro;
  const nomeT = limpaTxt(state.grupo || nomePadrao());
  let tam = 84; c.font = `800 ${tam}px ${BR}`;
  while (tam > 50 && linhasDe(c, nomeT, 960) > 2){ tam -= 4; c.font = `800 ${tam}px ${BR}`; }
  const nl = Math.min(2, wrap(c, nomeT, W/2, 285, 960, Math.round(tam * 1.1)));
  // no card, a linha de baixo é curta (texto longo encolhe até ficar ilegível)
  const linhas = resumoInicio(d).map(x => { const t = x.top ? x.top.split(' ').map(rankTxt).filter(Boolean).map(s => s.replace(/^\S+ /, ''))[0] : '';
    return [x.e, x.big, x.quem ? x.quem.replace(/^Quem mais manda: |^Quem manda mais: /, 'quem mais manda: ') : t || x.curto || x.sub]; });
  const topo = 285 + (nl - 1)*92 + 75, base = 1490, passo = Math.min(215, (base - topo)/linhas.length), alt = passo - 14;
  let y = topo;
  for (const [ic, num, rot] of linhas){
    c.fillStyle = CV().caixa; c.beginPath(); c.roundRect(70, y, W-140, alt, 28); c.fill();
    c.textAlign = 'left'; emojiC(c, ic, 105 + alt*.24, y + alt*.5, Math.round(alt*.48));
    c.fillStyle = CV().ouro; caber(c, num, 225, y + alt*.48, 760, 800, Math.round(alt*.36), BR);
    c.fillStyle = CV().txt; caber(c, rot, 225, y + alt*.82, 760, 600, Math.min(40, Math.round(alt*.24)), DM);
    y += passo;
  }
  // mensagens ano a ano
  const L = porAno(d), mx = Math.max(1, ...L.map(x => x.n)), gx = 90, gw = W - 180, bw = Math.min(110, gw/L.length - 16), y0 = 1560, gh = 200;
  c.textAlign = 'center'; c.fillStyle = CV().sub; c.font = `700 28px ${DM}`; c.fillText('MENSAGENS ANO A ANO', W/2, y0 - 20);
  L.forEach((x, i) => {
    const cx = gx + (i + .5)*gw/L.length, h = Math.max(6, x.n/mx*gh), by = y0 + 30 + gh - h;
    c.fillStyle = x.y === ANO_MOMENTO ? CV().ouro : CV().brilho(.55); c.beginPath(); c.roundRect(cx - bw/2, by, bw, h, 12); c.fill();
    c.fillStyle = CV().txt; c.font = `700 ${L.length > 7 ? 20 : 24}px ${DM}`; c.fillText(curto(x.n), cx, by - 10);
    c.fillStyle = CV().sub; c.font = `700 ${L.length > 7 ? 20 : 24}px ${DM}`; c.fillText(String(x.y), cx, y0 + gh + 62);
  });
  c.fillStyle = CV().txt; c.font = `700 36px ${DM}`; c.fillText(TAGLINE(), W/2, 1868);
  return cv.toDataURL('image/png');
}
function drawResumoQ(d){
  const W = 1080, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif';
  fundo(c, W, H, 800);
  const v = vibe(d), lv = livro(d), fr = frase(d), desde = d.start.toLocaleDateString('pt-BR', {month:'short', year:'numeric'}).replace('.', '');
  c.textAlign = 'center';
  marcaC(c, W/2, 76, 40, CV().ouro);
  c.fillStyle = CV().sub; c.font = `700 24px ${DM}`; c.fillText(`${state.modo === 'casal' ? 'RESUMO DO CASAL' : 'RESUMO DO GRUPO'} · ${periodo()}`, W/2, 130, 1000);
  c.fillStyle = CV().ouro; caber(c, state.grupo || nomePadrao(), W/2, 215, 960, 800, 64, BR);
  const tiles = [
    ['💬', fmt(d.total), `mensagens desde ${desde}`],
    ['📚', `${fmt(lv.pags)} páginas`, /Harry|Príncipe/.test(lv.comp) ? lv.comp : 'se o grupo fosse um livro'],
    ['⏱️', tempoLeitura(d.palavras), 'para ler tudo, sem parar'],
    momentoMarcante(d) && ['🌟', momentoMarcante(d).data, `o dia mais marcante de ${ANO_MOMENTO} · ${momentoMarcante(d).vezes}× um dia normal`],
    fr ? ['🗣️', fr.txt, fr.sub] : ['😂', fmt(d.people.reduce((s,p) => s + p.laugh, 0)), 'mensagens com risada']
  ];
  tiles.forEach(([ic, num, rot], i) => {
    const x = 70 + (i % 2)*480, y = 280 + Math.floor(i/2)*345, w = 460, h = 325, cx = x + w/2;
    c.fillStyle = CV().caixa; c.beginPath(); c.roundRect(x, y, w, h, 30); c.fill();
    c.fillStyle = CV().txt; emojiC(c, ic, cx, y + 72, 68);
    c.fillStyle = CV().ouro; caber(c, num, cx, y + 190, w - 40, 800, 56, BR);
    c.fillStyle = CV().sub; c.font = `500 27px ${DM}`; wrap(c, rot, cx, y + 245, w - 50, 34);
  });
  c.fillStyle = CV().txt; c.font = `700 30px ${DM}`; c.fillText(TAGLINE(), W/2, 1048);
  return cv.toDataURL('image/png');
}

/* ---------- títulos com (a): "O Locutor(a)", "Rei(nha) do Parabéns" ---------- */
function gtit(t){
  return t.replace(/(^|\s)Rei(?!\(nha\))(?=\s|$)/g, '$1Rei(nha)')
    .replace(/(Locutor|Escritor|Organizador|Madrugador|Risonho|Figurinheiro|Fotógrafo|Agradecido|Arrependido|Síndico|Objetivo|Corporativo|Dono|Tio|Romântico)(?!\p{L}|\(a\))/gu, '$1(a)');
}

// Card de spoiler: as categorias em disputa, para o grupo palpitar antes da revelação
function drawSpoiler(lista){
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif';
  fundo(c, W, H, 900);
  c.textAlign = 'center';
  marcaC(c, W/2, 92, 46, CV().ouro);
  if (state.grupo){ c.fillStyle = CV().txt; caber(c, state.grupo, W/2, 152, 940, 700, 40, DM); }
  emojiC(c, '👀', W/2, 258, 120);
  c.fillStyle = CV().ouro; c.font = `800 110px ${BR}`; c.fillText('SPOILER!', W/2, 418);
  c.fillStyle = CV().sub; c.font = `700 30px ${DM}`; c.fillText(`OS ${lista.length} TROFÉUS EM DISPUTA`, W/2, 476);
  const linhas = Math.ceil(lista.length/2), alt = Math.min(118, 620/linhas), y0 = 510;
  lista.forEach((a, i) => {
    const col = i % 2, lin = Math.floor(i/2), x = 70 + col*480, y = y0 + lin*alt;
    c.fillStyle = CV().caixa; c.beginPath(); c.roundRect(x, y, 460, alt - 14, 22); c.fill();
    c.textAlign = 'left'; emojiC(c, a.e, x + 22 + alt*.24, y + alt*.46, Math.round(alt*.42));
    c.fillStyle = CV().txt; caber(c, a.n, x + 22 + alt*.6, y + alt*.56, 460 - 44 - alt*.6, 800, 30, BR);
  });
  c.textAlign = 'center';
  const yb = y0 + linhas*alt + 52;
  c.fillStyle = CV().txt; c.font = `700 38px ${DM}`; c.fillText('Quem leva cada um? Mandem os palpites 👇', W/2, yb, 960);
  c.fillStyle = CV().sub; c.font = `500 30px ${DM}`; c.fillText('Todo grupo tem uma história.', W/2, H - 92);
  c.fillStyle = CV().ouro; c.font = `700 32px ${DM}`; c.fillText('Descubra a do seu em www.retrozap.com.br', W/2, H - 46);
  return cv.toDataURL('image/png');
}

/* ---------- comparação com outros grupos (só números anônimos; no site com servidor) ---------- */
async function comparar(d){
  state.comp = null; state.compD = null; state.compFeito = false;
  // a comparação usa só as mensagens de 2026 (grupo de 10 anos não leva vantagem); a antiguidade usa o histórico todo
  const m26 = d.msgs.filter(m => m.t.getFullYear() === ANO_MOMENTO);
  if (m26.length >= 20) try { state.compD = state.d26 ? {...state.d26, people: state.d26.people.filter(p => p.count > 0)} : await analyze(m26); } catch {}
  state.compAnos = [];
  if (state.compD){ const ult = m26.reduce((a, m) => m.t > a ? m.t : a, m26[0].t);
    // só contra 2025, no mesmo período, e só se o grupo já existia em 1º de janeiro de 2025 (sem descartar ano fraco)
    const y = ANO_MOMENTO - 1;
    if (d.start <= new Date(y, 0, 1, 23, 59)){
      const lim = new Date(y, ult.getMonth(), ult.getDate(), 23, 59, 59), my = d.msgs.filter(m => m.t.getFullYear() === y && m.t <= lim);
      if (my.length >= 10) try { const a = await analyze(my); a.ano = y; state.compAnos.push(a); } catch {} } }
  // grupo de exemplo e prévia: média simulada a partir dos próprios números (só para ver o layout)
  const simula = top => { const nums = state.compD ? numerosDoGrupo(state.compD) : {}; const f = [.72, 1.25, .9, 1.4, .8, 1.1];
    return {pronto:true, n:1000, exemplo:true, escopo:'tipo', top, media: Object.fromEntries(Object.entries(nums).map(([k, v], i) => [k, Math.round(v * f[i % f.length] * 100)/100]))}; };
  if (state.comparar === false) return;
  // grupo de exemplo: comparação simulada, e nada é enviado ao banco
  if (state.sample){ state.comp = {...simula({}), top:{risadas:3, palavrao:2, furos:4, por_dia:6, madrugada:7, recorde:9, audios:12, total:4, figurinhas:38, textao:60, apagadas:41, dias:30, bomdia:70, parabens:55, fora:80, amor:3, coracoes:5, hist_total:7, hist_audios:11}}; return; }
  if (!state.compD){ if (AMBIENTE_TESTE) state.comp = {pronto:true, n:120, exemplo:true, escopo:'tipo', top:{dias:45}}; return; }
  if (!AMBIENTE_TESTE) try { // versão de teste (prévia/branch) nunca grava no ranking real
    const pri = (state.raw || d.msgs).reduce((a, m) => +m.t < a ? +m.t : a, Infinity), base = `${pri}|${state.modo}`;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(base)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
    const r = await fetch('/api/stats', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({id: h, modo: state.modo, base: String(ANO_MOMENTO), ...numerosDoGrupo(state.compD), dias: Math.max(1, Math.round((d.end - d.start)/864e5) + 1), hist_total: d.total, hist_audios: d.semTipo ? null : d.people.reduce((t, p) => t + p.audio, 0), ...(d.semTipo ? {audios: null, figurinhas: null} : {})})});
    const j = await r.json(); if (j && j.pronto) state.comp = j;
  } catch {}
  state.compFeito = true;
  // prévia (sem servidor): ranking simulado só para ver o layout
  if (!state.comp && AMBIENTE_TESTE) state.comp = simula({total:8, audios:22, figurinhas:15, risadas:31, por_dia:6, madrugada:40, amor:3, coracoes:5, recorde:12, dias:45, hist_total:9, hist_audios:14});
}
// os únicos dados que saem do celular: contas do grupo inteiro, sem nomes nem textos
function numerosDoGrupo(d){
  const s = k => d.people.reduce((a,p) => a + (p[k] || 0), 0), tot = Math.max(1, d.total), tx = Math.max(1, s('text'));
  const dias = Math.max(1, Math.round((d.end - d.start)/864e5) + 1), r2 = x => Math.round(x*100)/100;
  return {total: d.total, por_dia: r2(d.total/dias), recorde: d.recorde ? d.recorde[1] : 1, audios: s('audio'), figurinhas: s('sticker'),
    membros: Math.max(2, d.people.length), dias, risadas: r2(s('laugh')/tx*100), madrugada: r2(s('night')/tot*100), fora: r2(s('after')/tot*100),
    palavrao: r2(s('palavrao')/tx*1000), furos: r2(s('furo')/tx*1000), bomdia: r2(s('bomdia')/tx*1000), parabens: r2(s('parabens')/tx*1000),
    apagadas: r2(s('deleted')/tot*1000), textao: r2(s('chars')/tx), amor: r2(s('teamo')/tx*1000), coracoes: r2(s('coracao')/tot*100)};
}
// as comparações, com texto engraçado; m = tipos de grupo em que a métrica aparece
const RANKING = [
  {k:'risadas', e:'😂', t:'mais risonhos'},
  {k:'por_dia', e:'💬', t:'mais tagarelas'},
  {k:'madrugada', e:'🦉', t:'mais insones'},
  {k:'palavrao', e:'🤬', t:'mais boca-suja', m:['amigos','familia','comunidade']},
  {k:'furos', e:'🙅', t:'em rolê cancelado', m:['amigos']},
  {k:'bomdia', e:'☀️', t:'em bom dia', m:['familia','comunidade']},
  {k:'parabens', e:'🎂', t:'em parabéns', m:['familia']},
  {k:'fora', e:'🌙', t:'em mensagem fora do expediente', m:['trabalho']},
  {k:'textao', e:'📜', t:'em textão'},
  {k:'audios', e:'🎙️', t:'em podcast não solicitado'},
  {k:'figurinhas', e:'🖼️', t:'em figurinha'},
  {k:'recorde', e:'🔥', t:'em dia de caos'},
  {k:'apagadas', e:'🗑️', t:'em mensagens apagadas'},
  {k:'total', e:'📨', t:'em mensagens'},
  {k:'amor', e:'💘', t:'em declarações de amor', m:['casal']},
  {k:'coracoes', e:'❤️', t:'em coraçõezinhos', m:['casal']},
  {k:'dias', e:'📅', t:'', antigo:true}
];
// as melhores posições do grupo (até 6), da melhor para a pior
function destaquesBrasil(){
  const c = state.comp; if (!c) return [];
  const tipo = {casal:'de casais', amigos:'de amigos', familia:'de família', trabalho:'de trabalho', comunidade:'de comunidade'}[state.modo];
  const sub = (state.modo === 'casal' ? `entre os casais do Retrozap em ${ANO_MOMENTO}${c.exemplo ? ' (simulação)' : ''}` : `entre os grupos ${c.escopo === 'todos' ? '' : tipo + ' '}no Retrozap em ${ANO_MOMENTO}${c.exemplo ? ' (simulação do exemplo)' : ''}`) + (c.estimado ? ' · estimativa inicial' : '');
  const dTot = state.data, d = state.compD || state.data, soma = k => d ? d.people.reduce((t,p) => t + (p[k] || 0), 0) : 0;
  const dias = d ? Math.max(1, Math.round((d.end - d.start)/864e5) + 1) : 1, txs = Math.max(1, soma('text')), diasTot = dTot ? Math.max(1, Math.round((dTot.end - dTot.start)/864e5) + 1) : 1;
  const NUM = {total: () => `${fmt(d.total)} mensagens`, audios: () => `${fmt(soma('audio'))} áudios`, figurinhas: () => `${fmt(soma('sticker'))} figurinhas`,
    risadas: () => `${fmt(soma('laugh'))} mensagens com risada`, palavrao: () => `${fmt(soma('palavrao'))} palavrões`,
    por_dia: () => `${(d.total/dias).toLocaleString('pt-BR', {maximumFractionDigits: 1})} mensagens por dia`, madrugada: () => `${fmt(soma('night'))} mensagens de madrugada`,
    furos: () => `${fmt(soma('furo'))} furos`, bomdia: () => `${fmt(soma('bomdia'))} bons dias`, parabens: () => `${fmt(soma('parabens'))} parabéns`,
    fora: () => `${fmt(soma('after'))} mensagens fora do expediente`, textao: () => `${fmt(Math.round(soma('chars')/txs))} caracteres por mensagem`,
    recorde: () => d.recorde ? `${fmt(d.recorde[1])} mensagens num dia só` : '', apagadas: () => `${fmt(soma('deleted'))} mensagens apagadas`, dias: () => `${fmt(diasTot)} dias de conversa`, amor: () => `${fmt(soma('teamo'))} declarações de amor`, coracoes: () => `${fmt(soma('coracao'))} coraçõezinhos`};
  const BASICOS = ['total', 'audios', 'figurinhas'];
  const lista = RANKING.filter(x => (!x.m || x.m.includes(state.modo)) && c.top[x.k] != null && c.top[x.k] <= 90)
    .map(x => ({k:x.k, e:x.e, top:c.top[x.k], big: x.antigo ? `Mais antigo que ${100 - c.top[x.k]}%` : `Top ${c.top[x.k]}%`, rot: x.antigo ? 'dos grupos' : x.t,
      txt: x.antigo ? `Mais antigo que ${100 - c.top[x.k]}% dos grupos` : `Top ${c.top[x.k]}% ${x.t}`, num: d && NUM[x.k] ? NUM[x.k]() : '', sub}));
  // primeiro os básicos (mensagens, áudios, figurinhas), depois o que mais destaca
  return [...BASICOS.map(k => lista.find(x => x.k === k)).filter(Boolean), ...lista.filter(x => !BASICOS.includes(x.k)).sort((a,b) => a.top - b.top)].slice(0, 8);
}
// imagem 2: nosso grupo no ranking
function drawComparacao(d){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif', lista = destaquesBrasil();
  const tipo = {casal:'DE CASAIS', amigos:'DE AMIGOS', familia:'DE FAMÍLIA', trabalho:'DE TRABALHO', comunidade:'DE COMUNIDADE'}[state.modo];
  fundo(c, W, H, 1100);
  c.textAlign = 'center';
  marcaC(c, W/2, 100, 48, CV().ouro);
  if (state.grupo){ c.fillStyle = CV().txt; caber(c, state.grupo, W/2, 178, 960, 800, 62, BR); }
  emojiC(c, '🏅', W/2, 298, 120);
  c.fillStyle = CV().ouro; c.font = `800 78px ${BR}`; c.fillText(state.modo === 'casal' ? 'NÓS DOIS' : 'NOSSO GRUPO', W/2, 450); c.fillText('NO RANKING', W/2, 535);
  c.fillStyle = CV().sub; c.font = `700 30px ${DM}`; c.fillText(`${state.modo === 'casal' ? 'ENTRE OS CASAIS DO RETROZAP' : state.comp?.escopo === 'todos' ? 'ENTRE OS GRUPOS DO RETROZAP' : `ENTRE OS GRUPOS ${tipo} DO RETROZAP`} · ${periodo26()}`, W/2, 595, 980);
  const y0 = 650, passo = Math.min(190, 1040/Math.max(1, lista.length)), alt = passo - 18;
  lista.forEach((x, i) => {
    const y = y0 + i*passo;
    c.fillStyle = CV().caixa; c.beginPath(); c.roundRect(70, y, W-140, alt, 30); c.fill();
    c.textAlign = 'left'; emojiC(c, x.e, 105 + alt*.25, y + alt*.48, Math.round(alt*.45));
    c.fillStyle = CV().ouro; caber(c, x.big, 240, y + alt*.5, 740, 800, Math.round(alt*.38), BR);
    c.fillStyle = CV().txt; caber(c, x.num ? `${x.rot} · ${x.num}` : x.rot, 240, y + alt*.84, 740, 700, Math.round(alt*.22), DM);
  });
  c.textAlign = 'center';
  if (state.comp?.exemplo){ c.fillStyle = CV().sub; c.font = `500 26px ${DM}`; c.fillText('simulação do grupo de exemplo', W/2, 1745); }
  c.fillStyle = CV().sub; c.font = `500 30px ${DM}`; c.fillText('E o seu grupo, em que posição fica?', W/2, 1800);
  c.fillStyle = CV().txt; c.font = `700 36px ${DM}`; c.fillText(TAGLINE(), W/2, 1868);
  return cv.toDataURL('image/png');
}

const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
// card "Nosso 2026": o ano em números (vs anos anteriores e Top X% do Brasil), frase e gíria do ano e, nos grupos, o top 3 destaques
function nosso2026(){
  const d = state.compD; if (!d) return {nums: [], txt: [], ds: []};
  const nums = nums26(4), txt = [], as = assunto26();
  if (as) txt.push({e: as.e, big: as.txt, sub: `o assunto mais falado · ${fmt(as.n)} mensagens`});
  const ms = Array(12).fill(0); for (const m of d.msgs) ms[m.t.getMonth()]++;
  const mi = ms.indexOf(Math.max(...ms)); if (ms[mi] > 0) txt.push({e:'📈', big: MESES[mi], sub: `o mês mais agitado · ${fmt(ms[mi])} mensagens`});
  if (state.modo === 'casal' && d.lema && d.lema[1] >= 10) txt.push({e:'🗣️', big:`“${d.lema[0]}”`, sub:`a frase mais dita · ${fmt(d.lema[1])} vezes`});
  if (d.giria && d.giria[1] >= 3) txt.push({e:'🤙', big:`“${d.giria[0]}”`, sub:`a gíria oficial · ${fmt(d.giria[1])} vezes`});
  return {nums, txt, ds: destaques26('fantasma')};
}
function altNosso2026(){ const {nums, txt, ds} = nosso2026();
  return `Nosso ${ANO_MOMENTO}${state.grupo ? ', ' + state.grupo : ''}: ` + [...nums.map(x => `${fmt(x.n)} ${x.t}${x.vs ? ', ' + x.vs : ''}${x.rank ? ', ' + x.rank.replace(/^\S+ /, '') : ''}`),
    ...txt.map(x => `${x.sub.split(' · ')[0]}: ${x.big}`), ...ds.map(x => `${x.t}: ${x.n}`)].join('; ') + '.'; }
function drawNosso2026(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif', K = CV(), casal = state.modo === 'casal', {nums, txt, ds} = nosso2026();
  fundo(c, W, H, 1000); c.textAlign = 'center';
  marcaC(c, W/2, 96, 46, K.ouro);
  c.fillStyle = K.txt; caber(c, limpaTxt(state.grupo || nomePadrao()), W/2, 172, 960, 800, 54, BR);
  c.fillStyle = K.txt; c.font = `800 112px ${BR}`; espaco(c, -4); c.fillText(casal ? `O nosso ${ANO_MOMENTO}` : `Nosso ${ANO_MOMENTO}`, W/2, 292, 980); espaco(c, 0);
  c.fillStyle = K.sub; caber(c, `${periodo26()} · VS ANOS ANTERIORES E ${casal ? 'OS CASAIS' : 'OS GRUPOS'} DO BRASIL`, W/2, 340, 980, 700, 26, DM);
  // números em grade 2 × 2 (sempre começa por mensagens)
  const tw = (W - 100 - 16)/2, th = 262, y0 = 380;
  nums.forEach((x, i) => {
    const tx = 50 + (i % 2)*(tw + 16), ty = y0 + Math.floor(i/2)*(th + 16);
    // identidade 2: cada número numa cor chapada da casa
    const [bg, ink] = (casal ? [['#FF4F8B','#5E0B2B'],['#CC1D59','#FFF3EC'],['#FFD6E2','#5E0B2B'],['#FFB59A','#5E0B2B']] : [['#FF4F8B','#1A0B2E'],['#FFC23C','#1A0B2E'],['#2EC4F1','#1A0B2E'],['#A98BFF','#1A0B2E']])[i % 4];
    c.fillStyle = bg; c.beginPath(); c.roundRect(tx, ty, tw, th, 30); c.fill();
    c.textAlign = 'left';
    c.fillStyle = ink; caber(c, fmt(x.n), tx + 28, ty + 86, tw - 56, 800, 84, BR);
    caber(c, x.t, tx + 28, ty + 128, tw - 56, 700, 30, DM);
    let py = ty + 148;
    const selo = (t, fill, cor) => { let fs = 24; c.font = `800 ${fs}px ${DM}`; let w = c.measureText(t).width + 36; while (w > tw - 56 && fs > 16){ fs -= 2; c.font = `800 ${fs}px ${DM}`; w = c.measureText(t).width + 36; }
      c.fillStyle = fill; c.beginPath(); c.roundRect(tx + 28, py, w, 44, 22); c.fill(); c.fillStyle = cor; c.fillText(t, tx + 46, py + 30); py += 54; };
    if (x.vs) selo(x.vs, corTend(x), '#FFFFFF');
    if (x.rank) selo(x.rank, ink, bg);
    c.textAlign = 'center';
  });
  let y = y0 + Math.ceil(nums.length/2)*(th + 16) + 4;
  const fim = ds.length ? 1572 : 1820, passo = Math.min(200, (fim - y)/Math.max(1, txt.length)), h = passo - 16;
  for (const x of txt){
    c.fillStyle = K.caixa; c.beginPath(); c.roundRect(50, y, W - 100, h, 30); c.fill();
    c.textAlign = 'left'; emojiC(c, x.e, 80 + h*.24, y + h*.5, Math.round(h*.42));
    c.fillStyle = K.ouro; caber(c, x.big, 190, y + h*.5, 800, 800, Math.round(h*.34), BR);
    c.fillStyle = K.sub; caber(c, x.sub, 192, y + h*.82, 800, 600, Math.round(h*.17), DM);
    c.textAlign = 'center'; y += passo;
  }
  if (ds.length){
    const bw = (W - 100 - (ds.length - 1)*16)/ds.length;
    c.textAlign = 'center'; c.fillStyle = K.sub; c.font = `700 28px ${DM}`; c.fillText(ds.length > 1 ? `TOP ${ds.length} DESTAQUES DE ${ANO_MOMENTO}` : `DESTAQUE DE ${ANO_MOMENTO}`, W/2, 1610);
    ds.forEach((x, i) => {
      const bx = 50 + i*(bw + 16), cx = bx + bw/2;
      c.fillStyle = K.brilho(.14); c.beginPath(); c.roundRect(bx, 1630, bw, 196, 26); c.fill();
      c.fillStyle = K.txt; emojiC(c, x.e, cx, 1672, 50);
      c.fillStyle = K.sub; caber(c, x.t.replace(` de ${ANO_MOMENTO}`, '').toUpperCase(), cx, 1726, bw - 24, 700, 22, DM);
      c.fillStyle = K.ouro; caber(c, x.n, cx, 1768, bw - 24, 800, 36, BR);
      c.fillStyle = K.txt; caber(c, x.v, cx, 1802, bw - 24, 500, 20, DM);
    });
  }
  c.fillStyle = K.txt; c.font = `700 30px ${DM}`; c.fillText(TAGLINE(), W/2, 1880);
  return cv.toDataURL('image/png');
}


/* ---------- cards v3: formatos que imitam coisas do dia a dia (casal e grupo), 9:16 ---------- */
const MO2 = 'ui-monospace, Menlo, Consolas, "Courier New", monospace';
const primeiro = n => { const t = limpaTxt(n); return t.split(' ').find(w => /\p{L}/u.test(w)) || t; };
const anoTxt = () => state.compD ? String(ANO_MOMENTO) : 'desde o início';
const umaCasa = n => n.toLocaleString('pt-BR', {maximumFractionDigits: 1});
function rodape3(c, txt, cor){ c.save(); c.textAlign = 'center'; c.fillStyle = cor; let f = 40; c.font = `700 ${f}px ${DM2}`; while (c.measureText(txt).width > 980 && f > 28){ f -= 2; c.font = `700 ${f}px ${DM2}`; } c.fillText(txt, 540, 1840, 980); c.restore(); }
// os dois do casal, com os números do ano (ou da conversa toda, se não houver 2026)
function parCasal(todo){
  const D = state.data, src = !todo && state.compD && state.compD.people.length >= 2 ? state.compD : D, ac = n => src.people.find(p => p.name === n) || {};
  return {src, a: ac(D.people[0].name), b: ac(D.people[1].name), na: primeiro(D.people[0].name), nb: primeiro(D.people[1].name)};
}
const respMin = p => p && p.respN >= 10 ? p.respT/p.respN/60000 : null;
// quem ganhou: o nome (ou "os dois", no empate), o maior e o menor valor
function quemC(P, k){ const va = P.a[k] || 0, vb = P.b[k] || 0; return {w: va === vb ? 'os dois' : va > vb ? P.na : P.nb, l: va === vb ? 'os dois' : va > vb ? P.nb : P.na, max: Math.max(va, vb), min: Math.min(va, vb), va, vb}; }
function fraseMaisDita(d){
  const ri = resumoInicio(d), x = ri.find(y => y.e === '🗣️') || ri.find(y => y.e === '🤙'); if (!x) return null;
  const m = x.sub.match(/([\d.]+) vezes/); return {t: x.big.replace(/[“”"]/g, ''), n: m ? m[1] : ''};
}
function tempoJuntos(d){ const meses = Math.max(1, Math.round((d.end - d.start)/(30.44*864e5))), a = Math.floor(meses/12), m = meses % 12;
  return a ? `${a} ${a === 1 ? 'ano' : 'anos'}` + (a < 3 && m ? ` e ${m} ${m === 1 ? 'mês' : 'meses'}` : '') : `${m} ${m === 1 ? 'mês' : 'meses'}`; }
const dataBR = s => { const [y, m, dd] = String(s).split('-').map(Number); return `${dd} de ${MESES[m - 1]}${y !== ANO_MOMENTO ? ' de ' + y : ''}`; };
const dataCurta = t => t ? `${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}` : '';
function papelC(c, x, y, w, h, cor, rot = 0){ c.save(); c.translate(x + w/2, y + h/2); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 36; c.shadowOffsetY = 18; c.fillStyle = cor; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 18); c.fill(); c.restore(); }
function linhaTr(c, x1, x2, y, cor, alfa = .45){ c.save(); c.strokeStyle = cor; c.globalAlpha = alfa; c.setLineDash([10, 9]); c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); c.restore(); }
function barrasC(c, cx, y, w, h, cor){ let bx = cx - w/2, sd = 11; c.fillStyle = cor; while (bx < cx + w/2){ sd = (sd*9301 + 49297) % 233280; const bw = 3 + (sd % 4)*3; c.fillRect(bx, y, bw, h); bx += bw + 6 + (sd % 3)*3; } }

/* ===== casal 1: recibo do amor, em colunas: quem mandou mais leva o coração ===== */
function altRecibo(d){ const P = parCasal(); return `Recibo do amor de ${P.na} e ${P.nb}: ` + linhasRecibo(P).map(r => `${r.t}: ${P.na} ${fmt(r.va)}, ${P.nb} ${fmt(r.vb)}`).join('; ') + '.'; }
function linhasRecibo(P){
  return [['mensagens', 'count'], ['"te amo"', 'teamo'], semTipo() ? ['mídias', 'naoTexto'] : ['áudios', 'audio'], ['puxou o papo', 'first'], ['perguntas "?"', 'pergunta'], ['boa noite', 'boanoite']]
    .map(([t, k]) => ({t, va: P.a[k] || 0, vb: P.b[k] || 0})).filter((r, i) => i === 0 || r.va + r.vb > 0);
}
function drawRecibo(d){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const VINHO = '#5E0B2B', CEREJA = '#CC1D59', P = parCasal(), L = linhasRecibo(P);
  c.fillStyle = '#FF4F8B'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; marcaC(c, W/2, 120, 46, '#FFF3EC');
  const px = 90, pw = W - 180, rh = 78, ph = 330 + 70 + L.length*rh + 520, py = Math.max(190, (1760 - ph)/2 + 40);
  c.save(); c.translate(W/2, py + ph/2); c.rotate(-.012); c.translate(-W/2, -(py + ph/2));
  c.shadowColor = 'rgba(94,11,43,.28)'; c.shadowBlur = 40; c.shadowOffsetY = 22;
  c.fillStyle = '#FFFDF8'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + pw, py); c.lineTo(px + pw, py + ph);
  for (let x = px + pw, k = 0; x > px; x -= 34, k++) c.lineTo(x - 17, py + ph + (k % 2 ? 0 : -22));
  c.lineTo(px, py + ph); c.closePath(); c.fill(); c.shadowColor = 'transparent';
  const im = icImg('🏆', true); if (im) c.drawImage(im, W/2 - 45, py + 34, 90, 90);
  c.fillStyle = VINHO; caber(c, 'RECIBO DO AMOR', W/2, py + 200, pw - 100, 800, 80, BR2);
  caber(c, `do WhatsApp de ${P.na} & ${P.nb} · ${state.compD ? 'jan–' + MESES[(state.compD.end || state.data.end).getMonth()].slice(0, 3) + ' ' + ANO_MOMENTO : 'desde o início'}`, W/2, py + 256, pw - 100, 700, 38, MO2);
  linhaTr(c, px + 40, px + pw - 40, py + 296, VINHO);
  const Lx = px + 48, R1 = px + pw - 250, R2 = px + pw - 48; let y = py + 360;
  c.textAlign = 'left'; c.font = `700 28px ${MO2}`; c.fillText('ITEM', Lx, y); c.textAlign = 'right';
  caber(c, P.na.toUpperCase(), R1, y, 190, 700, 28, MO2); caber(c, P.nb.toUpperCase(), R2, y, 190, 700, 28, MO2);
  y += rh;
  let ga = 0, gb = 0;
  const val = (v, x, ganha) => { const t = (ganha ? '♥ ' : '') + fmt(v); c.font = `${ganha ? 700 : 500} 36px ${MO2}`; const w = Math.min(200, c.measureText(t).width);
    if (ganha){ c.fillStyle = CEREJA; c.beginPath(); c.roundRect(x - w - 14, y - 34, w + 28, 48, 10); c.fill(); c.fillStyle = '#FFF3EC'; } else c.fillStyle = VINHO;
    c.textAlign = 'right'; c.fillText(t, x, y, 200); };
  for (const r of L){
    c.textAlign = 'left'; c.fillStyle = VINHO; caber(c, r.t, Lx, y, R1 - Lx - 230, 500, 36, MO2);
    val(r.va, R1, r.va > r.vb); val(r.vb, R2, r.vb > r.va); if (r.va > r.vb) ga++; else if (r.vb > r.va) gb++;
    y += rh;
  }
  c.textAlign = 'left'; c.fillStyle = VINHO; c.globalAlpha = .75; c.font = `500 26px ${MO2}`; c.fillText('♥ = quem mandou mais', Lx, y - 18); c.globalAlpha = 1;
  linhaTr(c, px + 40, px + pw - 40, y + 16, VINHO); y += 86;
  c.font = `700 42px ${MO2}`; c.textAlign = 'left'; c.fillText('PLACAR', Lx, y); c.textAlign = 'right'; c.fillText(String(ga), R1, y); c.fillText(String(gb), R2, y); y += 64;
  c.font = `700 36px ${MO2}`; c.textAlign = 'left'; c.fillText('TOTAL', Lx, y); c.textAlign = 'right'; c.fillText(`${fmt((P.a.count || 0) + (P.b.count || 0))} msgs`, R2, y); y += 56;
  const top = state.comp?.top?.total;
  if (top != null && top <= 50){ c.font = `500 32px ${MO2}`; c.textAlign = 'left'; c.fillText('ranking', Lx, y); c.textAlign = 'right'; c.fillText(`TOP ${top}% DOS CASAIS`, R2, y); y += 56; }
  c.textAlign = 'center'; c.fillStyle = CEREJA; caber(c, ga === gb ? 'Empate: dividem a conta do jantar' : `Quem paga o jantar: ${ga > gb ? P.nb : P.na}`, W/2, y + 40, pw - 100, 800, 50, BR2);
  c.fillStyle = VINHO; caber(c, 'via do casal · não tem devolução', W/2, y + 100, pw - 100, 500, 28, MO2);
  barrasC(c, W/2, y + 130, 440, 100, VINHO);
  c.restore();
  rodape3(c, 'e o WhatsApp de vocês? retrozap.com.br', '#FFF3EC');
  return cv.toDataURL('image/png');
}

/* ===== casal 2: boletim (quem vai melhor em cada matéria leva 10) ===== */
function materiasCasal(){
  const P = parCasal(), out = [];
  const nota = (x, y, inv) => { if (x === y) return [10, 10]; const [hi, lo] = x > y ? [x, y] : [y, x], n = Math.round(10*lo/hi*10)/10;
    return inv ? (x < y ? [10, Math.round(10*x/y*10)/10] : [Math.round(10*y/x*10)/10, 10]) : (x > y ? [10, n] : [n, 10]); };
  const add = (t, va, vb, u, inv) => { if (va == null || vb == null || va + vb <= 0) return; const [na, nb] = nota(va, vb, inv); out.push({t, va, vb, u, na, nb}); };
  add('Romantismo', P.a.teamo || 0, P.b.teamo || 0, '"te amo"');
  const ra = respMin(P.a), rb = respMin(P.b); if (ra != null && rb != null) add('Pontualidade', Math.max(1, Math.round(ra)), Math.max(1, Math.round(rb)), 'min para responder', true);
  add('Comunicação', P.a.audio || 0, P.b.audio || 0, 'áudios');
  add('Iniciativa', P.a.first || 0, P.b.first || 0, 'vezes puxou o papo');
  add('Curiosidade', P.a.pergunta || 0, P.b.pergunta || 0, 'perguntas');
  return {P, M: out};
}
function altBoletim(){ const {P, M} = materiasCasal(); return `Boletim do casal: ` + M.map(m => `${m.t}: ${P.na} ${umaCasa(m.na)}, ${P.nb} ${umaCasa(m.nb)}`).join('; ') + '.'; }
function drawBoletim(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const VINHO = '#5E0B2B', CEREJA = '#CC1D59', {P, M} = materiasCasal();
  c.fillStyle = '#FFD6E2'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
  c.fillStyle = CEREJA; c.font = `700 32px ${DM2}`; espaco(c, 6); c.fillText(`ESCOLA DO AMOR · WHATSAPP · ANO LETIVO ${state.compD ? ANO_MOMENTO : 'TODO'}`, W/2, 150, 980); espaco(c, 0);
  c.fillStyle = VINHO; c.font = `800 110px ${BR2}`; espaco(c, -3); c.fillText('Boletim do casal', W/2, 270, 1000); espaco(c, 0);
  const tx = 60, tw = W - 120, rh = 150, ty = 340, th = 110 + M.length*rh + 20;
  c.fillStyle = '#FFFDF8'; c.beginPath(); c.roundRect(tx, ty, tw, th, 48); c.fill();
  const C1 = tx + tw - 300, C2 = tx + tw - 110; let y = ty + 80;
  c.textAlign = 'left'; c.fillStyle = VINHO; c.font = `700 28px ${DM2}`; espaco(c, 3); c.fillText('MATÉRIA', tx + 44, y); espaco(c, 0);
  c.textAlign = 'center'; caber(c, P.na.toUpperCase(), C1, y, 180, 700, 28, DM2); caber(c, P.nb.toUpperCase(), C2, y, 180, 700, 28, DM2);
  c.fillRect(tx + 40, y + 22, tw - 80, 5); y += 30;
  let sa = 0, sb = 0;
  M.forEach((m, i) => {
    const yy = y + i*rh;
    if (i) { c.fillStyle = '#F4C3D1'; c.fillRect(tx + 40, yy, tw - 80, 3); }
    c.textAlign = 'left'; c.fillStyle = VINHO; caber(c, m.t, tx + 44, yy + 70, C1 - tx - 160, 700, 44, DM2);
    c.globalAlpha = .75; caber(c, `${fmt(m.va)} × ${fmt(m.vb)} ${m.u}`, tx + 44, yy + 116, C1 - tx - 140, 500, 30, DM2); c.globalAlpha = 1;
    c.textAlign = 'center'; c.font = `800 66px ${BR2}`;
    c.fillStyle = m.na >= m.nb ? CEREJA : VINHO; c.fillText(umaCasa(m.na), C1, yy + 98); c.fillStyle = m.nb >= m.na ? CEREJA : VINHO; c.fillText(umaCasa(m.nb), C2, yy + 98);
    sa += m.na; sb += m.nb;
  });
  const ma = M.length ? sa/M.length : 0, mb = M.length ? sb/M.length : 0, by = ty + th + 40, bw = (tw - 30)/2;
  [[P.na, ma, CEREJA], [P.nb, mb, VINHO]].forEach(([n, v, cor], i) => { const bx = tx + i*(bw + 30);
    c.fillStyle = cor; c.beginPath(); c.roundRect(bx, by, bw, 210, 40); c.fill(); c.fillStyle = '#FFF3EC'; c.textAlign = 'center';
    caber(c, `MÉDIA ${n.toUpperCase()}`, bx + bw/2, by + 66, bw - 60, 700, 30, DM2); c.font = `800 100px ${BR2}`; c.fillText(umaCasa(Math.round(v*10)/10), bx + bw/2, by + 172); });
  c.save(); c.translate(W/2, by + 330); c.rotate(-.035); c.strokeStyle = CEREJA; c.lineWidth = 9; c.beginPath(); c.roundRect(-400, -60, 800, 120, 30); c.stroke();
  c.fillStyle = CEREJA; c.textAlign = 'center'; caber(c, `APROVADOS PARA ${ANO_MOMENTO + 1}`, 0, 22, 740, 800, 62, BR2); c.restore();
  rodape3(c, 'e o WhatsApp de vocês? retrozap.com.br', VINHO);
  return cv.toDataURL('image/png');
}

/* ===== casal 3: contrato de renovação ===== */
function clausulas(){
  const P = parCasal(), out = [], q = k => quemC(P, k), f = fraseMaisDita(state.compD || state.data);
  const t = q('teamo'); if (t.max) out.push(t.w === 'os dois' ? `Os dois seguem empatados no "te amo" (${fmt(t.max)} cada).` : `${t.w} mantém o posto de quem mais diz "te amo" (${fmt(t.max)} a ${fmt(t.min)}).`);
  const au = q(semTipo() ? 'naoTexto' : 'audio'); if (au.max) out.push(`${au.w === 'os dois' ? 'Os dois seguem' : au.w + ' segue'} responsável pelos ${semTipo() ? 'mídias' : 'áudios'} (${fmt(au.max)}).`);
  const pr = q('first'); if (pr.max) out.push(`${pr.w === 'os dois' ? 'Os dois continuam' : pr.w + ' continua'} puxando o papo do dia (${fmt(pr.max)} vezes).`);
  const gi = (state.compD || state.data).giria, fr = f && !/te amo/i.test(f.t) ? f : gi && gi[1] >= 3 ? {t: gi[0], n: fmt(gi[1])} : null;
  if (fr) out.push(`"${fr.t}" segue liberado sem moderação${fr.n ? ` (${fr.n} vezes até aqui)` : ''}.`);
  out.push('Este contrato renova sozinho. Não há multa de rescisão porque ninguém vai rescindir.');
  return {P, out};
}
function altContrato(){ const {P, out} = clausulas(); return `Contrato de renovação ${ANO_MOMENTO + 1} entre ${P.na} e ${P.nb}: ` + out.join(' '); }
function drawContrato(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const VINHO = '#5E0B2B', CEREJA = '#CC1D59', {P, out} = clausulas(), tot = (P.a.count || 0) + (P.b.count || 0);
  c.fillStyle = CEREJA; c.fillRect(0, 0, W, H);
  papelC(c, 54, 60, W - 108, 1700, '#FFFDF8');
  c.textAlign = 'center'; c.fillStyle = CEREJA; c.font = `700 30px ${DM2}`; espaco(c, 6); c.fillText('INSTRUMENTO PARTICULAR', W/2, 170); espaco(c, 0);
  c.fillStyle = VINHO; c.font = `800 72px ${BR2}`; wrap(c, `Contrato de renovação · ${ANO_MOMENTO + 1}`, W/2, 260, 880, 80);
  c.textAlign = 'left'; c.font = `500 36px ${DM2}`; let y = 450;
  y += wrap(c, `Entre ${P.na.toUpperCase()} e ${P.nb.toUpperCase()}, com base nas ${fmt(tot)} mensagens ${state.compD ? 'de ' + ANO_MOMENTO : 'trocadas até aqui'}, fica acordado:`, 110, y, 860, 50)*50 + 40;
  const ord = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'];
  out.forEach((t, i) => { c.font = `500 34px ${DM2}`; const n = wrap(c, `Cláusula ${ord[i]}. ${t}`, 110, y, 860, 48); y += n*48 + 26; });
  // assinaturas e carimbo
  const sy = 1560; [[P.na, 300, -.07], [P.nb, 780, .05]].forEach(([n, x, r]) => {
    c.save(); c.translate(x, sy); c.rotate(r); c.fillStyle = CEREJA; c.textAlign = 'center'; caber(c, n, 0, 0, 380, 800, 66, BR2); c.restore();
    c.fillStyle = VINHO; c.fillRect(x - 190, sy + 34, 380, 4); c.textAlign = 'center'; c.font = `500 30px ${DM2}`; c.fillText('contratante', x, sy + 80); });
  c.save(); c.translate(860, Math.min(y + 120, 1330)); c.rotate(-.24); c.globalAlpha = .85; c.strokeStyle = CEREJA; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 140, 0, 7); c.stroke();
  c.fillStyle = CEREJA; c.textAlign = 'center'; c.font = `800 46px ${BR2}`; c.fillText('RENOVADO', 0, -4); c.fillText(String(ANO_MOMENTO + 1), 0, 50); c.restore();
  rodape3(c, 'e o WhatsApp de vocês? retrozap.com.br', '#FFF3EC');
  return cv.toDataURL('image/png');
}

/* ===== casal 4: ingresso do filme ===== */
function dadosFilme(){
  const D = state.data, P = parCasal(true), f = fraseMaisDita(D), q = k => quemC(P, k), top = state.comp?.top?.total;
  return {D, P, f, prot: q('count'), trilha: q(semTipo() ? 'naoTexto' : 'audio'), top, rec: D.recorde};
}
function altFilme(){ const x = dadosFilme(); return `${x.P.na} e ${x.P.nb}: o filme. ${fmt(x.D.total)} cenas em ${tempoJuntos(x.D)}. Protagonista: ${x.prot.w}. Trilha sonora: ${x.trilha.w}.${x.f ? ` Cena mais repetida: "${x.f.t}".` : ''} Parte 2 em ${ANO_MOMENTO + 1}.`; }
function drawFilme(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const VINHO = '#5E0B2B', CEREJA = '#CC1D59', LINHA = '#F4C3D1', x = dadosFilme();
  c.fillStyle = CEREJA; c.fillRect(0, 0, W, H);
  const tx = 78, tw = W - 156, ty = 110, th = 1250;
  c.fillStyle = '#FFF3EC'; c.beginPath(); c.roundRect(tx, ty, tw, th, 48); c.fill();
  c.textAlign = 'left'; c.fillStyle = CEREJA; c.font = `700 30px ${DM2}`; espaco(c, 8); c.fillText(`EM CARTAZ · ${ANO_MOMENTO}`, tx + 60, ty + 100); espaco(c, 0);
  c.fillStyle = VINHO; c.font = `800 112px ${BR2}`; espaco(c, -4);
  const nomes = `${x.P.na} & ${x.P.nb}:`; let tf = 112; c.font = `800 ${tf}px ${BR2}`; while (c.measureText(nomes).width > tw - 120 && tf > 64){ tf -= 6; c.font = `800 ${tf}px ${BR2}`; }
  c.fillText(nomes, tx + 60, ty + 220); c.fillText('o filme', tx + 60, ty + 220 + 104); const tl = 2; espaco(c, 0);
  let y = ty + 220 + (tl - 1)*104 + 60;
  c.font = `500 34px ${DM2}`; c.fillText('Romance · comédia · classificação livre', tx + 60, y); y += 50;
  // três números
  c.fillStyle = LINHA; c.fillRect(tx, y, tw, 3); c.fillRect(tx, y + 170, tw, 3); c.fillRect(tx + tw/3, y, 3, 170); c.fillRect(tx + 2*tw/3, y, 3, 170);
  [['CENAS', fmt(x.D.total)], ['DURAÇÃO', tempoJuntos(x.D)], ['NOTA', x.top != null && x.top <= 50 ? `top ${x.top}%` : '★★★★★']].forEach(([r, v], i) => {
    const cx = tx + tw/6 + i*tw/3; c.textAlign = 'center'; c.fillStyle = VINHO; c.globalAlpha = .7; c.font = `700 26px ${DM2}`; c.fillText(r, cx, y + 66); c.globalAlpha = 1;
    caber(c, v, cx, y + 130, tw/3 - 40, 800, 50, DM2); });
  y += 250;
  const linha = (r, v) => { c.textAlign = 'left'; c.fillStyle = VINHO; c.font = `500 36px ${DM2}`; c.fillText(r, tx + 60, y); c.textAlign = 'right'; caber(c, v, tx + tw - 60, y, tw - 520, 700, 36, DM2); y += 76; };
  linha('Protagonista', `${x.prot.w} · ${fmt(x.prot.max)} falas`);
  linha('Trilha sonora', `${x.trilha.w} · ${fmt(x.trilha.max)} ${semTipo() ? 'mídias' : 'áudios'}`);
  if (x.f) linha('Cena mais repetida', `"${x.f.t}"`);
  if (x.rec) linha('Sessão mais lotada', `${dataBR(x.rec[0])} · ${fmt(x.rec[1])} msgs`);
  linhaTr(c, tx + 36, tx + tw - 36, ty + th - 110, VINHO, .3);
  c.textAlign = 'center'; c.fillStyle = VINHO; c.font = `500 30px ${MO2}`; c.fillText('SALA 2 · FILA A · LUGARES 1 E 2', W/2, ty + th - 46);
  // a continuação
  const py = ty + th + 54; c.fillStyle = VINHO; c.beginPath(); c.roundRect(tx, py, tw, 240, 48); c.fill();
  c.textAlign = 'left'; c.fillStyle = '#FF8FB1'; c.font = `700 30px ${DM2}`; espaco(c, 8); c.fillText('EM BREVE', tx + 60, py + 96); espaco(c, 0);
  c.fillStyle = '#FFF3EC'; c.font = `800 90px ${BR2}`; c.fillText('Parte 2', tx + 60, py + 186);
  c.textAlign = 'right'; c.fillStyle = '#FF8FB1'; c.font = `800 132px ${BR2}`; espaco(c, -5); c.fillText(String(ANO_MOMENTO + 1), tx + tw - 60, py + 180); espaco(c, 0);
  rodape3(c, 'e o filme de vocês? retrozap.com.br', '#FFF3EC');
  return cv.toDataURL('image/png');
}

/* ===== casal 5: mapa astral ===== */
function dadosAstral(){
  const D = state.data, P = parCasal(true), f = fraseMaisDita(D), q = k => quemC(P, k), m = q('count');
  return {D, P, f, sol: m, lua: q(semTipo() ? 'naoTexto' : 'audio'), sint: m.max ? Math.round(m.min/m.max*100) : 100};
}
function altAstral(){ const x = dadosAstral(); return `Mapa astral de ${x.P.na} e ${x.P.nb}: Sol em Tagarela (${x.sol.w}), Lua em Áudio (${x.lua.w})${x.f ? `, ascendente em "${x.f.t}"` : ''}. Sintonia de ${x.sint}%.`; }
function drawAstral(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const CREME = '#FFF3EC', ROSA = '#FF8FB1', x = dadosAstral();
  c.fillStyle = '#5E0B2B'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
  c.fillStyle = ROSA; c.font = `700 32px ${DM2}`; espaco(c, 8); c.fillText('MAPA ASTRAL DO WHATSAPP DO CASAL', W/2, 160, 980); espaco(c, 0);
  c.fillStyle = CREME; caber(c, `${x.P.na} & ${x.P.nb}`, W/2, 270, 960, 800, 100, BR2);
  // a roda
  const cx = W/2, cy = 670, R = 312; c.lineWidth = 4; c.strokeStyle = ROSA; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,243,236,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R*.69, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,243,236,.15)'; for (let i = 0; i < 4; i++){ const a = i*Math.PI/4; c.beginPath(); c.moveTo(cx - R*Math.cos(a), cy - R*Math.sin(a)); c.lineTo(cx + R*Math.cos(a), cy + R*Math.sin(a)); c.stroke(); }
  const pts = [[cx, cy - 216, '#FFC23C'], [cx + 186, cy + 108, CREME], [cx - 186, cy + 108, '#FF4F8B']];
  c.strokeStyle = '#FF4F8B'; c.lineWidth = 4; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.stroke();
  pts.forEach(([px, py, cor]) => { c.fillStyle = cor; c.beginPath(); c.arc(px, py, 26, 0, 7); c.fill(); });
  // as três posições
  let y = 1090; const item = (cor, tit, sub) => { c.fillStyle = cor; c.beginPath(); c.arc(100, y - 14, 18, 0, 7); c.fill();
    c.textAlign = 'left'; c.fillStyle = CREME; caber(c, tit, 140, y, 860, 800, 44, DM2); c.globalAlpha = .85; caber(c, sub, 140, y + 50, 860, 500, 34, DM2); c.globalAlpha = 1; y += 140; };
  item('#FFC23C', 'Sol em Tagarela', `${x.sol.w} mandou ${fmt(x.sol.max)} mensagens`);
  item(CREME, `Lua em ${semTipo() ? 'Mídia' : 'Áudio'}`, `${x.lua.w} fala melhor gravando (${fmt(x.lua.max)})`);
  if (x.f) item('#FF4F8B', `Ascendente em "${x.f.t}"`, `${x.f.n} vezes até aqui`);
  c.textAlign = 'center'; c.fillStyle = CREME; c.font = `500 38px ${DM2}`;
  wrap(c, `Sintonia: ${x.sint}%. ${x.sint >= 80 ? `Vocês mandam quase o mesmo tanto de mensagens (${fmt(x.sol.max)} a ${fmt(x.sol.min)}).` : x.sint >= 60 ? `${x.sol.w} fala um pouco mais (${fmt(x.sol.max)} a ${fmt(x.sol.min)}).` : `${x.sol.w} fala por dois (${fmt(x.sol.max)} a ${fmt(x.sol.min)}).`}`, W/2, Math.min(y + 30, 1660), 900, 52);
  rodape3(c, 'e o mapa do WhatsApp de vocês? retrozap.com.br', CREME);
  return cv.toDataURL('image/png');
}

/* ===== grupo: dados comuns ===== */
function dadosGrupo(){
  const D = state.data, src = state.compD && state.compD.people.length ? state.compD : D, ps = [...src.people].sort((a, b) => b.count - a.count);
  const aw = n => (state.awards || []).find(a => !a.honra && a.winner && a.n === n);
  const fant = aw('O Fantasma'), fp = fant ? D.people.find(p => p.name === fant.winner.name) // sem troféu de Fantasma, ninguém é chamado de fantasma
  : null;
  const fp26 = fp && src.people.find(p => p.name === fp.name);
  const tag2 = ps[1] && ps[0].count >= 50 && (ps[0].count - ps[1].count)/ps[0].count <= .03 ? ps[1] : null;
  return {D, src, ps, tag: ps[0], tag2, quem: tag2 ? `${primeiro(ps[0].name)} e ${primeiro(tag2.name)}` : primeiro(ps[0].name), tot: Math.max(1, src.total), kkk: aw('Rei(nha) do Kkkk'), boca: aw('Boca-Suja'), pod: aw('Podcaster do Grupo') || aw('Inimigo do Texto'), fp, fp26, rec: src.recorde || D.recorde, top: state.comp?.top || {}};
}

/* ===== grupo 1: Diário da Turma ===== */
function altDiario(){ const g = dadosGrupo(); return `Diário da Turma: ${g.quem} ${g.tag2 ? 'empatam' : 'manda'} com ${fmt(g.tag.count + (g.tag2?.count || 0))} mensagens e grupo pede socorro.`; }
function drawDiario(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const NOITE = '#1A0B2E', g = dadosGrupo(), pct = Math.round(g.tag.count/g.tot*100), nome = primeiro(g.tag.name);
  c.fillStyle = '#FFF4E0'; c.fillRect(0, 0, W, H); c.fillStyle = NOITE; c.textAlign = 'center';
  c.font = `800 110px ${BR2}`; espaco(c, -3); c.fillText('Diário da Turma', W/2, 170, 1000); espaco(c, 0);
  c.fillRect(54, 200, W - 108, 4); c.fillRect(54, 212, W - 108, 2);
  c.font = `500 28px ${MO2}`; c.textAlign = 'left'; c.fillText(`Edição ${anoTxt()}`, 54, 256); c.textAlign = 'right'; c.fillText('R$ 0,00', W - 54, 256);
  c.textAlign = 'center'; caber(c, state.grupo ? `grupo de WhatsApp ${limpaTxt(state.grupo)}` : 'o jornal do grupo de WhatsApp', W/2, 256, 520, 500, 28, MO2);
  c.textAlign = 'left'; let f = 92; const HL = g.tag2 ? `${g.quem.toUpperCase()} EMPATAM COM ${fmt(g.tag.count + g.tag2.count)} MENSAGENS E GRUPO PEDE SOCORRO` : `${nome.toUpperCase()} MANDA ${fmt(g.tag.count)} MENSAGENS E GRUPO PEDE SOCORRO`;
  c.font = `800 ${f}px ${BR2}`; while (linhasDe(c, HL, 972) > 3 && f > 60){ f -= 4; c.font = `800 ${f}px ${BR2}`; }
  let y = 360; y += wrap(c, HL, 54, y, 972, f*1.02)*f*1.02 + 10;
  c.font = `500 36px ${DM2}`; y += wrap(c, `Foram ${pct}% de tudo o que o grupo disse ${state.compD ? 'em ' + ANO_MOMENTO : 'até aqui'}. Vizinhos relatam notificações até de madrugada.`, 54, y, 972, 50)*50 + 20;
  c.fillStyle = '#FFC23C'; c.beginPath(); c.roundRect(54, y, W - 108, 390, 18); c.fill(); emojiC(c, '💬', W/2, y + 180, 220);
  c.fillStyle = NOITE; c.font = `500 26px ${MO2}`; caber(c, `${g.quem}, em registro raro sem o celular`, 80, y + 360, 900, 500, 26, MO2);
  y += 430; c.fillRect(54, y, W - 108, 3); y += 60;
  const secs = [];
  if (g.kkk) secs.push(['ESPORTES', `${primeiro(g.kkk.winner.name)} leva o Kkkk: ${vunid(g.kkk, g.kkk.winner.v)}.`]);
  else if (g.boca) secs.push(['ESPORTES', `${primeiro(g.boca.winner.name)} é o Boca-Suja do ano.`]);
  if (g.fp) secs.push(['POLÍCIA', `${primeiro(g.fp.name)} quase não aparece: ${fmt((state.compD ? g.fp26?.count : g.fp.count) || 0)} mensagens ${state.compD ? 'em ' + ANO_MOMENTO : 'no total'}.`]);
  secs.push(['ECONOMIA', `O grupo mandou ${fmt(g.src.total)} mensagens ${state.compD ? 'em ' + ANO_MOMENTO : 'desde o início'}${g.top.total != null && g.top.total <= 50 ? ` e está no top ${g.top.total}% do Brasil` : ''}.`]);
  if (g.rec) secs.push(['CLIMA', `${dataBR(g.rec[0])} teve tempestade: ${fmt(g.rec[1])} mensagens num só dia.`]);
  const cw = (W - 108 - 40)/2;
  secs.slice(0, 4).forEach(([t, txt], i) => { const x = 54 + (i % 2)*(cw + 40), yy = y + Math.floor(i/2)*250;
    c.textAlign = 'left'; c.fillStyle = NOITE; c.font = `800 38px ${BR2}`; c.fillText(t, x, yy); c.font = `500 32px ${DM2}`; wrap(c, txt, x, yy + 50, cw, 42); });
  c.fillStyle = NOITE; c.beginPath(); c.roundRect(54, 1760, W - 108, 110, 28); c.fill(); c.fillStyle = '#FFF4E0'; c.textAlign = 'center'; c.font = `700 40px ${DM2}`; c.fillText('e o seu grupo de WhatsApp? retrozap.com.br', W/2, 1830);
  return cv.toDataURL('image/png');
}

/* ===== grupo 2: Procura-se (o fantasma) ===== */
function altProcurado(){ const g = dadosGrupo(); return g.fp ? `Procura-se ${g.fp.name}, o fantasma do grupo. Última mensagem em ${dataCurta(g.fp.fim)}.` : ''; }
function drawProcurado(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const NOITE = '#1A0B2E', g = dadosGrupo(), fp = g.fp;
  c.fillStyle = '#A98BFF'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W/2, 880); c.rotate(-.026); c.translate(-W/2, -880);
  c.fillStyle = '#FFF4E0'; c.fillRect(70, 90, W - 140, 1600); c.strokeStyle = NOITE; c.lineWidth = 9; c.strokeRect(70, 90, W - 140, 1600);
  c.fillStyle = NOITE; c.textAlign = 'center'; c.font = `800 150px ${BR2}`; espaco(c, -3); c.fillText('PROCURA-SE', W/2, 260, 900); espaco(c, 0);
  c.font = `700 32px ${DM2}`; espaco(c, 6); c.fillText('VIVO OU ONLINE NO GRUPO DO WHATSAPP', W/2, 320, 860); espaco(c, 0);
  c.fillRect(W/2 - 230, 370, 460, 460); emojiC(c, '👻', W/2, 600, 330);
  caber(c, fp ? nomeCurto(fp.name, 16).toUpperCase() : '—', W/2, 960, 880, 800, 120, BR2);
  c.font = `700 38px ${DM2}`; c.fillText('vulgo "O Fantasma"', W/2, 1020);
  c.fillRect(130, 1070, W - 260, 5);
  const row = (r, v, y) => { c.textAlign = 'left'; c.font = `500 34px ${MO2}`; c.fillText(r, 140, y); c.textAlign = 'right'; c.font = `700 34px ${MO2}`; c.fillText(v, W - 140, y); };
  row('última mensagem', fp ? dataCurta(fp.fim) : '—', 1140);
  row(`mensagens ${state.compD ? 'em ' + ANO_MOMENTO : 'no total'}`, fmt((state.compD ? g.fp26?.count : fp?.count) || 0), 1200);
  row('visualizou e não respondeu', 'quase todas', 1260);
  c.fillStyle = NOITE; c.beginPath(); c.roundRect(150, 1420, W - 300, 150, 24); c.fill(); c.fillStyle = '#FFC23C'; c.textAlign = 'center';
  caber(c, `Recompensa: 1 áudio de 5 min do ${primeiro(g.tag.name)}`, W/2, 1512, W - 360, 800, 46, BR2);
  c.restore();
  rodape3(c, 'quem é o fantasma do seu grupo de WhatsApp? retrozap.com.br', NOITE);
  return cv.toDataURL('image/png');
}

/* ===== grupo 3: Rádio Turma FM (as gírias mais ditas, com quem mais fala cada uma) ===== */
function hitsGrupo(){
  const D = state.data, tot = {};
  for (const p of D.people) for (const [w, n] of Object.entries(p.giria || {})) tot[w] = (tot[w] || 0) + n;
  // o que o grupo todo fala: em grupos de 3+ pessoas, só entra gíria dita por 2+ pessoas; a lista mostra quantas falam
  const quem = w => D.people.filter(p => (p.giria || {})[w] > 0).sort((a, b) => b.giria[w] - a.giria[w]);
  const minP = D.people.length >= 3 ? 2 : 1;
  return Object.entries(tot).filter(x => x[1] >= 3 && quem(x[0]).length >= minP).sort((a, b) => quem(b[0]).length - quem(a[0]).length || b[1] - a[1]).slice(0, 6)
    .sort((a, b) => b[1] - a[1])
    .map(([w, n]) => { const q = quem(w); return {w, n, quem: primeiro(q[0].name), pessoas: q.length, feat: q.length > 1 ? `${primeiro(q[0].name)} e mais ${q.length - 1}` : primeiro(q[0].name)}; });
}
function altRadio(){ const h = hitsGrupo(); return h.length ? 'As mais tocadas do grupo: ' + h.map((x, i) => `${i + 1}º "${x.w}", ${x.pessoas > 1 ? x.pessoas + ' pessoas' : x.quem}, ${x.n} vezes`).join('; ') + '.' : ''; }
function drawRadio(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const NOITE = '#1A0B2E', AREIA = '#FFF4E0', h = hitsGrupo(), as = assunto26();
  c.fillStyle = '#FF7A59'; c.fillRect(0, 0, W, H);
  c.textAlign = 'left'; c.fillStyle = NOITE; c.font = `700 32px ${DM2}`; espaco(c, 6); c.fillText(`RÁDIO TURMA FM · DIRETO DO WHATSAPP · ${ANO_MOMENTO}`, 66, 150, 950); espaco(c, 0);
  c.font = `800 104px ${BR2}`; espaco(c, -3); wrap(c, 'As mais tocadas do grupo', 66, 260, 950, 104); espaco(c, 0);
  if (h[0]){ const y = 450; c.fillStyle = NOITE; c.beginPath(); c.roundRect(60, y, W - 120, 270, 54); c.fill();
    c.fillStyle = '#FFC23C'; c.beginPath(); c.roundRect(100, y + 40, 190, 190, 36); c.fill(); c.fillStyle = NOITE; c.textAlign = 'center'; c.font = `800 72px ${BR2}`; c.fillText('#1', 195, y + 160);
    c.textAlign = 'left'; c.fillStyle = AREIA; caber(c, `"${h[0].w}"`, 330, y + 120, 630, 800, 84, BR2); c.font = `500 34px ${DM2}`; caber(c, `feat. ${h[0].feat} · ${fmt(h[0].n)} plays`, 330, y + 175, 630, 500, 34, DM2);
    c.fillStyle = NOITE; c.globalAlpha = 1; c.fillStyle = '#3D1A5C'; c.beginPath(); c.roundRect(330, y + 205, 620, 14, 7); c.fill(); c.fillStyle = '#FFC23C'; c.beginPath(); c.roundRect(330, y + 205, 450, 14, 7); c.fill(); }
  const ly = 770, rh = 120, n = Math.max(0, h.length - 1);
  if (n){ c.fillStyle = AREIA; c.beginPath(); c.roundRect(60, ly, W - 120, n*rh + 24, 48); c.fill();
    h.slice(1).forEach((x, i) => { const y = ly + 12 + i*rh; if (i){ c.fillStyle = '#F0D9C9'; c.fillRect(100, y, W - 200, 3); }
      c.fillStyle = NOITE; c.textAlign = 'left'; c.font = `800 54px ${BR2}`; c.fillText(String(i + 2), 104, y + 78);
      caber(c, `"${x.w}" · ${x.pessoas > 1 ? x.pessoas + ' pessoas' : x.quem}`, 190, y + 76, 640, 700, 40, DM2); c.textAlign = 'right'; c.font = `500 38px ${DM2}`; c.fillText(fmt(x.n), W - 104, y + 76); }); }
  if (as){ c.textAlign = 'center'; c.fillStyle = NOITE; caber(c, `Assunto do ano no ar: ${as.txt} · ${fmt(as.n)} mensagens`, W/2, ly + n*rh + 110, 940, 500, 36, DM2); }
  rodape3(c, 'e o hit do seu grupo de WhatsApp? retrozap.com.br', NOITE);
  return cv.toDataURL('image/png');
}

/* ===== Ranking Brasil (grupo e casal): minimalista, azul cobalto ===== */
function itensRanking(){
  const L = destaquesBrasil(); if (!L.length) return [];
  const NOMES_RK = {risadas:'Risada', por_dia:'Mensagens por dia', madrugada:'Madrugada', palavrao:'Palavrão', furos:'Rolê cancelado', bomdia:'Bom dia', parabens:'Parabéns', fora:'Fora do expediente', textao:'Textão', audios:'Áudios', figurinhas:'Figurinhas', recorde:'Dia de caos', apagadas:'Mensagens apagadas', total:'Mensagens', amor:'Declarações de amor', coracoes:'Coraçõezinhos'};
  const rot = x => x.k === 'dias' ? (state.modo === 'casal' ? 'Juntos há mais tempo que os outros casais' : 'Mais antigo que os outros grupos') : NOMES_RK[x.k] || x.rot;
  return L.map(x => ({...x, pct: x.k === 'dias' ? 100 - x.top : x.top, nome: rot(x), lado: x.k === 'dias' ? `${100 - x.top}%` : `Top ${x.top}%`}))
    .sort((a, b) => (a.k === 'dias') - (b.k === 'dias') || a.top - b.top || (state.modo === 'casal' ? ['amor','coracoes'].includes(b.k) - ['amor','coracoes'].includes(a.k) : 0))
    .filter((x, i, arr) => !(x.k === 'total' && arr.some(y => y.k === 'por_dia' && y.top <= x.top)) && !(x.k === 'por_dia' && arr.some(y => y.k === 'total' && y.top < x.top)));
}
function rankingOk(){ return itensRanking().some(x => x.k !== 'dias' && x.top <= 10); }
function altRanking(){ const L = itensRanking().slice(0, 6); return L.length ? `Top Brasil${state.modo === 'casal' ? ' dos casais' : ''} ${ANO_MOMENTO}: ` + L.map(x => `${x.nome}, ${x.lado}`).join('; ') + '.' : ''; }
// reação conforme a posição (frase do destaque e emoji de cada linha)
function reacaoRk(pct, casal){
  if (pct <= 1) return ['👑', casal ? 'Casal mais intenso do Brasil' : 'Recorde nacional'];
  if (pct <= 3) return [casal ? '😍' : '🤯', casal ? 'Casal de novela' : 'Pódio do Brasil'];
  if (pct <= 5) return ['😱', casal ? 'Ninguém segura vocês' : 'Elite do zap'];
  if (pct <= 10) return ['👏', casal ? 'Nível casal de série' : 'Nível seleção'];
  if (pct <= 25) return ['🙌', 'Acima da média'];
  return ['🙂', 'No páreo'];
}
function bandeiraBR(c, x, y, w){
  const h = w*.7; c.save(); c.beginPath(); c.roundRect(x, y, w, h, w*.12); c.clip();
  c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h);
  c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(x + w*.5, y + h*.1); c.lineTo(x + w*.92, y + h*.5); c.lineTo(x + w*.5, y + h*.9); c.lineTo(x + w*.08, y + h*.5); c.closePath(); c.fill();
  c.fillStyle = '#002776'; c.beginPath(); c.arc(x + w*.5, y + h*.5, h*.25, 0, 7); c.fill();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = h*.05; c.beginPath(); c.arc(x + w*.5, y + h*.95, h*.52, Math.PI*1.32, Math.PI*1.68); c.stroke();
  c.restore();
}
function drawRanking(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const casal = state.modo === 'casal';
  // grupo: verde Brasil fechado + amarelo; casal: creme, vinho e cereja (identidade do casal)
  const K = casal ? {bg:'#FFF3EC', txt:'#5E0B2B', ac:'#E0245E', sub:'#8A3A55', linha:'#F2C6D3', pill:'#FFD6E2', faixa:'#E0245E', faixaTxt:'#FFF3EC'}
                  : {bg:'#0E4D33', txt:'#F5F1E8', ac:'#FFD84D', sub:'#BFD8C8', linha:'#2E6B4F', pill:'#16613F', faixa:'#FFD84D', faixaTxt:'#0E4D33'};
  const L = itensRanking(), h = L[0], resto = L.slice(1, 6), comp = state.comp || {};
  c.fillStyle = K.bg; c.fillRect(0, 0, W, H);
  bandeiraBR(c, 72, 108, 66);
  c.textAlign = 'left'; c.fillStyle = K.ac; c.font = `700 32px ${DM2}`; espaco(c, 7); c.fillText(`RANKING ${casal ? 'DOS CASAIS' : 'DOS GRUPOS'} DE WHATSAPP · ${ANO_MOMENTO}`, 160, 150, 850); espaco(c, 0);
  c.fillStyle = K.txt; caber(c, limpaTxt(state.grupo || nomePadrao()), 72, 236, 936, 600, 50, DM2);
  if (h){
    const [em, fr] = reacaoRk(h.pct, casal);
    c.font = `700 40px ${DM2}`; const pw = c.measureText(fr).width + 130;
    c.fillStyle = K.pill; c.beginPath(); c.roundRect(72, 300, pw, 84, 42); c.fill();
    emojiC(c, em, 72 + 50, 342, 44); c.fillStyle = K.txt; c.fillText(fr, 72 + 90, 356);
    c.fillStyle = K.txt; c.font = `800 120px ${BR2}`; espaco(c, -2); c.fillText(h.k === 'dias' ? 'MAIS QUE' : 'TOP BRASIL', 66, 530); espaco(c, 0);
    c.font = `800 360px ${BR2}`; espaco(c, -16); c.fillText(`${h.pct}%`, 52, 850); espaco(c, 0);
    c.fillStyle = K.ac; caber(c, h.nome, 72, 950, 936, 800, 76, BR2);
    c.fillStyle = K.sub; caber(c, [h.num, `entre todos os ${casal ? 'casais' : 'grupos'} enviados no Brasil`].filter(Boolean).join(' · '), 72, 1012, 936, 500, 36, DM2);
  }
  let y = 1090; const rh = 118;
  resto.forEach(x => {
    c.fillStyle = K.linha; c.fillRect(72, y, W - 144, 2);
    c.textAlign = 'left'; c.fillStyle = K.txt; caber(c, x.nome, 72, y + 64, 560, 700, 42, DM2);
    c.fillStyle = K.sub; caber(c, x.num || '', 72, y + 102, 560, 500, 28, DM2);
    c.textAlign = 'right'; c.fillStyle = x.top <= 10 ? K.ac : K.txt; c.font = `800 56px ${BR2}`; c.fillText(x.lado, W - 72, y + 80);
    const lw = c.measureText(x.lado).width; emojiC(c, reacaoRk(x.pct, casal)[0], W - 72 - lw - 44, y + 62, 40);
    y += rh;
  });
  c.textAlign = 'left'; c.fillStyle = K.sub; c.font = `500 30px ${DM2}`;
  const base = `Comparado com os ${casal ? 'casais' : 'grupos'} do Retrozap no Brasil, só com as mensagens de ${ANO_MOMENTO}.`;
  wrap(c, base, 72, Math.max(y + 60, 1720), 936, 40);
  c.fillStyle = K.faixa; c.fillRect(0, H - 96, W, 96); c.fillStyle = K.faixaTxt; c.textAlign = 'center'; c.font = `700 36px ${DM2}`;
  c.fillText(casal ? 'e o WhatsApp de vocês? retrozap.com.br' : 'e o seu grupo de WhatsApp? retrozap.com.br', W/2, H - 36);
  return cv.toDataURL('image/png');
}

/* ===== grupo 4: Plantão do Zap (só quando o grupo fica no Top 10% de alguma métrica) ===== */
function plantaoInfo(){ const L = destaquesBrasil().filter(x => !x.k.startsWith('hist') && x.k !== 'dias' && x.top <= 10 && x.num); return L.sort((a, b) => a.top - b.top)[0] || null; }
function altPlantao(){ const p = plantaoInfo(); return p ? `Plantão do Zap: ${state.grupo || 'o grupo'} fecha ${ANO_MOMENTO} com ${p.num} e entra no top ${p.top}% do país.` : ''; }
function drawPlantao(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const NOITE = '#1A0B2E', AREIA = '#FFF4E0', g = dadosGrupo(), p = plantaoInfo(), nome = limpaTxt(state.grupo || nomePadrao());
  c.fillStyle = NOITE; c.fillRect(0, 0, W, H);
  c.fillStyle = '#E0245E'; c.fillRect(0, 0, W, 330);
  c.fillStyle = AREIA; c.beginPath(); c.arc(84, 132, 16, 0, 7); c.fill(); c.textAlign = 'left'; c.font = `700 36px ${DM2}`; espaco(c, 7); c.fillText('AO VIVO · PLANTÃO DO WHATSAPP', 118, 145, 900); espaco(c, 0);
  c.font = `800 140px ${BR2}`; espaco(c, -5); c.fillText('URGENTE', 60, 286); espaco(c, 0);
  let f = 92; const HL = p ? `${nome} fecha ${ANO_MOMENTO} com ${p.num} e entra no top ${p.top}% do país` : `${nome} fecha ${ANO_MOMENTO} em alta`;
  c.font = `800 ${f}px ${BR2}`; while (linhasDe(c, HL, 960) > 5 && f > 56){ f -= 4; c.font = `800 ${f}px ${BR2}`; }
  let y = 450; y += wrap(c, HL, 60, y, 960, f*1.02)*f*1.02 + 20;
  c.font = `500 40px ${DM2}`; c.globalAlpha = .9;
  y += wrap(c, `${g.tag2 ? `Especialistas apontam ${g.quem} como principais responsáveis: juntos, ${Math.round((g.tag.count + g.tag2.count)/g.tot*100)}% do total.` : `Especialistas apontam ${primeiro(g.tag.name)} como principal responsável: foram ${fmt(g.tag.count)} mensagens, ${Math.round(g.tag.count/g.tot*100)}% do total.`}`, 60, y, 960, 56)*56 + 40; c.globalAlpha = 1;
  const n1 = (typeof nums26 === 'function' && state.compD) ? nums26(1)[0] : null, bw = (W - 120 - 24)/2;
  const box = (x, big, sub) => { c.fillStyle = '#3D1A5C'; c.beginPath(); c.roundRect(x, y, bw, 200, 36); c.fill(); c.textAlign = 'left'; c.fillStyle = '#FFC23C'; caber(c, big, x + 36, y + 100, bw - 72, 800, 72, BR2); c.fillStyle = AREIA; c.font = `500 32px ${DM2}`; caber(c, sub, x + 36, y + 160, bw - 72, 500, 32, DM2); };
  const vs0 = n1 && n1.vs ? n1.vs.split(' ')[0] : ''; box(60, /^[+−-]/.test(vs0) ? vs0 : fmt(g.src.total), /^[+−-]/.test(vs0) ? 'mensagens vs ' + (ANO_MOMENTO - 1) : `mensagens em ${ANO_MOMENTO}`);
  if (g.rec) box(60 + bw + 24, fmt(g.rec[1]), 'no dia do recorde');
  const tk = [g.fp && `${primeiro(g.fp.name)} quase não aparece`, g.kkk && `${primeiro(g.kkk.winner.name)} ri ${vunid(g.kkk, g.kkk.winner.v)}`, g.pod && `${primeiro(g.pod.winner.name)} manda ${fmt(g.pod.winner.v)} ${g.pod.u}`].filter(Boolean).slice(0, 2).join(' · ');
  c.fillStyle = '#FFC23C'; c.fillRect(0, 1640, W, 110); c.fillStyle = NOITE; c.textAlign = 'left'; caber(c, tk, 60, 1710, 960, 700, 36, DM2);
  rodape3(c, 'e as notícias do seu grupo de WhatsApp? retrozap.com.br', AREIA);
  return cv.toDataURL('image/png');
}

// identidade 2: placar do casal ("Dani 4×1 Cris"), com cada disputa
function placarCasal(d){ const [a, b] = d.people, {cats} = categoriasCasal(d); let pa = 0, pb = 0; for (const x of cats){ if (x.a > x.b) pa++; else if (x.b > x.a) pb++; } return {a, b, cats, pa, pb}; }
function altPlacar(d){ const {a, b, cats, pa, pb} = placarCasal(d); return `Placar do casal: ${a.name} ${pa} a ${pb} ${b.name}. ` + cats.map(x => `${x.t}: ${fmt(x.a)} a ${fmt(x.b)}`).join('; ') + '.'; }
function drawPlacar(d){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const VINHO = '#5E0B2B', ROSA = '#FF4F8B', CREME = '#FFF3EC', {a, b, cats, pa, pb} = placarCasal(d);
  c.fillStyle = VINHO; c.fillRect(0, 0, W, H); c.textAlign = 'center';
  marcaC(c, W/2, 150, 46, CREME);
  c.fillStyle = ROSA; c.font = `700 34px ${DM2}`; espaco(c, 8); c.fillText(`CAMPEONATO DO AMOR NO WHATSAPP · ${state.compD ? ANO_MOMENTO : 'DESDE O INÍCIO'}`, W/2, 290, 980); espaco(c, 0);
  c.fillStyle = ROSA; c.font = `800 300px ${BR2}`; espaco(c, -10); c.fillText(`${pa}×${pb}`, W/2, 640); espaco(c, 0);
  const nm = n => limpaTxt(n).split(' ')[0];
  c.fillStyle = CREME; caber(c, nm(a.name), W/2 - 270, 760, 400, 800, 80, BR2); caber(c, nm(b.name), W/2 + 270, 760, 400, 800, 80, BR2);
  let y = 860; const rh = Math.min(140, 680/cats.length);
  for (const x of cats){
    c.fillStyle = 'rgba(255,243,236,.08)'; c.beginPath(); c.roundRect(70, y, W - 140, rh - 22, 26); c.fill();
    const meio = y + (rh - 22)/2 + 16, ga = x.a > x.b, gb = x.b > x.a;
    c.textAlign = 'left'; c.fillStyle = ga ? ROSA : CREME; caber(c, fmt(x.a), 110, meio, 260, 800, 52, BR2);
    c.textAlign = 'right'; c.fillStyle = gb ? ROSA : CREME; caber(c, fmt(x.b), W - 110, meio, 260, 800, 52, BR2);
    c.textAlign = 'center'; c.fillStyle = CREME; caber(c, x.t, W/2, meio - 4, 400, 700, 36, DM2);
    y += rh;
  }
  const lider = pa === pb ? null : pa > pb ? b : a;
  c.fillStyle = ROSA; c.textAlign = 'center'; caber(c, lider ? `${nm(lider.name)} pediu revanche em ${ANO_MOMENTO + 1}.` : 'Empate. Ninguém dorme hoje.', W/2, Math.min(y + 70, 1730), 940, 500, 44, DM2);
  c.fillStyle = CREME; c.font = `700 40px ${DM2}`; c.fillText('e o WhatsApp de vocês? retrozap.com.br', W/2, 1830, 980);
  return cv.toDataURL('image/png');
}
// identidade 2: número gigante do grupo, com o selo do ranking e uma provocação
function numeroGrupo(){
  const src = state.compD || state.data, so26 = !!state.compD, ps = [...src.people].sort((x, y) => y.count - x.count);
  const tot = ps.reduce((t, p) => t + p.count, 0), top = state.comp?.top?.total;
  // quase empate (diferença de até 3%) vira dupla, como o empate técnico dos troféus
  const dupla = ps[1] && ps[0].count >= 50 && (ps[0].count - ps[1].count)/ps[0].count <= .03 ? ps[1] : null;
  const casal = state.modo === 'casal' && ps.length === 2;
  return {tot, so26, top, casal, dono: ps[0], outro: ps[1], dupla, pct: tot ? Math.round(ps[0].count/tot*100) : 0, pct2: ps[1] && tot ? Math.round(ps[1].count/tot*100) : 0};
}
function fraseNumero(x){ const n = p => limpaTxt(p.name).split(' ')[0];
  // casal: os dois sempre mandam 100% juntos; a graça é quem fala mais
  if (x.casal) return x.dupla ? `Empate técnico no microfone: ${n(x.dono)} ${x.pct}%, ${n(x.outro)} ${x.pct2}%.` : `${n(x.dono)} mandou ${x.pct}% delas. ${n(x.outro)}, sua vez de falar.`;
  return x.dupla ? `${n(x.dono)} e ${n(x.dupla)} mandaram ${x.pct + x.pct2}% delas. Empate técnico no microfone.` : `Só ${n(x.dono)} mandou ${x.pct}% delas. ${n(x.dono)}, explica.`; }
// quem mandou: "Turma do Churras mandou", mas "Ana & Bruno mandaram" no casal
const mandouNum = x => x.casal ? 'mandaram' : 'mandou';
function altNumero(){ const x = numeroGrupo(); return `${state.grupo || (x.casal ? 'Vocês dois' : 'O grupo')} ${mandouNum(x)} ${fmt(x.tot)} mensagens${x.so26 ? ' em ' + ANO_MOMENTO : ''}. ${x.dono ? fraseNumero(x) : ''}`; }
function drawNumero(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const NOITE = '#1A0B2E', CHI = '#FF4F8B', AREIA = '#FFF4E0', x = numeroGrupo();
  c.fillStyle = CHI; c.fillRect(0, 0, W, H);
  c.textAlign = 'left'; marcaC(c, 70 + 128, 150, 44, NOITE);
  c.fillStyle = NOITE; caber(c, `${limpaTxt(state.grupo || nomePadrao())} ${mandouNum(x)}`, 70, 330, 940, 700, 48, DM2);
  const N = fmt(x.tot); let f = 400; c.font = `800 ${f}px ${BR2}`; espaco(c, -18);
  while (c.measureText(N).width > 960 && f > 160){ f -= 10; c.font = `800 ${f}px ${BR2}`; }
  c.fillText(N, 56, 360 + f*.86); espaco(c, 0);
  const yy = 360 + f*.86 + 130;
  c.fillStyle = AREIA; c.font = `800 96px ${BR2}`; c.fillText('mensagens', 70, yy); c.fillText(x.so26 ? `em ${ANO_MOMENTO}.` : 'no total.', 70, yy + 100);
  if (x.dono){ c.fillStyle = NOITE; c.font = `500 46px ${DM2}`; const t = fraseNumero(x);
    wrap(c, t, 70, yy + 260, 540, 60); }
  if (x.top != null && x.top <= 50){
    c.save(); c.translate(820, yy + 340); c.rotate(-.18);
    c.fillStyle = '#FFC23C'; c.beginPath(); c.arc(0, 0, 190, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = NOITE; c.stroke();
    c.fillStyle = NOITE; c.textAlign = 'center'; c.font = `800 44px ${DM2}`; c.fillText('TOP', 0, -60); c.font = `800 120px ${BR2}`; c.fillText(`${x.top}%`, 0, 52);
    c.font = `800 34px ${DM2}`; c.fillText(x.casal ? 'DOS CASAIS' : 'DOS GRUPOS', 0, 108); c.restore();
  }
  c.textAlign = 'center'; c.fillStyle = NOITE; c.font = `700 40px ${DM2}`; c.fillText(x.casal ? 'e o WhatsApp de vocês? retrozap.com.br' : 'e o seu grupo? retrozap.com.br', W/2, 1830, 980);
  return cv.toDataURL('image/png');
}
// card do casal: quem manda mais o quê (sem rótulo de gênero, só os nomes)
function categoriasCasal(d){
  const src = state.compD && state.compD.people.length ? state.compD : d, achar = n => src.people.find(p => p.name === n) || {};
  const a = achar(d.people[0].name), b = achar(d.people[1].name);
  const L = [['💬','Mensagens','count'], semTipo() ? ['📎','Mídias','naoTexto'] : ['🎙️','Áudios','audio'], ['💘','Declarações de amor','teamo'],['🌅','Puxou o papo do dia','first'],['🕵️','Mil perguntas','pergunta']]
    .map(([e, t, k]) => ({e, t, a: a[k]||0, b: b[k]||0}));
  return {msg: L[0], cats: L};
}
function altCasal(d){ const [a, b] = d.people, {cats} = categoriasCasal(d);
  return `${a.name} contra ${b.name}: ` + cats.map(x => `${x.t}: ${a.name} ${x.fmt ? x.fmt(x.a) : x.a}, ${b.name} ${x.fmt ? x.fmt(x.b) : x.b}`).join('; ') + '.'; }
function drawCasal(d){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif', K = CV(), [a, b] = d.people, {cats} = categoriasCasal(d);
  fundo(c, W, H, 1000); c.textAlign = 'center';
  marcaC(c, W/2, 96, 46, K.ouro);
  c.fillStyle = K.sub; c.font = `700 26px ${DM}`; c.fillText(`UM CONTRA O OUTRO · ${state.compD ? periodo26() : periodo()}`, W/2, 146, 980);
  // os dois frente a frente
  c.fillStyle = K.A; c.beginPath(); c.roundRect(50, 190, 430, 170, 40); c.fill();
  c.fillStyle = K.B; c.beginPath(); c.roundRect(W - 480, 190, 430, 170, 40); c.fill();
  c.fillStyle = '#FFFFFF'; caber(c, a.name, 265, 300, 380, 800, 64, BR); caber(c, b.name, W - 265, 300, 380, 800, 64, BR);
  c.fillStyle = K.ouro; coracao(c, W/2, 222, 52); c.fillStyle = '#FFFFFF'; c.font = `800 30px ${BR}`; c.fillText('VS', W/2, 268);
  let ga = 0, gb = 0, y = 410;
  const passo = Math.min(230, 1000 / cats.length);
  for (const x of cats){
    const ta = x.menor ? x.a < x.b : x.a > x.b, tb = x.menor ? x.b < x.a : x.b > x.a; if (ta) ga++; if (tb) gb++;
    const f = x.fmt || fmt, h = passo - 20;
    c.fillStyle = K.caixa; c.beginPath(); c.roundRect(50, y, W - 100, h, 32); c.fill();
    c.textAlign = 'center'; c.fillStyle = K.txt; caber(c, `${x.e} ${x.t}`, W/2, y + 46, 700, 700, 30, DM);
    if (x.menor){ c.fillStyle = K.sub; caber(c, 'quem responde mais rápido ganha', W/2, y + 78, 700, 600, 22, DM); }
    c.font = `800 ${Math.round(h*.27)}px ${BR}`;
    c.textAlign = 'left'; c.fillStyle = K.A; c.fillText(f(x.a) + (ta ? ' 👑' : ''), 90, y + h*.72);
    c.textAlign = 'right'; c.fillStyle = K.B; c.fillText((tb ? '👑 ' : '') + f(x.b), W - 90, y + h*.72);
    c.textAlign = 'center';
    // barrinha: quanto cada um tem do total (no tempo de resposta, o mais rápido fica com a parte maior)
    const va = x.menor ? x.b : x.a, vb = x.menor ? x.a : x.b, t = Math.max(1, va + vb), bx = 370, bw = W - 740, wa = bw * va / t;
    c.save(); c.beginPath(); c.roundRect(bx, y + h*.58, bw, 22, 11); c.clip(); c.fillStyle = K.A; c.fillRect(bx, y + h*.58, wa, 22); c.fillStyle = K.B; c.fillRect(bx + wa, y + h*.58, bw - wa, 22); c.restore();
    y += passo;
  }
  // placar
  c.fillStyle = K.txt; c.font = `800 52px ${BR}`;
  c.fillText(ga === gb ? `Empate: ${ga} a ${gb} 💞` : `Placar: ${limpaTxt(ga > gb ? a.name : b.name).split(' ')[0]} ${Math.max(ga, gb)} a ${Math.min(ga, gb)}`, W/2, y + 50, 980);
  // os troféus de vocês: mais romântico, podcaster e tagarela (desde o início)
  const tr = ['Mais Romântico', nomeCat('Podcaster do Casal'), 'Tagarela do Casal'].map(n => (state.awards || []).find(x => x.n === gtit(n) && x.winner)).filter(Boolean);
  if (tr.length){
    const ty = y + 100, bw = (W - 100 - (tr.length - 1)*16)/tr.length;
    c.fillStyle = K.sub; c.font = `700 28px ${DM}`; c.fillText('OS TROFÉUS DE VOCÊS · DESDE O INÍCIO', W/2, ty + 20);
    tr.forEach((x, i) => {
      const bx = 50 + i*(bw + 16), cx = bx + bw/2, cor = x.winner.name === a.name ? K.A : K.B;
      c.fillStyle = K.caixa; c.beginPath(); c.roundRect(bx, ty + 44, bw, 240, 28); c.fill();
      c.fillStyle = K.txt; emojiC(c, x.e, cx, ty + 102, 64);
      c.fillStyle = K.sub; caber(c, gtit(x.n, x.winner.name).replace(/ do Casal$/, '').toUpperCase(), cx, ty + 170, bw - 24, 700, 24, DM);
      c.fillStyle = cor; caber(c, limpaTxt(x.winner.name).split(' ')[0], cx, ty + 220, bw - 24, 800, 44, BR);
      c.fillStyle = K.txt; caber(c, vunid(x, x.winner.v), cx, ty + 260, bw - 24, 500, 22, DM);
    });
  }
  c.fillStyle = K.txt; c.font = `700 34px ${DM}`; c.fillText(TAGLINE(), W/2, 1880);
  return cv.toDataURL('image/png');
}

// 2026 em números, comparado com a média dos casais do Retrozap (mesmas unidades enviadas para o ranking)
function quemMedia(){ if (state.modo === 'casal') return 'dos casais'; const t = {amigos:'de amigos', familia:'de família', trabalho:'de trabalho', comunidade:'de comunidade'}[state.modo]; return state.comp?.escopo === 'tipo' && t ? `dos grupos ${t}` : 'dos grupos'; }
function numeros2026(){
  const d = state.compD; if (!d) return [];
  const s = k => d.people.reduce((t, p) => t + (p[k] || 0), 0), top = state.comp?.top || {};
  const anos = state.compAnos || [], CAMPO = {total:'count', amor:'teamo', coracoes:'coracao', risadas:'laugh', audios:'audio', figurinhas:'sticker', madrugada:'night', bomdia:'bomdia', fotos: semTipo() ? 'naoTexto' : 'photo', palavrao:'palavrao', apagadas:'deleted'};
  const rotAnos = anos.length === 1 ? `${anos[0].ano}` : 'anos anteriores';
  const L = {total:['💬', d.total, 'mensagens em 2026'], audios:['🎧', s('audio'), 'áudios'], risadas:['😂', s('laugh'), 'risadas'], amor:['💘', s('teamo'), 'declarações de amor'],
    coracoes:['❤️', s('coracao'), 'corações e beijinhos'], figurinhas:['🖼️', s('sticker'), 'figurinhas'], madrugada:['🦉', s('night'), 'mensagens de madrugada'], bomdia:['☀️', s('bomdia'), 'bons dias'],
    fotos:['📸', s('photo'), 'fotos e vídeos'], palavrao:['🤬', s('palavrao'), 'palavrões'], apagadas:['🗑️', s('deleted'), 'mensagens apagadas']};
  // sempre começa por mensagens
  const ordem = state.modo === 'casal' ? ['total', 'audios', 'risadas', 'amor', 'coracoes', 'figurinhas', 'fotos', 'apagadas'] : ['total', 'audios', 'risadas', 'figurinhas', 'fotos', 'palavrao', 'madrugada', 'bomdia', 'apagadas'];
  if (semTipo()){ L.fotos = ['📎', s('naoTexto'), 'mídias']; delete L.audios; delete L.figurinhas; }
  return ordem.filter(k => L[k]).map(k => [k, ...L[k]]).filter(x => x[2] > 0).map(([k, e, n, t]) => {
    // comparação com os próprios anos anteriores (mesmo período), não com os outros grupos
    let vs = null, up = null, r = null;
    if (anos.length){ const f = CAMPO[k], ant = anos.reduce((t, a) => t + a.people.reduce((u, p) => u + (p[f] || 0), 0), 0) / anos.length;
      if (ant >= 5){ r = n/ant - 1; up = r >= .05 ? true : r <= -.05 ? false : null; vs = up === true ? `+${Math.round(r*100)}% vs ${rotAnos}` : up === false ? `−${Math.round(-r*100)}% vs ${rotAnos}` : `= ${rotAnos}`; } }
    return {e, n, t, k, vs, up, r, top: top[k] && top[k] <= 50 ? top[k] : null, rank: rankTxt(k)};
  });
}
const num26 = k => numeros2026().find(x => x.k === k) || null;
// os números de destaque do ano: mensagens sempre primeiro, depois o que tiver volume (áudios, risadas, figurinhas...)
const nums26 = (max = 4) => numeros2026().filter(x => x.k === 'total' || x.n >= 3).slice(0, max);
// assunto mais falado em 2026 (temas do dia a dia; nada sensível)
const EMO_TEMA = {comida:'🍔', futebol:'⚽', 'rolê e festa':'🎉', 'cerveja e drinks':'🍻', trabalho:'💼', viagem:'✈️', 'séries e filmes':'🎬', bichos:'🐶', 'filhos e família':'👨‍👩‍👧', 'treino':'🏋️', dinheiro:'💸', 'política':'🗳️'};
function assunto26(){
  const d = state.compD || state.data; if (!d) return null; const t = {};
  for (const p of d.people) for (const [k, n] of Object.entries(p.tema || {})) t[k] = (t[k]||0) + n;
  const x = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
  return x && x[1] >= Math.max(5, d.total*.01) ? {txt: x[0], n: x[1], e: EMO_TEMA[x[0]] || '💭'} : null; // pelo menos 1% das mensagens
}
// Top 3 destaques de 2026: tagarela, revelação (quem mais cresceu vs 2025, fora o tagarela) e fantasma/sumiço
function destaques26(ultimo){
  const D = state.data, d = state.compD; if (!d || state.modo === 'casal' || d.people.length < 3) return [];
  const A = ANO_MOMENTO, B = A - 1, pct = x => `${Math.round(x*100)}%`, out = [], tag = d.people[0], tag2 = d.people[1] && tag.count >= 50 && (tag.count - d.people[1].count)/tag.count <= .03 ? d.people[1] : null;
  out.push({e:'🗣️', t:'Mais falou em 2026', n: tag2 ? `${primeiro(tag.name)} e ${primeiro(tag2.name)}` : tag.name, v: tag2 ? `empate técnico · ${pct((tag.count + tag2.count)/Math.max(1, d.total))} do grupo` : `${fmt(tag.count)} mensagens · ${pct(tag.count/Math.max(1, d.total))} do grupo`});
  const m26 = d.total, m25 = D.msgs.filter(m => m.t.getFullYear() === B).length;
  const s = D.people.map(p => ({n: p.name, a: (p.y[A]||0)/Math.max(1, m26), b: (p.y[B]||0)/Math.max(1, m25), c: p.y[A]||0}));
  if (m25 >= 100 && D.people.length > 5){ const rev = s.filter(x => x.n !== tag.name && x.c >= 20).sort((x, y) => (y.a - y.b) - (x.a - x.b))[0];
    if (rev && rev.a - rev.b > .01) out.push({e:'🚀', t:'Revelação de 2026', n: rev.n, v: `de ${pct(rev.b)} para ${pct(rev.a)} das mensagens`}); }
  if (ultimo === 'sumico' && m25 >= 100){ const sum = s.filter(x => x.n !== tag.name && x.b >= .03 && !out.some(o => o.n === x.n)).sort((x, y) => (x.a - x.b) - (y.a - y.b))[0];
    if (sum && sum.b - sum.a > .01){ out.push({e:'🫥', t:'Sumiço de 2026', n: sum.n, v: `de ${pct(sum.b)} para ${pct(sum.a)} das mensagens`}); return out; } }
  // Fantasma de 2026: entre quem já estava no grupo antes de 2026 (inclui quem não mandou nada no ano), menos mensagens em 2026
  const fant = D.people.filter(p => p.name !== tag.name && !out.some(o => o.n === p.name) && !isFone(p.name) && p.ini && p.ini < new Date(A, 0, 1))
    .map(p => ({n: p.name, c: p.y[A] || 0})).sort((x, y) => x.c - y.c)[0];
  // só é fantasma quem mandou pouco de verdade (até 8% das mensagens do ano)
  if (fant && fant.c/Math.max(1, m26) <= .08) out.push({e:'👻', t: ultimo === 'sumico' ? 'Sumiço de 2026' : 'Fantasma de 2026', n: fant.n, v: fant.c ? `só ${fmt(fant.c)} ${fant.c === 1 ? 'mensagem' : 'mensagens'} em 2026` : 'nenhuma mensagem em 2026'});
  return out;
}
const ate26 = () => { const d = state.compD; return d ? `até ${d.end.getDate()} de ${MESES[d.end.getMonth()]}` : ''; };
// linhas da imagem: melhor resultado primeiro (Top X% bom, depois quem mais cresceu)
const COR_SOBE = '#15803D', COR_DESCE = '#B91C1C', COR_IGUAL = '#6B5B7B';
const corTend = x => x.up === true ? COR_SOBE : x.up === false ? COR_DESCE : COR_IGUAL;
const ordem26 = () => numeros2026();
function altRanking2026(){ return `${ANO_MOMENTO} em números${state.grupo ? ' de ' + state.grupo : ''}: ${ordem26().map(x => `${fmt(x.n)} ${x.t}${x.vs ? ', ' + x.vs : ''}${x.top ? `, Top ${x.top}% ${quemMedia()}` : ''}`).join('; ')}.`; }
function drawRanking2026(){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const BR = '"Bricolage Grotesque", sans-serif', DM = '"DM Sans", sans-serif', K = CV(), casal = state.modo === 'casal';
  const lista = ordem26(), txtPill = casal ? '#FFFFFF' : '#1A0B2E', ant = destaquesBrasil().find(x => x.k === 'dias');
  fundo(c, W, H, 1000); c.textAlign = 'center';
  marcaC(c, W/2, 96, 46, K.ouro);
  c.fillStyle = K.txt; caber(c, limpaTxt(state.grupo || nomePadrao()), W/2, 175, 960, 800, 56, BR);
  c.fillStyle = K.ouro; c.font = `800 92px ${BR}`; c.fillText(`${ANO_MOMENTO} EM NÚMEROS`, W/2, 300, 980);
  c.fillStyle = K.sub; caber(c, `${periodo26()} · VS ANOS ANTERIORES E ${casal ? 'OS CASAIS' : 'OS GRUPOS'} DO RETROZAP`, W/2, 352, 980, 700, 26, DM);
  const fim = ant ? 1700 : 1810, passo = Math.min(230, (fim - 400) / Math.max(1, lista.length)), h = passo - 20;
  lista.forEach((x, i) => {
    const y = 400 + i*passo;
    c.fillStyle = K.caixa; c.beginPath(); c.roundRect(50, y, W - 100, h, 32); c.fill();
    c.textAlign = 'left'; emojiC(c, x.e, 80 + h*.22, y + h*.42, Math.round(h*.38));
    c.fillStyle = K.ouro; c.font = `800 ${Math.round(h*.32)}px ${BR}`; c.fillText(fmt(x.n), 210, y + h*.4);
    c.fillStyle = K.txt; c.font = `700 ${Math.round(h*.14)}px ${DM}`; c.fillText(x.t, 212, y + h*.6);
    let px = 210; const py = y + h*.7, ph = h*.22;
    const selo = (txt, fill, cor) => { c.font = `800 ${Math.round(h*.12)}px ${DM}`; const tw = c.measureText(txt).width + 40; c.fillStyle = fill; c.beginPath(); c.roundRect(px, py, tw, ph, ph/2); c.fill(); c.fillStyle = cor; c.fillText(txt, px + 20, py + ph*.7); px += tw + 12; };
    if (x.vs) selo(x.vs, corTend(x), '#FFFFFF');
    if (x.top) selo(`🏅 Top ${x.top}% do Brasil`, K.txt, casal ? '#FFFFFF' : '#1A0B2E');
    c.textAlign = 'center';
  });
  if (ant){ c.fillStyle = K.caixa; c.beginPath(); c.roundRect(50, 1720, W - 100, 100, 32); c.fill(); c.fillStyle = K.txt; caber(c, `📅 ${ant.txt} do Retrozap · ${ant.num}`, W/2, 1785, 940, 700, 32, DM); }
  c.fillStyle = K.txt; c.font = `700 30px ${DM}`; c.fillText(TAGLINE(), W/2, 1880);
  return cv.toDataURL('image/png');
}

// ---------- vídeo de ~30 s para os stories (casal e grupo) ----------
let VID_DUR = 30; // recalculado por cenasVideo (cerca de 30 s)
function cenasVideo(d){
  const casal = state.modo === 'casal' && d.people.length === 2, [a, b] = d.people, soma = k => d.people.reduce((t, p) => t + (p[k] || 0), 0);
  // 1. mensagens do ano + posição no ranking + gráfico ano a ano
  const m0 = num26('total') || {e:'💬', n: soma('count'), t: 'mensagens', k: 'total', vs: null, rank: rankTxt('total')};
  const anos = porAno(state.data || d);
  // troféus do vídeo: calculados só com as mensagens de 2026 (o vídeo é "o nosso 2026")
  const aw26 = state.compD ? buildAwards(state.compD, true) : principais(), achaCat = n => aw26.find(x => x.n === gtit(nomeCat(n)) && x.winner);
  const fmtCat = x => ({e: x.e, t: gtit(x.n, x.winner.name), nome: x.winner.name, linha: vunid(x, x.winner.v)});
  let cats;
  if (casal) cats = ['Tagarela do Casal', 'Mais Romântico', 'Podcaster do Casal'].map(achaCat).filter(Boolean).map(fmtCat);
  else { cats = ['O Tagarela', 'Boca-Suja', 'Puxa-Assunto', 'O Fantasma', 'Coração Mole'].map(achaCat).filter(Boolean);
    if (cats.length < 3) cats = aw26.filter(x => x.winner).slice(0, 5); cats = cats.map(fmtCat); }
  // grupo: as outras métricas do ano, o assunto e a revelação (só com mais de 5 pessoas)
  const resto = casal ? [] : nums26(4).slice(1);
  const as = casal ? null : assunto26();
  const rev = casal || (state.data || d).people.length <= 5 ? null : destaques26().find(x => /^Revelação/.test(x.t)) || null;
  // linha do tempo
  const T = {msg: casal ? 0 : 2.6}; T.cat = T.msg + 5;
  const v2 = casal ? cenasCasal(d, cats) : cenasGrupo(d, cats, resto, as, rev); T.cat = v2.cenas[1].t1; T.fim = v2.total - 2.6; // as cenas e os tempos ficam em v2 (frameVideo)
  VID_DUR = Math.round((T.fim + 2.6)*10)/10;
  return {casal, a, b, m0, anos, resto, rev, cats, as, T, v2, num: [m0, ...resto], so26: !!state.compD, grupo: limpaTxt(state.grupo || nomePadrao()), q: quemMedia()};
}
// emoji centralizado de verdade: mede os pixels do desenho (o centro do texto erra com emoji em alguns celulares)
const EMO_CACHE = new Map();
function emojiC(c, e, cx, cy, size){
  if (iconeC(c, e, cx, cy, size)) return;
  const k = e + '|' + size; let it = EMO_CACHE.get(k);
  if (it === undefined){
    const s = Math.ceil(size*1.7), cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d', {willReadFrequently: true});
    x.font = `${size}px serif`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(e, size*.25, s/2);
    const px = x.getImageData(0, 0, s, s).data; let x0 = s, y0 = s, x1 = -1, y1 = -1;
    for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) if (px[(yy*s + xx)*4 + 3] > 10){ if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    it = x1 < 0 ? null : {cv, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1}; EMO_CACHE.set(k, it);
  }
  if (!it){ c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${size}px serif`; c.fillText(e, cx, cy); c.restore(); return; }
  c.drawImage(it.cv, it.x0, it.y0, it.w, it.h, cx - it.w/2, cy - it.h/2, it.w, it.h);
}
/* ---------- vídeo v2 (dez/2026), casal e grupo: uma cena de cor cheia por ideia, letra grande, figurinhas em camadas
   e os cards em movimento (casal: boletim e mapa astral; grupo: Diário da Turma e Procura-se). Sem rodapé. ---------- */
const VC = {CREME:'#FFF3EC', PAPEL:'#FFFDF8', CLARO:'#FFD6E2', ROSA:'#FF4F8B', ROSA2:'#FF8FB1', CEREJA:'#CC1D59', VINHO:'#5E0B2B', OURO:'#FFC23C'};
const VG = {NOITE:'#1A0B2E', ACAI:'#3D1A5C', ACAI2:'#2A1242', MANGA:'#FFC23C', CHICLETE:'#FF4F8B', GOIABA:'#FF7A59', PISCINA:'#2EC4F1', UVA:'#A98BFF', AREIA:'#FFF4E0'};
const semEmo = s => limpaTxt(String(s || '').replace(EMO_RX, ''));
const LOGO_P = typeof Path2D !== 'undefined' ? [new Path2D('M30 14h60a8 8 0 0 1 8 8v26a38 38 0 0 1-76 0V22a8 8 0 0 1 8-8z'), new Path2D('M22 24H12v14a20 20 0 0 0 16 20M98 24h10v14a20 20 0 0 1-16 20')] : null;
// símbolo da marca desenhado direto no canvas, em qualquer cor (x, y = canto de cima; s = tamanho)
function logoC(c, x, y, s, f, d){
  if (!LOGO_P) return; c.save(); c.translate(x, y); c.scale(s/120, s/120); c.fillStyle = f; c.fill(LOGO_P[0]); c.strokeStyle = f; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(LOGO_P[1]);
  c.fillRect(52, 84, 16, 14); c.beginPath(); c.roundRect(34, 98, 52, 14, 6); c.fill(); c.fillStyle = d; for (const cx of [43, 60, 77]){ c.beginPath(); c.arc(cx, 46, 7, 0, 7); c.fill(); } c.restore();
}
const linhaTempo = S => { let t = 0; const cenas = S.filter(Boolean).map(([k, dur, i]) => { const o = {k, t0: t, t1: t + dur, dur, i}; t += dur; return o; }); return {cenas, total: t}; };
const diasDoPeriodo = d => { const D = state.data || d, fimP = (state.compD && state.compD.end) || D.end, ini = state.compD ? new Date(ANO_MOMENTO, 0, 1) : D.start; return Math.max(1, Math.round((fimP - ini)/864e5) + 1); };
// casal: a ordem e a duração das cenas, e os dados dos cards que entram no vídeo
function cenasCasal(d, cats){
  const P = parCasal(), M = materiasCasal().M, ast = dadosAstral();
  const S = [['abre', 3.2], ['msg', 5.8]];
  cats.forEach((x, i) => S.push(['trofeu', 3.1, i]));
  if (M.length >= 2) S.push(['boletim', 5.2 + M.length*.6]);
  S.push(['astral', 7.4], ['fim', 3.4]);
  return {...linhaTempo(S), P, M, ast, trof: cats, dias: diasDoPeriodo(d), tempo: tempoJuntos(state.data || d)};
}
// grupo: a manchete do tagarela vira jornal, o fantasma vira cartaz e os outros troféus ganham uma cena cada
function cenasGrupo(d, cats, resto, as, rev){
  const D = state.data || d, g = dadosGrupo(), nome = primeiro(g.tag.name);
  const jornal = g.tag.count >= 20 ? {HL: g.tag2 ? `${g.quem.toUpperCase()} EMPATAM COM ${fmt(g.tag.count + g.tag2.count)} MENSAGENS E GRUPO PEDE SOCORRO` : `${nome.toUpperCase()} MANDA ${fmt(g.tag.count)} MENSAGENS E GRUPO PEDE SOCORRO`,
    sub: `Foram ${Math.round((g.tag.count + (g.tag2?.count || 0))/g.tot*100)}% de tudo o que o grupo disse ${state.compD ? 'em ' + ANO_MOMENTO : 'até aqui'}.`, quem: g.quem} : null;
  const fan = g.fp ? {nome: nomeCurto(g.fp.name, 16), n: (state.compD ? g.fp26?.count : g.fp.count) || 0, fim: g.fp.fim, rec: primeiro(g.tag.name)} : null;
  const trof = cats.filter(x => !(jornal && /Tagarela/.test(x.t)) && !(fan && /Fantasma/.test(x.t)));
  const S = [['abre', 3.4], ['msg', 5.8], jornal && ['jornal', 4.6], ...trof.map((x, i) => ['trofeu', 2.9, i]), fan && ['procura', 4.2], resto.length && ['mais', 2 + resto.length], as && ['assunto', 3], rev && ['rev', 3], ['fim', 3.2]];
  return {...linhaTempo(S), jornal, fan, trof, dias: diasDoPeriodo(d), pessoas: D.people.length, tipo: {amigos:'grupo de amigos', familia:'grupo da família', trabalho:'grupo do trabalho', comunidade:'comunidade'}[state.modo] || 'grupo', pj: null, pp: null};
}
// papéis desenhados uma vez só (o vídeo só gira ou balança a imagem pronta)
function papelJornalV(V){
  if (V.pj) return V.pj; const w = 900, h = 1180, J = V.jornal, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), N = VG.NOITE;
  c.fillStyle = VG.AREIA; c.fillRect(0, 0, w, h); c.fillStyle = N; c.textAlign = 'center';
  c.font = `800 104px ${BR2}`; espaco(c, -3); c.fillText('Diário da Turma', w/2, 128, w - 70); espaco(c, 0);
  c.fillRect(36, 156, w - 72, 5); c.fillRect(36, 169, w - 72, 2);
  c.font = `500 26px ${MO2}`; c.textAlign = 'left'; c.fillText(`Edição ${anoTxt()}`, 36, 212); c.textAlign = 'right'; c.fillText('R$ 0,00', w - 36, 212); c.textAlign = 'center'; c.fillText('o jornal do grupo de WhatsApp', w/2, 212, 440);
  c.fillRect(36, 232, w - 72, 2);
  c.fillStyle = VG.CHICLETE; c.beginPath(); c.roundRect(36, 262, 218, 54, 10); c.fill(); c.fillStyle = N; c.font = `800 30px ${DM2}`; espaco(c, 3); c.fillText('URGENTE', 145, 300); espaco(c, 0);
  c.textAlign = 'left'; let f = 108; c.font = `800 ${f}px ${BR2}`; while (linhasDe(c, J.HL, w - 72) > 4 && f > 64){ f -= 4; c.font = `800 ${f}px ${BR2}`; }
  let y = 322 + f*.9; y += (wrap(c, J.HL, 36, y, w - 72, f*1.02) - 1)*f*1.02 + f*.3 + 56;
  c.font = `500 40px ${DM2}`; y += (wrap(c, J.sub + ' Vizinhos relatam notificações até de madrugada.', 36, y, w - 72, 54) - 1)*54 + 30;
  const by = Math.min(y + 10, h - 190), bh = h - by - 36; c.fillStyle = VG.MANGA; c.beginPath(); c.roundRect(36, by, w - 72, bh, 16); c.fill(); emojiC(c, '💬', w/2, by + bh/2 - 14, Math.min(200, bh*.6));
  c.fillStyle = N; c.textAlign = 'center'; caber(c, `${J.quem}, em registro raro sem o celular`, w/2, by + bh - 16, w - 130, 500, 26, MO2);
  return (V.pj = cv);
}
function papelProcuraV(V){
  if (V.pp) return V.pp; const w = 860, h = 1250, F = V.fan, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), N = VG.NOITE;
  c.fillStyle = VG.AREIA; c.fillRect(0, 0, w, h); c.strokeStyle = N; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = N; c.textAlign = 'center';
  c.font = `800 142px ${BR2}`; espaco(c, -3); c.fillText('PROCURA-SE', w/2, 178, w - 90); espaco(c, 0);
  c.font = `700 28px ${DM2}`; espaco(c, 5); c.fillText('VIVO OU ONLINE NO GRUPO DO WHATSAPP', w/2, 232, w - 90); espaco(c, 0);
  c.fillRect(w/2 - 200, 272, 400, 400); emojiC(c, '👻', w/2, 472, 290);
  caber(c, F.nome.toUpperCase(), w/2, 792, w - 90, 800, 118, BR2);
  c.font = `700 36px ${DM2}`; c.fillText('vulgo "O Fantasma"', w/2, 848); c.fillRect(48, 886, w - 96, 5);
  const row = (r, v, y) => { c.textAlign = 'left'; c.font = `500 34px ${MO2}`; c.fillText(r, 52, y); c.textAlign = 'right'; c.font = `700 34px ${MO2}`; c.fillText(v, w - 52, y); };
  row(`mensagens ${state.compD ? 'em ' + ANO_MOMENTO : 'no total'}`, fmt(F.n), 956); row('última mensagem', F.fim ? dataCurta(F.fim) : '—', 1016);
  c.fillStyle = N; c.beginPath(); c.roundRect(40, 1068, w - 80, 136, 22); c.fill(); c.fillStyle = VG.MANGA; c.textAlign = 'center'; caber(c, `Recompensa: 1 áudio de 5 min do ${F.rec}`, w/2, 1152, w - 140, 800, 44, BR2);
  return (V.pp = cv);
}
function frameVideo(c, t, cz){
  const W = 1080, H = 1920, V = cz.v2, BR = BR2, DM = DM2, casal = cz.casal, G = VG, ANO = cz.so26 ? String(ANO_MOMENTO) : '';
  const na = casal ? V.P.na : '', nb = casal ? V.P.nb : '';
  const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3);
  const volta = x => { x = cl(x); const s = 1.9; return 1 + (s + 1)*Math.pow(x - 1, 3) + s*Math.pow(x - 1, 2); }; // passa um pouco do ponto e volta
  const rnd = i => { const x = Math.sin(i*127.1 + 311.7)*43758.5453; return x - Math.floor(x); };
  const pop = (u, t0, d = .45) => volta((u - t0)/d), bate = (u, t0, d = .4) => 2.3 - 1.3*volta((u - t0)/d), some = (u, t0, d = .3) => cl((u - t0)/d);
  const fundoC = cor => { c.globalAlpha = 1; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; };
  const em = (x, y, sc, rot, f) => { if (sc <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); f(); c.restore(); };
  const corP = (x, y, s) => { y -= s*.55; c.beginPath(); c.moveTo(x, y + s*.35); c.bezierCurveTo(x, y - s*.3, x - s, y - s*.3, x - s, y + s*.25); c.bezierCurveTo(x - s, y + s*.75, x, y + s*1.1, x, y + s*1.35); c.bezierCurveTo(x, y + s*1.1, x + s, y + s*.75, x + s, y + s*.25); c.bezierCurveTo(x + s, y - s*.3, x, y - s*.3, x, y + s*.35); };
  const txt = (s, x, y, maxW, peso, tam, fam, cor, sombra, off = 10) => { if (sombra){ c.fillStyle = sombra; caber(c, s, x + off, y + off, maxW, peso, tam, fam); } c.fillStyle = cor; caber(c, s, x, y, maxW, peso, tam, fam); };
  const tamCabe = (s, maxW, peso, tam, fam) => { let f = tam; c.font = `${peso} ${f}px ${fam}`; while (c.measureText(s).width > maxW && f > 40){ f -= 4; c.font = `${peso} ${f}px ${fam}`; } return f; };
  const marca = (cor, furo) => { c.save(); c.globalAlpha = 1; c.font = `800 44px ${BR}`; const w = c.measureText('retrozap').width, x0 = W/2 - (60 + w)/2; logoC(c, x0, 104, 50, cor, furo); c.fillStyle = cor; c.textAlign = 'left'; c.fillText('retrozap', x0 + 60, 148); c.restore(); };
  // figurinha: o ícone do site com contorno claro e sombra chapada
  const fig = (e, cx, cy, size, rot = 0, sc = 1) => { if (sc <= 0) return; const im = icImg(e, casal); if (!im){ em(cx, cy, sc, rot, () => emojiC(c, e, 0, 0, size*.8)); return; }
    const k = ICONES[icKey(e)], solto = k.marca || k.medalha;
    em(cx, cy, sc, rot, () => { if (!solto){ const b = size*1.13; c.fillStyle = casal ? 'rgba(94,11,43,.24)' : 'rgba(26,11,46,.3)'; c.beginPath(); c.roundRect(-b/2 + size*.05, -b/2 + size*.08, b, b, b*.26); c.fill(); c.fillStyle = casal ? VC.PAPEL : G.AREIA; c.beginPath(); c.roundRect(-b/2, -b/2, b, b, b*.26); c.fill(); }
      c.drawImage(im, -size/2, -size/2, size, size); }); };
  const figs = (L, u, t0 = .1) => L.forEach(([e, x, y, s, r], k) => fig(e, x + 14*Math.sin(u*1.3 + k), y + 18*Math.cos(u*1.1 + k*2), s, r + .06*Math.sin(u*1.7 + k), pop(u, t0 + k*.09)));
  // carimbo vazado (boletim, ranking)
  const carimbo = (linhas, cx, cy, w, h, cor, rot, sc, fundo) => em(cx, cy, sc, rot, () => { if (fundo){ c.fillStyle = fundo; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 30); c.fill(); }
    c.strokeStyle = cor; c.lineWidth = 9; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 30); c.stroke(); c.lineWidth = 3; c.beginPath(); c.roundRect(-w/2 + 16, -h/2 + 16, w - 32, h - 32, 18); c.stroke();
    c.fillStyle = cor; c.textAlign = 'center'; if (linhas.length === 1) caber(c, linhas[0], 0, h*.13, w - 80, 800, h*.44, BR); else { caber(c, linhas[0], 0, -h*.06, w - 80, 800, h*.34, BR); caber(c, linhas[1], 0, h*.27, w - 80, 700, h*.18, DM); } });
  // nome em bloco: quebra em até 3 linhas e usa a maior letra que couber
  const bloco = (s, maxW, maxH, tam) => { const ws = limpaTxt(s).split(' ').filter(Boolean); let best = null;
    for (let L = 1; L <= Math.min(3, ws.length); L++){ const tot = ws.join(' ').length, ls = []; let cur = [];
      ws.forEach((w, i) => { cur.push(w); const resto = ws.length - i - 1, faltam = L - ls.length - 1; if (faltam > 0 && (cur.join(' ').length >= tot/L - 1 || resto <= faltam)){ ls.push(cur.join(' ')); cur = []; } }); if (cur.length) ls.push(cur.join(' '));
      c.font = `800 100px ${BR}`; const wm = Math.max(1, ...ls.map(l => c.measureText(l).width)), f = Math.min(tam, 100*maxW/wm, maxH/(ls.length*1.04)); if (!best || f > best.f) best = {ls, f}; }
    return best; };
  // conversa passando no fundo (bolhas)
  const FILAS = [0, 1, 2, 3, 4, 5].map(r => [0, 1, 2, 3, 4].map(k => 170 + Math.round(rnd(r*7 + k)*250)));
  const bolhas = (u, c1, c2) => FILAS.forEach((ws, r) => { const per = ws.reduce((s, w) => s + w + 56, 0), dir = r % 2 ? -1 : 1, off = ((u*42*dir + r*173) % per + per) % per; let x = off - per, k = 0;
    while (x < W){ const w = ws[k % ws.length]; if (x + w > 0){ c.fillStyle = (k + r) % 3 ? c1 : c2; c.beginPath(); c.roundRect(x, 240 + r*262, w, 92, 46); c.fill(); } x += w + 56; k++; } });

  // mensagens do ano, posição no ranking e ano a ano (casal e grupo; K = cores)
  const msgCena = (u, K) => {
    fundoC(K.bg); const m0 = cz.m0; bolhas(u, K.b1, K.b2); marca(K.fg, K.bg);
    c.globalAlpha = some(u, .05); c.fillStyle = K.fg; caber(c, ANO ? `EM ${ANO} ${casal ? 'VOCÊS' : 'O GRUPO'} TROC${casal ? 'ARAM' : 'OU'}` : (casal ? 'VOCÊS JÁ TROCARAM' : 'O GRUPO JÁ TROCOU'), W/2, 420 + 30*(1 - ease(u/.4)), 900, 700, 42, DM); c.globalAlpha = 1;
    const fim = fmt(m0.n), f = tamCabe(fim, 940, 800, 340, BR), n = fmt(Math.round(m0.n*ease(u/1.4)));
    em(W/2, 730, .7 + .3*pop(u, 0, .5), 0, () => { c.font = `800 ${f}px ${BR}`; c.fillStyle = K.sombra; c.fillText(n, 12, 12); c.fillStyle = K.num; c.fillText(n, 0, 0); });
    const e2 = ease((u - .5)/.5); c.globalAlpha = cl(e2*1.5); txt('MENSAGENS', W/2, 880 + 50*(1 - e2), 940, 800, 124, BR, K.fg);
    c.globalAlpha = some(u, .9, .4); c.fillStyle = K.fg; caber(c, `no WhatsApp · ${fmt(Math.max(1, Math.round(m0.n/V.dias)))} por dia`, W/2, 950, 900, 700, 42, DM); c.globalAlpha = 1;
    let py = 1000;
    if (m0.vs && u > 1.6){ c.font = `800 40px ${DM}`; const tw = c.measureText(m0.vs).width + 64; em(W/2, py + 38, pop(u, 1.6), 0, () => { c.fillStyle = corTend(m0); c.beginPath(); c.roundRect(-tw/2, -38, tw, 76, 38); c.fill(); c.fillStyle = '#FFFFFF'; c.font = `800 40px ${DM}`; c.fillText(m0.vs, 0, 14); }); }
    if (m0.vs) py += 96;
    const rk = semEmo(m0.rank);
    if (rk && u > 2.2){ c.globalAlpha = some(u, 2.2, .12); carimbo([rk.toUpperCase(), `no ranking ${casal ? 'dos casais' : 'dos grupos'} do Retrozap`], W/2, py + 110, 900, 190, K.num, -.045, bate(u, 2.2), K.selo); c.globalAlpha = 1; fig('🥇', 118, py - 2, 112, -.2, pop(u, 2.45)); }
    if (rk) py += 240;
    const A = cz.anos;
    if (A.length > 1){ const base = 1620, gh = Math.max(120, base - py - 120), mx = Math.max(1, ...A.map(x => x.n)), nA = A.length, gap = 16, bw = Math.min(nA <= 3 ? 220 : 130, (W - 180 - gap*(nA - 1))/nA), x0 = W/2 - (nA*bw + (nA - 1)*gap)/2;
      c.globalAlpha = some(u, 2.7); c.fillStyle = K.fg; c.font = `700 28px ${DM}`; c.fillText('MENSAGENS POR ANO', W/2, base - gh - 62);
      A.forEach((x, i) => { const cres = volta((u - 2.8 - i*.09)/.6), h = Math.max(8, gh*x.n/mx)*Math.max(0, cres), bx = x0 + i*(bw + gap), at = x.y === ANO_MOMENTO;
        c.fillStyle = at ? K.num : K.barra; c.beginPath(); c.roundRect(bx, base - h, bw, h, 14); c.fill();
        c.fillStyle = at ? K.num : K.fg; c.font = `800 ${Math.round(Math.min(30, bw*.3))}px ${DM}`; c.fillText(curto(x.n), bx + bw/2, base - h - 12);
        c.fillStyle = K.fg; c.font = `700 ${Math.round(Math.min(28, bw*.3))}px ${DM}`; c.fillText(String(x.y), bx + bw/2, base + 38); });
      c.globalAlpha = 1; }
  };
  // um troféu por cena (casal e grupo; K = cores, i = posição)
  const trofeuCena = (u, x, K, i, rot) => {
    const cx = W/2, cy = 700; fundoC(K.bg);
    c.save(); c.translate(cx, cy); c.rotate(u*.22 + i); c.fillStyle = K.raio; for (let k = 0; k < 9; k++){ c.rotate(Math.PI*2/9); c.beginPath(); c.moveTo(0, 0); c.lineTo(1700, -190); c.lineTo(1700, 190); c.closePath(); c.fill(); } c.restore();
    if (i >= 0){ c.save(); c.globalAlpha = .1; c.fillStyle = K.fg; c.font = `800 1000px ${BR}`; c.textAlign = 'right'; c.fillText(String(i + 1), W + 40, 1820); c.restore(); }
    marca(K.fg, K.bg);
    for (let k = 0; k < 22; k++){ const tt = u - .32; if (tt <= 0) break; const a = rnd(k + i*31 + 7)*Math.PI*2, v = 480 + rnd(k + 60)*900, px = cx + Math.cos(a)*v*tt*(1 - .22*tt), py = cy + Math.sin(a)*v*tt*(1 - .22*tt) + 760*tt*tt, sz = 16 + rnd(k + 5)*26; c.globalAlpha = cl(1.6 - tt)*.95; c.fillStyle = K.conf[k % 3];
      if (casal){ corP(px, py, sz); c.fill(); } else em(px, py, 1, a + tt*5, () => { c.beginPath(); c.roundRect(-sz*.7, -sz*.4, sz*1.4, sz*.8, 6); c.fill(); }); } c.globalAlpha = 1;
    c.fillStyle = K.fg; c.globalAlpha = .85; c.font = `700 34px ${DM}`; espaco(c, 5); c.fillText(rot, W/2, 330, 940); espaco(c, 0); c.globalAlpha = 1;
    fig(x.e, cx, cy + 10*Math.sin(u*3), 330, .05*Math.sin(u*2.4), pop(u, .08, .5));
    const e1 = ease((u - .3)/.45); c.globalAlpha = cl(e1*1.6); txt(semEmo(x.t).toUpperCase(), W/2, 1050 + 70*(1 - e1), 960, 800, 92, BR, K.fg); c.globalAlpha = 1;
    if (u > .6){ c.globalAlpha = some(u, .6, .12); em(W/2, 1240, bate(u, .6), 0, () => seloC(c, casal ? primeiro(x.nome) : nomeCurto(x.nome, 18), 0, 0, 800, 130, K.pill, K.pillT, -.04)); c.globalAlpha = 1; }
    c.globalAlpha = some(u, 1, .35); c.fillStyle = K.fg; caber(c, semEmo(x.linha), W/2, 1440, 900, 700, 46, DM); c.globalAlpha = 1;
  };
  const rotTrofeu = i => `TROFÉU ${i + 1} DE ${V.trof.length}${ANO ? ' · ' + ANO : ''}`;

  /* ===== casal ===== */
  const TC = [{bg: VC.VINHO, fg: VC.CREME, raio: '#721238', pill: VC.ROSA, pillT: VC.VINHO, conf: [VC.ROSA, VC.OURO, VC.CREME]}, {bg: VC.CREME, fg: VC.VINHO, raio: VC.CLARO, pill: VC.CEREJA, pillT: VC.CREME, conf: [VC.CEREJA, VC.ROSA, VC.OURO]}, {bg: VC.ROSA, fg: VC.VINHO, raio: '#FF6B9D', pill: VC.VINHO, pillT: VC.CREME, conf: [VC.CREME, VC.VINHO, VC.OURO]}];
  const C = {
    abre: u => {
      fundoC(VC.CEREJA);
      c.lineWidth = 10; c.strokeStyle = VC.ROSA; for (let k = 0; k < 6; k++){ const f = (u*.2 + k/6) % 1; c.globalAlpha = (1 - f)*.6; corP(W/2, 960, 90 + f*1150); c.stroke(); } c.globalAlpha = 1;
      figs([['💬', 180, 440, 170, -.2], ['💌', 905, 420, 150, .18], ['🌙', 150, 1700, 150, .15], ['💘', 925, 1690, 170, -.14], ['🎙️', 950, 1000, 110, .22], ['🥰', 120, 990, 110, -.18]], u);
      marca(VC.CREME, VC.CEREJA);
      const e1 = ease((u - .25)/.55), e2 = ease((u - .5)/.55);
      txt(na.toUpperCase(), W/2 - 1000*(1 - e1), 850, 800, 800, 240, BR, VC.CREME, VC.VINHO, 12);
      em(W/2, 990, pop(u, .75), -.1, () => { c.fillStyle = VC.OURO; c.font = `800 150px ${BR}`; c.fillText('&', 0, 50); });
      txt(nb.toUpperCase(), W/2 + 1000*(1 - e2), 1250, 800, 800, 240, BR, VC.CREME, VC.VINHO, 12);
      if (u > 1.15) em(W/2, 1420, bate(u, 1.15), 0, () => { c.globalAlpha = some(u, 1.15, .15); seloC(c, ANO ? `O NOSSO ${ANO}` : 'A NOSSA HISTÓRIA', 0, 0, 700, 92, VC.CREME, VC.CEREJA, -.05); });
      c.globalAlpha = some(u, 1.6, .4); c.fillStyle = VC.CREME; caber(c, `no WhatsApp · ${V.tempo} de conversa`, W/2, 1555, 900, 700, 44, DM); c.globalAlpha = 1;
    },
    msg: u => msgCena(u, {bg: VC.CREME, fg: VC.VINHO, num: VC.CEREJA, sombra: VC.ROSA2, b1: VC.CLARO, b2: '#FFE4EB', barra: VC.ROSA2, selo: 'rgba(255,253,248,.82)'}),
    trofeu: (u, s) => trofeuCena(u, V.trof[s.i], TC[s.i % 3], s.i, rotTrofeu(s.i)),
    boletim: u => {
      fundoC(VC.CLARO); const M = V.M, PASSO = .6;
      c.strokeStyle = '#F7BFD0'; c.lineWidth = 2; c.beginPath(); for (let y = 40; y < H; y += 64){ c.moveTo(0, y); c.lineTo(W, y); } for (let x = 28; x < W; x += 64){ c.moveTo(x, 0); c.lineTo(x, H); } c.stroke();
      marca(VC.VINHO, VC.CLARO);
      fig('📚', 945, 175, 120, .2, pop(u, .25)); fig('💌', 135, 180, 105, -.2, pop(u, .35));
      c.fillStyle = VC.CEREJA; c.font = `700 30px ${DM}`; espaco(c, 5); c.globalAlpha = some(u, .05); c.fillText(`ESCOLA DO AMOR · WHATSAPP${ANO ? ' · ' + ANO : ''}`, W/2, 300, 760); espaco(c, 0); c.globalAlpha = 1;
      const e0 = ease(u/.5); c.globalAlpha = cl(e0*1.5); txt('Boletim do casal', W/2, 420 + 50*(1 - e0), 960, 800, 112, BR, VC.VINHO, VC.ROSA2, 8); c.globalAlpha = 1;
      const tx = 60, tw = W - 120, rh = 140, ty = 480, th = 104 + M.length*rh + 16, C1 = tx + tw - 300, C2 = tx + tw - 110, eC = ease((u - .2)/.5);
      c.globalAlpha = cl(eC*1.4); c.fillStyle = 'rgba(94,11,43,.16)'; c.beginPath(); c.roundRect(tx + 14, ty + 18 + 60*(1 - eC), tw, th, 44); c.fill(); c.fillStyle = VC.PAPEL; c.beginPath(); c.roundRect(tx, ty + 60*(1 - eC), tw, th, 44); c.fill();
      let y = ty + 72; c.textAlign = 'left'; c.fillStyle = VC.VINHO; c.font = `700 28px ${DM}`; espaco(c, 3); c.fillText('MATÉRIA', tx + 44, y); espaco(c, 0);
      c.textAlign = 'center'; caber(c, na.toUpperCase(), C1, y, 180, 700, 28, DM); caber(c, nb.toUpperCase(), C2, y, 180, 700, 28, DM); c.fillRect(tx + 40, y + 20, tw - 80, 5); c.globalAlpha = 1; y += 32;
      M.forEach((m, i) => { const t0 = .7 + i*PASSO, e = ease((u - t0)/.4); if (e <= 0) return; const yy = y + i*rh, dx = 90*(1 - e);
        c.globalAlpha = cl(e*1.5); if (i){ c.fillStyle = '#F4C3D1'; c.fillRect(tx + 40, yy, tw - 80, 3); }
        c.textAlign = 'left'; c.fillStyle = VC.VINHO; caber(c, m.t, tx + 44 + dx, yy + 66, C1 - tx - 160, 700, 44, DM); c.globalAlpha *= .75; caber(c, `${fmt(m.va)} × ${fmt(m.vb)} ${m.u}`, tx + 44 + dx, yy + 110, C1 - tx - 140, 500, 30, DM); c.globalAlpha = 1;
        [[m.na, C1, m.na >= m.nb], [m.nb, C2, m.nb >= m.na]].forEach(([v, cx, g]) => { em(cx, yy + 72, pop(u, t0 + .15, .4), 0, () => { c.textAlign = 'center'; c.font = `800 66px ${BR}`; c.fillStyle = g ? VC.CEREJA : VC.VINHO; c.fillText(umaCasa(v), 0, 24); });
          const pr = cl((u - t0 - .35)/.3); if (g && pr > 0){ c.save(); c.translate(cx, yy + 72); c.rotate(-.12); c.strokeStyle = VC.CEREJA; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, 76, 52, 0, -2.4, -2.4 + Math.PI*2.1*pr); c.stroke(); c.restore(); } }); });
      const tF = .7 + M.length*PASSO + .35;
      if (u > tF){ c.globalAlpha = some(u, tF, .12); carimbo([`APROVADOS PARA ${ANO_MOMENTO + 1}`], W/2, ty + th + 130, 820, 130, VC.CEREJA, -.04, bate(u, tF), 'rgba(255,253,248,.7)'); c.globalAlpha = 1; fig('🥇', 985, ty + th + 50, 110, .18, pop(u, tF + .2)); }
    },
    astral: u => {
      fundoC(VC.VINHO); const A = V.ast, cx = W/2, cy = 750, R = 290;
      for (let k = 0; k < 70; k++){ const x = rnd(k*3)*W, y = rnd(k*3 + 1)*H, r = 2 + rnd(k*3 + 2)*3.5; c.globalAlpha = .25 + .75*Math.abs(Math.sin(u*1.8 + k)); c.fillStyle = k % 5 ? VC.CREME : VC.ROSA2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      [[150, 520, 34], [930, 470, 26], [900, 1000, 30], [170, 980, 22], [860, 1560, 30], [200, 1600, 24]].forEach(([x, y, r], k) => { const sc = .6 + .4*Math.sin(u*2.6 + k*1.7); c.globalAlpha = .9; c.fillStyle = k % 2 ? VC.OURO : VC.CREME; c.beginPath(); for (let j = 0; j < 8; j++){ const a = j*Math.PI/4, rr = (j % 2 ? r*.28 : r)*sc; c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath(); c.fill(); }); c.globalAlpha = 1;
      marca(VC.CREME, VC.VINHO);
      c.globalAlpha = some(u, .05); c.fillStyle = VC.ROSA2; c.font = `700 32px ${DM}`; espaco(c, 7); c.fillText('MAPA ASTRAL DO WHATSAPP', W/2, 290, 940); espaco(c, 0);
      txt(`${na} & ${nb}`, W/2, 390 + 40*(1 - ease(u/.5)), 940, 800, 92, BR, VC.CREME); c.globalAlpha = 1;
      const eR = ease((u - .15)/.7), rot = u*.14 - Math.PI/2, pts = [0, 1, 2].map(k => [cx + R*.69*Math.cos(rot + k*Math.PI*2/3), cy + R*.69*Math.sin(rot + k*Math.PI*2/3)]), cores = [VC.OURO, VC.CREME, VC.ROSA];
      c.save(); c.translate(cx, cy); c.scale(.6 + .4*eR, .6 + .4*eR); c.globalAlpha = cl(eR*1.4); c.rotate(u*.14);
      c.strokeStyle = VC.ROSA2; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.lineWidth = 4; for (let k = 0; k < 12; k++){ const a = k*Math.PI/6; c.beginPath(); c.moveTo(Math.cos(a)*R, Math.sin(a)*R); c.lineTo(Math.cos(a)*R*1.08, Math.sin(a)*R*1.08); c.stroke(); }
      c.strokeStyle = 'rgba(255,243,236,.32)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R*.69, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,243,236,.16)'; for (let k = 0; k < 4; k++){ const a = k*Math.PI/4; c.beginPath(); c.moveTo(-R*Math.cos(a), -R*Math.sin(a)); c.lineTo(R*Math.cos(a), R*Math.sin(a)); c.stroke(); } c.restore();
      const itens = [['Sol em Tagarela', A.sol.w], [`Lua em ${semTipo() ? 'Mídia' : 'Áudio'}`, A.lua.w]]; if (A.f) itens.push([`Ascendente em “${semEmo(A.f.t) || A.f.t}”`, '']);
      const PASSO = .8, pr = cl((u - 1)/(PASSO*3))*3; c.strokeStyle = VC.ROSA; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let k = 0; k < 3; k++){ const f = cl(pr - k); if (f <= 0) break; const a = pts[k], b = pts[(k + 1) % 3]; c.lineTo(a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f); } c.stroke();
      pts.forEach(([x, y], k) => em(x, y, pop(u, .8 + k*PASSO), 0, () => { c.fillStyle = cores[k]; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); }));
      em(cx, cy, pop(u, .5)*(1 + .08*Math.sin(u*6)), 0, () => { c.fillStyle = VC.ROSA; corP(0, 0, 44); c.fill(); });
      itens.forEach(([tit, quem], k) => { const t0 = .9 + k*PASSO, e = ease((u - t0)/.4); if (e <= 0) return; const y = 1170 + k*106; c.globalAlpha = cl(e*1.5);
        c.fillStyle = cores[k]; c.beginPath(); c.arc(120 + 60*(1 - e), y - 16, 18, 0, 7); c.fill(); c.textAlign = 'left'; c.fillStyle = VC.CREME; caber(c, quem ? `${tit}: ${quem}` : tit, 164 + 60*(1 - e), y, 820, 800, 54, DM); c.textAlign = 'center'; c.globalAlpha = 1; });
      const tS = .9 + itens.length*PASSO + .3;
      if (u > tS){ c.globalAlpha = some(u, tS, .12); em(W/2, 1170 + itens.length*106 + 80, bate(u, tS), 0, () => seloC(c, `${Math.round(A.sint*ease((u - tS)/.9))}% de sintonia`, 0, 0, 760, 92, VC.CREME, VC.VINHO, -.04)); c.globalAlpha = 1; }
    },
    fim: u => {
      fundoC(VC.CREME);
      c.lineWidth = 16; c.strokeStyle = VC.CLARO; for (let k = 0; k < 6; k++){ const f = (u*.2 + k/6) % 1; c.globalAlpha = 1 - f*.6; corP(W/2, 760, 120 + f*1200); c.stroke(); } c.globalAlpha = 1;
      figs([['💘', 170, 400, 150, -.18], ['💌', 910, 380, 140, .2], ['📚', 150, 1500, 130, .16], ['🌙', 925, 1520, 150, -.15]], u);
      em(W/2, 690, pop(u, 0, .5)*(1 + .05*Math.sin(u*6)), 0, () => logoC(c, -170, -170, 340, VC.CEREJA, VC.CREME));
      const e1 = ease((u - .3)/.45); c.globalAlpha = cl(e1*1.5); txt('E vocês?', W/2, 1110 + 60*(1 - e1), 940, 800, 180, BR, VC.VINHO, VC.ROSA2, 10);
      c.globalAlpha = some(u, .7, .4); c.fillStyle = VC.VINHO; caber(c, 'Façam a retrospectiva do casal', W/2, 1200, 900, 700, 46, DM); c.globalAlpha = 1;
      if (u > .95){ c.globalAlpha = some(u, .95, .12); em(W/2, 1360, bate(u, .95), 0, () => seloC(c, 'retrozap.com.br', 0, 0, 800, 92, VC.CEREJA, VC.CREME, -.03)); c.globalAlpha = 1; }
    }
  };

  /* ===== grupo ===== */
  const TG = [{bg: G.ACAI, fg: G.AREIA, raio: '#4B2270', pill: G.MANGA, pillT: G.NOITE, conf: [G.MANGA, G.CHICLETE, G.PISCINA]}, {bg: G.PISCINA, fg: G.NOITE, raio: '#5CD3F5', pill: G.NOITE, pillT: G.MANGA, conf: [G.NOITE, G.AREIA, G.CHICLETE]},
    {bg: G.CHICLETE, fg: G.NOITE, raio: '#FF6B9D', pill: G.NOITE, pillT: G.AREIA, conf: [G.AREIA, G.MANGA, G.NOITE]}, {bg: G.UVA, fg: G.NOITE, raio: '#B8A0FF', pill: G.NOITE, pillT: G.MANGA, conf: [G.NOITE, G.MANGA, G.AREIA]}];
  const Gc = {
    abre: u => {
      fundoC(G.MANGA);
      c.lineWidth = 14; c.strokeStyle = '#F5AE10'; for (let k = 0; k < 6; k++){ const f = (u*.2 + k/6) % 1; c.globalAlpha = (1 - f)*.8; c.beginPath(); c.arc(W/2, 940, 90 + f*1250, 0, 7); c.stroke(); } c.globalAlpha = 1;
      figs([['💬', 170, 400, 160, -.2], ['😂', 915, 390, 150, .18], ['👻', 150, 1690, 150, .15], ['🔥', 930, 1680, 160, -.14]], u);
      marca(G.NOITE, G.MANGA);
      fig(MODOS[state.modo]?.e || '🏆', W/2, 420, 190, .06*Math.sin(u*2), pop(u, .05, .5));
      c.globalAlpha = some(u, .3); c.fillStyle = G.NOITE; c.font = `700 38px ${DM}`; espaco(c, 5); c.fillText(ANO ? `A RETROSPECTIVA DE ${ANO}` : 'A RETROSPECTIVA DO GRUPO', W/2, 610, 900); espaco(c, 0); c.globalAlpha = 1;
      const B = bloco(cz.grupo.toUpperCase(), 900, 520, 230), lh = B.f*1.02, y0 = 940 - (B.ls.length - 1)*lh/2 + B.f*.34;
      B.ls.forEach((l, i) => { const e = ease((u - .3 - i*.18)/.55), dx = (i % 2 ? 1 : -1)*1100*(1 - e); c.font = `800 ${B.f}px ${BR}`; c.fillStyle = G.CHICLETE; c.fillText(l, W/2 + dx + 10, y0 + i*lh + 10); c.fillStyle = G.NOITE; c.fillText(l, W/2 + dx, y0 + i*lh); });
      const yS = 940 + B.ls.length*lh/2 + 130;
      if (u > 1.2) em(W/2, yS, bate(u, 1.2), 0, () => { c.globalAlpha = some(u, 1.2, .15); seloC(c, `${fmt(V.pessoas)} pessoas`, 0, 0, 700, 92, G.NOITE, G.MANGA, -.05); });
      c.globalAlpha = some(u, 1.65, .4); c.fillStyle = G.NOITE; caber(c, `no WhatsApp · ${V.tipo}`, W/2, yS + 135, 900, 700, 44, DM); c.globalAlpha = 1;
    },
    msg: u => msgCena(u, {bg: G.NOITE, fg: G.AREIA, num: G.MANGA, sombra: G.CHICLETE, b1: G.ACAI2, b2: G.ACAI, barra: G.UVA, selo: 'rgba(26,11,46,.86)'}),
    jornal: u => {
      fundoC(G.CHICLETE);
      c.save(); c.translate(W/2, 930); c.rotate(u*.2); c.fillStyle = '#FF6B9D'; for (let k = 0; k < 9; k++){ c.rotate(Math.PI*2/9); c.beginPath(); c.moveTo(0, 0); c.lineTo(1700, -190); c.lineTo(1700, 190); c.closePath(); c.fill(); } c.restore();
      marca(G.NOITE, G.CHICLETE);
      const pp = papelJornalV(V), e = ease((u - .05)/.95), rot = (1 - e)*Math.PI*4 - .03, sc = .06 + .94*e;
      em(W/2, 950, sc, rot, () => { c.fillStyle = 'rgba(26,11,46,.28)'; c.fillRect(-pp.width/2 + 18, -pp.height/2 + 24, pp.width, pp.height); c.drawImage(pp, -pp.width/2, -pp.height/2); });
      if (u > 1.05){ c.globalAlpha = some(u, 1.05, .12); em(W/2, 330, bate(u, 1.05), 0, () => seloC(c, 'EXTRA! EXTRA!', 0, 0, 620, 84, G.MANGA, G.NOITE, -.07)); c.globalAlpha = 1; }
      fig('📰', 125, 1610, 130, -.18, pop(u, 1.3)); fig('😂', 960, 1600, 130, .16, pop(u, 1.45));
    },
    trofeu: (u, s) => trofeuCena(u, V.trof[s.i], TG[s.i % 4], s.i, rotTrofeu(s.i)),
    procura: u => {
      fundoC(G.UVA);
      c.save(); c.globalAlpha = .2; c.fillStyle = G.AREIA; [[-40, .95 + .22*Math.sin(u*1.1)], [W + 40, Math.PI - .95 - .22*Math.sin(u*1.3 + 1)]].forEach(([x, a]) => { c.beginPath(); c.moveTo(x, -60); c.lineTo(x + Math.cos(a - .17)*2700, -60 + Math.sin(a - .17)*2700); c.lineTo(x + Math.cos(a + .17)*2700, -60 + Math.sin(a + .17)*2700); c.closePath(); c.fill(); }); c.restore();
      marca(G.NOITE, G.UVA);
      const pp = papelProcuraV(V), e = cl((u - .1)/1.3), ang = -.03 + .75*Math.pow(1 - e, 2)*Math.cos(e*9), ent = ease((u - .1)/.35);
      c.save(); c.globalAlpha = cl(ent*1.5); c.translate(W/2, 270 - 500*(1 - ent)); c.rotate(ang); c.fillStyle = 'rgba(26,11,46,.26)'; c.fillRect(-pp.width/2 + 18, 44, pp.width, pp.height); c.drawImage(pp, -pp.width/2, 20);
      c.fillStyle = G.NOITE; c.beginPath(); c.arc(0, 44, 20, 0, 7); c.fill(); c.fillStyle = G.MANGA; c.beginPath(); c.arc(-5, 39, 6, 0, 7); c.fill(); c.restore();
      fig('👀', 950, 520, 130, .16, pop(u, 1.3)); fig('🔎', 120, 1560, 130, -.16, pop(u, 1.5));
    },
    mais: u => {
      fundoC(G.NOITE); const R = cz.resto, cores = [G.MANGA, G.PISCINA, G.CHICLETE], n = R.length, bh = Math.min(400, (1290 - 30*(n - 1))/n);
      c.lineWidth = 12; c.strokeStyle = G.ACAI; for (let k = 0; k < 5; k++){ const f = (u*.16 + k/5) % 1; c.globalAlpha = 1 - f; c.beginPath(); c.arc(W/2, 1000, 120 + f*1300, 0, 7); c.stroke(); } c.globalAlpha = 1;
      marca(G.AREIA, G.NOITE);
      const e0 = ease(u/.45); c.globalAlpha = cl(e0*1.5); txt(ANO ? `MAIS DE ${ANO}` : 'E MAIS', W/2, 310 + 40*(1 - e0), 900, 800, 104, BR, G.AREIA, G.CHICLETE, 8); c.globalAlpha = 1;
      R.forEach((x, i) => { const t0 = .4 + i*1.0, e = ease((u - t0)/.5); if (e <= 0) return; const y = 380 + i*(bh + 30), dx = (i % 2 ? 1 : -1)*W*(1 - e);
        c.save(); c.translate(dx, 0); c.fillStyle = cores[i % 3]; c.beginPath(); c.roundRect(50, y, W - 100, bh, 44); c.fill();
        fig(x.e, 205, y + bh/2, Math.min(215, bh*.54), -.08, pop(u, t0 + .2));
        c.textAlign = 'left'; c.fillStyle = G.NOITE; c.font = `800 ${Math.round(bh*.42)}px ${BR}`; c.fillText(fmt(Math.round(x.n*ease((u - t0 - .1)/1.1))), 356, y + bh*.45, W - 440);
        c.font = `700 ${Math.round(bh*.12)}px ${DM}`; c.fillText(x.t, 360, y + bh*.61, W - 440);
        let py = y + bh*.68; const ph = bh*.125, fs = Math.round(bh*.07);
        for (const [tx, bg, fg] of [x.vs && [x.vs, corTend(x), '#FFFFFF'], x.rank && [semEmo(x.rank), G.NOITE, G.AREIA]].filter(Boolean)){ let f = fs; c.font = `800 ${f}px ${DM}`; while (c.measureText(tx).width + 44 > W - 440 && f > 20){ f -= 2; c.font = `800 ${f}px ${DM}`; }
          const tw = c.measureText(tx).width + 44; c.fillStyle = bg; c.beginPath(); c.roundRect(358, py, tw, ph, ph/2); c.fill(); c.fillStyle = fg; c.fillText(tx, 380, py + ph*.68); py += ph + 10; }
        c.restore(); c.textAlign = 'center'; });
    },
    assunto: u => {
      const a = cz.as, P = a.txt.toUpperCase(); fundoC(G.PISCINA);
      c.save(); c.globalAlpha = .12; c.fillStyle = G.NOITE; c.font = `800 150px ${BR}`; c.textAlign = 'left'; const w = Math.max(200, c.measureText(P + ' · ').width);
      for (let r = 0; r < 9; r++){ const off = ((u*90*(r % 2 ? -1 : 1) + r*211) % w + w) % w; for (let x = off - w; x < W; x += w) c.fillText(P + ' ·', x, 250 + r*200); } c.restore();
      marca(G.NOITE, G.PISCINA);
      c.fillStyle = G.NOITE; c.font = `700 36px ${DM}`; espaco(c, 4); c.globalAlpha = some(u, .05); c.fillText(`O ASSUNTO MAIS FALADO${ANO ? ' DE ' + ANO : ''}`, W/2, 330, 940); espaco(c, 0); c.globalAlpha = 1;
      fig(a.e, W/2, 700 + 10*Math.sin(u*3), 320, .05*Math.sin(u*2.4), pop(u, .08, .5));
      if (u > .5){ c.globalAlpha = some(u, .5, .12); em(W/2, 1130, bate(u, .5), 0, () => seloC(c, P, 0, 0, 860, 150, G.NOITE, G.MANGA, -.04)); c.globalAlpha = 1; }
      c.globalAlpha = some(u, 1, .35); c.fillStyle = G.NOITE; caber(c, `${fmt(a.n)} mensagens sobre isso`, W/2, 1350, 900, 700, 50, DM); c.globalAlpha = 1;
    },
    rev: u => trofeuCena(u, {e: cz.rev.e, t: 'Quem mais cresceu no grupo', nome: cz.rev.n, linha: cz.rev.v}, {bg: G.GOIABA, fg: G.NOITE, raio: '#FF8E70', pill: G.NOITE, pillT: G.MANGA, conf: [G.NOITE, G.MANGA, G.AREIA]}, -1, `A REVELAÇÃO${ANO ? ' DE ' + ANO : ''}`),
    fim: u => {
      fundoC(G.NOITE);
      c.lineWidth = 16; c.strokeStyle = G.ACAI; for (let k = 0; k < 6; k++){ const f = (u*.2 + k/6) % 1; c.globalAlpha = 1 - f*.5; c.beginPath(); c.arc(W/2, 700, 130 + f*1250, 0, 7); c.stroke(); } c.globalAlpha = 1;
      figs([['😂', 170, 400, 150, -.18], ['💬', 910, 380, 140, .2], ['📰', 150, 1500, 130, .16], ['👻', 925, 1520, 150, -.15]], u);
      em(W/2, 690, pop(u, 0, .5)*(1 + .05*Math.sin(u*6)), 0, () => logoC(c, -170, -170, 340, G.MANGA, G.NOITE));
      const e1 = ease((u - .3)/.45); c.globalAlpha = cl(e1*1.5); txt('E o seu grupo?', W/2, 1100 + 60*(1 - e1), 960, 800, 150, BR, G.AREIA, G.CHICLETE, 9);
      c.globalAlpha = some(u, .7, .4); c.fillStyle = G.AREIA; caber(c, 'Faça a retrospectiva do seu grupo', W/2, 1195, 900, 700, 46, DM); c.globalAlpha = 1;
      if (u > .95){ c.globalAlpha = some(u, .95, .12); em(W/2, 1360, bate(u, .95), 0, () => seloC(c, 'retrozap.com.br', 0, 0, 800, 92, G.MANGA, G.NOITE, -.03)); c.globalAlpha = 1; }
    }
  };

  const D = casal ? C : Gc;
  // troca de cena: a cena nova abre por dentro de um coração (casal), de um círculo ou de uma faixa
  const corte = (s, x) => { const e = ease(x), k = s.k; c.beginPath();
    if (casal && (k === 'msg' || k === 'fim' || k === 'boletim')) corP(W/2, H/2, 60 + x*x*5400);
    else if (k === 'jornal' || k === 'mais' || k === 'procura' || (k === 'trofeu' && s.i % 2)){ const xx = e*(W + 700); c.moveTo(-10, 0); c.lineTo(xx, 0); c.lineTo(xx - 700, H); c.lineTo(-10, H); c.closePath(); }
    else c.arc(W/2, 700, e*1500, 0, 7);
    c.clip(); };
  let i = V.cenas.findIndex(s => t < s.t1); if (i < 0) i = V.cenas.length - 1;
  const s = V.cenas[i], u = Math.max(0, t - s.t0), TR = .45;
  c.save();
  if (i > 0 && u < TR){ const p = V.cenas[i - 1]; c.save(); D[p.k](p.dur + u, p); c.restore(); c.save(); corte(s, u/TR); D[s.k](u, s); c.restore(); }
  else { c.save(); D[s.k](u, s); c.restore(); }
  c.restore(); c.globalAlpha = 1; c.textAlign = 'center';
}
// prévia do vídeo tocando na página (metade da resolução, pausa fora da tela e com pop-up aberto)
function tocaPrevia(cv, d){
  const c = cv.getContext('2d'), cz = cenasVideo(d); let ini = performance.now(), vis = true, parado = 0, desenhou = false;
  // prévia em loop pode ser pausada (WCAG 2.2.2); com "reduzir movimento" ligado, começa pausada
  if (state.previaPausada === undefined) state.previaPausada = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bp = cv.parentNode.querySelector('#vpausa');
  const marca = () => { if (!bp) return; bp.textContent = state.previaPausada ? '▶' : '❚❚'; bp.setAttribute('aria-label', state.previaPausada ? 'Tocar prévia' : 'Pausar prévia'); };
  if (bp){ marca(); bp.onclick = () => { state.previaPausada = !state.previaPausada; marca(); }; }
  c.setTransform(cv.width/1080, 0, 0, cv.height/1920, 0, 0);
  try { new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); }).observe(cv); } catch {}
  const loop = now => {
    if (!cv.isConnected) return;
    const pausa = !vis || document.hidden || document.querySelector('.patro') || state.previaPausada;
    if (state.previaPausada && !desenhou){ frameVideo(c, Math.max(1, (cz.T.cat || 4) - 1), cz); desenhou = true; ini = now - (Math.max(1, (cz.T.cat || 4) - 1))*1000; }
    if (pausa){ parado = parado || now; } else { desenhou = true; if (parado){ ini += now - parado; parado = 0; } frameVideo(c, ((now - ini)/1000) % VID_DUR, cz); }
    requestAnimationFrame(loop);
  };
  prontoArte().then(() => requestAnimationFrame(loop));
}
// vídeo rápido: cada quadro é desenhado e codificado na hora (WebCodecs + MP4), sem esperar os 30 s em tempo real
const MUX_URL = '/assets/mp4-muxer-5.2.1.js';
let MUX_LIB = null;
const carregaMux = () => MUX_LIB || (MUX_LIB = new Promise((ok, falha) => { const s = document.createElement('script'); s.src = MUX_URL; s.onload = () => window.Mp4Muxer ? ok(window.Mp4Muxer) : falha(); s.onerror = () => { MUX_LIB = null; falha(); }; document.head.appendChild(s); }));
async function gravarVideoRapido(d, prog){
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') throw new Error('sem WebCodecs');
  const W = 720, H = 1280, FPS = 24, M = await carregaMux(); await prontoArte(); // 720p a 24 quadros: bom para stories e bem mais rápido
  let esc = null;
  for (const [codec, mux] of [['avc1.64001f', 'avc'], ['avc1.4d001f', 'avc'], ['avc1.42001f', 'avc'], ['vp09.00.31.08', 'vp9']]){
    try { const s = await VideoEncoder.isConfigSupported({codec, width: W, height: H, bitrate: 4e6, framerate: FPS}); if (s.supported){ esc = {codec, mux}; break; } } catch {}
  }
  if (!esc) throw new Error('sem codec');
  const muxer = new M.Muxer({target: new M.ArrayBufferTarget(), video: {codec: esc.mux, width: W, height: H, frameRate: FPS}, fastStart: 'in-memory'});
  let erro = null;
  const enc = new VideoEncoder({output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => { erro = e; }});
  enc.configure({codec: esc.codec, width: W, height: H, bitrate: 4e6, framerate: FPS, latencyMode: 'realtime', ...(esc.mux === 'avc' ? {avc: {format: 'avc'}} : {})});
  const cz = cenasVideo(d), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.setTransform(W/1080, 0, 0, H/1920, 0, 0);
  const n = Math.ceil(VID_DUR*FPS);
  for (let i = 0; i < n; i++){
    if (erro) throw erro;
    frameVideo(c, i/FPS, cz);
    const f = new VideoFrame(cv, {timestamp: Math.round(i*1e6/FPS), duration: Math.round(1e6/FPS)});
    enc.encode(f, {keyFrame: i % (FPS*2) === 0}); f.close();
    while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
    if (i % 10 === 0){ prog?.(i/n); await new Promise(r => setTimeout(r, 0)); }
  }
  await enc.flush(); enc.close(); if (erro) throw erro;
  muxer.finalize(); prog?.(1);
  return {blob: new Blob([muxer.target.buffer], {type: 'video/mp4'}), ext: 'mp4'};
}
const videoSuportado = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
async function gravarVideo(d, prog){
  await prontoArte();
  const cz = cenasVideo(d), cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d');
  const tipo = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(x => MediaRecorder.isTypeSupported?.(x)) || '';
  frameVideo(c, 0, cz);
  const rec = new MediaRecorder(cv.captureStream(30), tipo ? {mimeType: tipo, videoBitsPerSecond: 6e6} : undefined), partes = [];
  rec.ondataavailable = e => e.data.size && partes.push(e.data);
  const pronto = new Promise(r => rec.onstop = r);
  rec.start(250); const ini = performance.now();
  await new Promise(fim => { const passo = () => { const t = (performance.now() - ini)/1000; frameVideo(c, Math.min(t, VID_DUR), cz); prog?.(t);
    if (t < VID_DUR + .05) requestAnimationFrame(passo); else fim(); }; requestAnimationFrame(passo); });
  rec.stop(); await pronto;
  const mime = (rec.mimeType || tipo || 'video/webm').split(';')[0];
  return {blob: new Blob(partes, {type: mime}), ext: mime.includes('mp4') ? 'mp4' : 'webm'};
}
function altComparacao(){ return `Nosso grupo${state.grupo ? ' ' + state.grupo : ''} no ranking do Retrozap: ${destaquesBrasil().map(x => x.txt).join('; ')}.`; }

/* ---------- patrocínio: "intervalo comercial" na entrada das categorias ---------- */
const PATRO_IMG = '/assets/partygames.jpg';
const PATRO_LINK = 'https://playpartygames.com.br/?utm_source=retrozap&utm_medium=popup&utm_campaign=intervalo';
// Desligado até fechar o patrocínio. Para ligar: true. O pop-up está pronto e aprovado no visual.
const PATROCINIO_ATIVO = false;
// nudge de privacidade antes de ler o arquivo (uma vez por visita)
let LEMBRETE_VISTO = false;
function lembrete(seguir, cancelou){
  if (LEMBRETE_VISTO) return seguir();
  const antes = document.activeElement, m = document.createElement('div');
  m.className = 'patro'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','lbT'); m.setAttribute('aria-describedby','lbD');
  m.innerHTML = `<div class="patro-box lemb">
    <div class="lemb-ic" aria-hidden="true">🔒</div>
    <p class="eyebrow" style="margin:0" id="lbT">Lembrete</p>
    <p class="lemb-tx" id="lbD">A gente <b>não lê nem guarda</b> nenhuma mensagem sua. Tudo é analisado aqui no seu navegador e funciona até em <b>modo avião ✈️</b>.</p>
    <button type="button" class="btn btn-main" id="lbOk">Entendi, bora! 🏆</button>
    <a href="/privacidade" class="small" style="color:var(--neblina)">Ver a política de privacidade</a>
  </div>`;
  document.body.appendChild(m);
  const fecha = ok => { m.remove(); try { antes?.focus(); } catch {} if (!ok) try { cancelou?.(); } catch {} }; // fechou sem "Entendi": quem chamou destrava a tela
  m.querySelector('#lbOk').onclick = () => { LEMBRETE_VISTO = true; fecha(true); seguir(); };
  m.addEventListener('click', e => { if (e.target === m) fecha(); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  m.querySelector('#lbOk').focus();
}
// intervalo na metade dos prêmios: um anúncio e "a cerimônia volta já" (Premium não vê)
function intervaloAnuncio(){
  state.intervaloAd = true; anchor(true); setSteps(2);
  view.innerHTML = `<section class="screen" style="align-items:center;text-align:center">
    <p class="eyebrow">Intervalo comercial</p>
    <div class="em-g" aria-hidden="true">☕</div>
    <h1 style="font-size:32px">A cerimônia volta já</h1>
    <p class="lead">Faltam ${state.awards.filter(a => !a.honra).length - state.idx} troféus.</p>
    ${anuncio('intervalo')}
    <p class="small" style="margin:0">Com o Premium não tem intervalo. 😉</p>
    <button class="btn btn-main" id="go" style="width:100%" disabled>Voltando em 2…</button>
  </section>`;
  ativaAnuncios();
  const bt = $('#go'); let n = 2;
  const tic = setInterval(() => { if (!bt.isConnected) return clearInterval(tic); n--; if (n > 0) bt.textContent = `Voltando em ${n}…`; else { clearInterval(tic); bt.disabled = false; bt.textContent = 'Voltar para a cerimônia →'; bt.focus(); } }, 1000);
  bt.onclick = award;
  window.scrollTo(0,0);
}
function intervaloComercial(){
  if (!PATROCINIO_ATIVO) return;
  if (state.intervaloVisto) return; state.intervaloVisto = true;
  const ev = (n) => { try { if (typeof evento === 'function') evento(n); } catch {} };
  const antes = document.activeElement, m = document.createElement('div');
  m.className = 'patro'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label','Intervalo comercial. Oferecimento: Party Games');
  m.innerHTML = `<div class="patro-box">
    <p class="eyebrow" style="margin:0">Intervalo comercial</p>
    <p class="patro-of">Oferecimento: <b>Party Games</b></p>
    <a href="${PATRO_LINK}" target="_blank" rel="noopener sponsored" class="patro-img"><img src="${PATRO_IMG}" alt="Party Games: os melhores jogos em família, casais e amigos. 10% de desconto com o código RETROZAP. playpartygames.com.br"></a>
    <a href="${PATRO_LINK}" target="_blank" rel="noopener sponsored" class="btn btn-main" id="patroIr" style="text-decoration:none">🎲 Ver os jogos com 10% off</a>
    <button type="button" class="btn btn-ghost" id="patroFecha">Continuar para as categorias →</button>
  </div>`;
  document.body.appendChild(m); ev('patrocinio_visto');
  const fecha = () => { m.remove(); try { antes?.focus(); } catch {} };
  m.querySelector('#patroFecha').onclick = fecha;
  m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => ev('patrocinio_clique')));
  m.addEventListener('click', e => { if (e.target === m) fecha(); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  m.querySelector('#patroFecha').focus();
}

/* ---------- personagens (top 5) ---------- */
const TRACOS = [
  ['night','Coruja da Madrugada','🦉', p => p.night/p.count, 'mensagens de madrugada', 'manda mensagem enquanto todo mundo dorme'],
  ['laugh','O Risonho','😂', p => p.laugh/Math.max(1,p.text), 'risadas', 'transforma qualquer assunto em gargalhada'],
  ['sticker','O Figurinheiro','🖼️', p => p.sticker/p.count, 'figurinhas', 'responde com figurinha antes de pensar'],
  ['audio','O Locutor','🎙️', p => p.audio/p.count, 'áudios', 'prefere falar a digitar'],
  ['chars','O Escritor','📜', p => p.chars/Math.max(1,p.text), 'tamanho das mensagens', 'escreve parágrafos onde os outros mandam "ok"'],
  ['org','O Organizador','🍻', p => p.org/p.count, 'convites para o rolê', 'é quem tira os planos do papel'],
  ['amo','O Coração Mole','💌', p => p.amo/p.count, 'declarações de carinho', 'é puro carinho por trás da zoeira'],
  ['first','O Despertador','☀️', p => p.first/p.count, 'primeira mensagem do dia', 'abre o grupo todo dia'],
  ['revive','O Puxa-Assunto','🔥', p => p.revive/p.count, 'ressuscitar o grupo', 'acorda o grupo quando tudo fica quieto'],
  ['link','O Repórter','📰', p => p.link/p.count, 'links compartilhados', 'traz as notícias e os vídeos do dia'],
  ['palavrao','O Sem Filtro','🤬', p => p.palavrao/Math.max(1,p.text), 'palavrões', 'fala o que pensa, do jeito que pensa'],
  ['ok','O Objetivo','👍', p => p.ok/Math.max(1,p.text), 'respostas curtas', 'resolve tudo em duas letras']
];
for (const t of TRACOS) t[1] = gtit(t[1]);
function personagens(d, by){
  const P = d.people, grupo = {count:0, text:0};
  for (const p of P) for (const k of Object.keys(p)) if (typeof p[k] === 'number') grupo[k] = (grupo[k]||0) + p[k];
  const usados = new Set(), top = o => Object.entries(o).sort((a,b) => b[1]-a[1]);
  const mesAno = t => t.toLocaleDateString('pt-BR', {month:'long', year:'numeric'});
  const gRiso = grupo.laugh / Math.max(1, grupo.text), gTam = grupo.chars / Math.max(1, grupo.text);
  const NOMES = new Set([...P.map(q => q.name), state.grupo || ''].flatMap(q => norm(limpaTxt(q)).split(/[^\p{L}]+/u)).filter(w => w.length >= 3));
  const palGrupo = {}; for (const q of P) for (const [w, n] of Object.entries(q.words)) palGrupo[w] = (palGrupo[w]||0) + n;
  return P.slice(0,5).map(p => {
    const opcoes = TRACOS.filter(t => !(t[0] === 'palavrao' && (state.modo === 'familia' || state.modo === 'trabalho')))
      .map(t => { const g = t[3](grupo); const ok = t[0] === 'chars' ? p.text >= 50 : p[t[0]] >= 10; return {t, score: ok && g > 0 ? t[3](p)/g : 0}; })
      .filter(o => o.score > 1.3).sort((a,b) => b.score - a.score); // traço só vale com 10+ ocorrências e 30% acima da média
    // segunda chance: traço mais leve (5+ ocorrências, acima da média) que ninguém usou ainda
    const leves = TRACOS.filter(t => !(t[0] === 'palavrao' && (state.modo === 'familia' || state.modo === 'trabalho')))
      .map(t => { const g = t[3](grupo); const ok = t[0] === 'chars' ? p.text >= 20 : p[t[0]] >= 5; return {t, score: ok && g > 0 ? t[3](p)/g : 0}; })
      .filter(o => o.score > 1.05).sort((a,b) => b.score - a.score);
    const esc1 = opcoes.find(o => !usados.has(o.t[0])) || leves.find(o => !usados.has(o.t[0])), esc2 = opcoes.find(o => o !== esc1 && o.t[0] !== esc1?.t[0]);
    // reserva: títulos que não dependem de traço, cada um usado uma vez só
    const pctP = p.count/Math.max(1, d.total), casalP = state.modo === 'casal';
    const RES = [
      pctP >= .2 && [casalP ? 'O Pilar do Casal' : 'O Pilar do Grupo', '🧱', 'está sempre presente e segura a conversa'],
      pctP < .1 && ['O Observador', '👀', 'lê tudo e fala na hora certa'],
      ['O Sempre On', '📱', 'aparece a qualquer hora do dia'],
      ['O Parceiro de Conversa', '🤝', 'nunca deixa ninguém falando sozinho'],
      ['O Gente Boa', '😌', 'é paz no meio da bagunça'],
      ['O Equilibrado', '⚖️', 'mistura texto, áudio e figurinha na medida'],
      [casalP ? 'O Pilar do Casal' : 'O Pilar do Grupo', '🧱', 'está sempre presente e segura a conversa']].filter(Boolean);
    let titulo, e, resumo;
    if (esc1){ usados.add(esc1.t[0]); [, titulo, e] = esc1.t; resumo = `${p.name} ${esc1.t[5]}.`; }
    else { const r = RES.find(x => !usados.has(x[0])) || RES.at(-1); usados.add(r[0]); [titulo, e] = r; resumo = `${p.name} ${r[2]}.`; }
    titulo = gtit(titulo, p.name);
    const pct = Math.round(p.count/d.total*100), tx = Math.max(1, p.text);
    const riso = p.laugh/tx, tam = p.chars/tx;
    const parceiros = top(p.rep).filter(([n]) => n !== p.name).slice(0, 2).map(([n]) => n);
    const midia = [['sticker','figurinhas'],['audio','áudios'],['photo','fotos e vídeos']].sort((a,b) => p[b[0]] - p[a[0]])[0];
    // jeito de falar: gírias, palavra e emojis de estimação
    // jeito de falar: só o que a pessoa usa de verdade (5+ mensagens em 3+ dias diferentes), sem nomes próprios nem nomes do grupo
    const girias = top(p.giria).filter(([, n]) => n >= 5).slice(0, 2).map(([g]) => `“${g}”`);
    const fw = top(p.words).find(([w, n]) => n >= 5 && (p.wD[w]?.[0] || 0) >= 3 && !NOMES.has(norm(w)) && (p.wCap[w] || 0) / n < .3 && n / Math.max(1, palGrupo[w]) >= .4 && !SENSIVEL.test(norm(w)) && !PALAVRAO_FORTE.test(norm(w)) && !girias.includes(`“${w}”`));
    const emojis = top(p.emo).filter(([e, n]) => n >= 3 && (p.emoD[e]?.[0] || 0) >= 2).slice(0, 3).map(([x]) => x);
    const fala = [...girias, ...(fw ? [`“${fw[0]}”`] : [])].slice(0, 3);
    // mood: até dois traços, do mais marcante
    const mood = [];
    if (riso > gRiso*1.25) mood.push('risada fácil');
    if (p.amo/p.count > (grupo.amo||0)/Math.max(1,grupo.count)*1.4 && p.amo >= 3) mood.push('carinho');
    if (state.modo === 'amigos' && p.palavrao/tx > (grupo.palavrao||0)/Math.max(1,grupo.text)*1.4 && p.palavrao >= 5) mood.push('zero filtro');
    if (p.night/p.count > (grupo.night||0)/Math.max(1,grupo.count)*1.4 && p.night >= 5) mood.push('alma noturna');
    if (tam > gTam*1.3) mood.push('textão'); else if (tam < gTam*.7) mood.push('direto ao ponto');
    // não repete na vibe o que as frases já dizem
    const ditos = new Set([esc1?.t[0], esc2?.t[0]]), MOOD_DE = {laugh:'risada fácil', amo:'carinho', palavrao:'zero filtro', night:'alma noturna', chars:'textão', ok:'direto ao ponto'};
    for (const [k, m] of Object.entries(MOOD_DE)) if (ditos.has(k) && mood.includes(m)) mood.splice(mood.indexOf(m), 1);
    if (!mood.length && !esc1) mood.push(riso < gRiso*.6 ? 'mais na sua' : 'na paz');
    // assunto favorito, em relação ao resto do grupo
    const gt = {}; for (const q of P) for (const [k, n] of Object.entries(q.tema || {})) gt[k] = (gt[k]||0) + n;
    const tema = Object.entries(p.tema || {}).filter(([, n]) => n >= 4)
      .map(([k, n]) => [k, (n/tx)/((gt[k]||1)/Math.max(1, grupo.text)) * Math.log(n + 1)]).sort((a,b) => b[1] - a[1])[0]?.[0];
    const vibe = [mood.length ? `Vibe: ${juntar(mood.slice(0, 2))}.` : '', tema ? `Assunto favorito: ${tema}.` : ''].filter(Boolean).join(' ');
    const fatos = [`${pct}% das mensagens do grupo · ${fmt(p.count)} no total`, `No grupo desde ${mesAno(p.ini)}`];
    if (esc1) fatos.push(`${esc1.score.toFixed(1).replace('.',',')}× a média do grupo em ${esc1.t[4]}`);
    else if (p[midia[0]] >= 5) fatos.push(`${fmt(p[midia[0]])} ${midia[1]}`);
    if (parceiros.length) fatos.push(`Mais conversa com ${juntar(parceiros)}`);
    // segunda frase: outro lado marcante, ou o peso da pessoa no grupo
    const lado = esc2 ? `E ainda ${esc2.t[5]}.` : pct >= 25 ? 'É quem mais segura a conversa do grupo.' : p[midia[0]] >= 20 ? `Quando faltam palavras, manda ${midia[1]}.` : '';
    return {nome:p.name, titulo, e, fatos, texto:[resumo, lado, vibe].filter(Boolean).join(' '), fala, emojis};
  });
}

/* ---------- cards 1080x1080 ---------- */
function linhasDe(c, text, maxW){
  const words = text.split(' '); let line = '', n = 1;
  for (const w of words){ const t = line ? line+' '+w : w; if (c.measureText(t).width > maxW && line){ n++; line = w; } else line = t; }
  return n;
}
function wrap(c, text, x, y, maxW, lh){
  const words = text.split(' '); let line = '', lines = [];
  for (const w of words){ const t = line ? line+' '+w : w; if (c.measureText(t).width > maxW && line){ lines.push(line); line = w; } else line = t; }
  lines.push(line);
  const al = c.textAlign;
  lines.forEach((l,i) => { const w = c.measureText(l).width, x0 = al === 'center' ? x - w/2 : (al === 'right' || al === 'end') ? x - w : x;
    c.save(); c.direction = 'ltr'; c.textAlign = 'left'; c.fillText(l, x0, y + i*lh); c.restore(); });
  return lines.length;
}
function cardAward(a){
  // empate técnico: "6.728 e 6.676 mensagens" (ou "52 mensagens cada") e o pódio continua no 3º lugar
  const emp = a.empate && a.ranked?.[1], ini = emp ? 2 : 1, v2 = emp ? a.ranked[1].v : null;
  const linha = !emp ? vunid(a, a.winner.v) : v2 === a.winner.v ? `${vunid(a, a.winner.v)} cada` : `${vfmt(a, a.winner.v)} e ${vunid(a, v2)}`;
  return drawCard({podio: (a.ranked || []).length > ini ? a.ranked.slice(ini, 3).filter(r => r.v > 0).map((r,i) => `${['🥈','🥉'][ini - 1 + i]} ${r.name} · ${vfmt(a, r.v)}`) : null, emoji:a.e, title:gtit(a.n, a.winner.name), winner:a.winner.name, line:`${linha}${a.fatia && a.total && !emp ? ` · ${fatia(a, a.winner.v)} do grupo` : ''}${a.custom ? ' · categoria criada pelo grupo' : ''}`}); }

/* ---------- Crie seu prêmio (grátis no lançamento) ---------- */
const BLOCK = /feio|feia|burr|idiot|gord|nojent|lixo|retardad|imbecil|otari|macac|viad|bicha|piranha|vagabund|corno|baleia|aleijad|pobre|doente|religi|gay|lesbic/;
const norm = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const R = {
  reclama:/\baff\b|que saco|odeio|nao aguento|cansad|absurdo|ridicul|pessim|ninguem merece|que raiva|\bchato\b|que droga/,
  conselho:/(voce|vc) deveria|se eu fosse (voce|vc)|minha dica|fica a dica|melhor (voce|vc)|conselho|recomendo|faz assim/,
  atraso:/to chegando|atrasad|5 min|cinco minutos|ja to indo|saindo agora|to no uber|chego em/,
  drama:/socorro|morri|pelo amor|nao acredito|meu deus|que odio|chorando|desisto|nao aguento mais/,
  fofoca:/(voces|vcs) viram|fiquei sabendo|fofoca|babado|\bbafo\b|sabiam que|contaram que|adivinha/,
  otimista:/vai dar certo|partiu|\bbora\b|\btop\b|demais|incrivel|amei|sensacional|\bvamo\b|bora que/,
  corrente:/compartilhe|repasse|repassem|urgente|atencao|nao deixe de|envie para|encaminh/,
  agradece:/obrigad|gratidao|deus abencoe|valeu|agradec/,
  urgente:/urgente|\basap\b|pra ontem|prioridade|o quanto antes|correndo/,
  desculpa:/desculp|foi mal|perdao|me enganei|erro meu/
};
const PRONTAS = {
  amigos:[['😤','Reclamão Oficial','Quem mais reclama da vida','reclama'],['🧠','Conselheiro do Grupo','Quem mais dá conselho','conselho'],['⏰','Rei do Atraso','Quem mais chega atrasado','atraso'],['🎭','Drama do Grupo','Quem mais faz drama','drama'],['👀','Fofoqueiro Oficial','Quem mais traz fofoca','fofoca'],['☀️','Otimista do Rolê','Quem mais anima a galera','otimista']],
  familia:[['😤','Reclamão Oficial','Quem mais reclama da vida','reclama'],['🧠','Conselheiro da Família','Quem mais dá conselho','conselho'],['🔗','Rei da Corrente','Quem mais manda corrente','corrente'],['🎭','Drama da Família','Quem mais faz drama','drama'],['🙏','Mais Agradecido','Quem mais agradece','agradece'],['👀','Fofoqueiro Oficial','Quem mais traz fofoca','fofoca']],
  comunidade:[['😤','Reclamão Oficial','Quem mais reclama','reclama'],['🙏','Mais Agradecido','Quem mais agradece','agradece'],['👀','Fofoqueiro Oficial','Quem mais traz fofoca','fofoca'],['☀️','Otimista da Comunidade','Quem mais anima o grupo','otimista'],['🧠','Conselheiro','Quem mais dá conselho','conselho'],['🚨','Rei do Urgente','Quem mais pede tudo pra ontem','urgente']],
  trabalho:[['😤','Reclamão Oficial','Quem mais reclama','reclama'],['🚨','Rei do Urgente','Quem mais pede tudo pra ontem','urgente'],['🙏','Mais Agradecido','Quem mais agradece o time','agradece'],['☀️','Otimista do Time','Quem mais anima o time','otimista'],['🙇','Mestre das Desculpas','Quem mais pede desculpas','desculpa'],['⏰','Rei do Atraso','Quem mais chega atrasado','atraso']]
};
const IDEIAS = {
  amigos:['quem mais fala de comida','quem mais puxa briga por futebol','quem mais some quando a conta chega','quem mais conta histórias absurdas'],
  familia:['quem mais manda receita','quem mais fala do tempo e da chuva','quem mais organiza o almoço de domingo','quem mais manda notícia'],
  comunidade:['quem mais reclama do elevador','quem mais organiza eventos','quem mais fala de pets','quem mais pede coisa emprestada'],
  trabalho:['quem mais pede ajuda','quem mais comemora as vitórias do time','quem mais fala de café','quem mais marca reunião em cima da hora']
};
const custom = (texto = '') => {
  anchor(true);
  ir('/crie-seu-premio');
  pilha(() => custom(), 'custom');
  setSteps(3);
  view.innerHTML = `<section class="screen">
    ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
    <p class="eyebrow">Crie sua categoria · grátis no lançamento</p>
    <h1 style="font-size:38px">Escolha mais uma categoria. A gente descobre quem leva.</h1>
    <div class="panel">
      <p class="ask">Escolha uma categoria pronta</p>
      <div class="prontas">${PRONTAS[state.modo].map((x,i) => `<button type="button" class="pronta" data-p="${i}"><span class="em" aria-hidden="true">${x[0]}</span><b>${x[1]}</b><span class="small">${x[2]}</span></button>`).join('')}</div>
    </div>
    <p class="err" role="alert" id="cerr" hidden></p>
    <button class="btn btn-ghost" id="back">← Voltar ao destaque</button>
  </section>`;
  $('#back').onclick = final;
  view.querySelectorAll('.pronta').forEach(b => b.onclick = () => {
    const [e, n, crit, key] = PRONTAS[state.modo][+b.dataset.p], counts = {};
    for (const m of base().msgs) if (kind(m.b) === 'text' && R[key].test(norm(m.b))) counts[m.a] = (counts[m.a]||0) + 1;
    const ranked = Object.entries(counts).map(([name,v]) => ({name, v})).sort((x,y) => y.v - x.v);
    if (!ranked.length){ const er = $('#cerr'); er.hidden = false; er.textContent = `Ninguém no grupo se encaixou em "${n}". Tente outra.`; return; }
    reveal({e, n, crit, u:'mensagens', ranked, winner:ranked[0], total:ranked.reduce((s,r)=>s+r.v,0), p:'{w} levou com {v} mensagens. Prêmio criado pelo próprio grupo.'});
  });
  function reveal(a){
    a.custom = true; a.mech = 'podio';
    view.innerHTML = `<section class="screen">
      ${state.sample ? `<span class="sample">${state.modo === 'casal' ? 'Casal de exemplo' : 'Grupo de exemplo'}</span>` : ''}
      <p class="count">Prêmio criado pelo grupo${a.nota ? ' · ' + esc(a.nota) : ''}</p>
      <div class="award"><div class="em" aria-hidden="true">${esc(a.e)}</div><h2>${esc(a.n)}</h2><p class="crit">${esc(a.crit)}</p>
        <div id="game" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px"></div>
        <div id="res" class="reveal" aria-live="polite" hidden></div></div>
      <div class="nav"><button class="btn btn-ghost" id="next">Criar outro prêmio</button></div>
      <button class="btn btn-ghost" id="back2">← Voltar ao destaque</button>
    </section>`;
    evento('premio_criado');
    $('#next').onclick = () => custom();
    $('#back2').onclick = final;
    podio(a, $('#game')).fn(); window.scrollTo(0,0);
  }
};

// identidade 2: paleta dos cards por casa (grupos à noite; casais em papel e vinho)
const K2 = () => state.modo === 'casal'
  ? {fundo:'#FFF3EC', txt:'#5E0B2B', dest:'#CC1D59', destTxt:'#FFF3EC', sub:'#87445C', caixa:'#FFD6E2', caixa2:'#FFE6EC', escuro:'#5E0B2B', claro:'#FFF3EC', provoca:'e o de vocês? retrozap.com.br'}
  : {fundo:'#1A0B2E', txt:'#FFF4E0', dest:'#FFC23C', destTxt:'#1A0B2E', sub:'#B9A8CC', caixa:'#3D1A5C', caixa2:'#2A1242', escuro:'#1A0B2E', claro:'#FFF4E0', provoca:'e o seu grupo? retrozap.com.br'};
const BR2 = '"Bricolage Grotesque", sans-serif', DM2 = '"DM Sans", sans-serif';
// nome curto para caber em caixas pequenas: "Maria Eduarda Albuquerque" vira "Maria E. Albuquerque" ou "Maria A."
function nomeCurto(n, max = 14){ const t = limpaTxt(n), p = t.split(' ').filter(w => /\p{L}|\d/u.test(w)); if (t.length <= max || p.length < 2) return p.length ? (t.length <= max ? t : p.join(' ')) : t;
  const ab = p[0] + ' ' + p[p.length - 1]; if (ab.length <= max) return ab; return p[0] + ' ' + p[p.length - 1][0] + '.'; }
function espaco(c, px){ try { c.letterSpacing = px + 'px'; } catch {} }
// etiqueta inclinada com o nome (o "selo" do vencedor)
function seloC(c, txt, cx, cy, maxW, tam, bg, fg, rot = -.05){
  const T = limpaTxt(txt); let f = tam; c.font = `800 ${f}px ${BR2}`;
  while (c.measureText(T).width > maxW && f > tam*.72){ f -= 4; c.font = `800 ${f}px ${BR2}`; }
  if (c.measureText(T).width > maxW && T.includes(' ')){ // nome comprido: duas linhas, letra grande
    const ws = T.split(' '); let best = null;
    for (let k = 1; k < ws.length; k++){ const l1 = ws.slice(0, k).join(' '), l2 = ws.slice(k).join(' '), m = Math.max(c.measureText(l1).width, c.measureText(l2).width); if (!best || m < best.m) best = {l1, l2, m}; }
    while (best.m > maxW && f > 40){ f -= 4; c.font = `800 ${f}px ${BR2}`; best.m = Math.max(c.measureText(best.l1).width, c.measureText(best.l2).width); }
    const w = Math.min(maxW, best.m) + f*.9, h = f*2.3;
    c.save(); c.translate(cx, cy); c.rotate(rot); c.fillStyle = bg; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, f*.26); c.fill();
    c.fillStyle = fg; c.textAlign = 'center'; caber(c, best.l1, 0, -f*.18, maxW, 800, f, BR2); caber(c, best.l2, 0, f*.86, maxW, 800, f, BR2); c.restore(); return;
  }
  const w = Math.min(maxW, c.measureText(T).width) + f*.9, h = f*1.32;
  c.save(); c.translate(cx, cy); c.rotate(rot); c.fillStyle = bg; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, f*.26); c.fill();
  c.fillStyle = fg; c.textAlign = 'center'; caber(c, T, 0, f*.36, maxW, 800, f, BR2); c.restore();
}
// troféu em 9:16 para os stories: ícone, nome do troféu e o nome de quem ganhou, enorme
function drawCard({emoji, title, winner, line, small, podio}){
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), K = K2(), casal = state.modo === 'casal';
  c.fillStyle = K.fundo; c.fillRect(0, 0, W, H); c.textAlign = 'center';
  marcaC(c, W/2, 150, 46, casal ? K.txt : K.dest);
  c.fillStyle = K.dest; c.font = `700 34px ${DM2}`; espaco(c, 7);
  c.fillText(`${casal ? 'TROFÉU DO CASAL' : 'TROFÉU DO GRUPO'} · ${state.compD ? ANO_MOMENTO : 'DESDE O INÍCIO'}`, W/2, 270, 980); espaco(c, 0);
  if (state.grupo && !casal){ c.fillStyle = K.sub; caber(c, state.grupo, W/2, 326, 900, 700, 36, DM2); }
  emojiC(c, emoji, W/2, 610, 380);
  const TT = limpaTxt(title); let tf = 110; c.font = `800 ${tf}px ${BR2}`;
  while (linhasDe(c, TT, 940) > 2 && tf > 60){ tf -= 6; c.font = `800 ${tf}px ${BR2}`; }
  c.fillStyle = K.txt; const nl = wrap(c, TT, W/2, 960, 940, tf*1.02);
  const yb = 960 + (nl - 1)*tf*1.02 + 190;
  seloC(c, winner, W/2, yb, 860, small ? 100 : 130, casal ? '#CC1D59' : '#FFC23C', casal ? '#FFF3EC' : '#1A0B2E');
  c.fillStyle = K.txt; c.font = `500 46px ${DM2}`; let yl = yb + 170;
  const nlin = wrap(c, limpaTxt(line), W/2, yl, 900, 58); yl += nlin*58 + 30;
  if (podio?.length){
    const its = podio.map(t => { const ch = [...t]; return {e: ch[0], t: limpaTxt(ch.slice(1).join(''))}; });
    for (const it of its){ if (yl > 1700) break; c.font = `700 40px ${DM2}`; const w = Math.min(c.measureText(it.t).width, 820), x0 = W/2 - (w + 64)/2;
      emojiC(c, it.e, x0 + 24, yl - 14, 46); c.save(); c.textAlign = 'left'; c.fillStyle = K.sub; c.fillText(it.t, x0 + 64, yl, 820); c.restore(); yl += 62; }
  }
  c.fillStyle = K.txt; c.font = `700 40px ${DM2}`; c.fillText(K.provoca, W/2, 1830, 980);
  return cv.toDataURL('image/png');
}
function paraBlob(url){
  const [cab, b64] = url.split(','), bin = atob(b64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], {type: cab.match(/:(.*?);/)[1]});
}
let nCard = 0;
/* ---------- WhatsApp: imagem + convite ---------- */
const LINK = 'https://retrozap.com.br';
// link com origem: mostra de onde veio cada visita (GA4) e personaliza a chegada de quem recebeu
const linkDe = de => `retrozap.com.br/?de=${de}${state.modo === 'casal' ? '&m=casal' : ''}`;
function convite(tipo, x){
  const c = state.modo === 'casal';
  const levou = x?.empate ? 'levaram' : 'levou';
  if (tipo === 'premio') return c ? `${x.winner.name} ${levou} "${x.n}" na nossa retrospectiva 💘😂 Façam a de vocês, é grátis e as mensagens não saem do celular: ${linkDe('trofeu')}`
    : `Saiu o resultado no nosso grupo: ${x.winner.name} ${levou} "${x.n}" 🏆😂 Descubra quem leva cada prêmio no SEU grupo, de graça e sem as mensagens saírem do celular: ${linkDe('trofeu')}`;
  if (tipo === 'spoiler') return `👀 SPOILER! Fiz a retrospectiva do nosso grupo e esses são os ${x} troféus em disputa. Quem leva cada um? Mandem os palpites que daqui a pouco eu revelo! Faça a do seu grupo, é grátis: ${linkDe('spoiler')}`;
  if (tipo === 'video') return c ? `A nossa retrospectiva 💘 Façam a de vocês, é grátis: ${linkDe('video')}` : `A retrospectiva do nosso grupo 🏆 Faça a do seu, é grátis: ${linkDe('video')}`;
  if (tipo === 'amigos') return `Fiz a retrospectiva do meu grupo no Retrozap! Faz a do seu: quem é o tagarela, quem é o fantasma, qual é a vibe do grupo. É grátis e rápido: ${linkDe('convite')}`;
  return c ? `A nossa retrospectiva em números 💘 Façam a de vocês, é grátis: ${linkDe('resumo')}` : `Esse é o resumo do nosso grupo 😂🏆 Descubra a história do SEU grupo no Retrozap. É grátis: ${linkDe('resumo')}`;
}
// Celular: abre a lista de apps com a imagem + o convite (escolhe WhatsApp, Instagram...).
// Computador: copia a imagem e abre o WhatsApp com o convite escrito; é só escolher a conversa e colar.
async function mandarWhats(blob, nome, texto, msg, semNada){
  const f = new File([blob], nome, {type:'image/png'});
  let pode = false; try { pode = !!navigator.canShare?.({files:[f]}); } catch {}
  if (pode){
    try { await navigator.share({files:[f], text:texto}); evento('card_compartilhado'); return 'ok'; }
    catch (e){ if (e?.name === 'AbortError') return 'cancelado'; }
  }
  if (semNada) return semNada();
  let copiou = false;
  try { await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]); copiou = true; } catch {}
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'); evento('card_whatsapp_web');
  if (msg) msg.textContent = copiou ? 'Abrimos o WhatsApp com o convite escrito. Escolha a conversa e cole a imagem (Ctrl+V ou Cmd+V).' : 'Abrimos o WhatsApp com o convite escrito. Salve a imagem e anexe na conversa.';
  return 'computador';
}
// Passo 2 depois de mandar uma imagem: o link vai à parte. O Stories descarta o texto que acompanha a imagem e muitos apps
// cortam esse texto; sem link, quem vê o card não tem onde tocar. "Mandar o link" abre o WhatsApp com o convite (com ?de=)
// e "Copiar link" serve para o sticker de link do Stories. Nada da conversa vai no link.
const urlConvite = texto => { const m = String(texto || '').match(/retrozap\.com\.br\/\?de=[a-z]+(?:&m=casal)?/); return m ? 'https://' + m[0] : LINK; };
function passoLinkHTML(texto){
  const url = urlConvite(texto), casal = state.modo === 'casal';
  return `<div class="passo-link" role="group" aria-labelledby="plT">
    <p class="pl-ok"><span aria-hidden="true">✅</span> ${casal ? 'Card pronto!' : 'Card enviado!'}</p>
    <p id="plT"><span class="pl-n" aria-hidden="true">2</span><b>Agora mande o link.</b> No Stories, e em muitos celulares, o texto não vai junto com a imagem: sem link, quem vê não tem onde tocar.</p>
    <a class="btn btn-wa" id="plWa" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener"><i class="ic-wa" aria-hidden="true"></i>${casal ? 'Mandar o link no WhatsApp' : 'Mandar o link no grupo'}</a>
    <button type="button" class="btn btn-ghost" id="plCopia"><span aria-hidden="true">🔗</span> Copiar link (sticker do Stories)</button>
    <p class="pl-url" id="plMsg" role="status">${esc(url.replace('https://', ''))}</p>
  </div>`;
}
function ligaPassoLink(raiz, texto){
  const url = urlConvite(texto), de = (url.match(/de=([a-z]+)/) || [])[1], msg = raiz.querySelector('#plMsg');
  raiz.querySelector('#plWa')?.addEventListener('click', () => { try { if (typeof evento === 'function') evento('link_mandado', {origem: de}); } catch {} });
  raiz.querySelector('#plCopia')?.addEventListener('click', async () => {
    let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch {}
    if (!ok) try { const t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch {}
    msg.textContent = ok ? 'Link copiado! No Stories, toque no ícone de sticker, escolha "Link" e cole.' : `Copie o link: ${url.replace('https://', '')}`;
    try { if (typeof evento === 'function') evento('link_copiado', {origem: de}); } catch {}
  });
}
// compartilhou direto pelo celular (sem a janela do card): oferece o passo 2 uma vez por retrospectiva
function oferecerLink(texto){
  if (state.linkOferecido || document.querySelector('body > .patro')) return; state.linkOferecido = true;
  const antes = document.activeElement, m = document.createElement('div');
  m.className = 'patro'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'plT');
  m.innerHTML = `<div class="patro-box lemb">${passoLinkHTML(texto)}<button type="button" class="btn btn-ghost" id="plFecha">Agora não</button></div>`;
  const fecha = () => { m.remove(); try { antes?.focus(); } catch {} };
  document.body.appendChild(m); ligaPassoLink(m, texto);
  m.querySelector('#plFecha').onclick = fecha;
  m.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  m.addEventListener('click', e => { if (e.target === m) fecha(); });
}
async function openCard(fazer, texto = convite('resumo'), alt = 'Card para compartilhar no grupo'){
  evento('card_gerado');
  await prontoArte(); // desenha só depois das fontes carregarem
  const url = typeof fazer === 'function' ? fazer() : fazer, blob = paraBlob(url), nome = `retrozap-card-${++nCard}.png`;
  let celular = false;
  try { celular = !!navigator.canShare?.({files:[new File([blob], nome, {type:'image/png'})]}); } catch {}
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','Card para compartilhar'); m.setAttribute('aria-modal','true');
  const antes = document.activeElement;
  m.innerHTML = `<img src="${url}" alt="${esc(alt)}">
    <div class="btn-row" style="width:min(86vw,420px)">
      ${celular ? '<button class="btn btn-main" id="sh">📤 Salvar ou compartilhar</button>' : '<button class="btn btn-main" id="dl">⬇️ Baixar imagem</button><button class="btn btn-ghost" id="cp">📋 Copiar imagem</button>'}
      <button class="btn btn-ghost" id="cl">Fechar</button>
    </div>
    <p id="msg">${celular ? 'Salve na galeria ou mande direto no WhatsApp, Instagram...' : 'Baixe a imagem ou copie e cole no WhatsApp Web (Ctrl+V ou Cmd+V).'}</p>`;
  document.body.appendChild(m);
  const msg = m.querySelector('#msg');
  const fecha = () => { m.remove(); try { antes?.focus(); } catch {} };
  m.querySelector('#cl').onclick = fecha;
  m.addEventListener('keydown', e => {
    if (e.key === 'Escape') return fecha();
    if (e.key !== 'Tab') return;
    const bs = [...m.querySelectorAll('button:not([hidden]),a[href]')], i = bs.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0){ e.preventDefault(); bs[bs.length-1].focus(); }
    else if (!e.shiftKey && i === bs.length - 1){ e.preventDefault(); bs[0].focus(); }
  });
  (m.querySelector('#sh') || m.querySelector('#dl')).focus();
  // depois de mandar (ou salvar) o card: passo 2, mandar o link
  const passo2 = () => {
    if (m.querySelector('.passo-link') || !m.isConnected) return;
    m.classList.add('com-link'); m.querySelector('.btn-row').insertAdjacentHTML('beforebegin', passoLinkHTML(texto)); ligaPassoLink(m, texto);
    const sh = m.querySelector('#sh'); if (sh) sh.textContent = '📤 Mandar o card de novo';
    msg.hidden = true; m.querySelector('#plT')?.setAttribute('tabindex', '-1'); m.querySelector('#plT')?.focus({preventScroll: true}); m.scrollTop = 0;
  };
  m.querySelector('#sh')?.addEventListener('click', async () => {
    const r = await compartilhaArquivo(blob, nome, texto);
    if (r === 'ok' || r === 'baixou'){ msg.textContent = 'Pronto! 🏆'; passo2(); }
  });
  if (m.querySelector('#dl')) m.querySelector('#dl').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    evento('card_salvo'); msg.textContent = 'Imagem salva! Agora é só mandar no grupo. 🏆'; passo2();
  };
  if (m.querySelector('#cp')) m.querySelector('#cp').onclick = async () => {
    try { await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]); msg.textContent = 'Imagem copiada! Cole no WhatsApp com Ctrl+V (ou Cmd+V).'; evento('card_copiado'); passo2(); }
    catch { msg.textContent = 'Seu navegador não deixou copiar a imagem. Clique com o botão direito nela e escolha "Copiar imagem".'; }
  };
}

/* ---------- confete ---------- */
function confetti(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#confetti'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const casal = state.modo === 'casal', cols = casal ? ['#E8336D','#FF8FB1','#FFC2D4','#C2185B','#FFFFFF'] : ['#FFC23C','#FF4F8B','#FF7A59','#2EC4F1','#FFF4E0'];
  const ps = Array.from({length:120}, () => ({x:innerWidth/2, y:innerHeight*.35, vx:(Math.random()-.5)*14, vy:-Math.random()*14-4, r:Math.random()*6, c:cols[Math.random()*5|0], s:Math.random()*.3}));
  let t = 0; (function f(){ c.clearRect(0,0,cv.width,cv.height);
    for (const p of ps){ p.x += p.vx; p.y += p.vy; p.vy += .45; p.r += p.s; c.save(); c.translate(p.x,p.y); c.rotate(p.r); c.fillStyle = p.c; if (casal){ c.font = '16px serif'; c.fillText('❤', -6, 6); } else c.fillRect(-5,-3,10,6); c.restore(); }
    if (++t < 110) requestAnimationFrame(f); else c.clearRect(0,0,cv.width,cv.height); })();
}

/* ---------- casal de exemplo (inventado, nomes neutros) ---------- */
function demoCasal(){
  let s = 11; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647;
  const P = [
    {n:'Dani', w:52, h:[7,23], m:['figurinha omitida','figurinha omitida','imagem ocultada'], t:['bom dia amor ☀️','te amo ❤️','chegou bem?','saudade de vc 🥰','kkkkkk','to com fome','oq vamos jantar hoje?','amorzinho 😘','vc viu isso?','desculpa, tava em reunião','pizza ou japa?','to saindo agora','te amo muito 💕','que dia longo','me liga quando puder']},
    {n:'Cris', w:48, h:[8,1], m:['áudio omitido','áudio omitido','imagem ocultada'], t:['bom diaaa','te amo também ❤️','kkkk','to morrendo de fome','japa!!','meu bem 💕','haha','saudades','desculpa a demora','vamos no cinema sábado?','chegando em 10 min','dorme bem 😘','to com saudade','olha que lindo','amo vc']}
  ];
  const pad = n => String(n).padStart(2,'0'), base = new Date(2024,8,1).getTime(), dias = 770, out = [];
  let ult = null;
  for (let i = 0; i < 9000; i++){
    const day = Math.floor(rnd()*dias), q = rnd() < (ult === 'Dani' ? .55 : .45) ? P[1] : P[0]; ult = q.n;
    let h = q.h[0] + Math.floor(rnd()*(((q.h[1] + 24 - q.h[0]) % 24) + 1)); h %= 24;
    const t = new Date(base + day*864e5); t.setHours(h, Math.floor(rnd()*60));
    const body = rnd() < .14 ? q.m[Math.floor(rnd()*q.m.length)] : q.t[Math.floor(rnd()*q.t.length)];
    out.push({t, line:`${pad(t.getDate())}/${pad(t.getMonth()+1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())} - ${q.n}: ${body}`});
  }
  // um dia especial em 2026: aniversário de namoro
  const festa = ['FELIZ 1 ANO, AMOR!!! 💕','Feliz aniversário de namoro!! ❤️','Te amo muito 🥰','<Mídia oculta>','Olha essa foto nossa','kkkkkk que vergonha','Melhor ano da minha vida','Jantar hoje à noite?','Já reservei!!','💕💕💕'];
  for (let i = 0; i < 60; i++){ const t = new Date(2026,5,12,8 + Math.floor(i/5), (i*7) % 60), nome = i % 2 ? 'Cris' : 'Dani';
    out.push({t, line:`${pad(t.getDate())}/${pad(t.getMonth()+1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())} - ${nome}: ${festa[i % festa.length]}`}); }
  out.sort((a,b) => a.t - b.t);
  return '01/09/2024 08:00 - As mensagens e as ligações são protegidas com a criptografia de ponta a ponta.\n' + out.map(o => o.line).join('\n');
}
/* ---------- grupo de exemplo (inventado) ---------- */
function demoChat(){
  let s = 7; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647;
  const P = [
    {n:'Pedrão',w:30,h:[9,23],t:['porra, que jogo ontem','bora hoje no bar?','quem vai sábado?','caralho kkkk','vamos marcar o churras','cês viram isso? https://youtu.be/abc','absurdo isso aí','pqp kkkkkk','bom dia seus vagabundos ☀️','foda demais 🔥','seja bem-vindo, Tiago!']},
    {n:'Lu',w:22,h:[8,22],t:['kkkkkkkkk','hahahaha morri','kkkk socorro','amo vcs 💖','chegou bem?','parabéns!!! 🎂🎉','kkkkk não acredito','bom dia grupo ☀️','amo vcs 💖','vendo bicicleta aro 29, alguém quer?','desapego: sofá em ótimo estado']},
    {n:'Caio',w:18,h:[10,20],m:['figurinha omitida','figurinha omitida','imagem ocultada'],t:['ok','blz','👍','pode deixar','tá feito','call às 15h?','reunião amanhã?','alguém indica um eletricista?','recomendo o João, contato dele: 9999-0000']},
    {n:'Bia',w:14,h:[7,21],m:['áudio omitido','áudio omitido','imagem ocultada','vídeo omitido'],t:['gente, deixa eu contar uma coisa que aconteceu hoje no trabalho porque vocês não vão acreditar, foi surreal do começo ao fim','bom dia ☀️','cuidado na estrada hein','juízo vocês','parabéns, amor! 🎂','atenção: amanhã tem manutenção na caixa d’água','lembrete: reunião de condomínio quinta']},
    {n:'Juninho',w:12,h:[0,4],t:['alguém acordado?','não consigo dormir','kkkk','que fome 🍕','Esta mensagem foi apagada','vamos marcar o futebol?','alguém acordado?','que barulho de obra é esse??']},
    {n:'Tiago',w:3,h:[10,22],max:440,t:['e aí galera','bora!','kkkk','valeu pessoal']},
    {n:'Rafa',w:4,h:[12,19],t:['foi mal galera, não vou conseguir','fica pra próxima','não vai dar hoje','amo vcs','alguém viu uma chave perdida no hall?','obrigado gente!']}
  ];
  const tw = P.reduce((x,p)=>x+p.w,0), pad = n => String(n).padStart(2,'0'), base = new Date(2024,0,1).getTime(), out = [];
  for (let i=0;i<2600;i++){
    let r = rnd()*tw, p = P[0]; for (const q of P){ if ((r -= q.w) < 0){ p = q; break; } }
    const day = Math.floor(rnd()*(p.max || 1013)), h = p.h[0] + Math.floor(rnd()*(p.h[1]-p.h[0]+1));
    const t = new Date(base + day*864e5); t.setHours(h, Math.floor(rnd()*60));
    const body = p.m && rnd() < .35 ? p.m[Math.floor(rnd()*p.m.length)] : p.t[Math.floor(rnd()*p.t.length)];
    const nome = p.n === 'Rafa' && day < 520 ? '+55 11 98877-1234' : p.n;
    out.push({t, line:`${pad(t.getDate())}/${pad(t.getMonth()+1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())} - ${nome}: ${body}`});
  }
  // um dia de festa em 2026 para o "momento mais marcante" aparecer no exemplo
  { const festa = ['PARABÉNS PEDRÃO!!! 🎂🎉','Parabéns meu amigo!! 🥳','kkkkkk o bolo caiu','Feliz aniversário!! Muitos anos de vida 🎉','Manda foto do bolo','<Mídia oculta>','kkkkkkkk não acredito','Parabéns!!! 🎂','Que dia hein','Bora comemorar hoje!','<Mídia oculta>','Felicidades, Pedrão!! 🥂'];
    const quem = ['Lu','Caio','Bia','Rafa','Juninho','Pedrão'];
    for (let i = 0; i < 70; i++){ const t = new Date(2026,2,14,9 + Math.floor(i/6), (i*7) % 60); const nome = quem[i % quem.length], body = festa[i % festa.length];
      out.push({t, line:`${pad(t.getDate())}/${pad(t.getMonth()+1)}/${t.getFullYear()} ${pad(t.getHours())}:${pad(t.getMinutes())} - ${nome}: ${body}`}); } }
  out.push({t:new Date(2025,2,16,10,0), line:'16/03/2025 10:00 - Tiago saiu'});
  out.push({t:new Date(2025,5,4,9,0), line:'04/06/2025 09:00 - Rafa mudou para um novo número. Toque para enviar uma mensagem ou adicionar o novo número.'});
  out.sort((a,b) => a.t-b.t);
  return '01/01/2024 08:00 - As mensagens e as ligações são protegidas com a criptografia de ponta a ponta.\n' + out.map(o=>o.line).join('\n');
}

// a barra fixa de botões (Revelar / Pular) sobe acima do aviso de cookies e do anúncio âncora do Google, para nunca ficar coberta
function ajustaAcao(){
  let h = 0;
  const ck = document.querySelector('.cookies'); if (ck && ck.isConnected) h = Math.max(h, ck.getBoundingClientRect().height);
  // o fim da página também ganha espaço para o último botão nunca ficar embaixo do aviso de cookies
  const pb = ck && ck.isConnected ? Math.round(ck.getBoundingClientRect().height + 24) + 'px' : ''; if (document.body.style.paddingBottom !== pb) document.body.style.paddingBottom = pb;
  for (const el of document.querySelectorAll('ins.adsbygoogle, .adsbygoogle-noablate')){
    if (el.closest('.screen')) continue; const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if (r.height > 10 && r.top > innerHeight/2 && r.top < innerHeight) h = Math.max(h, innerHeight - r.top);
  }
  const v = Math.round(h) + 'px'; if (document.documentElement.style.getPropertyValue('--acao-base') !== v) document.documentElement.style.setProperty('--acao-base', v);
}
setInterval(ajustaAcao, 800); addEventListener('resize', ajustaAcao); document.addEventListener('click', () => setTimeout(ajustaAcao, 50), true);
$('#home').onclick = inicio;
const TELA_SALVA = (() => { try { return sessionStorage.getItem('rz_tela'); } catch { return null; } })();
const VOLTA_CARTAO = (() => { try { const q = new URLSearchParams(location.search); return q.get('cartao') === 'ok' ? (q.get('ref') || lsGet('rz_cartao_ref')) : null; } catch { return null; } })();
$('#voltar').onclick = () => voltar();
setModo('amigos');
if (location.pathname !== '/') history.replaceState({}, '', '/');
inicio(); avisoCookies();
retomar(TELA_SALVA);
if (!TELAS_RETOMA.test(TELA_SALVA || '')) v2Restaura();
if (VOLTA_CARTAO) confereCartao(VOLTA_CARTAO);
// prévia: alternar o plano para ver como fica grátis x premium
function marcaPlano(){ document.querySelectorAll('#planoTeste button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.plano === state.planoTeste))); }
if (AMBIENTE_TESTE){
  const t = document.createElement('div'); t.id = 'planoTeste'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Versão de teste: plano');
  t.innerHTML = '<span>🧪 Teste</span><button type="button" data-plano="gratis">Grátis</button><button type="button" data-plano="premium">Premium</button>';
  document.body.appendChild(t); marcaPlano();
  t.querySelectorAll('button').forEach(b => b.onclick = () => { state.planoTeste = b.dataset.plano; marcaPlano(); const topo = PILHA[PILHA.length-1]; if (topo) topo.f(); });
}
