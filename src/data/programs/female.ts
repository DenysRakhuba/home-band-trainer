import type { Program } from '@/types';
import {
  BAR_7KG,
  BENCH,
  BODYWEIGHT,
  DOOR_ANCHOR,
  MAT,
  band,
  holdPerSide,
  reps,
  repsPerSide,
} from '../helpers';
import { STRETCHING_ROUTINE } from '../stretching';
import { PROGRESSION_NOTE, SAFETY_NOTE, SCHEDULE_NOTE, STORAGE_NOTE } from './common';

/** Back / glutes / core program for the `female` profile (indoors, 7 kg bar, light bands). */
export const femaleProgram: Program = {
  profile: 'female',
  title: { en: 'Back, glutes & core', uk: 'Спина, сідниці та кор' },
  setting: {
    en: 'At home, no column: standing or sitting on the band, with the 7 kg bar, or bodyweight. Only a mat is needed.',
    uk: 'У квартирі, без колони: стоячи чи сидячи на резинці, з грифом 7 кг або без снаряда. Потрібен лише килимок.',
  },
  durationMin: 45,
  rest: { betweenSetsSec: 50, legsBetweenSetsSec: 60, betweenItemsSec: 60 },
  earlySetsCap: 2,
  warmUp: {
    title: { en: 'Mobility warm-up', uk: 'Мобіліті-розминка' },
    durationMin: 8,
    steps: [
      { exerciseId: 'cat-cow', dose: reps(8), equipment: [[MAT]] },
      {
        exerciseId: 'open-book',
        dose: repsPerSide(6),
        equipment: [[MAT]],
        notes: { en: 'Lying on your side', uk: 'Лежачи на боці' },
      },
      { exerciseId: 'hip-circles', dose: reps(10) },
      {
        exerciseId: 'glute-bridge',
        dose: reps(10),
        equipment: [[MAT]],
        notes: { en: 'No weight', uk: 'Без ваги' },
      },
      { exerciseId: 'band-pull-apart', dose: reps(12), equipment: [[band(1)]] },
    ],
  },
  coolDown: STRETCHING_ROUTINE,
  workouts: {
    A: {
      id: 'A',
      title: { en: 'Workout A', uk: 'Тренування A' },
      items: [
        {
          kind: 'exercise',
          id: 'female-A-1',
          exerciseId: 'bar-squat',
          sets: 3,
          dose: reps(12),
          equipment: [[BAR_7KG]],
          notes: {
            en: 'Bar at the chest or on the shoulders.',
            uk: 'Гриф біля грудей або на плечах.',
          },
        },
        {
          kind: 'exercise',
          id: 'female-A-2',
          exerciseId: 'bar-romanian-deadlift',
          sets: 3,
          dose: reps(12),
          equipment: [[BAR_7KG]],
          notes: {
            en: 'Hips back, bar slides along the thighs, back flat.',
            uk: 'Таз назад, гриф ковзає по стегнах, спина рівна.',
          },
        },
        {
          kind: 'exercise',
          id: 'female-A-3',
          exerciseId: 'seated-band-row',
          sets: 3,
          dose: reps(12, 15),
          equipment: [[band(1, 2), MAT]],
          notes: {
            en: 'Legs forward, band behind the feet, squeeze the shoulder blades.',
            uk: 'Ноги вперед, резинка за стопами, зводьте лопатки.',
          },
        },
        {
          kind: 'exercise',
          id: 'female-A-4',
          exerciseId: 'bird-dog',
          sets: 3,
          dose: repsPerSide(8),
          equipment: [[MAT]],
          notes: { en: 'Pause 2 s.', uk: 'Пауза 2 с.' },
        },
        {
          kind: 'exercise',
          id: 'female-A-5',
          exerciseId: 'bar-glute-bridge',
          sets: 3,
          dose: reps(12, 15),
          equipment: [[BAR_7KG, MAT]],
          notes: {
            en: 'Folded towel under the bar, pause 2 s at the top.',
            uk: 'Під гриф — складений рушник, пауза 2 с угорі.',
          },
        },
        {
          kind: 'exercise',
          id: 'female-A-6',
          exerciseId: 'band-pull-apart',
          sets: 3,
          dose: reps(15),
          equipment: [[band(1)]],
          notes: { en: 'Straight arms.', uk: 'Прямі руки.' },
        },
        {
          kind: 'exercise',
          id: 'female-A-7',
          exerciseId: 'dead-bug',
          sets: 3,
          dose: repsPerSide(8),
          equipment: [[MAT]],
          notes: { en: 'Lower back pressed to the floor.', uk: 'Поперек притиснутий до підлоги.' },
        },
      ],
    },
    B: {
      id: 'B',
      title: { en: 'Workout B', uk: 'Тренування B' },
      items: [
        {
          kind: 'exercise',
          id: 'female-B-1',
          exerciseId: 'reverse-lunge',
          sets: 3,
          dose: repsPerSide(10),
          equipment: [[BODYWEIGHT], [BAR_7KG]],
          notes: {
            en: 'Start without weight, then add the bar.',
            uk: 'Спочатку без ваги, потім із грифом.',
          },
          early: { equipment: [[BODYWEIGHT]] },
        },
        {
          kind: 'exercise',
          id: 'female-B-2',
          exerciseId: 'bar-bent-over-row',
          sets: 3,
          dose: reps(12),
          equipment: [[BAR_7KG]],
          notes: { en: 'Back flat.', uk: 'Спина рівна.' },
        },
        {
          kind: 'exercise',
          id: 'female-B-3',
          exerciseId: 'band-pulldown',
          sets: 3,
          dose: reps(12),
          equipment: [[band(1)], [band(1), DOOR_ANCHOR]],
          notes: {
            en: 'Stretch the band overhead down to the chest, or pull from the anchor at the top of the door.',
            uk: 'Розтягуйте резинку над головою до грудей або тягніть від анкера у верхній частині дверей.',
          },
        },
        {
          kind: 'exercise',
          id: 'female-B-4',
          exerciseId: 'prone-y-t-raise',
          sets: 3,
          dose: reps(10),
          equipment: [[MAT]],
        },
        {
          kind: 'superset',
          id: 'female-B-5',
          sets: 2,
          parts: [
            {
              exerciseId: 'clamshell',
              dose: repsPerSide(15),
              equipment: [[MAT], [band(1), MAT]],
              notes: {
                en: 'Optional: band 1 folded in half above the knees.',
                uk: 'За бажанням: резинка 1, складена вдвічі, над колінами.',
              },
            },
            { exerciseId: 'side-lying-leg-raise', dose: repsPerSide(12), equipment: [[MAT]] },
          ],
        },
        {
          kind: 'exercise',
          id: 'female-B-6',
          exerciseId: 'incline-push-up',
          sets: 3,
          dose: reps(8, 12),
          equipment: [[BENCH]],
          notes: { en: 'Hands on a sofa or table.', uk: 'Упор на диван або стіл.' },
        },
        {
          kind: 'exercise',
          id: 'female-B-7',
          exerciseId: 'knee-side-plank',
          sets: 2,
          dose: holdPerSide(20, 30),
          equipment: [[MAT]],
        },
      ],
    },
  },
  notes: [
    PROGRESSION_NOTE,
    {
      en: 'Structure: mobility 8 min → strength 25 min → stretching 12 min. Weeks 1–2: 2 sets; from week 3: 3 sets. Rest 45–60 s.',
      uk: 'Структура: мобіліті 8 хв → сила 25 хв → розтяжка 12 хв. Тижні 1–2: по 2 підходи, з тижня 3 — по 3. Відпочинок 45–60 с.',
    },
    {
      en: 'Focus: back muscles, glutes and core that support the lower back.',
      uk: 'Акцент: м’язи спини, сідниці й кор, які тримають поперек.',
    },
    SAFETY_NOTE,
    SCHEDULE_NOTE,
    {
      en: 'Door anchor is optional and for light bands only: hinge side, door closed.',
      uk: 'Дверний анкер — за бажанням і лише для легких резинок: з боку петель, двері зачинені.',
    },
    STORAGE_NOTE,
    {
      en: 'Keep the usual morning stretching on rest days. If there is any back history (disc herniation, frequent back spasms), see a physiotherapist before starting.',
      uk: 'У дні без тренувань ранкова розтяжка залишається як була. Якщо зі спиною вже є історія (грижа, часті прострели), перед стартом варто показатися фізіотерапевту.',
    },
  ],
};
