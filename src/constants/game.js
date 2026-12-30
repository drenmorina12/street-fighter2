// Change to true to enable debug boxes
export const ENABLE_DEBUG = false;

export const FPS = 60;
export const FRAME_TIME = 1000 / FPS;

// The game moves on in steps of this length, on every monitor. That's slightly
// longer than a frame, so something that takes 5 frames is over after exactly 5
// steps, however the times get rounded
export const STEP_TIME = FRAME_TIME * 1.001;
export const SCREEN_WIDTH = 384;
export const SCREEN_HEIGHT = 224;
