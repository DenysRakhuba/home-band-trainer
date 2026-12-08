import {
  BAR_7KG,
  BENCH,
  CHAIR,
  DOOR_ANCHOR,
  MAT,
  band,
  bandsTogether,
  defineExercises,
} from '../helpers';

/** Exercises of the male program, workouts A and B. */
export const MALE_EXERCISES = defineExercises({
  // Workout A
  'band-squat': {
    name: { en: 'Band Squat', uk: 'Присідання з резинкою' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Stand on the bands with a wide stance; loops over the shoulders behind the neck',
        uk: 'Станьте на резинки широко; петлі на плечах за шиєю',
      },
      {
        en: 'Put the protective sleeve under the bands on your shoulders',
        uk: 'Під резинки на плечах підкладіть захисну накладку',
      },
      {
        en: 'Lower for 3 s, hips back and down, pause at the bottom',
        uk: 'Опускайтеся 3 с, таз назад і вниз, пауза внизу',
      },
      {
        en: 'Drive up through the whole foot, chest up',
        uk: 'Вставайте через усю стопу, груди підняті',
      },
    ],
    defaultEquipment: [[bandsTogether(5, 3)], [bandsTogether(5, 4)]],
  },
  'band-push-up': {
    name: { en: 'Band Push-Up', uk: 'Віджимання з резинкою' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Band across your upper back, ends pinned under your palms',
        uk: 'Резинка поперек спини, кінці притиснуті долонями',
      },
      {
        en: 'Body in one straight line, core braced',
        uk: 'Тіло — одна пряма лінія, прес напружений',
      },
      {
        en: 'Lower the chest close to the floor, press up fully',
        uk: 'Опускайте груди майже до підлоги, вижимайте до кінця',
      },
      { en: 'Too easy? Put your feet up on the sofa', uk: 'Стало легко — ноги на диван' },
    ],
    defaultEquipment: [[band(2, 3), MAT]],
  },
  'band-bent-over-row': {
    name: { en: 'Band Bent-Over Row', uk: 'Тяга резинки в нахилі двома руками' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand on the band, hinge forward to about 45° with a flat back',
        uk: 'Станьте на резинку, нахиліться приблизно на 45°, спина рівна',
      },
      {
        en: 'Pull to the waist, elbows close to the body',
        uk: 'Тягніть до пояса, лікті близько до корпусу',
      },
      {
        en: 'Pause 1 s and squeeze the shoulder blades, lower slowly',
        uk: 'Пауза 1 с, зведіть лопатки, опускайте повільно',
      },
    ],
    defaultEquipment: [[band(4, 5)], [bandsTogether(5, 2)]],
  },
  'band-single-leg-rdl': {
    name: {
      en: 'Band Single-Leg Romanian Deadlift',
      uk: 'Румунська тяга на одній нозі з резинкою',
    },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Stand on the band with one foot, free hand on the wall for balance',
        uk: 'Станьте на резинку однією стопою, вільною рукою тримайтеся за стіну',
      },
      {
        en: 'Push the hips back, free leg goes back, back flat',
        uk: 'Відводьте таз назад, вільна нога йде назад, спина рівна',
      },
      {
        en: 'Stand up by squeezing the glute of the standing leg',
        uk: 'Випрямляйтеся, напружуючи сідницю опорної ноги',
      },
    ],
    defaultEquipment: [[band(4, 5)]],
  },
  'band-overhead-press': {
    name: { en: 'Band Overhead Press', uk: 'Жим резинки над головою стоячи' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand on the band, hands at shoulder height',
        uk: 'Станьте на резинку, руки на рівні плечей',
      },
      {
        en: 'Press straight up, biceps by your ears',
        uk: 'Вижимайте вертикально вгору, біцепси біля вух',
      },
      {
        en: 'Brace glutes and core, don’t arch your lower back',
        uk: 'Напружте сідниці й прес, не прогинайте поперек',
      },
    ],
    defaultEquipment: [[band(3)]],
  },
  'face-pull': {
    name: { en: 'Face Pull', uk: 'Тяга до обличчя' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Band from the door anchor at face height',
        uk: 'Резинка від дверного анкера на рівні обличчя',
      },
      {
        en: 'Pull towards your forehead, elbows high and wide',
        uk: 'Тягніть до лоба, лікті високо й широко',
      },
      {
        en: 'Finish with hands beside your ears, squeeze rear delts',
        uk: 'У кінці руки біля вух, стискайте задні дельти',
      },
    ],
    defaultEquipment: [[band(2, 3), DOOR_ANCHOR]],
  },
  'band-biceps-curl': {
    name: { en: 'Band Biceps Curl', uk: 'Згинання рук на біцепс з резинкою' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand on the band, elbows pinned to your sides',
        uk: 'Станьте на резинку, лікті притиснуті до боків',
      },
      { en: 'Curl up without swinging the body', uk: 'Згинайте руки без розгойдування корпусу' },
      { en: 'Lower slowly to full extension', uk: 'Повільно опускайте до повного випрямлення' },
    ],
    defaultEquipment: [[band(3, 4)]],
  },
  'band-overhead-triceps-extension': {
    name: { en: 'Band Overhead Triceps Extension', uk: 'Розгинання рук над головою з резинкою' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Band under your back foot, hands behind your head',
        uk: 'Резинка під задньою стопою, руки за головою',
      },
      {
        en: 'Elbows point up and stay close to your head',
        uk: 'Лікті дивляться вгору й тримаються біля голови',
      },
      {
        en: 'Straighten your arms fully, lower under control',
        uk: 'Повністю випрямляйте руки, опускайте під контролем',
      },
    ],
    defaultEquipment: [[band(3)]],
  },
  plank: {
    name: { en: 'Plank', uk: 'Планка' },
    category: 'core',
    isLegDominant: false,
    cues: [
      {
        en: 'Elbows under shoulders, body in one straight line',
        uk: 'Лікті під плечима, тіло — одна пряма лінія',
      },
      { en: 'Squeeze glutes and brace your abs', uk: 'Напружте сідниці та прес' },
      {
        en: 'Breathe steadily, don’t let hips sag or rise',
        uk: 'Дихайте рівно, таз не провисає й не задирається',
      },
    ],
    defaultEquipment: [[MAT]],
  },

  // Workout B
  'bulgarian-split-squat': {
    name: { en: 'Bulgarian Split Squat', uk: 'Болгарський присід' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Rear foot on the sofa or a chair, front foot on the band, loop over the shoulders',
        uk: 'Задня стопа на дивані чи стільці, передня — на резинці, петля на плечах',
      },
      { en: 'Lower for 3 s, straight down', uk: 'Опускайтеся вертикально вниз за 3 с' },
      {
        en: 'Front knee over the foot, torso slightly forward',
        uk: 'Переднє коліно над стопою, корпус трохи нахилений вперед',
      },
      {
        en: 'Push up through the front heel',
        uk: 'Піднімайтеся, відштовхуючись п’ятою передньої ноги',
      },
    ],
    defaultEquipment: [
      [band(4, 5), BENCH],
      [band(4, 5), CHAIR],
    ],
  },
  'band-pulldown': {
    name: { en: 'Band Pulldown', uk: 'Тяга резинки зверху до грудей' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Band from a high door anchor, or held overhead with both hands',
        uk: 'Резинка від анкера вгорі дверей або над головою в обох руках',
      },
      {
        en: 'Pull elbows down and back towards your ribs',
        uk: 'Тягніть лікті вниз і назад до ребер',
      },
      {
        en: 'Squeeze shoulder blades down, return slowly',
        uk: 'Зводьте лопатки вниз, повертайтеся повільно',
      },
    ],
    defaultEquipment: [[band(2, 3), DOOR_ANCHOR], [band(2, 3)]],
  },
  'band-floor-press': {
    name: { en: 'Band Floor Press', uk: 'Жим резинки лежачи на підлозі' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your back, band under the shoulder blades, ends in your hands',
        uk: 'Лягте на спину, резинка під лопатками, кінці в руках',
      },
      {
        en: 'Press straight up over the chest until arms are straight',
        uk: 'Вижимайте вертикально вгору над грудьми до прямих рук',
      },
      {
        en: 'Lower slowly until the elbows lightly touch the floor',
        uk: 'Опускайте повільно, доки лікті легко не торкнуться підлоги',
      },
    ],
    defaultEquipment: [
      [band(4, 5), MAT],
      [bandsTogether(5, 2), MAT],
    ],
  },
  'band-hip-thrust': {
    name: { en: 'Band Hip Thrust', uk: 'Сідничний міст з плечима на дивані з резинкою' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Shoulders on the edge of the sofa, feet flat on the floor',
        uk: 'Плечі на краю дивана, стопи на підлозі',
      },
      {
        en: 'Band across the hips, ends pinned to the floor by your hands',
        uk: 'Резинка через стегна, кінці притиснуті руками до підлоги',
      },
      {
        en: 'Drive the hips up until the body is level, squeeze the glutes',
        uk: 'Піднімайте таз до горизонталі, стискайте сідниці',
      },
      {
        en: 'Chin tucked, don’t arch your lower back',
        uk: 'Підборіддя до грудей, не прогинайте поперек',
      },
    ],
    defaultEquipment: [
      [band(5), BENCH],
      [band(5), BAR_7KG, BENCH],
    ],
  },
  'band-one-arm-row': {
    name: { en: 'Band One-Arm Row', uk: 'Тяга резинки однією рукою в нахилі' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Foot on the band, hinge forward with a flat back',
        uk: 'Стопа на резинці, нахил уперед з рівною спиною',
      },
      { en: 'Pull your elbow back towards the hip', uk: 'Тягніть лікоть назад до стегна' },
      { en: 'Don’t twist the torso, lower slowly', uk: 'Не скручуйте корпус, опускайте повільно' },
    ],
    defaultEquipment: [[band(4)]],
  },
  'band-lateral-raise': {
    name: { en: 'Band Lateral Raise', uk: 'Махи руками в сторони з резинкою' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand on the band, slight bend in the elbows',
        uk: 'Станьте на резинку, лікті злегка зігнуті',
      },
      {
        en: 'Raise arms out to shoulder height, lead with the elbows',
        uk: 'Піднімайте руки в сторони до рівня плечей, ведуть лікті',
      },
      { en: 'Shoulders down, lower slowly', uk: 'Плечі опущені, опускайте повільно' },
    ],
    defaultEquipment: [[band(2)]],
  },
  'pallof-press': {
    name: { en: 'Pallof Press', uk: 'Жим Паллофа' },
    category: 'core',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand side-on to the door, band from the anchor at chest height',
        uk: 'Станьте боком до дверей, резинка від анкера на рівні грудей',
      },
      {
        en: 'Press straight forward and resist the rotation',
        uk: 'Вижимайте прямо вперед, не дозволяючи корпусу повертатися',
      },
      {
        en: 'Hold 2 s with arms straight, return to the chest',
        uk: 'Затримка 2 с на прямих руках, поверніть до грудей',
      },
    ],
    defaultEquipment: [[band(2, 3), DOOR_ANCHOR]],
  },
  'side-plank': {
    name: { en: 'Side Plank', uk: 'Бокова планка' },
    category: 'core',
    isLegDominant: false,
    cues: [
      {
        en: 'Elbow under the shoulder, feet stacked',
        uk: 'Лікоть під плечем, стопи одна на одній',
      },
      {
        en: 'Lift the hips into one straight line',
        uk: 'Підніміть таз, щоб тіло стало прямою лінією',
      },
      { en: 'Don’t let the hips drop, breathe steadily', uk: 'Не опускайте таз, дихайте рівно' },
    ],
    defaultEquipment: [[MAT]],
  },
});
