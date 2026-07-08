// TrashCan — replaces the plain trash bin. A clickable metal can with a closed
// and an open state (two PNGs). Click it to toggle. While it's OPEN, any TRASH
// item that reaches its mouth gets swallowed (removed + counted as cleaned);
// non-trash items are ignored. Mom only approves the room (win) when the can is
// CLOSED again — so you open it, dump the trash, and close it back up.
const DISPLAY_W = 180;

export default class TrashCan {
  constructor(scene, cfg) {
    this.scene = scene;
    this.category = 'trash';
    this.label = 'TRASH';
    this.centerX = cfg.x;
    this.open = false;

    const { x, floorY } = cfg;

    // Sprite sits on the floor (origin bottom-centre). Both PNGs are 300x300, so
    // toggling the texture keeps it perfectly aligned.
    this.sprite = scene.add.sprite(x, floorY + 8, 'trash_closed').setOrigin(0.5, 1);
    this.sprite.setDisplaySize(DISPLAY_W, DISPLAY_W);

    // Solid lower body so items rest on / bounce off the can. The top ~third is
    // left open (no collision) so a held item can be lowered into the mouth.
    const bodyTop = floorY - 96;
    this.body = scene.matter.add.rectangle(x, (bodyTop + floorY) / 2, DISPLAY_W * 0.6, floorY - bodyTop, {
      isStatic: true, friction: 0.5, restitution: 0.05,
    });

    // Mouth = the opening region where trash is swallowed while open.
    this.mouth = {
      left: x - DISPLAY_W * 0.34,
      right: x + DISPLAY_W * 0.34,
      top: floorY - 172,
      bottom: bodyTop + 16,
    };
    this.mouthY = floorY - 130;

    scene.add.text(x, floorY - DISPLAY_W - 6, 'TRASH', {
      fontFamily: 'monospace', fontSize: '18px', color: '#9aa0a8', fontStyle: 'bold',
    }).setOrigin(0.5);
  }

  toggle() {
    this.open = !this.open;
    this.sprite.setTexture(this.open ? 'trash_open' : 'trash_closed');
    this.sprite.setDisplaySize(DISPLAY_W, DISPLAY_W);
  }

  isClosed() {
    return !this.open;
  }

  // Is the mouse over the can (for click-to-toggle)?
  hitTest(px, py) {
    return this.sprite.getBounds().contains(px, py);
  }

  // Is a point inside the swallowing mouth?
  inMouth(px, py) {
    const m = this.mouth;
    return px >= m.left && px <= m.right && py >= m.top && py <= m.bottom;
  }
}
