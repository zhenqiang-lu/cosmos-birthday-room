// A small music box. Schedule short phrases against the audio clock so that
// camera motion and frame rate do not change the timing of the melody.
export const tune = [
  [60, 0.75],
  [60, 0.25],
  [62, 1],
  [60, 1],
  [65, 1],
  [64, 2],
  [60, 0.75],
  [60, 0.25],
  [62, 1],
  [60, 1],
  [67, 1],
  [65, 2],
  [60, 0.75],
  [60, 0.25],
  [72, 1],
  [69, 1],
  [65, 1],
  [64, 1],
  [62, 1],
  [70, 0.75],
  [70, 0.25],
  [69, 1],
  [65, 1],
  [67, 1],
  [65, 3],
]
export function musicBox() {
  let audio,
    timer,
    next,
    index = 0
  function note(pitch, at, volume, context = audio) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.65)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(at)
    oscillator.stop(at + 1.7)
  }
  function schedule() {
    next = Math.max(next, audio.currentTime)
    while (next < audio.currentTime + 0.75) {
      const [pitch, length] = tune[index]
      note(pitch + 12, next, 0.105)
      note(pitch + 24, next, 0.022)
      if (length >= 1) note(pitch - 12, next, 0.056)
      next += length * 0.48
      index = (index + 1) % tune.length
    }
  }
  // Playing the keyboard must not resume a paused birthday song.
  let piano
  return {
    playKey(pitch) {
      piano ??= new AudioContext()
      piano.resume()
      note(pitch, piano.currentTime, 0.154, piano)
      note(pitch + 12, piano.currentTime, 0.039, piano)
      note(pitch + 19, piano.currentTime, 0.014, piano)
    },
    toggle() {
      if (timer) {
        clearInterval(timer)
        timer = null
        audio.suspend()
        return false
      }
      audio ??= new AudioContext()
      audio.resume()
      next ??= audio.currentTime
      schedule()
      timer = setInterval(schedule, 300)
      return true
    },
    dispose() {
      clearInterval(timer)
      audio?.close()
      piano?.close()
    },
  }
}
