// LEVEL 1 COLLISION EDITOR
// Coordinates are in BACKGROUND IMAGE pixels (1648 x 928).
// Each rectangle is: { x, y, width, height, name }
// x/y = rectangle CENTER, not its top-left corner.
// Move/resize these rectangles until their TOP edges sit on the visible walkable ground.

export const SHOW_COLLISIONS = true; // Set false when finished aligning the terrain.

export const COLLISION_RECTS = [
  { x: 190, y: 535, width: 390, height: 24, name: "Starting ledge" },
  { x: 520, y: 555, width: 280, height: 20, name: "Bridge" },
  { x: 520, y: 775, width: 285, height: 22, name: "Lower path" },
  { x: 790, y: 680, width: 250, height: 22, name: "Central ledge" },
  { x: 1000, y: 425, width: 360, height: 22, name: "Upper ruin" },
  { x: 800, y: 270, width: 165, height: 20, name: "Floating island" },
  { x: 1390, y: 780, width: 520, height: 22, name: "Crystal alcove floor" },
  { x: 1525, y: 425, width: 300, height: 22, name: "Gate approach" }
];

export function createCollisionMap(scene) {
  const group = scene.physics.add.staticGroup();

  for (const rect of COLLISION_RECTS) {
    const zone = scene.add.zone(rect.x, rect.y, rect.width, rect.height);
    scene.physics.add.existing(zone, true);
    group.add(zone);

    // Visible editor overlay; the physics body remains active when hidden.
    const guide = scene.add.rectangle(
      rect.x, rect.y, rect.width, rect.height,
      0x00ff66, SHOW_COLLISIONS ? 0.28 : 0
    ).setStrokeStyle(2, 0x00ff66, SHOW_COLLISIONS ? 0.95 : 0);
    guide.setDepth(1000);
  }

  return group;
}
