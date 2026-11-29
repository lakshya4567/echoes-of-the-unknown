const WORLD_WIDTH = 6600;
const GROUND_Y = 625;

export class ForestScene extends Phaser.Scene {
  constructor() { super("ForestScene"); }

  init() {
    this.found = 0;
    this.flags = { tree: false, wheel: false, roots: false, rings: [0, 0, 0] };
    this.heldObject = null;
    this.nearby = null;
    this.interactCooldown = 0;
  }

  create() {
    this.drawWorld();
    this.createRoute();
    this.createPlayer();
    this.createObjects();
    this.createEchoShards();
    this.createAncientGate();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.movableObjects);
    this.physics.add.collider(this.movableObjects, this.platforms);
    this.physics.add.collider(this.player, this.treeBlocker, () => {
      if (this.flags.tree) this.treeBlocker.body.enable = false;
    });
    this.physics.add.overlap(this.player, this.shards, this.collectShard, undefined, this);
    this.physics.add.overlap(this.player, this.gate, this.tryGate, undefined, this);

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, 720);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(270, 160);
    this.keys = this.input.keyboard.addKeys("A,D,W,SPACE,LEFT,RIGHT,UP,E,R");

    this.game.events.emit("level-start", {
      title: "01 · THE FORGOTTEN FOREST",
      objective: "Explore the forest and find 3 Echo Shards."
    });
    this.updateObjective("Explore the forest");
    this.showHint("A quiet forest. Something is calling from beyond the trees…");
    this.cameras.main.fadeIn(900, 8, 18, 14);
  }

  drawWorld() {
    const bg = this.add.graphics().setDepth(-10);
    bg.fillGradientStyle(0x142c34, 0x294b4a, 0x9cae91, 0x536f50, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, 720);
    // Soft sun and distant mountain silhouettes.
    this.add.circle(780, 180, 112, 0xf5dca0, 0.12).setDepth(-9);
    this.add.circle(780, 180, 58, 0xffe9b6, 0.22).setDepth(-9);
    const mountains = this.add.graphics().setDepth(-8);
    [0x718e83, 0x527565, 0x355c4a].forEach((color, layer) => {
      mountains.fillStyle(color, 0.42 + layer * 0.15);
      mountains.beginPath();
      mountains.moveTo(0, 590);
      for (let x = 0; x <= WORLD_WIDTH + 200; x += 170) {
        const peak = 360 + layer * 48 + Math.sin(x * 0.004 + layer) * 70;
        mountains.lineTo(x + 85, peak);
        mountains.lineTo(x + 170, 590);
      }
      mountains.lineTo(WORLD_WIDTH, 720);
      mountains.lineTo(0, 720);
      mountains.closePath();
      mountains.fillPath();
    });
    const far = this.add.graphics().setDepth(-6).setScrollFactor(0.45, 1);
    for (let x = -80; x < WORLD_WIDTH + 200; x += 105) {
      const h = 120 + (Math.sin(x * 0.027) + 1) * 65;
      far.fillStyle(0x244a3b, 0.75);
      far.fillRect(x + 42, 570 - h * 0.45, 18, h);
      far.fillCircle(x + 48, 550 - h, 62 + (x % 3) * 5);
      far.fillCircle(x + 5, 560 - h * 0.8, 42);
      far.fillCircle(x + 92, 562 - h * 0.78, 45);
    }
    const mid = this.add.graphics().setDepth(-4).setScrollFactor(0.72, 1);
    for (let x = -30; x < WORLD_WIDTH + 150; x += 230) {
      mid.fillStyle(0x193a2d, 0.82);
      mid.fillRect(x + 85, 310, 24, 330);
      mid.fillCircle(x + 95, 300, 112);
      mid.fillCircle(x + 20, 350, 76);
      mid.fillCircle(x + 165, 355, 82);
    }
    const mist = this.add.graphics().setDepth(-2).setScrollFactor(0.82, 1);
    for (let i = 0; i < 28; i++) {
      mist.fillStyle(0xd3ddc0, 0.055);
      mist.fillEllipse(i * 250 + 100, 565 + (i % 3) * 13, 260, 38);
    }
    const ground = this.add.graphics().setDepth(1);
    ground.fillStyle(0x253c2b, 1).fillRect(0, GROUND_Y, WORLD_WIDTH, 100);
    ground.fillStyle(0x536b3d, 1).fillRoundedRect(0, GROUND_Y - 9, WORLD_WIDTH, 20, 8);
    ground.fillStyle(0xb0b47a, 0.65).fillRect(0, GROUND_Y - 9, WORLD_WIDTH, 3);
    for (let x = 0; x < WORLD_WIDTH; x += 20) {
      ground.lineStyle(2, x % 3 ? 0x8a9c5b : 0xb1b77a, 0.75);
      ground.beginPath(); ground.moveTo(x, 630); ground.lineTo(x - 3, 615 - (x % 7)); ground.strokePath();
    }
    const foreground = this.add.graphics().setDepth(12);
    for (let i = 0; i < 150; i++) {
      const x = (i * 97) % WORLD_WIDTH;
      foreground.fillStyle(i % 2 ? 0x142b20 : 0x203b29, 0.72);
      foreground.fillEllipse(x, 700 + (i % 4) * 5, 32, 10);
    }
    for (let i = 0; i < 36; i++) {
      const mote = this.add.circle((i * 181) % WORLD_WIDTH, 180 + (i * 43) % 390, 2, 0xf2e8b6, 0.45).setDepth(2);
      this.tweens.add({ targets: mote, y: mote.y - 28, alpha: 0.08, duration: 2400 + (i % 5) * 500, yoyo: true, repeat: -1, delay: i * 90 });
    }
    // Distinctive landmarks make the long chapter readable.
    this.drawLandmark(900, "FALLEN TREE");
    this.drawLandmark(2250, "OLD WATERCOURSE");
    this.drawLandmark(3650, "ROOTBOUND PASSAGE");
    this.drawLandmark(4700, "FORGOTTEN RUINS");
  }

  drawLandmark(x, label) {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x1a3025, 0.8);
    g.fillEllipse(x, 610, 250, 34);
    g.fillStyle(0x45533b, 1);
    g.fillRoundedRect(x - 18, 400, 36, 205, 12);
    g.fillStyle(0x71865a, 0.9);
    g.fillCircle(x, 390, 72);
    this.add.text(x, 675, label, { fontFamily: "monospace", fontSize: "11px", color: "#c4d0a1", letterSpacing: 2 }).setOrigin(0.5).setDepth(13).setAlpha(0.75);
  }

  createRoute() {
    this.platforms = this.physics.add.staticGroup();
    const floor = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 48, WORLD_WIDTH, 96, 0xffffff, 0);
    this.physics.add.existing(floor, true); this.platforms.add(floor);
    const ledges = [
      [470, 550, 150], [690, 510, 130], [1170, 545, 170], [1450, 500, 155],
      [1760, 545, 190], [2020, 500, 150], [2580, 545, 180], [2850, 500, 150],
      [3160, 545, 170], [3420, 500, 150], [4050, 545, 170], [4300, 500, 150],
      [5000, 545, 180], [5300, 500, 160], [5620, 545, 170], [5900, 510, 160]
    ];
    for (const [x, y, w] of ledges) {
      const art = this.add.container(x, y).setDepth(2);
      art.add([
        this.add.ellipse(0, 11, w + 14, 18, 0x17281e, 0.4),
        this.add.rectangle(0, 5, w, 22, 0x514c38).setStrokeStyle(1, 0x7e8054),
        this.add.rectangle(0, -2, w - 5, 12, 0x536c40),
        this.add.ellipse(0, -9, w - 15, 13, 0x91a66a)
      ]);
      const body = this.add.rectangle(x, y, w, 22, 0xffffff, 0);
      this.physics.add.existing(body, true); this.platforms.add(body);
    }
    // Gaps are short, intentional jumps; the main route remains fixed.
  }

  createPlayer() {
    this.player = this.add.container(120, 520).setDepth(8);
    this.player.add(this.add.ellipse(0, 30, 34, 9, 0x07110c, 0.4));
    const f = this.add.container(0, 0);
    f.add([
      this.add.rectangle(-13, -8, 14, 25, 0x72513a).setStrokeStyle(2, 0x3e3428),
      this.add.polygon(0, 0, [-10,-18,10,-18,13,12,7,23,-8,23,-13,12], 0xd0bd91).setStrokeStyle(2,0x64553d),
      this.add.ellipse(1,-31,22,25,0xc99d79),
      this.add.ellipse(0,-42,22,11,0x352f28),
      this.add.arc(0,-32,16,180,355,false,0x647c59).setStrokeStyle(5,0x647c59),
      this.add.rectangle(1,-20,22,7,0xa9573e).setAngle(-8),
      this.add.polygon(0,0,[7,-21,24,-17,31,-5,17,-10],0xb96649),
      this.add.ellipse(6,-31,2.5,3.5,0x2b2923),
      this.add.rectangle(-7,22,12,7,0x4b392c),
      this.add.rectangle(7,22,12,7,0x4b392c)
    ]);
    this.player.add(f); this.playerVisual = f;
    this.physics.add.existing(this.player);
    this.player.body.setSize(25, 60).setOffset(-12, -30);
    this.player.body.setCollideWorldBounds(true).setMaxVelocity(300, 950);
    this.tweens.add({ targets: f, y: -2, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  makeMovable(x, y, width, height, color, kind) {
    const obj = this.add.rectangle(x, y, width, height, color).setStrokeStyle(3, 0x9b986c).setDepth(5);
    this.physics.add.existing(obj);
    obj.body.setSize(width, height).setCollideWorldBounds(true);
    obj.body.setDragX(900);
    obj.kind = kind;
    this.movableObjects.add(obj);
    return obj;
  }

  createObjects() {
    this.movableObjects = this.physics.add.group({ allowGravity: true });
    // Puzzle 1: push the stone onto the old pressure plate to lift the fallen tree.
    this.stone = this.makeMovable(700, 580, 48, 42, 0x777967, "stone");
    this.treePlate = this.add.rectangle(810, 615, 90, 10, 0xb5a36e).setDepth(3);
    this.add.text(810, 590, "STONE MARK", { fontFamily: "monospace", fontSize: "10px", color: "#e0d5a2" }).setOrigin(0.5).setDepth(4);
    this.fallenTree = this.add.container(900, 560).setDepth(4);
    this.fallenTree.add([this.add.rectangle(0,0,260,42,0x59432f).setAngle(-8), this.add.circle(-105,-10,24,0x6d5738), this.add.circle(110,8,19,0x6d5738)]);
    this.treeBlocker = this.add.rectangle(900, 580, 180, 42, 0xffffff, 0);
    this.physics.add.existing(this.treeBlocker, true);
    this.platforms.add(this.treeBlocker);

    // Puzzle 2: clear the channel stone, then turn the sluice wheel.
    this.channelStone = this.makeMovable(2180, 580, 50, 44, 0x777967, "channel-stone");
    this.wheel = this.add.container(2440, 520).setDepth(5);
    this.wheel.add([this.add.circle(0,0,45,0x3f4a3b).setStrokeStyle(8,0x8c9667), this.add.circle(0,0,10,0xb6b783)]);
    for (let a=0;a<4;a++) this.wheel.add(this.add.rectangle(0,0,8,78,0x9a9b6c).setAngle(a*45));
    this.water = this.add.rectangle(2360, 616, 380, 8, 0x76c6bd, 0.55).setDepth(2);\n    this.waterBarrier = this.add.rectangle(2530, 560, 55, 150, 0xffffff, 0);\n    this.physics.add.existing(this.waterBarrier, true); this.platforms.add(this.waterBarrier);
    this.sluiceLabel = this.add.text(2440, 465, "SLUICE", { fontFamily:"monospace",fontSize:"11px",color:"#d3e5c5" }).setOrigin(0.5).setDepth(6);

    // Puzzle 3: move the fallen branch into its socket to draw the roots apart.
    this.branch = this.makeMovable(3330, 580, 86, 24, 0x76563a, "branch");
    this.rootDoor = this.add.container(3690, 560).setDepth(5);
    for (let i=0;i<5;i++) this.rootDoor.add(this.add.rectangle((i-2)*25,0,15,140,0x4b5a34).setAngle((i-2)*8));
    this.rootSocket = this.add.rectangle(3590, 615, 100, 10, 0x9e9b66).setDepth(3);\n    this.rootBarrier = this.add.rectangle(3710, 560, 65, 150, 0xffffff, 0);\n    this.physics.add.existing(this.rootBarrier, true); this.platforms.add(this.rootBarrier);
    this.add.text(3590,590,"ROOT SOCKET",{fontFamily:"monospace",fontSize:"10px",color:"#d5d3a0"}).setOrigin(0.5).setDepth(4);

    // Puzzle 4: three rings repeat symbols from the ruin wall. E rotates the nearby ring.
    this.ringGroup = this.add.container(4820, 500).setDepth(6);
    this.ringVisuals = [];
    const targets = [1, 2, 0];
    for (let i=0;i<3;i++) {
      const x = (i-1)*92;
      const ring = this.add.container(x,0);
      ring.add(this.add.circle(0,0,36,0x65704f,0.22).setStrokeStyle(7,0xa7ad78));
      ring.add(this.add.circle(0,0,9,0xd3c48c));
      const rune = this.add.text(0,-1,["◈","△","○"][i],{fontSize:"29px",color:"#e3e5b4"}).setOrigin(0.5);
      ring.add(rune); ring.value = 0; ring.rune = rune;
      this.ringGroup.add(ring); this.ringVisuals.push(ring);
      this.add.text(4820+x, 445, ["I","II","III"][i],{fontFamily:"monospace",fontSize:"10px",color:"#d6d6a8"}).setOrigin(0.5).setDepth(7);
    }
    this.add.text(4820, 390, "MATCH THE WALL: △  ○  ◈", {fontFamily:"monospace",fontSize:"12px",color:"#e0dfb0"}).setOrigin(0.5).setDepth(7);
    this.ringTargets = targets;
    this.ruinDoor = this.add.rectangle(5050, 560, 45, 150, 0x46513b).setDepth(5);\n    this.ruinBarrier = this.add.rectangle(5050, 560, 50, 150, 0xffffff, 0);\n    this.physics.add.existing(this.ruinBarrier, true); this.platforms.add(this.ruinBarrier);
  }

  createEchoShards() {
    this.shards = this.physics.add.group({ allowGravity:false, immovable:true });
    [1510, 3000, 5480].forEach((x, i) => {
      const y = i === 1 ? 465 : 535;
      const shard = this.add.container(x,y).setDepth(7);
      shard.add([
        this.add.circle(0,0,31,0x9dd9b3,0.13),
        this.add.circle(0,0,20,0x9dd9b3,0.08).setStrokeStyle(1,0xbdebd0,0.5),
        this.add.polygon(0,0,[0,-20,10,-5,13,2,0,20,-12,3,-6,-7],0xc7f1d5).setStrokeStyle(2,0xf0fff1)
      ]);
      this.physics.add.existing(shard);
      shard.body.setAllowGravity(false).setImmovable(true).setCircle(22);
      this.shards.add(shard);
      shard.body.setAllowGravity(false).setImmovable(true);
      this.tweens.add({targets:shard,y:y-9,duration:1300+i*150,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
    });
  }

  createAncientGate() {
    this.gate = this.add.container(6280, 520).setDepth(6);
    const stones = this.add.graphics();
    stones.fillStyle(0x46513b,1);
    stones.fillRoundedRect(-65,-100,18,195,8);
    stones.fillRoundedRect(47,-100,18,195,8);
    stones.fillRoundedRect(-65,-108,130,24,8);
    stones.lineStyle(3,0x9aa778,0.8).strokeRoundedRect(-65,-108,130,205,10);
    const portal = this.add.ellipse(0,-5,75,145,0x9bc5a4,0.08).setStrokeStyle(2,0xb9d6a4,0.6);
    const rune = this.add.circle(0,-10,9,0xc7efbd,0.8);
    this.gate.add([stones,portal,rune]);
    this.physics.add.existing(this.gate);
    this.gate.body.setAllowGravity(false).setSize(110,185).setOffset(-55,-92);
    this.tweens.add({targets:rune,alpha:0.25,scale:1.5,duration:1500,yoyo:true,repeat:-1});
  }

  updateObjective(text) {
    this.game.events.emit("objective-update",{found:this.found,total:3,text});
  }
  showHint(text) { this.game.events.emit("interaction-hint", text); }

  collectShard(player, shard) {
    if (!shard.active) return;
    shard.destroy(); this.found++;
    this.updateObjective(this.found === 3 ? "All Echo Shards found — reach the ancient gate" : "Find the remaining Echo Shards");
    this.showHint("An Echo Shard joins the signal. The forest grows quieter.");
  }

  near(a,b,distance=105) { return Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y) < distance; }

  handleInteraction() {
    if (!Phaser.Input.Keyboard.JustDown(this.keys.E)) return;
    if (this.heldObject) {
      this.heldObject.body.setAllowGravity(true);
      this.heldObject = null;
      this.showHint("Object released.");
      return;
    }
    const candidates = [this.stone,this.channelStone,this.branch].filter(o => o.active && this.near(this.player,o,100));
    if (candidates.length) {
      this.heldObject = candidates.sort((a,b)=>this.near(this.player,a)-this.near(this.player,b))[0];
      this.heldObject.body.setAllowGravity(false);
      this.showHint("Move left or right to carry it. Press E to set it down.");
      return;
    }
    if (this.near(this.player,{x:1010,y:570},150) && !this.flags.tree) {
      if (this.stone.x > 955 && this.stone.x < 1060) {
        this.flags.tree = true; this.treeBlocker.body.enable = false;
        this.fallenTree.setAngle(-24); this.fallenTree.y += 75;
        this.showHint("The stone weighs down the old lever. The fallen tree shifts aside!");
        this.updateObjective("The trail is open — cross the broken bridge");
      } else this.showHint("The stone mark needs something heavy.");
      return;
    }
    if (this.near(this.player,{x:2440,y:520},125) && !this.flags.wheel) {
      if (this.channelStone.x < 2250) {
        this.flags.wheel = true;
        this.tweens.add({targets:this.wheel,angle:360,duration:1700,ease:"Cubic.easeOut"});
        this.tweens.add({targets:this.water,alpha:0.9,duration:900});
        this.showHint("Water rushes through the channel. The old wheel raises the crossing!");
        this.updateObjective("Follow the watercourse into the Hollow Woods");
      } else this.showHint("The channel is blocked. Move the stone away from the water.");
      return;
    }
    if (this.near(this.player,{x:3590,y:570},135) && !this.flags.roots) {
      if (this.branch.x > 3540 && this.branch.x < 3640) {
        this.flags.roots = true;
        this.tweens.add({targets:this.rootDoor,y:440,alpha:0,duration:1200,ease:"Sine.easeInOut"});
        this.showHint("The branch catches in the socket. The roots slowly part.");
        this.updateObjective("Enter the Forgotten Ruins");
      } else this.showHint("A wooden branch could fit that root-shaped socket.");
      return;
    }
    if (this.near(this.player,{x:4820,y:500},190) && !this.flags.ringsSolved) {
      const ringIndex = Phaser.Math.Clamp(Math.round((this.player.x-4820)/92)+1,0,2);
      const ring = this.ringVisuals[ringIndex];
      ring.value = (ring.value+1)%3;
      ring.rune.setText(["◈","△","○"][ring.value]);
      ring.setAngle(ring.value*120);
      this.showHint("Stone ring turned. Compare its symbol with the wall clue.");
      if (this.ringVisuals.every((r,i)=>r.value===this.ringTargets[i])) {
        this.flags.ringsSolved = true;
        this.ruinDoor.setVisible(false);
        this.showHint("The three symbols align. The ruin door opens with a deep echo.");
        this.updateObjective("Find the final Echo Shard beyond the ruins");
      }
      return;
    }
    this.showHint("Nothing nearby responds. Explore and look for something you can move.");
  }

  update() {
    if (!this.player?.body) return;
    const body = this.player.body;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown;
    const jump = Phaser.Input.Keyboard.JustDown(this.keys.W) || Phaser.Input.Keyboard.JustDown(this.keys.UP) || Phaser.Input.Keyboard.JustDown(this.keys.SPACE);
    if (left) { body.setVelocityX(-220); this.player.setScale(-1,1); }
    else if (right) { body.setVelocityX(220); this.player.setScale(1,1); }
    else body.setVelocityX(0);
    if (jump && body.blocked.down) body.setVelocityY(-510);
    if (this.heldObject?.active) {
      this.heldObject.x = Phaser.Math.Clamp(this.player.x + (this.player.scaleX < 0 ? -55 : 55), 30, WORLD_WIDTH-30);
      this.heldObject.y = 580;
    }
    this.handleInteraction();
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) this.scene.restart();
    if (this.player.x > 1300 && this.player.x < 1750 && !this.shardHint) {
      this.shardHint = true; this.showHint("A pale light flickers above the broken trail.");
    }
  }

  tryGate() {
    if (this.found < 3) { this.showHint("The gate is dormant. Three Echo Shards are still missing."); return; }
    if (!this.flags.ringsSolved) { this.showHint("The gate's signal is incomplete. The ancient symbols still need alignment."); return; }
    this.game.events.emit("level-complete");
    this.scene.pause();
  }
}
