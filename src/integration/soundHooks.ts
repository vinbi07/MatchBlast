export type SoundCue = 'flip' | 'match' | 'mismatch' | 'win' | 'loss'

export const triggerSoundCue = (cue: SoundCue): void => {
  window.dispatchEvent(
    new CustomEvent('matchblast:sound', {
      detail: {
        cue,
      },
    }),
  )
}
