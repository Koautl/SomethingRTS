# SomethingRTS

SomethingRTS is a browser-based real-time strategy game built with Phaser. The player manages gold, builds miners and a barracks, produces combat units, and tries to destroy the opposing headquarters before the enemy does.

## Stack

- Phaser 3
- JavaScript
- Node.js and Express
- MySQL / MySQL2
- EasyStar.js is configured for a tile grid

## Architecture

```mermaid
flowchart LR
    Browser["Browser\npublic HTML + Phaser game"]
    Static["Express static files\npublic/"]
    Auth["Express auth routes\n/signin and /signup"]
    DB["MySQL database\nmydb.player"]
    State["Client-side game state\ngold, units, HQ health"]
    Grid["EasyStar grid setup\npathfinding integration pending"]

    Browser -->|loads pages and assets| Static
    Browser -->|POST credentials| Auth
    Auth -->|mysql connection| DB
    Browser -->|runs| State
    State -->|initializes| Grid
```

The server primarily delivers the browser client and handles signup/signin requests. The prototype’s economy, unit movement, combat, and headquarters health currently run in the browser; the MySQL connection is used by the authentication routes. EasyStar is configured in the game client, but blocked-path movement is not yet wired into the game loop.

## Run locally

Use a disposable local database only. The current server configuration expects MySQL on `localhost` with database `mydb` and the credentials defined in `db.js`.

```bash
npm install
mysql -u root -p < DBForwardMake.sql
mysql -u root -p mydb < PopulatePlayerJohnDoe.sql
npm start
```

Open [http://localhost:3000/index.html](http://localhost:3000/index.html). The game itself is available at [http://localhost:3000/game.html](http://localhost:3000/game.html). The database is used by the signup and signin routes; gameplay runs in the browser.

## Controls and unit economy

Click the headquarters to reveal the miner and barracks controls. Click the barracks to reveal combat-unit controls.

| Unit | Cost | Effect |
| --- | ---: | --- |
| Miner | 20 gold | Increases gold production after reaching its destination |
| Barracks | 5 gold | Enables combat-unit production; only one can be built |
| Melee | 10 gold | Deals 4 damage to the enemy headquarters |
| Ranger | 15 gold | Deals 6 damage to the enemy headquarters |
| Tank | 25 gold | Deals 10 damage to the enemy headquarters |

The game starts with 60 gold, 100 headquarters health, and 2 gold per second. Enemy attacks begin on a timer and increase in damage over the course of the game.

## Design choice and known limitation

Unit movement uses Phaser tweens with fixed destinations. This keeps the prototype deterministic and easy to follow, but it means movement does not currently resolve obstacles or blocked paths. EasyStar is initialized with a grid and diagonal movement enabled, but the current game loop does not call `findPath`. The local test suite records this limitation rather than claiming blocked-path support.

## Tests

The tests use Node.js built-ins and a small Phaser/EasyStar test double, so they do not start a server, connect to MySQL, or change game code.

```bash
npm test
```

The suite checks resource spending, insufficient-funds behavior, barracks limits, unit creation, combat effects, and the current pathfinding limitation. A gameplay screenshot or video was not added because this review was kept local and non-deploying.

## Project status and roadmap

This is a prototype and is not presented as production software. Known limitations include plain local database configuration, simple form authentication, fixed tween movement, and no automated browser or multiplayer test harness.

Possible future work:

1. Move local database settings to environment variables.
2. Add server-side authentication hardening and password hashing.
3. Connect unit movement to pathfinding and add obstacle tests.
4. Add browser smoke tests and a clearer game-state model.
