# Ember Duels

A card duel against the Warden, built for make.fun's best-card-game bounty.

Read the Warden's telegraphed intent, spend 3 energy a turn, and combine four
suits — ember attacks, tide blocks, thorn poisons, star draws and heals.
First to 0 HP loses the duel; win 2 duels to take the match.

Play: serve `game/` with any static server and open `index.html`.
Mouse clicks cards; Space/Enter ends the turn; number keys play by position.

Source is split by job: `game/src/cards.js` (card definitions),
`state.js` (rules), `ai.js` (the Warden), `render.js` (table), `main.js` (wiring).
