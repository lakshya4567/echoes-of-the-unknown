export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    this.game.events.on("start-journey", (seed) => {
      this.scene.start("ForestScene", { seed });
    });
  }
}