// Card definitions for Ember Duels. Four suits, told apart by colour and shape:
// ember (triangle, red) attacks, tide (drop, blue) blocks, thorn (diamond, green)
// poisons over time, star (star, gold) draws and heals.
export const SUITS = {
  ember: { glyph: '▲', color: '#e4572e', name: 'Ember' },
  tide: { glyph: '●', color: '#2e86e4', name: 'Tide' },
  thorn: { glyph: '◆', color: '#3fae5a', name: 'Thorn' },
  star: { glyph: '★', color: '#e8b93c', name: 'Star' },
};

export const CARD_TYPES = [
  { id: 'slash', suit: 'ember', cost: 1, name: 'Ember Slash', text: 'Deal 7 damage.', dmg: 7 },
  { id: 'heavy', suit: 'ember', cost: 2, name: 'Cinder Maul', text: 'Deal 13 damage.', dmg: 13 },
  { id: 'guard', suit: 'tide', cost: 1, name: 'Tide Guard', text: 'Gain 8 block.', block: 8 },
  { id: 'wall', suit: 'tide', cost: 2, name: 'Deep Wall', text: 'Gain 15 block.', block: 15 },
  { id: 'sting', suit: 'thorn', cost: 1, name: 'Thorn Sting', text: 'Deal 3, apply 3 poison.', dmg: 3, poison: 3 },
  { id: 'venom', suit: 'thorn', cost: 2, name: 'Venom Bloom', text: 'Apply 7 poison.', poison: 7 },
  { id: 'spark', suit: 'star', cost: 0, name: 'Star Spark', text: 'Draw 2 cards.', draw: 2 },
  { id: 'mend', suit: 'star', cost: 1, name: 'Star Mend', text: 'Heal 6 HP.', heal: 6 },
  { id: 'surge', suit: 'star', cost: 1, name: 'Ember Surge', text: 'Gain 2 energy, draw 1.', energy: 2, draw: 1 },
  { id: 'riposte', suit: 'tide', cost: 1, name: 'Riposte', text: 'Gain 5 block, deal 5.', block: 5, dmg: 5 },
];

export function buildDeck(rng) {
  const recipe = ['slash', 'slash', 'slash', 'heavy', 'guard', 'guard', 'guard', 'wall',
    'sting', 'sting', 'venom', 'spark', 'spark', 'mend', 'surge', 'riposte', 'riposte', 'slash'];
  const deck = recipe.map((id, i) => ({ ...CARD_TYPES.find(c => c.id === id), uid: i }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
