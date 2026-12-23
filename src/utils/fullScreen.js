export const isFullScreen = () => document.fullscreenElement !== null;

export async function toggleFullScreen() {
  if (isFullScreen()) {
    await document.exitFullscreen();
    return;
  }

  try {
    await document.documentElement.requestFullscreen();
  } catch {
    // Browsers only allow this right after a key press or a click
    console.warn("The browser doesn't allow full screen right now");
    return;
  }

  // Where the browser can do this, Escape pauses the game instead of leaving
  // full screen. Holding it down still leaves
  await navigator.keyboard?.lock?.(["Escape"]).catch(() => {});
}
