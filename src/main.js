import Phaser from "phaser";
import { createGameConfig } from "./game.js";
import "./style.css";

const game = new Phaser.Game(createGameConfig(Phaser));

const overlay = document.querySelector("#overlay");
const hud = document.querySelector("#game-hud");
const completePanel = document.querySelector("#complete-panel");
const seedInput = document.querySelector("#seed-input");
const startButton = document.querySelector("#start-button");
const backButton = document.querySelector("#back-button");

function startJourney() {
  const seed = (seedInput.value || "ECHO-2026").trim().slice(0, 32);
  seedInput.value = seed;
  overlay.classList.add("hidden");
  completePanel.classList.add("hidden");
  hud.classList.remove("hidden");
  document.querySelector("#hud-seed").textContent = seed;
  game.events.emit("start-journey", seed);
}

startButton.addEventListener("click", startJourney);
seedInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") startJourney();
});
backButton.addEventListener("click", () => {
  completePanel.classList.add("hidden");
  hud.classList.add("hidden");
  overlay.classList.remove("hidden");
  game.scene.stop("ForestScene");
});

game.events.on("objective-update", ({ found, total, text }) => {
  document.querySelector("#shard-count").textContent = `${found} / ${total}`;
  document.querySelector("#objective-text").textContent = text;
});

game.events.on("level-complete", () => {
  completePanel.classList.remove("hidden");
});

game.events.on("level-start", ({ title, objective }) => {
  document.querySelector("#level-name").textContent = title;
  document.querySelector("#objective-text").textContent = objective;
});

window.addEventListener("beforeunload", () => game.destroy(true));