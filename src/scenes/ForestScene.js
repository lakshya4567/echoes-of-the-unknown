const IMAGE_WIDTH = 1648;
const IMAGE_HEIGHT = 928;

export class ForestScene extends Phaser.Scene {
  constructor() { super("ForestScene"); }

  preload() {
    this.load.image("forest-level", `${import.meta.env.BASE_URL}assets/forest-level.png`);
  }

  create() {
    this.add.image(0, 0, "forest-level").setOrigin(0).setDepth(-20);
    this.physics.world.setBounds(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
    this.cameras.main.setBounds(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

    this.platforms = this.physics.add.staticGroup();
    // Invisible collision surfaces aligned to the grassy/stone tops in the artwork.
    [
      [190, 535, 390, 24],   // starting ledge
      [520, 555, 280, 20],   // wooden bridge
      [520, 775, 285, 22],   // lower path
      [790, 680, 250, 22],   // lower central ledge
      [1000, 425, 360, 22],  // upper ruin platform
      [800, 270, 165, 20],   // floating island
      [1390, 780, 520, 22],  // floor inside the lower-right crystal alcove
      [1525, 425, 300, 22]   // gate approach
    ].forEach(([x, y, w, h]) => {
      const surface = this.add.zone(x, y, w, h);
      this.physics.add.existing(surface, true);
      this.platforms.add(surface);
    });

    this.player = this.add.container(205, 486).setDepth(5);
    this.player.add([
      this.add.ellipse(0, 30, 32, 9, 0x07110c, 0.42),
      this.add.rectangle(-10, -5, 13, 24, 0x72513a),
      this.add.polygon(0, 0, [-10,-18,10,-18,13,12,7,23,-8,23,-13,12], 0xd0bd91),
      this.add.ellipse(1,-31,22,25,0xc99d79),
      this.add.ellipse(0,-42,22,11,0x352f28),
      this.add.rectangle(1,-20,22,7,0xa9573e).setAngle(-8),
      this.add.ellipse(6,-31,2.5,3.5,0x2b2923),
      this.add.rectangle(-7,22,12,7,0x4b392c),
      this.add.rectangle(7,22,12,7,0x4b392c)
    ]);
    this.physics.add.existing(this.player);
    this.player.body.setSize(24, 58).setOffset(-12, -28);
    this.player.body.setCollideWorldBounds(true).setMaxVelocity(260, 950);
    this.physics.add.collider(this.player, this.platforms);

    this.shards = this.physics.add.group({ allowGravity: false, immovable: true });
    [[786,220],[1595,350],[1442,710]].forEach(([x,y]) => {
      const shard = this.add.polygon(x, y, [0,-23,12,-5,15,3,0,24,-13,4,-7,-8], 0xbfffe0)
        .setStrokeStyle(2, 0xf0fff1).setDepth(4);
      this.physics.add.existing(shard);
      shard.body.setAllowGravity(false).setImmovable(true).setCircle(20);
      this.shards.add(shard);
      this.tweens.add({ targets: shard, y: y - 10, duration: 1250, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
    this.found = 0;
    this.physics.add.overlap(this.player, this.shards, (_player, shard) => {
      if (!shard.active) return;
      shard.destroy();
      this.found++;
      this.game.events.emit("shard-count", this.found);
      if (this.found === 3) this.game.events.emit("interaction-hint", "All three Echo Shards found. Reach the ancient gate!");
    });

    this.gateZone = this.add.zone(1515, 350, 100, 180);
    this.physics.add.existing(this.gateZone, true);
    this.physics.add.overlap(this.player, this.gateZone, () => {
      if (this.found === 3) {
        this.game.events.emit("level-complete");
        this.scene.pause();
      } else {
        this.game.events.emit("interaction-hint", "The ancient gate needs all three Echo Shards.");
      }
    });

    this.keys = this.input.keyboard.addKeys("A,D,W,SPACE,LEFT,RIGHT,UP,E,R");
    this.touch = { left: false, right: false, jump: false };
    this.game.events.on("touch-control", this.onTouchControl, this);
    this.game.events.on("pause-game", this.pauseGame, this);
    this.game.events.on("resume-game", this.resumeGame, this);
    this.game.events.on("restart-game", this.restartGame, this);
    this.game.events.on("touch-interact", this.handleInteract, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off("touch-control", this.onTouchControl, this);
      this.game.events.off("pause-game", this.pauseGame, this);
      this.game.events.off("resume-game", this.resumeGame, this);
      this.game.events.off("restart-game", this.restartGame, this);
      this.game.events.off("touch-interact", this.handleInteract, this);
    });

    this.game.events.emit("shard-count", 0);
    this.game.events.emit("interaction-hint", "Explore the forest. Find the three Echo Shards.");
    this.cameras.main.fadeIn(700, 8, 18, 14);
  }

  onTouchControl({ control, pressed }) {
    if (control in this.touch) this.touch[control] = pressed;
  }

  pauseGame() { this.scene.pause(); }
  resumeGame() { this.scene.resume(); }
  restartGame() { this.scene.restart(); }
  handleInteract() {
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 1515, 350) < 150) {
      this.game.events.emit("interaction-hint", this.found === 3 ? "The gate responds to the three Echo Shards." : "The gate is still waiting for " + (3 - this.found) + " more Echo Shard(s).");
    }
  }

  update() {
    if (!this.player?.body || !this.keys) return;
    const body = this.player.body;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || this.touch.left;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown || this.touch.right;
    const jumpPressed = Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.UP) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);
    if (left) {
      body.setVelocityX(-220);
      this.player.setScale(-1, 1);
    } else if (right) {
      body.setVelocityX(220);
      this.player.setScale(1, 1);
    } else {
      body.setVelocityX(0);
    }
    if ((jumpPressed || this.touch.jump) && body.blocked.down) body.setVelocityY(-510);
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.handleInteract();
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) this.restartGame();
  }
}
