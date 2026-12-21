// A small music box. Schedule short phrases against the audio clock so that
// camera motion and frame rate do not change the timing of the melody.
const tune = [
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
  function note(pitch, at, volume) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.65)
    oscillator.connect(gain).connect(audio.destination)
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
  return {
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
    },
  }
}
