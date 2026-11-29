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
    this.shards = this.physics.add.group();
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
    const g = this.add.graphics();
    g.fillGradientStyle(0x142a29, 0x142a29, 0x526b57, 0x526b57, 1);
    g.fillRect(0, 0, WORLD_WIDTH, 720);

    // Distant mountain silhouettes.
    for (let layer = 0; layer < 3; layer += 1) {
      const color = [0x263f39, 0x1e382f, 0x193027][layer];
      g.fillStyle(color, 0.72);
      g.beginPath();
      g.moveTo(0, 560 + layer * 24);
      for (let x = 0; x <= WORLD_WIDTH + 300; x += 180) {
        const peak = 390 + layer * 45 + this.random() * 115;
        g.lineTo(x + 90, peak);
        g.lineTo(x + 180, 560 + layer * 24);
      }
      g.lineTo(WORLD_WIDTH, 720);
      g.lineTo(0, 720);
      g.closePath();
      g.fillPath();
    }

    // Soft, distant tree silhouettes.
    for (let x = 30; x < WORLD_WIDTH; x += 95) {
      const height = randomBetween(this.random, 90, 210);
      const y = GROUND_Y - height * 0.45;
      g.fillStyle(0x102923, 0.38);
      g.fillTriangle(x, y + height, x + 32, y - height * 0.35, x + 68, y + height);
    }

    // Foreground ground.
    g.fillStyle(0x182d25, 1);
    g.fillRect(0, GROUND_Y, WORLD_WIDTH, 95);
    g.fillStyle(0x60734b, 1);
    g.fillRect(0, GROUND_Y, WORLD_WIDTH, 9);
    g.fillStyle(0x304632, 0.8);
    for (let x = 0; x < WORLD_WIDTH; x += 42) {
      g.fillRect(x + this.random() * 18, GROUND_Y + 18 + this.random() * 48, 2 + this.random() * 7, 2);
    }

    // Atmospheric light shafts.
    for (let i = 0; i < 12; i += 1) {
      const x = this.random() * WORLD_WIDTH;
      g.fillStyle(0xc6d49a, 0.035);
      g.fillTriangle(x, 0, x + 35, 0, x + 190, GROUND_Y);
    }
  }

  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();
    // Invisible collision floor matches the illustrated forest ground.
    const groundCollider = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 48, WORLD_WIDTH, 96, 0xffffff, 0);
    this.physics.add.existing(groundCollider, true);
    this.platforms.add(groundCollider);
    const positions = [];
    let x = 380;
    for (let i = 0; i < 13; i += 1) {
      x += randomBetween(this.random, 260, 350);
      const y = randomBetween(this.random, 455, 535);
      const width = randomBetween(this.random, 125, 205);
      positions.push({ x, y, width });
    }

    positions.forEach(({ x: px, y, width }) => {
      const platform = this.add.rectangle(px, y, width, 22, 0x354b34).setStrokeStyle(2, 0x718253, 0.8);
      this.physics.add.existing(platform, true);
      this.platforms.add(platform);
      const moss = this.add.rectangle(px, y - 10, width - 8, 4, 0x8c9a60, 0.85);
      moss.setDepth(1);
    });
  }

  createPlayer() {
    this.player = this.add.container(110, 520);
    const shadow = this.add.ellipse(0, 29, 30, 9, 0x081410, 0.35);
    const body = this.add.rectangle(0, 0, 24, 42, 0xd7c7a0).setStrokeStyle(2, 0x554b3a);
    const head = this.add.circle(0, -26, 12, 0xe5cba4);
    const scarf = this.add.rectangle(0, -8, 25, 7, 0x9b5540);
    this.player.add([shadow, body, head, scarf]);
    this.physics.add.existing(this.player);
    this.player.body.setSize(22, 62);
    this.player.body.setOffset(-11, -31);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setMaxVelocity(300, 950);
    this.player.setDepth(5);
  }

  createCollectibles() {
    const points = [1050, 2380, 3750];
    points.forEach((x, index) => {
      const y = 535;
      const shard = this.add.container(x, y);
      const glow = this.add.circle(0, 0, 24, 0x9dd9b3, 0.12);
      const crystal = this.add.polygon(0, 0, [0, -18, 12, 0, 0, 18, -12, 0], 0xb8f0d0).setStrokeStyle(2, 0xe2ffe9);
      shard.add([glow, crystal]);
      this.physics.add.existing(shard);
      shard.body.setAllowGravity(false);
      shard.body.setCircle(22);
      shard.body.setOffset(-22, -22);
      shard.setDepth(4);
      this.shards.add(shard);
    });
  }

  createGate() {
    this.gate = this.add.container(WORLD_WIDTH - 190, 520);
    const arch = this.add.rectangle(0, 0, 110, 190, 0x18251f, 0.25).setStrokeStyle(9, 0x87946a, 1);
    const inner = this.add.rectangle(0, 0, 72, 150, 0x9bc5a4, 0.08).setStrokeStyle(2, 0xb9d6a4, 0.65);
    this.gate.add([arch, inner]);
    this.physics.add.existing(this.gate);
    this.gate.body.setAllowGravity(false);
    this.gate.body.setSize(105, 180);
    this.gate.body.setOffset(-52, -90);
    this.gate.setDepth(3);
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