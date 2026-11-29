import Phaser from "phaser";
import { createGameConfig } from "./game.js";
import "./style.css";

const game = new Phaser.Game(createGameConfig(Phaser));
const overlay = document.querySelector("#overlay");
const pausePanel = document.querySelector("#pause-panel");
const completePanel = document.querySelector("#complete-panel");
const startButton = document.querySelector("#start-button");
const backButton = document.querySelector("#back-button");
const resumeButton = document.querySelector("#resume-button");
const restartButton = document.querySelector("#restart-button");
const controls = document.querySelector("#image-controls");
let started = false;
let paused = false;

function startJourney() {
  overlay.classList.add("hidden");
  completePanel.classList.add("hidden");
  pausePanel.classList.add("hidden");
  controls.classList.remove("disabled");
  started = true;
  paused = false;
  game.events.emit("start-journey", "FOREST-01");
}
function pauseJourney() {
  if (!started || completePanel.classList.contains("hidden") === false) return;
  if (paused) {
    paused = false;
    pausePanel.classList.add("hidden");
    game.events.emit("resume-game");
  } else {
    paused = true;
    pausePanel.classList.remove("hidden");
    game.events.emit("pause-game");
  }
}
startButton.addEventListener("click", startJourney);
document.querySelector("#pause-hitbox").addEventListener("click", pauseJourney);
resumeButton.addEventListener("click", pauseJourney);
restartButton.addEventListener("click", () => {
  paused = false;
  pausePanel.classList.add("hidden");
  game.events.emit("restart-game");
});
backButton.addEventListener("click", () => {
  completePanel.classList.add("hidden");
  pausePanel.classList.add("hidden");
  overlay.classList.remove("hidden");
  controls.classList.add("disabled");
  started = false;
  paused = false;
  game.scene.stop("ForestScene");
});
for (const button of document.querySelectorAll("[data-control]")) {
  const control = button.dataset.control;
  const press = event => {
    event.preventDefault();
    if (control === "interact") {
      game.events.emit("touch-interact");
      return;
    }
    game.events.emit("touch-control", { control, pressed: true });
  };
  const release = event => {
    event.preventDefault();
    if (control !== "interact") game.events.emit("touch-control", { control, pressed: false });
  };
  button.addEventListener("pointerdown", press);
  ["pointerup", "pointerleave", "pointercancel"].forEach(type => button.addEventListener(type, release));
}
game.events.on("shard-count", count => {
  const countNode = document.querySelector("#shard-count-live");
  if (countNode) countNode.textContent = count + " / 3";
});
game.events.on("interaction-hint", text => {
  const hint = document.querySelector("#interaction-hint-live");
  if (hint) hint.textContent = text;
});
game.events.on("level-complete", () => completePanel.classList.remove("hidden"));
window.addEventListener("beforeunload", () => game.destroy(true));
