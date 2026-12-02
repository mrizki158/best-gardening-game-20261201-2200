# Loam & Lore — the garden that remembers

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mrizki158/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mrizki158/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A 2D canvas gardening game for the make.fun [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty.
Keyboard + mouse, static files under `game/`, no network.

## The one-sentence mechanic

**Soil remembers what grew in it — rotate crop families and the bed pays
double; plant the same family twice and it sulks at half yield.**

## What's in the garden

- **8 crops, 4 seasons, 24 contracts** — radish, lettuce, carrot, strawberry,
  sunflower, tomato, corn and pumpkin, each with its own days-to-grow, price
  and favourite season; a 28-day year (Spring, Summer, Autumn, Winter).
- **Water + soil carry between days** — moisture only falls by one overnight,
  the can stays full or empty as you left it, and a bed never forgets its
  last family until compost wipes it clean.
- **Weather** — rain waters every bed and refills the can; storms bring pests.
- **Pests** — aphids stop growth; click to squash or spray the whole garden.
- **6 tools/upgrades** — big can, copper trowel, scarecrow, compost bin,
  sprinkler, greenhouse.
- **Systems that talk to each other** — sunflowers hurry their neighbours
  (bees), strawberries regrow for a second harvest, the market pays a
  scarcity premium out of season, contracts pay coins + bonus seeds.
- **A full year** — Day 28 ends the season with a score card and a grade;
  press R to play again.

## Play

Serve it and open http://localhost:8080 (or open `game/index.html` from any
static server):

```
node serve.ts
```

Keys: `1–8` pick a seed · `W` watering can · `H` harvest hands ·
`X` shovel · `Space` end day · `R` refill at the well · `S` spray pests ·
`?` help.

## Screenshots

`?shot=cover|harvest|storm|finale` stages the live game into a fixed
moment for capture (same code, same systems, simulation held still).
