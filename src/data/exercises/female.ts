import { BAR_7KG, BENCH, BODYWEIGHT, MAT, band, defineExercises } from '../helpers';

/** Exercises of the female program: mobility warm-up and workouts A and B. */
export const FEMALE_EXERCISES = defineExercises({
  // Mobility
  'cat-cow': {
    name: { en: 'Cat-Cow', uk: 'Кішка-корова' },
    category: 'mobility',
    isLegDominant: false,
    cues: [
      {
        en: 'On all fours, hands under shoulders, knees under hips',
        uk: 'Упор стоячи на колінах, долоні під плечима, коліна під тазом',
      },
      {
        en: 'Exhale and round your back up, tuck the chin',
        uk: 'На видиху округліть спину вгору, підборіддя до грудей',
      },
      {
        en: 'Inhale and let the belly drop, lift chest and gaze',
        uk: 'На вдиху прогніться, груди й погляд вперед-угору',
      },
      { en: 'Move slowly, one vertebra at a time', uk: 'Рухайтеся повільно, хребець за хребцем' },
    ],
    defaultEquipment: [[MAT]],
  },
  'open-book': {
    name: { en: 'Open Book', uk: '«Відкрита книга»' },
    category: 'mobility',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your side, knees bent to 90°, arms straight in front',
        uk: 'Лягте на бік, коліна зігнуті під 90°, руки прямі перед собою',
      },
      {
        en: 'Open the top arm over to the other side, following it with your eyes',
        uk: 'Відкрийте верхню руку на інший бік, проводжаючи її поглядом',
      },
      { en: 'Keep the knees together on the floor', uk: 'Коліна разом і залишаються на підлозі' },
    ],
    defaultEquipment: [[MAT]],
  },
  'hip-circles': {
    name: { en: 'Hip Circles', uk: 'Кола тазом' },
    category: 'mobility',
    isLegDominant: false,
    cues: [
      {
        en: 'Stand with feet hip-width apart, hands on hips',
        uk: 'Стопи на ширині таза, руки на поясі',
      },
      { en: 'Draw slow, wide circles with the pelvis', uk: 'Повільно описуйте тазом широкі кола' },
      { en: 'Switch direction halfway', uk: 'На половині змініть напрямок' },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
  'glute-bridge': {
    name: { en: 'Glute Bridge', uk: 'Сідничний міст' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Lie on your back, knees bent, feet flat near your hips',
        uk: 'Лягте на спину, коліна зігнуті, стопи на підлозі біля таза',
      },
      {
        en: 'Drive through your heels and lift the hips',
        uk: 'Піднімайте таз, тиснучи п’ятами в підлогу',
      },
      { en: 'Squeeze glutes at the top, ribs down', uk: 'Стискайте сідниці вгорі, ребра опущені' },
    ],
    defaultEquipment: [[MAT]],
  },

  // Workout A
  'bar-squat': {
    name: { en: 'Bar Squat', uk: 'Присідання з грифом' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Hold the bar at your chest or rest it on your shoulders',
        uk: 'Тримайте гриф біля грудей або на плечах',
      },
      {
        en: 'Sit hips back and down, knees track over toes',
        uk: 'Відводьте таз назад і вниз, коліна йдуть за носками',
      },
      {
        en: 'Keep the chest up and stand through the whole foot',
        uk: 'Груди підняті, вставайте через усю стопу',
      },
    ],
    defaultEquipment: [[BAR_7KG]],
  },
  'bar-romanian-deadlift': {
    name: { en: 'Bar Romanian Deadlift', uk: 'Румунська тяга з грифом' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Push hips back, the bar slides down along your thighs',
        uk: 'Відводьте таз назад, гриф ковзає по стегнах',
      },
      { en: 'Back flat, soft knees', uk: 'Спина рівна, коліна злегка зігнуті' },
      { en: 'Stand up by squeezing your glutes', uk: 'Випрямляйтеся, напружуючи сідниці' },
    ],
    defaultEquipment: [[BAR_7KG]],
  },
  'seated-band-row': {
    name: { en: 'Seated Band Row', uk: 'Тяга резинки до пояса сидячи' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Sit on the floor, legs straight, band looped around your feet',
        uk: 'Сядьте на підлогу, ноги прямі, резинка за стопами',
      },
      {
        en: 'Sit tall and pull elbows back to your waist',
        uk: 'Спина рівна, тягніть лікті назад до пояса',
      },
      {
        en: 'Squeeze shoulder blades together, return slowly',
        uk: 'Зводьте лопатки, повертайтеся повільно',
      },
    ],
    defaultEquipment: [[band(1, 2), MAT]],
  },
  'bird-dog': {
    name: { en: 'Bird Dog', uk: '«Птах-собака»' },
    category: 'core',
    isLegDominant: false,
    cues: [
      { en: 'On all fours, back flat', uk: 'Упор стоячи на колінах, спина рівна' },
      {
        en: 'Reach the opposite arm and leg out long',
        uk: 'Витягніть протилежні руку та ногу в лінію',
      },
      {
        en: 'Hold 2 s without rotating the pelvis',
        uk: 'Затримайтеся на 2 с, таз не розвертається',
      },
    ],
    defaultEquipment: [[MAT]],
  },
  'bar-glute-bridge': {
    name: { en: 'Bar Glute Bridge', uk: 'Сідничний міст з грифом' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Bar across your hips on a folded towel',
        uk: 'Гриф на стегнах, під нього — складений рушник',
      },
      {
        en: 'Drive through your heels and lift the hips',
        uk: 'Піднімайте таз, тиснучи п’ятами в підлогу',
      },
      { en: 'Pause 2 s at the top, squeeze glutes', uk: 'Пауза 2 с угорі, стискайте сідниці' },
    ],
    defaultEquipment: [[BAR_7KG, MAT]],
  },
  'dead-bug': {
    name: { en: 'Dead Bug', uk: '«Мертвий жук»' },
    category: 'core',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your back, arms up, knees at 90°',
        uk: 'Лягте на спину, руки вгору, коліна під 90°',
      },
      { en: 'Press your lower back into the floor', uk: 'Притисніть поперек до підлоги' },
      {
        en: 'Slowly lower the opposite arm and leg, then switch',
        uk: 'Повільно опускайте протилежні руку та ногу, потім змініть',
      },
    ],
    defaultEquipment: [[MAT]],
  },

  // Workout B
  'bar-bent-over-row': {
    name: { en: 'Bar Bent-Over Row', uk: 'Тяга грифа в нахилі' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Hinge forward with a flat back, soft knees',
        uk: 'Нахиліться вперед з рівною спиною, коліна злегка зігнуті',
      },
      { en: 'Pull the bar to your lower ribs', uk: 'Тягніть гриф до нижніх ребер' },
      { en: 'Squeeze shoulder blades, lower slowly', uk: 'Зводьте лопатки, опускайте повільно' },
    ],
    defaultEquipment: [[BAR_7KG]],
  },
  'prone-y-t-raise': {
    name: { en: 'Prone Y-T Raise', uk: 'Підйоми рук «Y» і «T» лежачи на животі' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie face down, forehead just above the mat',
        uk: 'Лягте на живіт, лоб трохи над килимком',
      },
      {
        en: 'Lift straight arms in a Y, then in a T',
        uk: 'Піднімайте прямі руки буквою «Y», потім буквою «T»',
      },
      {
        en: 'Thumbs up, shoulder blades down and back',
        uk: 'Великі пальці вгору, лопатки вниз і назад',
      },
    ],
    defaultEquipment: [[MAT]],
  },
  clamshell: {
    name: { en: 'Clamshell', uk: '«Розкладачка»' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your side, knees bent, feet together',
        uk: 'Лягте на бік, коліна зігнуті, стопи разом',
      },
      {
        en: 'Open the top knee without rolling the pelvis back',
        uk: 'Відводьте верхнє коліно, не заваливаючи таз назад',
      },
      {
        en: 'Optional: band folded in half above the knees',
        uk: 'За бажанням: резинка, складена вдвічі, над колінами',
      },
    ],
    defaultEquipment: [[MAT], [band(1), MAT]],
  },
  'side-lying-leg-raise': {
    name: { en: 'Side-Lying Leg Raise', uk: 'Відведення прямої ноги лежачи на боці' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your side, bottom knee bent for balance',
        uk: 'Лягте на бік, нижнє коліно зігнуте для стійкості',
      },
      {
        en: 'Lift the straight top leg, toes pointing forward',
        uk: 'Піднімайте пряму верхню ногу, носок дивиться вперед',
      },
      {
        en: 'Keep the leg slightly behind the body line, lower slowly',
        uk: 'Нога трохи позаду лінії тіла, опускайте повільно',
      },
    ],
    defaultEquipment: [[MAT]],
  },
  'incline-push-up': {
    name: { en: 'Incline Push-Up', uk: 'Віджимання з упором на диван або стіл' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Hands on the edge of a sofa or table, body straight',
        uk: 'Долоні на краю дивана чи столу, тіло пряме',
      },
      {
        en: 'Lower your chest to the edge, elbows at about 45°',
        uk: 'Опускайте груди до краю, лікті під кутом ~45°',
      },
      { en: 'Brace your core and press back up', uk: 'Напружте прес і вижміться вгору' },
    ],
    defaultEquipment: [[BENCH]],
  },
  'knee-side-plank': {
    name: { en: 'Knee Side Plank', uk: 'Бокова планка з колін' },
    category: 'core',
    isLegDominant: false,
    cues: [
      {
        en: 'Elbow under the shoulder, knees bent and stacked',
        uk: 'Лікоть під плечем, коліна зігнуті й лежать одне на одному',
      },
      {
        en: 'Lift the hips into a line from knees to head',
        uk: 'Підніміть таз — лінія від колін до голови',
      },
      { en: 'Don’t let the hips drop, breathe steadily', uk: 'Не опускайте таз, дихайте рівно' },
    ],
    defaultEquipment: [[MAT]],
  },
});
