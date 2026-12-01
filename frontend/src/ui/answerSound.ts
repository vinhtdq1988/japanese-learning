import correctSound from '../assets/sounds/correct.wav';
import incorrectSound from '../assets/sounds/incorrect.wav';

let audioContext: AudioContext | undefined;

export function prepareAnswerSound() {
  // Resume during submission, while browsers still recognise the user gesture.
  const ready = (async () => {
    const context = (audioContext ??= new AudioContext());
    await context.resume();
    return context;
  })().catch(() => undefined);

  return async (correct: boolean, signal?: AbortSignal) => {
    try {
      const context = await ready;
      if (!context || signal?.aborted) return;
      const response = await fetch(correct ? correctSound : incorrectSound, { signal });
      if (!response.ok) return;
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (signal?.aborted) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start();
    } catch {
      // Grading and feedback still work when playback is unavailable.
    }
  };
}
