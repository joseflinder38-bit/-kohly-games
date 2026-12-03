/* KohlyGames card kit: colourful decks, card elements, shared coin wallet and the skin shop.
   Used by solitaer.html, durak.html and poker.html. Everything lives on window.KC. */
(() => {
  const RANKS = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'B', 12: 'D', 13: 'K', 14: 'A' };
  const SUITS = ['♠︎', '♥︎', '♦︎', '♣︎'];   // spades, hearts, diamonds, clubs (text style, never emoji)
  const SUIT_NAMES = ['Pik', 'Herz', 'Karo', 'Kreuz'];

  // face: card front, ink: rank colour on court cards, s: suit colours [spades, hearts, diamonds, clubs], back: card back
  const SKINS = [
    { id: 'neon', name: 'Neon', price: 0, face: 'linear-gradient(160deg,#1d2050,#10122e)', edge: '#3a3f86', ink: '#ffffff', s: ['#b48cff', '#ff4f9a', '#ffb02e', '#2ff3ff'],
      back: 'repeating-linear-gradient(45deg,rgba(255,255,255,.12) 0 6px,transparent 6px 14px),linear-gradient(135deg,#ff2fa0,#5a2fd0)', emb: '#fff' },
    { id: 'bunt', name: 'Bunt', price: 0, face: '#fffaf0', edge: '#d9d2c0', ink: '#1b2440', s: ['#1b2440', '#e8434b', '#2f7fd0', '#2a9d4b'],
      back: 'radial-gradient(circle at 50% 50%,rgba(255,255,255,.25) 0 18%,transparent 19%) 0 0/22px 22px,linear-gradient(135deg,#2f7fd0,#1b4fa0)', emb: '#ffc531' },
    { id: 'sunset', name: 'Abendrot', price: 150, face: 'linear-gradient(180deg,#fff6e0,#ffd9c2)', edge: '#f0b48c', ink: '#5a1f4a', s: ['#5a1f8a', '#e83a5a', '#ff7a1a', '#138a8a'],
      back: 'repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 4px,transparent 4px 12px),linear-gradient(180deg,#ffb347,#ff4f6e 60%,#7a2f8a)', emb: '#fff3c4' },
    { id: 'ozean', name: 'Ozean', price: 250, face: 'linear-gradient(180deg,#f2fbff,#d6f1ff)', edge: '#9fd4ec', ink: '#0b3d5c', s: ['#0b3d5c', '#ff5a6e', '#ff9a2e', '#0aa58a'],
      back: 'radial-gradient(circle at 50% 120%,transparent 40%,rgba(255,255,255,.22) 41% 47%,transparent 48%) 0 0/26px 14px,linear-gradient(180deg,#22c1d6,#0b5fa5)', emb: '#e9fbff' },
    { id: 'candy', name: 'Bonbon', price: 400, face: '#fff2fa', edge: '#f5bfdc', ink: '#8a2a6a', s: ['#7a3ad0', '#ff3f8f', '#ff8a2e', '#18b48a'],
      back: 'repeating-linear-gradient(135deg,#ff8fc8 0 10px,#fff 10px 14px,#7ae8c8 14px 24px,#fff 24px 28px)', emb: '#ff3f8f' },
    { id: 'galaxie', name: 'Galaxie', price: 600, face: 'radial-gradient(circle at 30% 20%,#2a2a6a,#0b0b24 70%)', edge: '#4a4a9a', ink: '#f4f0ff', s: ['#c7b2ff', '#ff6ab4', '#ffd36b', '#6af0ff'],
      back: 'radial-gradient(circle,#fff 0 1px,transparent 1.5px) 0 0/17px 19px,radial-gradient(circle,#fff 0 1px,transparent 1.5px) 8px 9px/23px 21px,radial-gradient(circle at 30% 30%,#7a3ad0,#1a0b4a 70%)', emb: '#ffd36b' },
    { id: 'gold', name: 'Kohly Gold', price: 1000, face: 'linear-gradient(160deg,#26262c,#141418)', edge: '#c9a23a', ink: '#ffd76b', s: ['#ffd76b', '#ff6a6a', '#ffb347', '#7ae8a8'],
      back: 'radial-gradient(circle at 50% 50%,#c9a23a 0 2px,transparent 2.5px) 0 0/14px 14px,linear-gradient(135deg,#1b1b1f,#33302a)', emb: '#ffd76b' },
    { id: 'regenbogen', name: 'Regenbogen', price: 1500, face: '#ffffff', edge: '#d0c8ff', ink: '#3a1f8a', s: ['#3a1f8a', '#ff2f6e', '#ff9a00', '#00a86b'],
      back: 'conic-gradient(from 0deg,#ff2f6e,#ff9a00,#ffe14a,#3ddc84,#2fb4ff,#8a5cff,#ff2f6e)', emb: '#fff' },
  ];

  const KEY = 'kohly-karten-v1';
  const load = () => { try { return Object.assign({ coins: 100, owned: ['neon', 'bunt'], skin: 'neon' }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { coins: 100, owned: ['neon', 'bunt'], skin: 'neon' }; } };
  let W = load();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(W)); } catch (e) {} };
  const listeners = [];

  const style = document.createElement('style');
  style.textContent = `
  .kc-card { position: absolute; width: var(--cw, 64px); height: calc(var(--cw, 64px) * 1.4); border-radius: calc(var(--cw, 64px) * .1); box-sizing: border-box;
    box-shadow: 0 2px 6px rgba(0,0,0,.35); user-select: none; -webkit-user-select: none; touch-action: none; }
  .kc-card.anim { transition: left .22s ease, top .22s ease, transform .22s ease; }
  .kc-face, .kc-back { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
  .kc-face { background: var(--kc-face); border: 1.5px solid var(--kc-edge); }
  .kc-back { background: var(--kc-back); border: 2px solid rgba(255,255,255,.75); display: none; }
  .kc-card.down .kc-face { display: none; } .kc-card.down .kc-back { display: grid; place-items: center; }
  .kc-emb { width: 42%; aspect-ratio: 1 / 1.1; background: var(--kc-emb); clip-path: polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); opacity: .9; }
  .kc-c { position: absolute; display: grid; justify-items: center; line-height: .9; font-family: "Lilita One", "Arial Rounded MT Bold", sans-serif; }
  .kc-c b { font-weight: 400; font-size: calc(var(--cw, 64px) * .3); letter-spacing: -.04em; }
  .kc-c i { font-style: normal; font-size: calc(var(--cw, 64px) * .25); font-family: "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", sans-serif; }
  .kc-c.tl { left: 6%; top: 4%; } .kc-c.br { right: 6%; bottom: 4%; transform: rotate(180deg); }
  .kc-mid { position: absolute; left: 50%; top: 54%; transform: translate(-50%, -50%); font-size: calc(var(--cw, 64px) * .62); line-height: 1;
    font-family: "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", sans-serif; }
  .kc-court { position: absolute; left: 50%; top: 56%; transform: translate(-50%, -50%); display: grid; justify-items: center; }
  .kc-court u { display: block; width: calc(var(--cw, 64px) * .34); height: calc(var(--cw, 64px) * .14); background: var(--kc-ink);
    clip-path: polygon(0 100%,0 20%,22% 60%,50% 0,78% 60%,100% 20%,100% 100%); margin-bottom: 2px; }
  .kc-court b { font: 400 calc(var(--cw, 64px) * .46)/1 "Lilita One", "Arial Rounded MT Bold", sans-serif; color: var(--kc-ink); }
  .kc-card.sel { outline: 3px solid #ffe14a; outline-offset: 1px; }
  .kc-card.hint { box-shadow: 0 0 0 3px #3dff9e, 0 2px 8px rgba(0,0,0,.4); }
  .kc-card.shake { animation: kcShake .25s; }
  @keyframes kcShake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
  .kc-shop { position: fixed; inset: 0; z-index: 50; background: rgba(8,10,30,.75); display: grid; place-items: center; padding: 16px; overflow-y: auto; touch-action: pan-y; }
  .kc-shop .box { background: #fffaf0; color: #1b2440; border: 3px solid #1b2440; border-radius: 20px; padding: 16px; width: min(420px, 100%); display: grid; gap: 12px; font-family: "Nunito Sans", "Segoe UI", sans-serif; }
  .kc-shop h2 { margin: 0; font: 400 26px "Lilita One", sans-serif; text-align: center; }
  .kc-shop .coins { text-align: center; font-weight: 800; }
  .kc-shop .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .kc-shop .sk { border: 2px solid #e2e6f0; border-radius: 14px; padding: 8px; display: grid; gap: 6px; justify-items: center; background: #fff; cursor: pointer; font: 800 13px "Nunito Sans", sans-serif; color: #1b2440; }
  .kc-shop .sk.on { border-color: #1b2440; background: #fff3c4; }
  .kc-shop .sk.lock { opacity: .85; }
  .kc-shop .pv { position: relative; width: 112px; height: 76px; }
  .kc-shop .pv .kc-card { --cw: 50px; }
  .kc-shop .close { font: 400 20px "Lilita One", sans-serif; border: 3px solid #1b2440; border-radius: 14px; padding: 10px; background: #ffc531; cursor: pointer; color: #1b2440; }
  `;
  document.head.appendChild(style);

  function apply() {
    const s = SKINS.find(k => k.id === W.skin) || SKINS[0], r = document.documentElement.style;
    r.setProperty('--kc-face', s.face); r.setProperty('--kc-edge', s.edge); r.setProperty('--kc-ink', s.ink);
    r.setProperty('--kc-back', s.back); r.setProperty('--kc-emb', s.emb);
    s.s.forEach((c, i) => r.setProperty('--kc-s' + i, c));
  }

  // card = { r: 2..14, s: 0..3, up: bool }
  function cardEl(card, skin) {
    const el = document.createElement('div');
    el.className = 'kc-card' + (card.up === false ? ' down' : '');
    if (card.j) {   // joker: star instead of rank and suit
      const jc = `var(--kc-s${card.r === 16 ? 1 : 0})`;
      el.innerHTML = `<div class="kc-face"><span class="kc-c tl" style="color:${jc}"><b>J</b><i>★</i></span><span class="kc-mid" style="color:${jc}">★</span><span class="kc-c br" style="color:${jc}"><b>J</b><i>★</i></span></div><div class="kc-back"><span class="kc-emb"></span></div>`;
      el.setAttribute('aria-label', card.up === false ? 'verdeckte Karte' : (card.r === 16 ? 'Roter Joker' : 'Schwarzer Joker'));
      if (skin) { const s = SKINS.find(k => k.id === skin); el.style.setProperty('--kc-face', s.face); el.style.setProperty('--kc-edge', s.edge); el.style.setProperty('--kc-back', s.back); el.style.setProperty('--kc-emb', s.emb); s.s.forEach((c, i) => el.style.setProperty('--kc-s' + i, c)); }
      return el;
    }
    const suit = SUITS[card.s], col = `var(--kc-s${card.s})`, rk = RANKS[card.r];
    const mid = card.r >= 11 && card.r <= 13 ? `<span class="kc-court"><u></u><b style="color:${col}">${rk}</b></span>` : `<span class="kc-mid" style="color:${col}">${suit}</span>`;
    el.innerHTML = `<div class="kc-face"><span class="kc-c tl" style="color:${col}"><b>${rk}</b><i>${suit}</i></span>${mid}<span class="kc-c br" style="color:${col}"><b>${rk}</b><i>${suit}</i></span></div><div class="kc-back"><span class="kc-emb"></span></div>`;
    el.setAttribute('aria-label', card.up === false ? 'verdeckte Karte' : `${SUIT_NAMES[card.s]} ${({ 11: 'Bube', 12: 'Dame', 13: 'König', 14: 'Ass' })[card.r] || card.r}`);
    if (skin) {   // preview with another skin than the active one
      const s = SKINS.find(k => k.id === skin);
      el.style.setProperty('--kc-face', s.face); el.style.setProperty('--kc-edge', s.edge); el.style.setProperty('--kc-ink', s.ink);
      el.style.setProperty('--kc-back', s.back); el.style.setProperty('--kc-emb', s.emb); s.s.forEach((c, i) => el.style.setProperty('--kc-s' + i, c));
    }
    return el;
  }
  const deck = (min = 2) => { const d = []; for (let s = 0; s < 4; s++) for (let r = min; r <= 14; r++) d.push({ r, s, id: s * 20 + r }); return d; };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function addCoins(n) { W.coins += Math.round(n); persist(); listeners.forEach(f => f(W)); return W.coins; }

  function openShop() {
    const wrap = document.createElement('div'); wrap.className = 'kc-shop';
    const render = () => {
      wrap.innerHTML = `<div class="box" role="dialog" aria-label="Kartendecks"><h2>Kartendecks</h2>
        <div class="coins">Deine Münzen: ${W.coins.toLocaleString('de-DE')}</div>
        <p style="margin:0;font-size:14px;color:#5b6685;text-align:center">Münzen gibt es für Siege in Solitär, Durak, Poker und Schach. Das Deck gilt in allen Kartenspielen.</p>
        <div class="grid"></div><button class="close" type="button">Fertig</button></div>`;
      const g = wrap.querySelector('.grid');
      for (const s of SKINS) {
        const own = W.owned.includes(s.id), b = document.createElement('button');
        b.type = 'button'; b.className = 'sk' + (W.skin === s.id ? ' on' : '') + (own ? '' : ' lock');
        const pv = document.createElement('div'); pv.className = 'pv';
        const f = cardEl({ r: 14, s: 1, up: true }, s.id); f.style.left = '4px'; f.style.top = '2px'; f.style.transform = 'rotate(-8deg)';
        const k = cardEl({ r: 13, s: 0, up: true }, s.id); k.style.left = '34px'; k.style.top = '0';
        const bk = cardEl({ r: 2, s: 0, up: false }, s.id); bk.style.left = '62px'; bk.style.top = '2px'; bk.style.transform = 'rotate(8deg)';
        pv.append(f, k, bk);
        const t = document.createElement('span'); t.textContent = s.name + (own ? (W.skin === s.id ? ' · aktiv' : '') : ` · ${s.price} Münzen`);
        b.append(pv, t);
        b.onclick = () => {
          if (own) W.skin = s.id;
          else if (W.coins >= s.price) { W.coins -= s.price; W.owned.push(s.id); W.skin = s.id; }
          else { b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); return; }
          persist(); apply(); listeners.forEach(fn => fn(W)); render();
        };
        g.append(b);
      }
      wrap.querySelector('.close').onclick = () => wrap.remove();
    };
    render(); document.body.appendChild(wrap);
  }

  apply();
  window.KC = { RANKS, SUITS, SUIT_NAMES, SKINS, cardEl, deck, shuffle, addCoins, openShop, apply,
    get coins() { return W.coins; }, onChange: f => listeners.push(f) };
})();
