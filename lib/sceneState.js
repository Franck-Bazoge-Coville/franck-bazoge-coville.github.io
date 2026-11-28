/**
 * Shared, mutable state read every frame by the WebGL scene.
 * Written by ScrollTrigger (which section is active) and pointer listeners.
 * Kept outside React on purpose: no re-renders at 60 fps.
 */
export const sceneState = {
  target: 0,     // index of the particle shape to show
  mouseX: 0,     // -1 .. 1
  mouseY: 0,     // -1 .. 1
  velocity: 0,   // scroll velocity, for a little turbulence
};
