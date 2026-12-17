// DOM rendering for Ember Duels: title screen, the duel table (Warden hand
// backs on top, your hand fanned below), and win/loss screens.
import { SUITS } from './cards.js';

const $ = sel => document.querySelector(sel);

function hpBar(side, label) {
  const pct = Math.max(0, (side.hp / side.maxHp) * 100);
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span>${label} ${side.hp} / ${side.maxHp} HP</span></div>
    <div class="badges">
      ${side.block ? `<span class="badge block">🛡 ${side.block} block</span>` : ''}
      ${side.poison ? `<span class="badge poison">◆ poison ${side.poison}</span>` : ''}
    </div>`;
}

function cardHtml(card, playable, index) {
  const suit = SUITS[card.suit];
  return `<button class="card ${playable ? 'playable' : 'dim'}" data-uid="${card.uid}"
    style="--suit:${suit.color}; transform: rotate(${(index - 2) * 3}deg) translateY(${Math.abs(index - 2) * 6}px)">
    <span class="cost">${card.cost}</span>
    <span class="glyph">${suit.glyph}</span>
    <span class="cname">${card.name}</span>
    <span class="ctext">${card.text}</span>
    <span class="csuit">${suit.name}</span>
  </button>`;
}

export function render(match, duel, handlers) {
  const root = $('#app');
  if (match.screen === 'title') {
    root.innerHTML = `<div class="screen title-screen">
      <div class="title-suits"><span style="color:#e4572e">▲</span><span style="color:#2e86e4">●</span><span style="color:#3fae5a">◆</span><span style="color:#e8b93c">★</span></div>
      <h1>EMBER DUELS</h1>
      <p class="tagline">A card duel against the Warden. Read its intent, spend 3 energy a turn,
      combine ember, tide, thorn and star — win 2 duels to take the match.</p>
      <button class="big-btn" id="startBtn">▶ Start Match</button>
      <p class="keys">Mouse: click a card to play it · Space / Enter: end turn · 1–7: play card by position</p>
    </div>`;
    $('#startBtn').onclick = handlers.start;
    return;
  }
  if (match.screen === 'won' || match.screen === 'lost') {
    const won = match.screen === 'won';
    root.innerHTML = `<div class="screen end-screen ${won ? 'won' : 'lost'}">
      <div class="end-glyph">${won ? '★' : '◆'}</div>
      <h1>${won ? 'VICTORY!' : 'DEFEAT'}</h1>
      <p class="tagline">${won ? 'The Warden crumbles into cinders. The ember crown is yours.'
        : 'The Warden stands over the ashes. Shuffle up and try again.'}</p>
      <p class="score-line">Duels won ${match.wins} — ${match.losses} lost</p>
      <button class="big-btn" id="againBtn">↻ Play Again</button>
    </div>`;
    $('#againBtn').onclick = handlers.start;
    return;
  }
  const p = duel.player, w = duel.warden;
  const backs = Array.from({ length: 5 }, (_, i) =>
    `<div class="card-back" style="transform: rotate(${(i - 2) * 4}deg)"></div>`).join('');
  const floaters = duel.floaters.map(f =>
    `<div class="floater ${f.kind} ${f.side}">${f.text}</div>`).join('');
  root.innerHTML = `<div class="table">
    <header class="topbar">
      <span class="logo">▲ EMBER DUELS</span>
      <span class="match-score">Duel ${match.duel} · You ${match.wins} — ${match.losses} Warden · Turn ${duel.turn}</span>
      <span class="piles">Deck ${duel.deck.length} · Discard ${duel.discard.length}</span>
    </header>
    <section class="warden-zone">
      <div class="avatar warden-avatar">♞</div>
      <div class="side-info">
        <div class="side-name">THE WARDEN</div>
        ${hpBar(w, 'Warden')}
        <div class="intent">Intent: <b>${duel.intent ? duel.intent.label : '…'}</b></div>
      </div>
      <div class="backs">${backs}</div>
    </section>
    <section class="mid-zone">
      ${duel.lastPlayed ? `<div class="last-played">Last played: <b style="color:${SUITS[duel.lastPlayed.suit].color}">${SUITS[duel.lastPlayed.suit].glyph} ${duel.lastPlayed.name}</b></div>` : '<div class="last-played">Play a card, or end your turn.</div>'}
      <div class="log">${match.log.slice(0, 3).map(l => `<div>${l}</div>`).join('')}</div>
      ${floaters}
    </section>
    <section class="player-zone">
      <div class="side-info">
        <div class="side-name">YOU</div>
        ${hpBar(p, 'You')}
        <div class="energy">${'◆'.repeat(p.energy)}${'◇'.repeat(Math.max(0, 3 - p.energy))} ${p.energy} energy</div>
      </div>
      <div class="hand">${duel.hand.map((c, i) => cardHtml(c, c.cost <= p.energy && duel.phase === 'player', i)).join('')}</div>
      <button class="big-btn end-btn" id="endBtn" ${duel.phase !== 'player' ? 'disabled' : ''}>End Turn ⏎</button>
    </section>
  </div>`;
  root.querySelectorAll('.card').forEach(el => {
    el.onclick = () => handlers.play(Number(el.dataset.uid));
  });
  const end = $('#endBtn');
  if (end) end.onclick = handlers.endTurn;
}
