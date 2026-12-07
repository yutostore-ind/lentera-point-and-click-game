// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: every sound the game makes, synthesized live with WebAudio.
// No audio files, no network: a click, a chime when a puzzle turns, and a low
// wind that starts on the player's first gesture. Mute is a single flag.

export function createAudio() {
  let context = null;
  let muted = false;
  let wind = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(frequency, seconds, type, gainValue, when = 0) {
    const audio = ensure();
    if (audio === null || muted) return;
    try {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(gainValue, audio.currentTime + when + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + seconds);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(audio.currentTime + when);
      oscillator.stop(audio.currentTime + when + seconds + 0.05);
    } catch {
      // Sound is garnish: a browser without audio still plays the game.
    }
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio === null || audio.state !== 'suspended') return;
      audio.resume().catch(() => {});
    },
    click() {
      tone(620, 0.07, 'triangle', 0.08);
    },
    chime() {
      tone(523, 0.3, 'sine', 0.1);
      tone(659, 0.3, 'sine', 0.1, 0.09);
      tone(784, 0.45, 'sine', 0.1, 0.18);
    },
    startWind() {
      const audio = ensure();
      if (audio === null || muted || wind !== null) return;
      try {
        const length = audio.sampleRate * 2;
        const buffer = audio.createBuffer(1, length, audio.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.25;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        const gain = audio.createGain();
        gain.gain.value = 0.05;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);
        source.start();
        wind = { source, gain };
      } catch {
        wind = null;
      }
    },
    toggleMute() {
      muted = !muted;
      if (wind !== null) wind.gain.gain.value = muted ? 0 : 0.05;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
