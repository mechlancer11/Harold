// Door — Mom's door against the right wall. It rattles harder as her arrival
// progresses (0..1), and swings open (revealing a bright doorway + Mom) when
// the round is lost. Built from placeholder rectangles; art swaps in later.
import { WIDTH, HEIGHT } from '../main.js';

export default class Door {
  constructor(scene) {
    this.scene = scene;
    const floorY = HEIGHT - 90;
    const rightX = WIDTH - 16;   // hinge line (right edge of the door)
    const topY = 96;
    const w = 90;
    const h = floorY - topY;
    this.baseX = rightX;
    this.w = w;
    this.h = h;
    this.progress = 0;
    this.opened = false;

    // Bright doorway + Mom, hidden until the door opens.
    this.light = scene.add.rectangle(rightX - w / 2, topY + h / 2, w, h, 0xffe9a8)
      .setDepth(2).setAlpha(0);
    this.mom = scene.add.text(rightX - w / 2, topY + h / 2, '👩', { fontSize: '130px' })
      .setOrigin(0.5).setDepth(2).setAlpha(0);

    // Door leaf. Children are placed to the LEFT of the container origin (the
    // hinge), so scaling X toward the hinge reads as the door swinging open.
    this.container = scene.add.container(rightX, topY).setDepth(3);
    const brown = 0x6b4a2f;
    const panel = 0x7d5836;
    const trim = 0x3f2a18;
    const body = scene.add.rectangle(-w / 2, h / 2, w, h, brown).setStrokeStyle(4, trim);
    const pTop = scene.add.rectangle(-w / 2, h * 0.27, w * 0.6, h * 0.3, panel).setStrokeStyle(3, trim);
    const pBot = scene.add.rectangle(-w / 2, h * 0.68, w * 0.6, h * 0.3, panel).setStrokeStyle(3, trim);
    const handle = scene.add.circle(-w + 16, h / 2, 6, 0xffd27f);
    this.container.add([body, pTop, pBot, handle]);
  }

  setProgress(t) {
    this.progress = t;
  }

  update(time) {
    if (this.opened) return;
    // Rattle amplitude grows with progress; extra jitter in the final stretch.
    const amp = 1 + this.progress * 6;
    const jitter = this.progress > 0.8 ? Phaser.Math.Between(-2, 2) : 0;
    this.container.x = this.baseX + Math.sin(time * 0.045) * amp + jitter;
  }

  open() {
    if (this.opened) return;
    this.opened = true;
    this.container.x = this.baseX;
    this.scene.tweens.add({ targets: this.container, scaleX: 0.12, duration: 480, ease: 'Back.in' });
    this.scene.tweens.add({ targets: [this.light, this.mom], alpha: 1, duration: 380, delay: 180 });
  }
}
