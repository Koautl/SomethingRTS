const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const gameSource = fs.readFileSync('public/game/game.js', 'utf8');

class Scene {}

const context = {
  console,
  Phaser: {
    Scene,
    AUTO: 'AUTO',
    Scale: { RESIZE: 'RESIZE', CENTER_BOTH: 'CENTER_BOTH' },
    Game: class Game {
      constructor(config) {
        context.gameConfig = config;
      }
    }
  },
  EasyStar: {
    js: class EasyStarStub {
      setGrid(grid) {
        this.grid = grid;
      }

      enableDiagonals() {
        this.diagonals = true;
      }
    }
  }
};

vm.createContext(context);
vm.runInContext(`${gameSource}\nthis.__gameClasses = { rts, Miner, Enemy, Melee, Tank, Ranger };`, context);

const { rts, Ranger } = context.__gameClasses;

function makeScene() {
  const scene = new rts();
  scene.add = {
    graphics() {
      return {
        fillStyle() { return this; },
        fillRect() { return this; },
        destroy() { this.destroyed = true; }
      };
    }
  };
  scene.tweens = {
    add({ onComplete }) {
      if (onComplete) onComplete();
    }
  };
  return scene;
}

function testResourceSpending() {
  const scene = makeScene();
  scene.gold = 60;
  scene.counter = 0;
  scene.goldPerSecond = 2;

  scene.createMiner();

  assert.equal(scene.gold, 40, 'a miner should cost 20 gold');
  assert.equal(scene.counter, 1, 'a miner should increment the miner counter');
  assert.equal(scene.goldPerSecond, 3, 'a completed miner should increase production');
}

function testInsufficientFunds() {
  const scene = makeScene();
  scene.gold = 10;

  scene.createTank();

  assert.equal(scene.gold, 10, 'an unaffordable tank must not spend gold');
  assert.equal(scene.tank, undefined, 'an unaffordable tank must not spawn');
}

function testUnitSpawningAndCombatEffect() {
  const scene = makeScene();
  scene.gold = 60;
  scene.enemyHP = 100;

  scene.createRanger();

  assert.ok(scene.ranger instanceof Ranger, 'a ranger should be created');
  assert.equal(scene.gold, 45, 'a ranger should cost 15 gold');
  assert.equal(scene.enemyHP, 94, 'a completed ranger attack should deal 6 damage');
}

function testBarracksLimit() {
  const scene = makeScene();
  scene.gold = 20;
  scene.barracklimit = 0;

  scene.createBarracks();
  scene.createBarracks();

  assert.equal(scene.barracklimit, 1, 'the game should allow only one barracks');
  assert.equal(scene.gold, 15, 'only the first barracks should cost gold');
}

function testBlockedPathLimitationIsDocumented() {
  const scene = makeScene();
  assert.ok(scene.grid.some(row => row.includes(0)), 'the game defines blocked grid cells');
  assert.equal(/\.findPath\s*\(/.test(gameSource), false, 'the current game does not resolve paths');
}

testResourceSpending();
testInsufficientFunds();
testUnitSpawningAndCombatEffect();
testBarracksLimit();
testBlockedPathLimitationIsDocumented();

console.log('SomethingRTS local mechanics tests passed.');
console.log('Known limitation: fixed tween movement does not currently resolve blocked paths.');
