import type { ExerciseId, GuidedStep, Program } from '@/types';
import {
  BENCH,
  CHAIR,
  DOOR_ANCHOR,
  MAT,
  band,
  bandsTogether,
  hold,
  holdPerSide,
  reps,
  repsPerSide,
} from '../helpers';
import { STRETCHING_ROUTINE } from '../stretching';
import {
  EQUIPMENT_NOTE,
  PROGRESSION_NOTE,
  SAFETY_NOTE,
  SCHEDULE_NOTE,
  STORAGE_NOTE,
} from './common';

/** Stretches of the stretching routine (section 5, items 3, 4, 5, 7) used as the male cool-down. */
const COOL_DOWN_EXERCISES: readonly ExerciseId[] = [
  'hip-flexor-stretch',
  'hamstring-band-stretch',
  'figure-four-stretch',
  'chest-doorway-stretch',
];

const coolDownSteps: GuidedStep[] = STRETCHING_ROUTINE.steps.filter((step) =>
  COOL_DOWN_EXERCISES.includes(step.exerciseId),
);

/**
 * Strength-focused full-body program for the `male` profile.
 * Indoors: everything is done standing or lying on the band, from the door anchor
 * (bands 1–3 only) or with body weight — no balcony column.
 */
export const maleProgram: Program = {
  profile: 'male',
  title: { en: 'Full-body strength', uk: 'Силове тренування на все тіло' },
  setting: {
    en: 'Indoors — the balcony column is out for the winter: it’s cold and bands spoil quickly in the frost. Everything is done standing or lying on the band, from the door anchor (bands 1–3 only) or with body weight.',
    uk: 'У квартирі — балкон із колоною взимку відпадає: холодно, а резинки на морозі швидко псуються. Усе робиться стоячи чи лежачи на резинці, від дверного анкера (лише рівні 1–3) або з власною вагою.',
  },
  durationMin: 50,
  rest: { betweenSetsSec: 75, legsBetweenSetsSec: 120, betweenItemsSec: 90 },
  earlySetsCap: 3,
  warmUp: {
    title: { en: 'Warm-up', uk: 'Розминка' },
    durationMin: 7,
    notes: { en: '6–8 min.', uk: '6–8 хв.' },
    steps: [
      { exerciseId: 'jog-in-place', dose: hold(60) },
      { exerciseId: 'band-pull-apart', dose: reps(10), equipment: [[band(2)]] },
      { exerciseId: 'bodyweight-squat', dose: reps(10) },
      { exerciseId: 'reverse-lunge', dose: repsPerSide(8) },
      { exerciseId: 'hip-hinge', dose: reps(10) },
      {
        exerciseId: 'push-up',
        dose: reps(5, 8),
        equipment: [[MAT]],
        notes: { en: 'Easy push-ups', uk: 'Легкі віджимання' },
      },
    ],
  },
  coolDown: {
    title: { en: 'Cool-down', uk: 'Заминка' },
    durationMin: 5,
    notes: {
      en: 'Stretch chest, hip flexors, hamstrings and glutes; no bouncing, steady breathing.',
      uk: 'Розтяжка грудей, згиначів стегна, задньої поверхні стегна й сідниць; без пружинення, дихання рівне.',
    },
    steps: coolDownSteps,
  },
  workouts: {
    A: {
      id: 'A',
      title: { en: 'Workout A', uk: 'Тренування A' },
      items: [
        {
          kind: 'exercise',
          id: 'male-A-1',
          exerciseId: 'band-squat',
          sets: 4,
          dose: reps(10, 15),
          equipment: [[bandsTogether(5, 3)], [bandsTogether(5, 4)]],
          notes: {
            en: 'Stand on the bands with a wide stance, loops over the shoulders behind the neck with the protective sleeve under them. Lower for 3 s, pause at the bottom.',
            uk: 'Станьте на резинки широко, петлі на плечах за шиєю, під них — захисна накладка. Опускання 3 с, пауза внизу.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-A-2',
          exerciseId: 'band-push-up',
          sets: 4,
          dose: reps(8, 15),
          equipment: [[band(2, 3), MAT]],
          notes: {
            en: 'Band across the back, ends under the palms. When it gets easy, put your feet on the sofa.',
            uk: 'Резинка поперек спини, кінці під долонями. Коли стане легко — ноги на диван.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-A-3',
          exerciseId: 'band-bent-over-row',
          sets: 4,
          dose: reps(12, 15),
          equipment: [[band(4, 5)], [bandsTogether(5, 2)]],
          notes: {
            en: 'Stand on the band, torso at ~45°, pull to the waist, pause 1 s.',
            uk: 'Станьте на резинку, корпус ~45°, тягніть до пояса, пауза 1 с.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-A-4',
          exerciseId: 'band-single-leg-rdl',
          sets: 3,
          dose: repsPerSide(10, 12),
          equipment: [[band(4, 5)]],
          notes: {
            en: 'Stand on the band with one foot, free hand on the wall.',
            uk: 'Стійте на резинці однією стопою, вільною рукою тримайтеся за стіну.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-A-5',
          exerciseId: 'band-overhead-press',
          sets: 3,
          dose: reps(10, 12),
          equipment: [[band(3)]],
          notes: { en: 'Standing, feet on the band.', uk: 'Стоячи, стопи на резинці.' },
        },
        {
          kind: 'exercise',
          id: 'male-A-6',
          exerciseId: 'face-pull',
          sets: 3,
          dose: reps(15, 20),
          equipment: [[band(2, 3), DOOR_ANCHOR]],
          notes: {
            en: 'From the door anchor at face height. Alternative: band pull-apart in front of the chest.',
            uk: 'Від дверного анкера на рівні обличчя. Альтернатива — розведення резинки перед грудьми.',
          },
        },
        {
          kind: 'superset',
          id: 'male-A-7',
          sets: 3,
          parts: [
            {
              exerciseId: 'band-biceps-curl',
              dose: reps(12, 15),
              equipment: [[band(3)], [band(4)]],
              notes: {
                en: 'Band 3, or 4 if 3 is too easy.',
                uk: 'Резинка 3, або 4, якщо 3 замало.',
              },
            },
            {
              exerciseId: 'band-overhead-triceps-extension',
              dose: reps(12, 15),
              equipment: [[band(3)]],
            },
          ],
          notes: {
            en: 'Back to back, rest after the pair.',
            uk: 'Без відпочинку між вправами, відпочинок після пари.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-A-8',
          exerciseId: 'plank',
          sets: 3,
          dose: hold(40, 60),
          equipment: [[MAT]],
        },
      ],
    },
    B: {
      id: 'B',
      title: { en: 'Workout B', uk: 'Тренування B' },
      items: [
        {
          kind: 'exercise',
          id: 'male-B-1',
          exerciseId: 'bulgarian-split-squat',
          sets: 3,
          dose: repsPerSide(8, 12),
          equipment: [
            [band(4, 5), BENCH],
            [band(4, 5), CHAIR],
          ],
          notes: {
            en: 'Rear foot on the sofa or a chair, front foot on the band, loop over the shoulders; 3 s lowering.',
            uk: 'Задня нога на дивані чи стільці, передня стопа на резинці, петля на плечах; опускання 3 с.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-B-2',
          exerciseId: 'band-pulldown',
          sets: 4,
          dose: reps(12, 15),
          equipment: [[band(2, 3), DOOR_ANCHOR], [band(2, 3)]],
          notes: {
            en: 'From the anchor at the top of the door, or band held overhead without an anchor.',
            uk: 'Від анкера у верхній частині дверей або резинка над головою без кріплення.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-B-3',
          exerciseId: 'band-floor-press',
          sets: 4,
          dose: reps(10, 15),
          equipment: [
            [band(4, 5), MAT],
            [bandsTogether(5, 2), MAT],
          ],
          notes: {
            en: 'Lying on the floor, band under the shoulder blades, press up.',
            uk: 'Лежачи на підлозі, резинка під лопатками, вижимайте вгору.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-B-4',
          exerciseId: 'band-deadlift',
          sets: 3,
          dose: reps(10, 15),
          equipment: [[bandsTogether(5, 3)], [bandsTogether(5, 4)]],
          notes: {
            en: 'Stand on both bands, conventional or sumo — whichever is more comfortable; 3 s lowering.',
            uk: 'Стійте на обох резинках, класична чи сумо — як зручніше; опускання 3 с.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-B-5',
          exerciseId: 'band-one-arm-row',
          sets: 3,
          dose: repsPerSide(12),
          equipment: [[band(4)]],
          notes: { en: 'Bent over, foot on the band.', uk: 'У нахилі, стопа на резинці.' },
        },
        {
          kind: 'exercise',
          id: 'male-B-6',
          exerciseId: 'band-lateral-raise',
          sets: 3,
          dose: reps(15),
          equipment: [[band(2)]],
          notes: { en: 'Standing on the band.', uk: 'Стоячи на резинці.' },
        },
        {
          kind: 'exercise',
          id: 'male-B-7',
          exerciseId: 'kneeling-band-crunch',
          sets: 3,
          dose: reps(15, 20),
          equipment: [[band(2, 3), DOOR_ANCHOR, MAT]],
          notes: {
            en: 'Kneeling, from the anchor at the top of the door. Hold the band ends by your head, curl the torso towards the knees with your abs; hips stay still.',
            uk: 'На колінах, від анкера у верхній частині дверей. Кінці резинки біля голови, скручуйте корпус до колін пресом; таз не рухається.',
          },
        },
        {
          kind: 'exercise',
          id: 'male-B-8',
          exerciseId: 'side-plank',
          sets: 2,
          dose: holdPerSide(30, 45),
          equipment: [[MAT]],
        },
      ],
    },
  },
  notes: [
    PROGRESSION_NOTE,
    {
      en: 'Weeks 1–2: 3 sets everywhere; after that as listed. Rest 60–90 s between sets, up to 2 min for legs.',
      uk: 'Тижні 1–2: по 3 підходи всюди, далі — як зазначено. Відпочинок між підходами 60–90 с, на ноги — до 2 хв.',
    },
    {
      en: 'Making legs harder when band 5 isn’t enough: (1) two bands together — 5+3 or 5+4, the resistances add up; this is the main way. (2) A wider stance on the band, or wrap the band around your hands — it gets shorter and is taut already at the bottom. (3) Single-leg work almost doubles the load: Bulgarian split squat and single-leg Romanian deadlift. (4) Tempo and pauses: 3–4 s lowering, 2 s pause at the bottom, “1½ reps” (down → halfway up → down again → up).',
      uk: 'Як зробити ноги важчими, коли рівня 5 замало: (1) дві резинки разом — 5+3 або 5+4, опори додаються; це основний спосіб. (2) Ширша стійка на резинці або намотайте резинку на кисті — вона коротшає й натягнута сильніше вже внизу. (3) На одній нозі вага майже подвоюється: болгарський присід і румунська тяга на одній нозі. (4) Темп і паузи: опускання 3–4 с, пауза 2 с унизу, «півтора повтори» (вниз → до середини → знову вниз → вгору).',
    },
    {
      en: 'Never stretch a band beyond about 2.5× its length — TPE doesn’t like it.',
      uk: 'Не розтягуйте резинку більш ніж приблизно в 2,5 раза від її довжини — TPE цього не любить.',
    },
    SAFETY_NOTE,
    SCHEDULE_NOTE,
    EQUIPMENT_NOTE,
    STORAGE_NOTE,
    {
      en: 'If after 1–2 months legs still get too little load even with two bands, the next step is kettlebells or adjustable dumbbells.',
      uk: 'Якщо через 1–2 місяці навіть із двома резинками ногам буде замало, наступний крок — гирі або розбірні гантелі.',
    },
  ],
};
