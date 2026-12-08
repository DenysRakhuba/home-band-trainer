import type { GuidedRoutine } from '@/types';
import { MAT, band, hold, holdPerSide, reps, repsPerSide } from './helpers';

/**
 * Full stretching routine (~12 min) done after every workout by the female
 * profile; the male cool-down reuses a subset of its steps.
 */
export const STRETCHING_ROUTINE: GuidedRoutine = {
  title: { en: 'Stretching', uk: 'Розтяжка' },
  durationMin: 12,
  notes: {
    en: 'Hold each position 30–45 s, no bouncing, breathe steadily. Stretch to noticeable tension, not pain. If you have time, do a second round.',
    uk: 'Утримуйте кожну позицію 30–45 с, без пружинення, дихання рівне. Тягніться до відчутного натягу, не до болю. Якщо є час — другий круг.',
  },
  steps: [
    { exerciseId: 'childs-pose', dose: hold(45), equipment: [[MAT]] },
    {
      exerciseId: 'cat-cow',
      dose: reps(8),
      equipment: [[MAT]],
      notes: { en: 'Slow reps', uk: 'Повільні повтори' },
    },
    {
      exerciseId: 'hip-flexor-stretch',
      dose: holdPerSide(30, 45),
      equipment: [[MAT]],
      notes: {
        en: 'Knee on the floor, hips forward. Important for desk work and the lower back.',
        uk: 'Коліно на підлозі, таз уперед. Важливо при сидячій роботі та для попереку.',
      },
    },
    { exerciseId: 'hamstring-band-stretch', dose: holdPerSide(45), equipment: [[band(1, 2), MAT]] },
    { exerciseId: 'figure-four-stretch', dose: holdPerSide(45), equipment: [[MAT]] },
    {
      exerciseId: 'supine-twist',
      dose: holdPerSide(30, 45),
      equipment: [[MAT]],
      notes: { en: 'Knees to the side', uk: 'Коліна в бік' },
    },
    {
      exerciseId: 'chest-doorway-stretch',
      dose: holdPerSide(30),
      notes: {
        en: 'Forearm on the door frame, torso forward',
        uk: 'Передпліччя на косяку дверей, корпус уперед',
      },
    },
    {
      exerciseId: 'open-book',
      dose: repsPerSide(6, 8),
      equipment: [[MAT]],
      notes: { en: 'Lying on your side, slow reps', uk: 'Лежачи на боці, повільні повтори' },
    },
  ],
};
