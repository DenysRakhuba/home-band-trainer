import { BODYWEIGHT, MAT, band, defineExercises } from '../helpers';

/** Static stretches used in the stretching routine and cool-downs. */
export const STRETCH_EXERCISES = defineExercises({
  'childs-pose': {
    name: { en: 'Child’s Pose', uk: 'Поза дитини' },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Kneel, sit back on your heels and fold forward',
        uk: 'Станьте на коліна, сядьте на п’яти й нахиліться вперед',
      },
      {
        en: 'Reach your arms forward, forehead to the mat',
        uk: 'Витягніть руки вперед, лоб на килимок',
      },
      { en: 'Breathe slowly into your back', uk: 'Повільно дихайте «у спину»' },
    ],
    defaultEquipment: [[MAT]],
  },
  'hip-flexor-stretch': {
    name: { en: 'Half-Kneeling Hip Flexor Stretch', uk: 'Розтяжка згиначів стегна в напіввипаді' },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Half-kneel with the back knee on the floor',
        uk: 'Напіввипад, заднє коліно на підлозі',
      },
      { en: 'Tuck the pelvis and shift hips forward', uk: 'Підкрутіть таз і подайте його вперед' },
      {
        en: 'Feel the stretch at the front of the back hip, don’t arch',
        uk: 'Натяг — спереду стегна задньої ноги, не прогинайте поперек',
      },
    ],
    defaultEquipment: [[MAT]],
  },
  'hamstring-band-stretch': {
    name: {
      en: 'Supine Hamstring Stretch with Band',
      uk: 'Розтяжка задньої поверхні стегна з резинкою лежачи',
    },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your back, band looped around one foot',
        uk: 'Лягте на спину, резинка на одній стопі',
      },
      {
        en: 'Raise the straight leg until you feel a stretch',
        uk: 'Піднімайте пряму ногу до відчутного натягу',
      },
      {
        en: 'Keep the other leg and lower back on the floor',
        uk: 'Інша нога й поперек лежать на підлозі',
      },
    ],
    defaultEquipment: [[band(1, 2), MAT]],
  },
  'figure-four-stretch': {
    name: { en: 'Figure-Four Stretch', uk: 'Розтяжка сідниць «четвірка» лежачи' },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your back, cross one ankle over the opposite knee',
        uk: 'Лягте на спину, покладіть щиколотку на коліно іншої ноги',
      },
      { en: 'Pull the bottom thigh towards your chest', uk: 'Підтягніть нижнє стегно до грудей' },
      {
        en: 'Keep your head and shoulders relaxed on the floor',
        uk: 'Голова й плечі розслаблені на підлозі',
      },
    ],
    defaultEquipment: [[MAT]],
  },
  'supine-twist': {
    name: { en: 'Supine Twist', uk: 'Скручування лежачи на спині' },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Lie on your back, knees bent, arms out wide',
        uk: 'Лягте на спину, коліна зігнуті, руки в сторони',
      },
      { en: 'Let both knees fall to one side', uk: 'Опустіть обидва коліна в один бік' },
      { en: 'Keep both shoulders on the floor', uk: 'Обидва плечі залишаються на підлозі' },
    ],
    defaultEquipment: [[MAT]],
  },
  'chest-doorway-stretch': {
    name: { en: 'Doorway Chest Stretch', uk: 'Розтяжка грудних м’язів у дверному отворі' },
    category: 'stretch',
    isLegDominant: false,
    cues: [
      {
        en: 'Forearm on the door frame, elbow at shoulder height',
        uk: 'Передпліччя на дверному косяку, лікоть на рівні плеча',
      },
      { en: 'Step through and lean the torso forward', uk: 'Зробіть крок і подайте корпус уперед' },
      {
        en: 'Keep the shoulder down, stretch to tension, not pain',
        uk: 'Плече опущене, тягніть до натягу, не до болю',
      },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
});
