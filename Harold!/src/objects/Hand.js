// Hand — the player's cursor is a physical hand, driven by a damped proportional
// velocity controller: each frame we push its velocity toward the mouse, scaled
// by distance and capped by a max speed. Smooth, weighty follow, no oscillation.
//
// Holding an item is done WITHOUT a springy constraint (which jiggled) and
// WITHOUT letting the item collide with the hand (that shoving was the other
// jiggle source). Instead the held item is velocity-locked to a point just below
// the hand and its collisions with the hand are disabled — so it sits rock steady.
export default class Hand {
  constructor(scene, x, y) {
    this.scene = scene;

    this.sprite = scene.matter.add.sprite(x, y, 'hand_open');
    this.sprite.setCircle(24);
    this.sprite.setFixedRotation();       // keep the hand upright & readable
    this.sprite.setFrictionAir(0.06);     // settles when you stop moving
    this.sprite.body.ignoreGravity = true;
    this.sprite.setDepth(26);
    // Light so bumping the pile nudges items instead of launching them.
    this.sprite.setDensity(0.0006);
    // Negative group: the hand never collides with whatever shares this group.
    this.sprite.body.collisionFilter.group = -1;

    // Steering feel. Higher responsiveness = tighter/snappier tracking.
    // Capped speed keeps the hand from battering-ramming the room.
    this.responsiveness = 0.22;
    this.maxSpeed = 18;

    // Tiny idle wobble so the hand feels alive (in px). Keep small & weak.
    this.jiggleAmp = 2;

    this.holdOffsetY = 16; // item hangs just below the fist
    this.grabbed = null;
  }

  // Called every frame while playing: move the hand toward the mouse smoothly,
  // then keep any held item locked to the hand (no jiggle).
  steer(tx, ty) {
    const b = this.sprite.body;
    // Small organic wobble (different x/y frequencies) around the target.
    const now = this.scene.time.now;
    tx += Math.sin(now * 0.008) * this.jiggleAmp;
    ty += Math.sin(now * 0.0115 + 1.3) * this.jiggleAmp;
    let vx = (tx - b.position.x) * this.responsiveness;
    let vy = (ty - b.position.y) * this.responsiveness;
    const sp = Math.hypot(vx, vy);
    if (sp > this.maxSpeed) {
      vx = (vx / sp) * this.maxSpeed;
      vy = (vy / sp) * this.maxSpeed;
    }
    this.sprite.setVelocity(vx, vy);
    this.holdUpdate();
  }

  // Velocity-lock the held item to a point just below the hand. Because it can't
  // collide with the hand and there's no spring, it tracks with no vibration.
  holdUpdate() {
    if (!this.grabbed) return;
    const b = this.sprite.body;
    const g = this.grabbed.body;
    const tx = b.position.x;
    const ty = b.position.y + this.holdOffsetY;
    const k = 0.6;
    this.grabbed.setVelocity(
      b.velocity.x + (tx - g.position.x) * k,
      b.velocity.y + (ty - g.position.y) * k,
    );
    this.grabbed.setAngularVelocity(0);
  }

  stop() {
    this.sprite.setVelocity(0, 0);
  }

  // Grab the nearest item within reach of the hand.
  tryGrab(items, radius = 74) {
    if (this.grabbed) return;
    let best = null;
    let bestD = radius;
    for (const it of items) {
      const d = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, it.x, it.y);
      if (d < bestD) { bestD = d; best = it; }
    }
    if (!best) return;

    this.grabbed = best;
    // Share the hand's group so the two stop colliding while held (kills jiggle).
    best.body.collisionFilter.group = -1;
    this.sprite.setTexture('hand_grab');
  }

  release() {
    const item = this.grabbed;
    this.grabbed = null;
    if (item && item.body) {
      // Re-enable collisions with the hand.
      item.body.collisionFilter.group = 0;
      // Dampen the throw so letting go places the item precisely instead of
      // flinging it across the room. Keeps a little toss feel, not a rocket.
      item.setVelocity(item.body.velocity.x * 0.5, item.body.velocity.y * 0.5);
      item.setAngularVelocity(0);
    }
    if (this.sprite && this.sprite.active) this.sprite.setTexture('hand_open');
  }
}
