// MenuScene — start screen. The PLAY button doubles as the user gesture that
// lets us create the audio engine.
import { WIDTH, HEIGHT } from '../main.js';
import SoundFx from '../audio/SoundFx.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x2b2340);

    this.add.text(WIDTH / 2, 140, 'CLEAN YOUR ROOM!', {
      fontFamily: 'monospace', fontSize: '52px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(WIDTH / 2, 196, 'Mom is coming — tidy up before she opens the door!', {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffd27f',
    }).setOrigin(0.5);

    const how = [
      'Your mouse steers a floppy 🖐️ HAND — it swings and lags, so it fights you.',
      'HOLD the mouse button to grab an item, release to drop it where it goes:',
      '  🧺 LAUNDRY = clothes    🗑️ TRASH = trash    📚 SHELF = random stuff',
      'CLICK the trash can to open it, dump trash in, then CLICK to close it.',
      'Sort it ALL — and shut the can — before the door bar fills!',
    ];
    how.forEach((line, i) => {
      this.add.text(WIDTH / 2, 270 + i * 30, line, {
        fontFamily: 'monospace', fontSize: '16px', color: '#cfc6ea',
      }).setOrigin(0.5);
    });

    const best = Number(localStorage.getItem('cyr_best') || 0);
    if (best > 0) {
      this.add.text(WIDTH / 2, 430, `Best score: ${best}`, {
        fontFamily: 'monospace', fontSize: '20px', color: '#8affa0', fontStyle: 'bold',
      }).setOrigin(0.5);
    }

    this.buildPlayButton();
  }

  buildPlayButton() {
    const bx = WIDTH / 2;
    const by = 500;
    const btn = this.add.rectangle(bx, by, 240, 62, 0x6e4b9e)
      .setStrokeStyle(3, 0xffffff, 0.85).setInteractive({ useHandCursor: true });
    this.add.text(bx, by, 'PLAY', {
      fontFamily: 'monospace', fontSize: '26px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);

    btn.on('pointerover', () => btn.setFillStyle(0x8461bd));
    btn.on('pointerout', () => btn.setFillStyle(0x6e4b9e));
    btn.once('pointerdown', () => {
      // Create/resume audio here (valid user gesture) and hand it to the game.
      let sfx = this.registry.get('sfx');
      if (!sfx) {
        sfx = new SoundFx();
        this.registry.set('sfx', sfx);
      }
      sfx.resume();
      this.scene.start('GameScene');
    });

    // Enter also starts.
    this.input.keyboard.once('keydown-ENTER', () => btn.emit('pointerdown'));
  }
}
