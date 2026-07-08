// Item — a draggable, floppy physics object with a category. The actual grab/
// throw is handled globally by a Matter pointer constraint in GameScene, which
// gives the ragdoll "hard to place" feel. Here we just configure the body and
// track which bin (if any) the item has settled inside.
export default class Item extends Phaser.Physics.Matter.Sprite {
  constructor(scene, x, y, def) {
    super(scene.matter.world, x, y, def.key);
    scene.add.existing(this);

    this.itemKey = def.key;
    this.category = def.category;
    this.label = def.label;

    // Physics feel: barely bouncy with decent friction and a bit of air drag so
    // items decelerate and settle where they land instead of pinballing around.
    this.setRectangle(def.w, def.h, { chamfer: { radius: 8 } });
    this.setBounce(0.05);
    this.setFriction(0.25);
    this.setFrictionAir(0.035);
    this.setDensity(0.0016);
    this.setAngle(Phaser.Math.Between(-25, 25));

    // Settle state: 'loose' | 'correct' | 'wrong'
    this.state = 'loose';
    this.settledBin = null;
  }
}
