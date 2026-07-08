// Clean Your Room! — Milestone 1 "Physics Sandbox"
// Phaser 3 + Matter.js. Drag-and-fling floppy items into three containers.
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';

// Bigger room than the objects → more open floor. FIT-scaling shrinks the whole
// canvas to the window, so everything just reads as scaled-down with more space.
export const WIDTH = 1700;
export const HEIGHT = 820;

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#2b2340',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 1 },
      // Let bodies fall asleep once they settle so the pile stops jittering.
      enableSleeping: true,
      // Turn on to see physics bodies while tuning: debug: true,
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene],
};

const game = new Phaser.Game(config);
// Exposed for debugging / automated physics tests in the console.
window.__game = game;
