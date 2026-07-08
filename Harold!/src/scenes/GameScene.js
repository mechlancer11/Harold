// GameScene (Milestone 3) — "Juice & Panic". The full round plus: Mom's rattling
// door that swings open on a loss, escalating knocks + callouts, sound effects,
// scoring with combos and wrong-bin penalties, a persisted best score, a bigger
// mess and a tighter timer.
import { WIDTH, HEIGHT } from '../main.js';
import { ITEM_DEFS, BIN_DEFS } from './BootScene.js';
import Bin from '../objects/Bin.js';
import Item from '../objects/Item.js';
import Door from '../objects/Door.js';
import Hand from '../objects/Hand.js';
import TrashCan from '../objects/TrashCan.js';

const FLOOR_Y = 730;           // top surface of the floor (HEIGHT - 90)
const ROUND_MS = 40000;        // tighter than M2
const SETTLE_SPEED = 0.8;
const UNSETTLE_SPEED = 2.2;
const SETTLE_DWELL_MS = 250;

// The mess: every item once, plus a few duplicates for extra chaos.
const EXTRA_KEYS = ['item_shirt', 'item_wrapper', 'item_book', 'item_socks'];

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.roundState = 'playing';
    this.elapsed = 0;
    this.score = 0;
    this.combo = 0;
    this.knockTimer = 0;
    this.callouts = { half: false, panic: false };
    this.sfx = this.registry.get('sfx') || null;

    this.buildRoom();
    this.door = new Door(this);
    this.buildBins();
    this.buildItems();
    this.buildHand();
    this.buildHud();

    this.input.keyboard.on('keydown-R', () => this.scene.restart());

    if (this.sfx) this.sfx.knock();
    this.showKnockBanner();
  }

  // ---------- World ----------
  buildRoom() {
    this.add.rectangle(WIDTH / 2, FLOOR_Y + 26, WIDTH, 52, 0x3a2f57);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0)
      .setStrokeStyle(4, 0x4a3d6b);

    const opts = { isStatic: true, friction: 0.6, restitution: 0.1 };
    this.matter.add.rectangle(WIDTH / 2, FLOOR_Y + 26, WIDTH, 52, opts);
    this.matter.add.rectangle(-20, HEIGHT / 2, 40, HEIGHT, opts);
    this.matter.add.rectangle(WIDTH + 20, HEIGHT / 2, 40, HEIGHT, opts);
    this.matter.add.rectangle(WIDTH / 2, -20, WIDTH, 40, opts);
  }

  buildBins() {
    // Spread across the wide floor. The shelf is taller (multi-level) and wider.
    const layout = [
      { x: 290, w: 140, h: 150 },   // laundry
      { x: 690, w: 140, h: 150 },   // trash can
      { x: 1120, w: 230, h: 250 },  // shelf (tall)
    ];
    // Resting-detection targets are the laundry basket + shelf. The trash can is
    // handled separately (items are swallowed, not detected at rest).
    this.bins = [];
    BIN_DEFS.forEach((def, i) => {
      if (def.category === 'trash') {
        this.trashCan = new TrashCan(this, { x: layout[i].x, floorY: FLOOR_Y });
      } else {
        this.bins.push(new Bin(this, {
          x: layout[i].x, floorY: FLOOR_Y, w: layout[i].w, h: layout[i].h,
          category: def.category, label: def.label, color: def.color, style: def.style,
        }));
      }
    });
  }

  buildItems() {
    const defsByKey = Object.fromEntries(ITEM_DEFS.map((d) => [d.key, d]));
    const mess = [...ITEM_DEFS, ...EXTRA_KEYS.map((k) => defsByKey[k])];

    // Open floor gaps between the bins / door — items start resting here, on the
    // ground, so nothing rains down from the sky at the start of the round.
    const gaps = [[40, 210], [370, 610], [780, 1000], [1250, 1560]];
    let gi = 0;
    let cursor = gaps[0][0];

    this.totalItems = mess.length;
    this.items = mess.map((def, i) => {
      // Advance to a gap with room for this item.
      if (cursor + def.w > gaps[gi][1]) {
        gi = (gi + 1) % gaps.length;
        cursor = gaps[gi][0];
      }
      const x = cursor + def.w / 2;
      const y = FLOOR_Y - def.h / 2 - 2;   // resting on the floor
      cursor += def.w + 12;

      const item = new Item(this, x, y, def);
      item.settleTimer = 0;
      item.scored = false;
      item.wrongScored = false;
      return item;
    });
  }

  buildHand() {
    this.hand = new Hand(this, WIDTH / 2, 320);

    // Hide the OS cursor while playing — the hand IS the cursor.
    this.game.canvas.style.cursor = 'none';

    // Click the trash can to open/close it; otherwise hold to grab the nearest
    // item (release to fling).
    this.input.on('pointerdown', (pointer) => {
      if (this.roundState !== 'playing') return;
      if (this.trashCan.hitTest(pointer.worldX, pointer.worldY)) {
        this.trashCan.toggle();
        if (this.sfx) this.sfx.lid();
      } else {
        this.hand.tryGrab(this.items);
      }
    });
    this.input.on('pointerup', () => this.hand.release());
  }

  // ---------- HUD ----------
  buildHud() {
    this.add.text(16, 12, 'CLEAN YOUR ROOM!', {
      fontFamily: 'monospace', fontSize: '20px', color: '#ffffff', fontStyle: 'bold',
    }).setDepth(10);

    const barW = 400; const barH = 22; const barX = WIDTH / 2 - barW / 2; const barY = 26;
    this.add.text(barX, barY - 20, "MOM'S DOOR", {
      fontFamily: 'monospace', fontSize: '13px', color: '#ffd27f', fontStyle: 'bold',
    }).setDepth(10);
    this.add.rectangle(barX, barY, barW, barH, 0x000000, 0.35)
      .setOrigin(0, 0.5).setStrokeStyle(2, 0xffd27f).setDepth(10);
    this.doorFill = this.add.rectangle(barX + 2, barY, 0, barH - 6, 0x6fbf73)
      .setOrigin(0, 0.5).setDepth(11);
    this.doorBarW = barW - 4;

    this.counterText = this.add.text(WIDTH - 20, 12, '', {
      fontFamily: 'monospace', fontSize: '18px', color: '#8affa0', fontStyle: 'bold',
    }).setOrigin(1, 0).setDepth(10);
    this.scoreText = this.add.text(WIDTH - 20, 36, '', {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(1, 0).setDepth(10);
    this.comboText = this.add.text(WIDTH - 20, 60, '', {
      fontFamily: 'monospace', fontSize: '15px', color: '#ffd27f',
    }).setOrigin(1, 0).setDepth(10);

    // Shown when everything is cleaned but the trash can is still open.
    this.closeHint = this.add.text(this.trashCan.centerX, FLOOR_Y - 210, '⬇ Close the trash can!', {
      fontFamily: 'monospace', fontSize: '16px', color: '#ffd27f', fontStyle: 'bold',
      backgroundColor: '#00000088', padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(20).setVisible(false);
  }

  showKnockBanner() {
    const banner = this.add.text(WIDTH / 2, 120, 'KNOCK KNOCK!  Grab the mess with your hand — HOLD to grab, release to fling!', {
      fontFamily: 'monospace', fontSize: '22px', color: '#ffffff', fontStyle: 'bold',
      backgroundColor: '#00000066', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: banner, alpha: 0, delay: 1600, duration: 700, onComplete: () => banner.destroy() });
  }

  momSay(text) {
    const bubble = this.add.text(WIDTH - 230, 170, text, {
      fontFamily: 'monospace', fontSize: '17px', color: '#3f2a18', fontStyle: 'bold',
      backgroundColor: '#ffe9a8', padding: { x: 12, y: 8 },
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: bubble, alpha: 0, delay: 1800, duration: 600, onComplete: () => bubble.destroy() });
  }

  // ---------- Loop ----------
  update(time, delta) {
    this.door.update(time);
    if (this.roundState !== 'playing') return;

    // Steer the hand smoothly toward the mouse.
    const p = this.input.activePointer;
    this.hand.steer(p.worldX, p.worldY);

    this.elapsed += delta;
    const t = Phaser.Math.Clamp(this.elapsed / ROUND_MS, 0, 1);
    this.updateDoorBar(t);
    this.door.setProgress(t);
    this.updateKnocks(delta, t);
    this.updateCallouts(t);

    // Iterate backwards so swallowed trash can be spliced out safely.
    let correct = 0;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      this.clampBody(item);

      // Trash gets swallowed by the OPEN can (only trash, and not while held).
      if (item.category === 'trash' && this.trashCan.open && item !== this.hand.grabbed
          && this.trashCan.inMouth(item.x, item.y)) {
        this.swallowTrash(item, i, t);
        continue;
      }

      this.updateItemSettle(item, delta, t);
      if (item.state === 'correct') correct += 1;
    }

    const swallowed = this.totalItems - this.items.length;
    const cleaned = correct + swallowed;
    this.counterText.setText(`Cleaned: ${cleaned} / ${this.totalItems}`);
    this.scoreText.setText(`Score: ${this.score}`);
    this.comboText.setText(this.combo > 1 ? `Combo x${this.combo}` : '');

    // Everything's cleaned but the can is still open? Nudge them to close it.
    const allClean = cleaned === this.totalItems;
    this.closeHint.setVisible(allClean && this.trashCan.open);

    if (allClean && this.trashCan.isClosed()) this.endRound('won');
    else if (t >= 1) this.endRound('lost');
  }

  // Swallow a trash item: remove it, count it, score it, poof it.
  swallowTrash(item, index, t) {
    this.items.splice(index, 1);
    item.setStatic(true);

    this.combo += 1;
    const gained = 100 + Math.round((1 - t) * 100) + (this.combo - 1) * 25;
    this.score += gained;
    this.floatText(item.x, item.y - 30, `+${gained}`, '#8affa0');
    this.burst(this.trashCan.centerX, this.trashCan.mouthY, 0x8affa0);
    if (this.sfx) this.sfx.ding();

    // Shrink it down into the can, then destroy.
    this.tweens.add({
      targets: item, x: this.trashCan.centerX, y: this.trashCan.mouthY,
      scaleX: 0, scaleY: 0, duration: 200, ease: 'Quad.in',
      onComplete: () => item.destroy(),
    });
  }

  updateDoorBar(t) {
    this.doorFill.width = this.doorBarW * t;
    this.doorFill.fillColor = t < 0.5 ? 0x6fbf73 : t < 0.8 ? 0xe0c153 : 0xe05a5a;
  }

  // Safety net: no item may ever exceed a sane linear or angular speed, so a
  // stray bump can't launch something across the room or spin it like a top.
  clampBody(item) {
    const MAX_SPEED = 22;   // px per step
    const MAX_SPIN = 0.35;  // rad per step
    const b = item.body;
    if (b.speed > MAX_SPEED) {
      const s = MAX_SPEED / b.speed;
      item.setVelocity(b.velocity.x * s, b.velocity.y * s);
    }
    if (Math.abs(b.angularVelocity) > MAX_SPIN) {
      item.setAngularVelocity(Math.sign(b.angularVelocity) * MAX_SPIN);
    }
  }

  updateKnocks(delta, t) {
    // Knock periodically, faster as Mom gets closer.
    this.knockTimer -= delta;
    if (this.knockTimer <= 0) {
      if (this.sfx) this.sfx.knock();
      this.knockTimer = Phaser.Math.Linear(4200, 1400, t);
    }
  }

  updateCallouts(t) {
    if (!this.callouts.half && t >= 0.5) {
      this.callouts.half = true;
      this.momSay('Almost done in there?');
    }
    if (!this.callouts.panic && t >= 0.8) {
      this.callouts.panic = true;
      this.momSay("I'm coming IN!");
    }
  }

  updateItemSettle(item, delta, t) {
    const speed = item.body.speed;
    let insideBin = null;
    for (const bin of this.bins) {
      if (bin.contains(item.x, item.y)) { insideBin = bin; break; }
    }

    if (item.state === 'loose') {
      if (insideBin && speed < SETTLE_SPEED) {
        item.settleTimer += delta;
        if (item.settleTimer >= SETTLE_DWELL_MS) {
          this.settleItem(item, insideBin, insideBin.category === item.category, t);
        }
      } else {
        item.settleTimer = 0;
      }
    } else if (!insideBin || speed > UNSETTLE_SPEED) {
      item.state = 'loose';
      item.settledBin = null;
      item.settleTimer = 0;
      item.wrongScored = false; // a fresh wrong placement can be penalized again
      item.clearTint();
    }
  }

  settleItem(item, bin, correct, t) {
    item.state = correct ? 'correct' : 'wrong';
    item.settledBin = bin.label;
    item.setTint(correct ? 0x8affa0 : 0xff8a8a);

    this.tweens.add({ targets: item, scale: 1.18, duration: 90, yoyo: true, ease: 'Quad.out' });

    if (correct && !item.scored) {
      item.scored = true;
      this.combo += 1;
      const timeBonus = Math.round((1 - t) * 100);
      const comboBonus = (this.combo - 1) * 25;
      const gained = 100 + timeBonus + comboBonus;
      this.score += gained;
      this.burst(item.x, item.y, 0x8affa0);
      this.floatText(item.x, item.y - 30, `+${gained}`, '#8affa0');
      if (this.sfx) this.sfx.ding();
    } else if (!correct && !item.wrongScored) {
      item.wrongScored = true;
      this.combo = 0;
      this.score = Math.max(0, this.score - 50);
      this.burst(item.x, item.y, 0xff6b6b);
      this.floatText(item.x, item.y - 30, '-50', '#ff8a8a');
      this.cameras.main.shake(120, 0.004);
      if (this.sfx) this.sfx.buzz();
    }
  }

  burst(x, y, tint) {
    const p = this.add.particles(x, y, 'spark', {
      speed: { min: 40, max: 160 }, angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 }, lifespan: 380, quantity: 12, tint, blendMode: 'ADD',
    }).setDepth(15);
    p.explode();
    this.time.delayedCall(450, () => p.destroy());
  }

  floatText(x, y, str, color) {
    const txt = this.add.text(x, y, str, {
      fontFamily: 'monospace', fontSize: '20px', color, fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(16);
    this.tweens.add({ targets: txt, y: y - 40, alpha: 0, duration: 700, ease: 'Quad.out', onComplete: () => txt.destroy() });
  }

  // ---------- End states ----------
  endRound(result) {
    if (this.roundState !== 'playing') return;
    this.roundState = result;

    // Let go of anything held, stop the hand, and restore the real cursor.
    this.hand.release();
    this.hand.stop();
    this.game.canvas.style.cursor = 'default';

    const won = result === 'won';
    if (won) {
      const timeLeftBonus = Math.ceil((ROUND_MS - this.elapsed) / 1000) * 20;
      this.score += timeLeftBonus;
      if (this.sfx) this.sfx.fanfare();
    } else {
      this.door.open();
      if (this.sfx) this.sfx.slam();
      this.cameras.main.shake(260, 0.008);
    }

    const best = Number(localStorage.getItem('cyr_best') || 0);
    const newBest = Math.max(best, this.score);
    localStorage.setItem('cyr_best', String(newBest));

    this.time.delayedCall(won ? 0 : 450, () => this.showOverlay(won, newBest));
  }

  showOverlay(won, best) {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x140f22, 0.72)
      .setDepth(30).setInteractive();

    this.add.text(WIDTH / 2, HEIGHT / 2 - 90, won ? 'ALL CLEAN! 🎉' : 'MOM SAW THE MESS! 😱', {
      fontFamily: 'monospace', fontSize: '38px', color: won ? '#8affa0' : '#ff8a8a', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(31);

    this.add.text(WIDTH / 2, HEIGHT / 2 - 40, `Score: ${this.score}`, {
      fontFamily: 'monospace', fontSize: '26px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(31);
    this.add.text(WIDTH / 2, HEIGHT / 2 - 8, `Best: ${best}${this.score >= best ? '  ⭐ new best!' : ''}`, {
      fontFamily: 'monospace', fontSize: '16px', color: '#ffd27f',
    }).setOrigin(0.5).setDepth(31);

    this.buildEndButtons();
  }

  buildEndButtons() {
    const cy = HEIGHT / 2 + 55;
    this.makeButton(WIDTH / 2 - 125, cy, 'RESTART  (R)', () => this.scene.restart());
    this.makeButton(WIDTH / 2 + 125, cy, 'MENU', () => this.scene.start('MenuScene'));
  }

  makeButton(x, y, label, onClick) {
    const btn = this.add.rectangle(x, y, 220, 54, 0x6e4b9e)
      .setStrokeStyle(3, 0xffffff, 0.85).setDepth(31).setInteractive({ useHandCursor: true });
    this.add.text(x, y, label, {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(32);
    btn.on('pointerover', () => btn.setFillStyle(0x8461bd));
    btn.on('pointerout', () => btn.setFillStyle(0x6e4b9e));
    btn.on('pointerdown', onClick);
    return btn;
  }
}
