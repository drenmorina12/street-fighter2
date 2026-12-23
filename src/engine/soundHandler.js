import { NORMAL_VOLUME, settings } from "../state/settings.js";

let music = undefined;
let musicVolume = 0;

const getVolume = (volume, level) =>
  Math.min(1, (volume * level) / NORMAL_VOLUME);

// The browser refuses to play before the first click or key, and complains if a
// sound is stopped before it has started. Neither is a problem
const play = (sound) => sound.play()?.catch(() => {});

function startSound(sound) {
  if (!sound.paused && sound.currentTime > 0) {
    sound.currentTime = 0;
  } else {
    play(sound);
  }
}

export function playSound(sound, volume = 0.1) {
  // Reduce volume for now 1 => 0.1
  sound.volume = getVolume(volume, settings.soundVolume);
  startSound(sound);
}

export function stopSound(sound) {
  sound.pause();
  sound.currentTime = 0;
}

// Music, one at a time

export function updateMusicVolume() {
  if (music) {
    music.volume = getVolume(musicVolume, settings.musicVolume);
  }
}

export function playMusic(sound, volume) {
  if (music !== sound) {
    stopMusic();
  }

  music = sound;
  musicVolume = volume;
  updateMusicVolume();
  startSound(sound);
}

export function stopMusic() {
  if (music) {
    stopSound(music);
  }
  music = undefined;
}

export const pauseMusic = () => music?.pause();

export function resumeMusic() {
  if (music) {
    play(music);
  }
}
