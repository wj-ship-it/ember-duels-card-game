// Game state and turn rules for Ember Duels: a best-of-duels card battler.
// You and the Warden each start at 40 HP. Every turn you gain 3 energy and draw
// up to 5 cards; unspent block expires. Poison ticks at the start of the
// poisoned side's turn, then decays by 1. First to 0 HP loses the duel;
// win 2 duels to take the match.
import { buildDeck } from './cards.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newMatch(seed) {
  return {
    rng: mulberry32(seed),
    screen: 'title',
    wins: 0, losses: 0, duel: 1,
    log: [],
  };
}

export function newDuel(match) {
  const rng = match.rng;
  return {
    player: { hp: 40, maxHp: 40, block: 0, poison: 0, energy: 3 },
    warden: { hp: 60, maxHp: 60, block: 0, poison: 0 },
    deck: buildDeck(rng),
    hand: [], discard: [],
    turn: 1, phase: 'player',
    intent: null, lastPlayed: null, floaters: [],
  };
}

export function drawCards(duel, n) {
  for (let i = 0; i < n; i++) {
    if (duel.deck.length === 0) {
      duel.deck = duel.discard.splice(0);
      for (let k = duel.deck.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [duel.deck[k], duel.deck[j]] = [duel.deck[j], duel.deck[k]];
      }
    }
    if (duel.deck.length) duel.hand.push(duel.deck.pop());
  }
}

function dealDamage(target, amount, duel, side) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  duel.floaters.push({ side, text: through > 0 ? `-${through}` : 'BLOCKED', kind: through > 0 ? 'hurt' : 'block' });
  return through;
}

export function playCard(match, duel, uid) {
  const idx = duel.hand.findIndex(c => c.uid === uid);
  if (idx < 0 || duel.phase !== 'player') return false;
  const card = duel.hand[idx];
  if (card.cost > duel.player.energy) return false;
  duel.player.energy -= card.cost;
  duel.hand.splice(idx, 1);
  duel.discard.push(card);
  duel.lastPlayed = card;
  if (card.dmg) dealDamage(duel.warden, card.dmg, duel, 'warden');
  if (card.block) { duel.player.block += card.block; duel.floaters.push({ side: 'player', text: `+${card.block} BLOCK`, kind: 'block' }); }
  if (card.poison) { duel.warden.poison += card.poison; duel.floaters.push({ side: 'warden', text: `POISON ${duel.warden.poison}`, kind: 'poison' }); }
  if (card.heal) { duel.player.hp = Math.min(duel.player.maxHp, duel.player.hp + card.heal); duel.floaters.push({ side: 'player', text: `+${card.heal} HP`, kind: 'heal' }); }
  if (card.energy) duel.player.energy += card.energy;
  if (card.draw) drawCards(duel, card.draw);
  match.log.unshift(`You played ${card.name}.`);
  return true;
}

export function endPlayerTurn(match, duel) {
  duel.phase = 'warden';
  // Warden poison ticks before it acts.
  if (duel.warden.poison > 0) {
    duel.warden.hp = Math.max(0, duel.warden.hp - duel.warden.poison);
    duel.floaters.push({ side: 'warden', text: `POISON -${duel.warden.poison}`, kind: 'poison' });
    duel.warden.poison = Math.max(0, duel.warden.poison - 1);
  }
  if (duel.warden.hp <= 0) return 'won';
  const intent = duel.intent;
  duel.warden.block = 0;
  if (intent.kind === 'attack') {
    dealDamage(duel.player, intent.amount, duel, 'player');
    match.log.unshift(`Warden struck for ${intent.amount}.`);
  } else if (intent.kind === 'guard') {
    duel.warden.block += intent.amount;
    match.log.unshift(`Warden raised ${intent.amount} block.`);
  } else if (intent.kind === 'poison') {
    duel.player.poison += intent.amount;
    duel.floaters.push({ side: 'player', text: `POISON ${duel.player.poison}`, kind: 'poison' });
    match.log.unshift(`Warden poisoned you (${intent.amount}).`);
  } else if (intent.kind === 'heal') {
    duel.warden.hp = Math.min(duel.warden.maxHp, duel.warden.hp + intent.amount);
    duel.floaters.push({ side: 'warden', text: `+${intent.amount} HP`, kind: 'heal' });
    match.log.unshift(`Warden mended ${intent.amount} HP.`);
  }
  if (duel.player.hp <= 0) return 'lost';
  // New player turn: poison ticks, block expires, energy refills, draw up.
  duel.turn += 1;
  if (duel.player.poison > 0) {
    duel.player.hp = Math.max(0, duel.player.hp - duel.player.poison);
    duel.floaters.push({ side: 'player', text: `POISON -${duel.player.poison}`, kind: 'poison' });
    duel.player.poison = Math.max(0, duel.player.poison - 1);
    if (duel.player.hp <= 0) return 'lost';
  }
  duel.player.block = 0;
  duel.player.energy = 3;
  drawCards(duel, Math.max(0, 4 - duel.hand.length));
  duel.phase = 'player';
  return 'continue';
}
