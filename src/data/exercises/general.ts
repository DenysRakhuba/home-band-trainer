import { BODYWEIGHT, MAT, band, defineExercises } from '../helpers';

/** Warm-up / general exercises (pulse raiser and movement-prep drills). */
export const GENERAL_EXERCISES = defineExercises({
  'jog-in-place': {
    name: { en: 'Jumps in Place', uk: 'Стрибки на місці' },
    category: 'cardio',
    isLegDominant: false,
    cues: [
      {
        en: 'Small, springy jumps on the balls of your feet',
        uk: 'Невисокі пружні стрибки на передній частині стопи',
      },
      {
        en: 'Land softly with slightly bent knees',
        uk: 'Приземляйтеся м’яко, коліна злегка зігнуті',
      },
      {
        en: 'Swing your arms naturally and breathe steadily',
        uk: 'Природно працюйте руками, дихайте рівно',
      },
      { en: 'Jogging in place works too', uk: 'Можна замінити бігом на місці' },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
  'band-pull-apart': {
    name: { en: 'Band Pull-Apart', uk: 'Розведення резинки перед грудьми' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Hold the band at chest height with straight arms',
        uk: 'Тримайте резинку на рівні грудей прямими руками',
      },
      {
        en: 'Pull it apart by squeezing your shoulder blades together',
        uk: 'Розтягуйте її, зводячи лопатки',
      },
      { en: 'Keep shoulders down, return slowly', uk: 'Плечі опущені, повертайтеся повільно' },
    ],
    defaultEquipment: [[band(1)]],
  },
  'bodyweight-squat': {
    name: { en: 'Bodyweight Squat', uk: 'Присідання без ваги' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      { en: 'Feet shoulder-width apart, chest up', uk: 'Стопи на ширині плечей, груди підняті' },
      {
        en: 'Sit hips back and down, knees track over toes',
        uk: 'Відводьте таз назад і вниз, коліна йдуть за носками',
      },
      { en: 'Stand up through the whole foot', uk: 'Вставайте, відштовхуючись усією стопою' },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
  'reverse-lunge': {
    name: { en: 'Reverse Lunge', uk: 'Випади назад' },
    category: 'strength',
    isLegDominant: true,
    cues: [
      {
        en: 'Step back and lower the back knee towards the floor',
        uk: 'Зробіть крок назад і опустіть заднє коліно до підлоги',
      },
      {
        en: 'Keep your torso upright, front knee over the foot',
        uk: 'Корпус рівний, переднє коліно над стопою',
      },
      {
        en: 'Push through the front heel to return',
        uk: 'Повертайтеся, відштовхуючись п’ятою передньої ноги',
      },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
  'hip-hinge': {
    name: { en: 'Hip Hinge', uk: 'Нахили вперед з рівною спиною' },
    category: 'mobility',
    isLegDominant: false,
    cues: [
      { en: 'Soft knees, push your hips back', uk: 'Коліна злегка зігнуті, таз відводьте назад' },
      {
        en: 'Keep your back flat, lean forward until hamstrings stretch',
        uk: 'Спина рівна, нахиляйтеся до натягу задньої поверхні стегна',
      },
      { en: 'Squeeze glutes to stand tall', uk: 'Випрямляйтеся, напружуючи сідниці' },
    ],
    defaultEquipment: [[BODYWEIGHT]],
  },
  'push-up': {
    name: { en: 'Push-Up', uk: 'Віджимання' },
    category: 'strength',
    isLegDominant: false,
    cues: [
      {
        en: 'Hands under shoulders, body in one straight line',
        uk: 'Долоні під плечима, тіло — одна пряма лінія',
      },
      {
        en: 'Lower your chest close to the floor, elbows at about 45°',
        uk: 'Опускайте груди майже до підлоги, лікті під кутом ~45°',
      },
      {
        en: 'Brace your core, don’t let hips sag',
        uk: 'Напружте прес, не прогинайтеся в попереку',
      },
    ],
    defaultEquipment: [[MAT]],
  },
});
