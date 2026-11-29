import { BootScene } from "./scenes/BootScene.js";
import { ForestScene } from "./scenes/ForestScene.js";

export function createGameConfig(Phaser) {
  return {
    type: Phaser.AUTO,
    parent: "game",
    width: 1648,
    height: 928,
    backgroundColor: "#172a27",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 1648,
      height: 928
    },
    physics: {
      default: "arcade",
      arcade: { gravity: { y: 1100 }, debug: false }
    },
    render: { antialias: true, pixelArt: false },
    scene: [BootScene, ForestScene]
  };
}
