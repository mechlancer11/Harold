// BootScene — generates all placeholder art at runtime as labeled rectangles.
// Real pixel art will later replace these via this.load.image(key, path) here,
// with zero changes to gameplay code (everything is keyed by asset name).

// Item definitions: key, label, category, and placeholder color.
// Categories: 'clothes' -> laundry, 'trash' -> trash can, 'random' -> shelf.
// Sizes roughly track each object's real proportions: a shirt/pants are big,
// socks tiny, a can tall & narrow, a book tall, a gadget wide & thin, etc.
export const ITEM_DEFS = [
  { key: 'item_shirt',   label: 'shirt',   category: 'clothes', color: '#4f9dde', w: 96, h: 66 },
  { key: 'item_socks',   label: 'socks',   category: 'clothes', color: '#5fb0ea', w: 44, h: 32 },
  { key: 'item_pants',   label: 'pants',   category: 'clothes', color: '#3f86c4', w: 104, h: 48 },

  { key: 'item_wrapper', label: 'wrapper', category: 'trash',   color: '#6fbf73', w: 38, h: 32 },
  { key: 'item_can',     label: 'can',     category: 'trash',   color: '#4f9d5a', w: 34, h: 64 },
  { key: 'item_paper',   label: 'paper',   category: 'trash',   color: '#8ccf8f', w: 50, h: 46 },

  { key: 'item_book',    label: 'book',    category: 'random',  color: '#b07fd8', w: 52, h: 74 },
  { key: 'item_toy',     label: 'toy',     category: 'random',  color: '#c98fe0', w: 48, h: 48 },
  { key: 'item_gadget',  label: 'gadget',  category: 'random',  color: '#9a6fce', w: 74, h: 34 },
];

// Which container catches which category, and how it's shaped.
export const BIN_DEFS = [
  { key: 'bin_laundry', label: 'LAUNDRY', category: 'clothes', color: '#2e6fa3', style: 'bin' },
  { key: 'bin_trash',   label: 'TRASH',   category: 'trash',   color: '#357a3e', style: 'bin' },
  { key: 'bin_shelf',   label: 'SHELF',   category: 'random',  color: '#6e4b9e', style: 'shelf' },
];

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Trash-can art (in the project root). Spaces in the names are fine.
    this.load.image('trash_closed', 'closed trash can.png');
    this.load.image('trash_open', 'open trash can.png');
  }

  create() {
    ITEM_DEFS.forEach((d) => this.makeLabeledTexture(d.key, d.w, d.h, d.color, d.label));
    this.makeSparkTexture('spark');
    this.makeEmojiTexture('hand_open', '🖐️', 76);
    this.makeEmojiTexture('hand_grab', '✊', 76);
    this.scene.start('MenuScene');
  }

  // Small soft dot used for placement particle bursts.
  makeSparkTexture(key) {
    if (this.textures.exists(key)) return;
    const size = 16;
    const canvas = this.textures.createCanvas(key, size, size);
    const ctx = canvas.getContext();
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    canvas.refresh();
  }

  // Bake a rounded rectangle + centered label into a canvas texture.
  makeLabeledTexture(key, w, h, colorStr, label) {
    if (this.textures.exists(key)) return;
    const canvas = this.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext();

    const r = 10;
    ctx.clearRect(0, 0, w, h);
    // Body
    ctx.fillStyle = colorStr;
    this.roundRectPath(ctx, 2, 2, w - 4, h - 4, r);
    ctx.fill();
    // Outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    this.roundRectPath(ctx, 2, 2, w - 4, h - 4, r);
    ctx.stroke();
    // Label — auto-fit the font so it doesn't overflow small items.
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fs = 15;
    do {
      ctx.font = `bold ${fs}px monospace`;
      if (ctx.measureText(label).width <= w - 8 || fs <= 8) break;
      fs -= 1;
    } while (fs > 8);
    ctx.fillText(label, w / 2, h / 2 + 1);

    canvas.refresh();
  }

  // Bake an emoji into a texture (used for the hand cursor).
  makeEmojiTexture(key, emoji, size) {
    if (this.textures.exists(key)) return;
    const canvas = this.textures.createCanvas(key, size, size);
    const ctx = canvas.getContext();
    ctx.clearRect(0, 0, size, size);
    ctx.font = `${Math.floor(size * 0.8)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, size / 2, size / 2 + 2);
    canvas.refresh();
  }

  roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}
