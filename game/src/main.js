// Ember Duels entry point: wires state, AI and rendering together, handles
// keyboard play, and supports ?shot=title|play|won|lost for screenshots.
import { newMatch, newDuel, drawCards, playCard, endPlayerTurn } from './state.js';
import { chooseIntent } from './ai.js';
import { render } from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let match = newMatch(seed);
let duel = null;

function startDuel() {
  duel = newDuel(match);
  drawCards(duel, 4);
  duel.intent = chooseIntent(match, duel);
  match.screen = 'duel';
  match.log = [`Duel ${match.duel} begins. The Warden watches you.`];
  draw();
}

function startMatch() {
  match = newMatch(seed + Math.floor(Math.random() * 100000));
  startDuel();
}

function finishDuel(result) {
  if (result === 'won') match.wins += 1; else match.losses += 1;
  if (match.wins >= 2) { match.screen = 'won'; draw(); return; }
  if (match.losses >= 2) { match.screen = 'lost'; draw(); return; }
  match.duel += 1;
  match.log.unshift(result === 'won' ? 'You took the duel!' : 'The Warden took the duel.');
  setTimeout(startDuel, 900);
  draw();
}

const handlers = {
  start: startMatch,
  play(uid) {
    if (!duel || duel.phase !== 'player') return;
    duel.floaters = [];
    if (playCard(match, duel, uid)) {
      if (duel.warden.hp <= 0) { finishDuel('won'); return; }
      draw();
    }
  },
  endTurn() {
    if (!duel || duel.phase !== 'player') return;
    duel.floaters = [];
    const result = endPlayerTurn(match, duel);
    if (result !== 'continue') { finishDuel(result); return; }
    duel.intent = chooseIntent(match, duel);
    draw();
  },
};

function draw() { render(match, duel, handlers); }

document.addEventListener('keydown', e => {
  if (match.screen === 'title' || match.screen === 'won' || match.screen === 'lost') {
    if (e.key === 'Enter' || e.key === ' ') handlers.start();
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handlers.endTurn(); }
  const n = Number(e.key);
  if (n >= 1 && duel && duel.hand[n - 1]) handlers.play(duel.hand[n - 1].uid);
});

// Screenshot staging: ?shot=play shows a mid-duel table with real state,
// ?shot=won / ?shot=lost show the end screens.
const shot = params.get('shot');
if (shot === 'play') {
  match = newMatch(seed);
  duel = newDuel(match);
  drawCards(duel, 4);
  duel.intent = { kind: 'attack', amount: 9, label: 'Striking for 9' };
  duel.warden.hp = 27; duel.warden.poison = 3;
  duel.player.hp = 31; duel.player.block = 8; duel.player.energy = 2;
  duel.turn = 4; match.wins = 1; match.duel = 2;
  match.screen = 'duel';
  match.log = ['You played Thorn Sting.', 'Warden struck for 8.', 'You played Tide Guard.'];
  duel.lastPlayed = duel.hand[0];
} else if (shot === 'won' || shot === 'lost') {
  match.screen = shot;
  match.wins = shot === 'won' ? 2 : 1;
  match.losses = shot === 'won' ? 1 : 2;
}
draw();
