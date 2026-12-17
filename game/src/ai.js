// The Warden's brain: it telegraphs one intent per turn so the player can
// read and counter it. It guards when hurt, poisons early, heals when low,
// and hits harder as the duel drags on.
export function chooseIntent(match, duel) {
  const rng = match.rng;
  const w = duel.warden;
  const scale = Math.min(10, Math.floor(duel.turn / 2));
  const roll = rng();
  if (w.hp <= 12 && roll < 0.45) return { kind: 'heal', amount: 7, label: 'Mending 7 HP' };
  if (duel.player.poison === 0 && duel.turn <= 4 && roll < 0.3) {
    return { kind: 'poison', amount: 3, label: 'Poisoning you (3)' };
  }
  if (w.hp <= 22 && roll < 0.35) return { kind: 'guard', amount: 10 + scale, label: `Guarding ${10 + scale}` };
  if (roll < 0.18) return { kind: 'guard', amount: 8 + scale, label: `Guarding ${8 + scale}` };
  const amount = 8 + Math.floor(rng() * 5) + scale;
  return { kind: 'attack', amount, label: `Striking for ${amount}` };
}
