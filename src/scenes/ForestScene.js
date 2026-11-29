import { createRandom, randomBetween } from "../world/seed.js";
import { LEVELS } from "../world/levelData.js";

const WORLD_WIDTH = 5200;
const GROUND_Y = 625;

export class ForestScene extends Phaser.Scene {
  constructor() {
    super("ForestScene");
  }

  init(data) {
    this.seed = data.seed || "ECHO-2026";
    this.random = createRandom(this.seed);
    this.found = 0;
    this.shards = this.physics.add.group({ allowGravity: false, immovable: true });
    this.level = LEVELS[0];
  }

  create() {
    this.drawAtmosphere();
    this.createPlatforms();
    this.createPlayer();
    this.createCollectibles();
    this.createGate();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.shards, this.collectShard, undefined, this);
    this.physics.add.overlap(this.player, this.gate, this.tryGate, undefined, this);

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, 720);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(280, 170);

    this.keys = this.input.keyboard.addKeys("A,D,W,SPACE,LEFT,RIGHT,UP,R");
    this.game.events.emit("level-start", {
      title: "01 · THE FORGOTTEN FOREST",
      objective: "Find 3 Echo Shards and awaken the ancient gate."
    });
    this.game.events.emit("objective-update", {
      found: 0, total: 3, text: "Find the Echo Shards"
    });
  }

  drawAtmosphere() {
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x142b32, 0x203c3a, 0x9b9b73, 0x687e58, 1);
    sky.fillRect(0, 0, WORLD_WIDTH, 720);

    // A hazy sun gives the forest a soft, painted focal point.
    const sunX = 780 + this.random() * 850;
    const sun = this.add.container(sunX, 185).setDepth(0);
    sun.add(this.add.circle(0, 0, 118, 0xf0dca0, 0.045));
    sun.add(this.add.circle(0, 0, 76, 0xf4e8b8, 0.08));
    sun.add(this.add.circle(0, 0, 42, 0xffedc2, 0.2));
    sun.setScrollFactor(0.34, 0.7);

    // Distant ridges: soft overlapping silhouettes, drifting more slowly than the player.
    for (let layer = 0; layer < 4; layer += 1) {
      const ridge = this.add.graphics().setDepth(layer);
      const base = 470 + layer * 42;
      const colors = [0x8a987b, 0x647f6b, 0x3c6551, 0x284b3c];
      ridge.fillStyle(colors[layer], [0.22, 0.32, 0.55, 0.78][layer]);
      ridge.beginPath();
      ridge.moveTo(0, base + 100);
      for (let x = 0; x <= WORLD_WIDTH + 260; x += 130) {
        const peak = base - randomBetween(this.random, 45, 175);
        ridge.lineTo(x + 65, peak);
        ridge.lineTo(x + 130, base + randomBetween(this.random, -10, 24));
      }
      ridge.lineTo(WORLD_WIDTH, 720);
      ridge.lineTo(0, 720);
      ridge.closePath();
      ridge.fillPath();
      ridge.setScrollFactor(0.18 + layer * 0.13, 1);
    }

    // Far forest: rounded canopy silhouettes with muted edges.
    const farTrees = this.add.graphics().setDepth(2).setScrollFactor(0.38, 1);
    for (let x = -30; x < WORLD_WIDTH + 100; x += 58) {
      const h = randomBetween(this.random, 95, 210);
      const y = 570 - h * 0.35;
      const w = randomBetween(this.random, 34, 72);
      farTrees.fillStyle(this.random() > 0.5 ? 0x345b4a : 0x41664e, 0.55);
      farTrees.fillRoundedRect(x + 15, y + 25, 12, h, 5);
      farTrees.fillCircle(x + w * 0.5, y, w * 0.46);
      farTrees.fillCircle(x + 8, y + 22, w * 0.34);
      farTrees.fillCircle(x + w - 5, y + 20, w * 0.37);
    }

    // Midground trunks and broad canopies add scale and depth.
    const midTrees = this.add.graphics().setDepth(3).setScrollFactor(0.62, 1);
    for (let x = -80; x < WORLD_WIDTH + 160; x += 145) {
      const h = randomBetween(this.random, 150, 285);
      const trunkW = randomBetween(this.random, 12, 24);
      const canopyW = randomBetween(this.random, 80, 132);
      const y = GROUND_Y - h;
      midTrees.fillStyle(0x243d2e, 0.78);
      midTrees.fillRoundedRect(x + canopyW * 0.45, y + 65, trunkW, h + 70, 8);
      midTrees.fillStyle(this.random() > 0.5 ? 0x31563b : 0x3c6040, 0.86);
      midTrees.fillCircle(x + canopyW * 0.5, y + 45, canopyW * 0.43);
      midTrees.fillCircle(x + canopyW * 0.2, y + 76, canopyW * 0.32);
      midTrees.fillCircle(x + canopyW * 0.82, y + 76, canopyW * 0.34);
      midTrees.fillStyle(0x78905a, 0.18);
      midTrees.fillCircle(x + canopyW * 0.38, y + 28, canopyW * 0.2);
    }

    // Low mist bands sit between the trees and the playable ground.
    const mist = this.add.graphics().setDepth(4).setScrollFactor(0.78, 1);
    for (let i = 0; i < 24; i += 1) {
      const x = i * 230 + this.random() * 80;
      mist.fillStyle(0xc7d1ad, 0.055);
      mist.fillEllipse(x, 565 + this.random() * 30, 260 + this.random() * 170, 34 + this.random() * 24);
    }

    // The ground is built from several soft color bands rather than a flat rectangle.
    const earth = this.add.graphics().setDepth(5);
    earth.fillStyle(0x253b2b, 1);
    earth.fillRect(0, GROUND_Y, WORLD_WIDTH, 95);
    earth.fillStyle(0x344c31, 1);
    earth.fillRect(0, GROUND_Y + 13, WORLD_WIDTH, 82);
    earth.fillStyle(0x78905a, 1);
    earth.fillRoundedRect(0, GROUND_Y - 4, WORLD_WIDTH, 15, 6);
    earth.fillStyle(0xb0ad72, 0.52);
    earth.fillRect(0, GROUND_Y - 4, WORLD_WIDTH, 3);

    // Seeded tufts, tiny flowers, stones and exposed roots make the terrain feel lived in.
    for (let x = 8; x < WORLD_WIDTH; x += 22) {
      const gx = x + randomBetween(this.random, -8, 8);
      const gy = GROUND_Y + randomBetween(this.random, 3, 14);
      const grassH = randomBetween(this.random, 5, 17);
      earth.lineStyle(2, this.random() > 0.5 ? 0x9ca96a : 0x607e4c, 0.9);
      earth.beginPath();
      earth.moveTo(gx, gy + 5);
      earth.lineTo(gx - 3, gy - grassH * 0.35);
      earth.moveTo(gx, gy + 5);
      earth.lineTo(gx + 4, gy - grassH);
      earth.strokePath();
      if (this.random() > 0.91) {
        earth.fillStyle(0xd4c18b, 0.85);
        earth.fillCircle(gx + 8, gy - 2, 2);
      }
      if (this.random() > 0.94) {
        earth.fillStyle(0x18251f, 0.55);
        earth.fillEllipse(gx + 10, gy + 26, randomBetween(this.random, 9, 19), 5);
      }
    }

    // Foreground leaves frame the lower corners without blocking the play space.
    const foreground = this.add.graphics().setDepth(8).setScrollFactor(1, 1);
    for (let i = 0; i < 45; i += 1) {
      const x = this.random() * WORLD_WIDTH;
      const y = 684 + this.random() * 30;
      foreground.fillStyle(i % 2 ? 0x172d20 : 0x203c27, 0.75);
      foreground.fillEllipse(x, y, 28 + this.random() * 28, 7 + this.random() * 8);
    }

    // Gentle drifting pollen gives the air a quiet sense of movement.
    for (let i = 0; i < 34; i += 1) {
      const mote = this.add.circle(this.random() * WORLD_WIDTH, randomBetween(this.random, 170, 560), randomBetween(this.random, 1, 2.5), 0xf0e6b1, 0.38).setDepth(6);
      this.tweens.add({
        targets: mote,
        y: mote.y - randomBetween(this.random, 12, 35),
        alpha: 0.08,
        duration: randomBetween(this.random, 2600, 5200),
        yoyo: true,
        repeat: -1,
        delay: this.random() * 2500
      });
    }
  }

  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();
    const groundCollider = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 48, WORLD_WIDTH, 96, 0xffffff, 0);
    this.physics.add.existing(groundCollider, true);
    this.platforms.add(groundCollider);

    // Hand-designed route: these coordinates stay identical for every seed.
    const layout = [
      { x: 520, y: 548, width: 170 },
      { x: 820, y: 510, width: 160 },
      { x: 1110, y: 470, width: 180 },
      { x: 1450, y: 525, width: 190 },
      { x: 1780, y: 490, width: 160 },
      { x: 2100, y: 545, width: 190 },
      { x: 2440, y: 500, width: 180 },
      { x: 2780, y: 460, width: 170 },
      { x: 3120, y: 525, width: 200 },
      { x: 3470, y: 485, width: 170 },
      { x: 3810, y: 540, width: 190 },
      { x: 4160, y: 500, width: 180 },
      { x: 4510, y: 465, width: 190 },
      { x: 4800, y: 530, width: 170 }
    ];

    layout.forEach(({ x, y, width }) => {
      const platform = this.add.container(x, y).setDepth(5);
      const shadow = this.add.ellipse(4, 13, width + 12, 17, 0x14251b, 0.42);
      const rock = this.add.rectangle(0, 4, width, 23, 0x514c38).setStrokeStyle(1, 0x77734f, 0.9);
      const soil = this.add.rectangle(0, 0, width - 4, 13, 0x536b3e);
      const moss = this.add.ellipse(0, -7, width - 12, 13, 0x91a66a);
      const grass = this.add.graphics();
      grass.lineStyle(2, 0xb1b77b, 0.9);
      for (let j = -width / 2 + 9; j < width / 2 - 5; j += 13) {
        grass.beginPath();
        grass.moveTo(j, -10);
        grass.lineTo(j - 3, -15 - this.random() * 4);
        grass.moveTo(j, -10);
        grass.lineTo(j + 3, -14 - this.random() * 5);
        grass.strokePath();
      }
      platform.add([shadow, rock, soil, moss, grass]);

      const collider = this.add.rectangle(x, y, width, 22, 0xffffff, 0);
      this.physics.add.existing(collider, true);
      this.platforms.add(collider);
    });
  }

  createPlayer() {
    this.player = this.add.container(110, 520).setDepth(10);
    const shadow = this.add.ellipse(0, 30, 34, 9, 0x07110c, 0.4);
    this.player.add(shadow);

    const figure = this.add.container(0, 0);
    // Original forest wanderer: layered clothes, a small field pack and a long rust-red scarf.
    const pack = this.add.rectangle(-13, -8, 14, 25, 0x72513a).setStrokeStyle(2, 0x3e3428);
    const packFlap = this.add.rectangle(-14, -18, 13, 9, 0xa17a4e);
    const coat = this.add.polygon(0, 0, [-10, -18, 10, -18, 13, 12, 7, 23, -8, 23, -13, 12], 0xd0bd91).setStrokeStyle(2, 0x64553d);
    const coatShade = this.add.polygon(0, 0, [2, -16, 10, -16, 12, 12, 6, 21, 1, 19], 0x9f916e, 0.65);
    const belt = this.add.rectangle(0, 8, 22, 4, 0x574633);
    const buckle = this.add.rectangle(0, 8, 4, 4, 0xc4a66b);
    const neck = this.add.rectangle(0, -20, 9, 9, 0xb98967);
    const face = this.add.ellipse(1, -31, 22, 25, 0xc99d79).setStrokeStyle(1, 0x765744);
    const hair = this.add.arc(0, -37, 12, 185, 355, false, 0x352f28).setStrokeStyle(7, 0x352f28);
    const hairCap = this.add.ellipse(0, -42, 22, 11, 0x352f28);
    const hood = this.add.arc(0, -32, 16, 180, 355, false, 0x647c59).setStrokeStyle(5, 0x647c59);
    const eye = this.add.ellipse(6, -31, 2.5, 3.5, 0x2b2923);
    const scarf = this.add.rectangle(1, -20, 22, 7, 0xa9573e).setAngle(-8);
    const scarfTail = this.add.polygon(0, 0, [7, -21, 24, -17, 31, -5, 17, -10], 0xb96649);
    const arm = this.add.rectangle(12, -5, 7, 20, 0xc99d79).setAngle(-14);
    const leftBoot = this.add.rectangle(-7, 22, 12, 7, 0x4b392c);
    const rightBoot = this.add.rectangle(7, 22, 12, 7, 0x4b392c);
    figure.add([pack, packFlap, coat, coatShade, belt, buckle, neck, face, hair, hairCap, hood, eye, scarfTail, scarf, arm, leftBoot, rightBoot]);
    this.player.add(figure);
    this.physics.add.existing(this.player);
    this.player.body.setSize(25, 60);
    this.player.body.setOffset(-12, -30);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setMaxVelocity(300, 950);
    this.playerVisual = figure;
    this.tweens.add({
      targets: this.playerVisual,
      y: -2,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });
  }

  createCollectibles() {
    const points = [1050, 2380, 3750];
    points.forEach((x) => {
      const shard = this.add.container(x, 535).setDepth(7);
      const glow = this.add.circle(0, 0, 30, 0x9dd9b3, 0.12);
      const halo = this.add.circle(0, 0, 19, 0x9dd9b3, 0.08).setStrokeStyle(1, 0xbdebd0, 0.45);
      const crystal = this.add.polygon(0, 0, [0, -19, 8, -5, 13, 1, 0, 20, -12, 3, -6, -7], 0xc7f1d5).setStrokeStyle(2, 0xf0fff1);
      const shine = this.add.line(-4, -7, 0, 0, 0, 9, 0xffffff, 0.75).setLineWidth(2);
      shard.add([glow, halo, crystal, shine]);
      this.physics.add.existing(shard);
      shard.body.setAllowGravity(false);
      shard.body.setImmovable(true);
      shard.body.setCircle(22);
      this.shards.add(shard);
      // Re-apply after group insertion so group defaults cannot enable gravity.
      shard.body.setAllowGravity(false);
      shard.body.setImmovable(true);
      shard.body.setCollideWorldBounds(true);
      this.tweens.add({ targets: shard, y: 527, duration: 1250, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
  }

  createGate() {
    this.gate = this.add.container(WORLD_WIDTH - 190, 520).setDepth(6);
    const shadow = this.add.ellipse(0, 95, 170, 22, 0x0c1a13, 0.45);
    const stones = this.add.graphics();
    stones.fillStyle(0x46513b, 1);
    stones.fillRoundedRect(-65, -96, 18, 192, 8);
    stones.fillRoundedRect(47, -96, 18, 192, 8);
    stones.fillRoundedRect(-65, -105, 130, 24, 8);
    stones.lineStyle(3, 0x8c9b6c, 0.8);
    stones.strokeRoundedRect(-65, -105, 130, 201, 10);
    const inner = this.add.ellipse(0, -2, 77, 145, 0x9bc5a4, 0.1).setStrokeStyle(2, 0xb9d6a4, 0.6);
    const rune = this.add.circle(0, -8, 8, 0xc7efbd, 0.75);
    this.gate.add([shadow, stones, inner, rune]);
    this.physics.add.existing(this.gate);
    this.gate.body.setAllowGravity(false);
    this.gate.body.setSize(105, 180);
    this.gate.body.setOffset(-52, -90);
    this.tweens.add({ targets: rune, alpha: 0.25, scale: 1.5, duration: 1500, yoyo: true, repeat: -1 });
  }

  collectShard(player, shard) {
    if (!shard.active) return;
    shard.destroy();
    this.found += 1;
    this.game.events.emit("objective-update", {
      found: this.found,
      total: 3,
      text: this.found === 3 ? "All shards found — reach the ancient gate" : "Find the remaining Echo Shards"
    });
  }

  tryGate() {
    if (this.found < 3) return;
    this.game.events.emit("level-complete");
    this.scene.pause();
  }

  update() {
    if (!this.player || !this.player.body) return;
    const body = this.player.body;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown;
    const jump = Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.UP) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    if (left) {
      body.setVelocityX(-230);
      this.player.setScale(-1, 1);
    } else if (right) {
      body.setVelocityX(230);
      this.player.setScale(1, 1);
    } else {
      body.setVelocityX(0);
    }

    if (jump && body.blocked.down) body.setVelocityY(-510);
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) this.scene.restart({ seed: this.seed });
  }
}