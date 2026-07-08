// Bin — a drop target that stands on the floor, with an interior "catch zone"
// used to detect when an item has settled in it. Two styles:
//   'bin'   — open-top container (laundry / trash): items pile in the bottom.
//   'shelf' — a wooden shelf unit: items land and rest on a plank partway up.
export default class Bin {
  // cfg: { x, floorY, w, h, category, label, color, style }
  constructor(scene, cfg) {
    this.scene = scene;
    this.category = cfg.category;
    this.label = cfg.label;
    this.centerX = cfg.x;

    const { x, floorY, w, h } = cfg;
    const wall = 14;
    const topY = floorY - h;

    // Detection zone is the interior footprint. The shelf's usable space is
    // shallower, so extend its catch zone upward a bit for items stacked high.
    this.zone = {
      left: x - w / 2 + wall,
      right: x + w / 2 - wall,
      top: cfg.style === 'shelf' ? topY - 45 : topY,
      bottom: floorY,
    };

    if (cfg.style === 'shelf') this.buildShelf(scene, cfg, wall, topY);
    else this.buildBin(scene, cfg, wall, topY);
  }

  buildBin(scene, cfg, wall, topY) {
    const { x, floorY, w, h, color } = cfg;
    const slab = Phaser.Display.Color.HexStringToColor(color).color;

    // Translucent back so items read on top.
    scene.add.rectangle(x, floorY - h / 2, w, h, slab).setStrokeStyle(3, 0x000000, 0.3).setAlpha(0.35);
    // Opaque left / right / bottom slabs.
    scene.add.rectangle(x - w / 2 + wall / 2, floorY - h / 2, wall, h, slab).setStrokeStyle(2, 0x000000, 0.35);
    scene.add.rectangle(x + w / 2 - wall / 2, floorY - h / 2, wall, h, slab).setStrokeStyle(2, 0x000000, 0.35);
    scene.add.rectangle(x, floorY - wall / 2, w, wall, slab).setStrokeStyle(2, 0x000000, 0.35);

    this.addLabel(scene, x, topY, color);

    const opts = { isStatic: true, friction: 0.4, restitution: 0.08 };
    scene.matter.add.rectangle(x, floorY - wall / 2, w, wall, opts);                 // bottom
    scene.matter.add.rectangle(x - w / 2 + wall / 2, floorY - h / 2, wall, h, opts); // left
    scene.matter.add.rectangle(x + w / 2 - wall / 2, floorY - h / 2, wall, h, opts); // right
  }

  buildShelf(scene, cfg, wall, topY) {
    const { x, floorY, w, h, color } = cfg;
    const wood = 0x8a5a34;
    const woodDark = 0x543216;
    const wallOpts = { isStatic: true, friction: 0.5, restitution: 0.05 };
    const plankOpts = { isStatic: true, friction: 0.6, restitution: 0.02 };

    // Back panel (translucent wood) so items read on top.
    scene.add.rectangle(x, floorY - h / 2, w, h, wood).setStrokeStyle(3, woodDark, 0.5).setAlpha(0.22);

    // Two side posts — pass-through for the hand and whatever it's carrying
    // (group -1), so you load the shelf by moving a held item in through the
    // SIDES (and only the sides). Solid for released/loose items (group 0), so
    // nothing that's resting can slide out the sides. A visual bottom board too.
    [x - w / 2 + wall / 2, x + w / 2 - wall / 2].forEach((cx) => {
      scene.add.rectangle(cx, floorY - h / 2, wall, h, wood).setStrokeStyle(2, woodDark, 0.7);
      const post = scene.matter.add.rectangle(cx, floorY - h / 2, wall, h, wallOpts);
      post.collisionFilter.group = -1;
    });
    scene.add.rectangle(x, floorY - wall / 2, w, wall, wood).setStrokeStyle(2, woodDark, 0.7);

    // Solid shelf planks — a held item CANNOT pass through them (only the sides),
    // and items rest on whichever plank (or the floor) they're set down on.
    const plankH = 18; // a touch thick so items don't tunnel through
    this.plankYs = [floorY - 82, floorY - 164];
    this.plankYs.forEach((py) => {
      scene.add.rectangle(x, py, w, plankH, wood).setStrokeStyle(2, woodDark, 0.7);
      scene.matter.add.rectangle(x, py, w, plankH, plankOpts);
    });

    this.addLabel(scene, x, topY, color);
  }

  addLabel(scene, x, topY, color) {
    scene.add.text(x, topY - 20, this.label, {
      fontFamily: 'monospace', fontSize: '18px', color, fontStyle: 'bold',
    }).setOrigin(0.5);
  }

  // Is a point inside this target's interior?
  contains(px, py) {
    const z = this.zone;
    return px >= z.left && px <= z.right && py >= z.top && py <= z.bottom;
  }
}
