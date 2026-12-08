import type { LocalizedText } from '@/types';

/** Progression rule shared by both programs. */
export const PROGRESSION_NOTE: LocalizedText = {
  en: 'Progression: in weeks 1–2 do fewer sets and keep 2–3 reps in reserve — tendons adapt slower than muscles. Once you hit the top of the rep range in every set with 1–2 reps in reserve, progress in ONE way: a heavier band, a step further from the anchor, two bands together, 3 s lowering, or a 1–2 s pause at peak tension.',
  uk: 'Прогресія: на тижнях 1–2 робіть менше підходів і залишайте 2–3 повтори в запасі — зв’язки адаптуються повільніше за м’язи. Щойно в усіх підходах виходить верхня межа повторів із запасом 1–2, ускладнюйте ОДНИМ способом: резинка на рівень важча, крок далі від кріплення, дві резинки разом, повільне опускання (3 с) або пауза 1–2 с у точці максимального натягу.',
};

/** Safety rules shared by both programs. */
export const SAFETY_NOTE: LocalizedText = {
  en: 'Safety: check bands for cracks and tears before every workout. Never aim a stretched band at your face. Keep your foot firmly in the middle of the band. Stop on sharp or shooting pain (especially down the leg); if it recurs, see a physiotherapist.',
  uk: 'Безпека: перед тренуванням перевіряйте резинки на тріщини й надриви. Не спрямовуйте натягнуту резинку в обличчя. Стопа має стояти на резинці надійно, по центру. Гострий або простріливий біль (особливо в ногу) — припиніть вправу; якщо повторюється — до фізіотерапевта.',
};

/** Weekly schedule shared by both programs. */
export const SCHEDULE_NOTE: LocalizedText = {
  en: 'Schedule: 2–3 times a week (e.g. Mon/Wed/Fri), alternating A and B: week 1 — A, B, A; week 2 — B, A, B. With only 2 sessions a week, just do A and B.',
  uk: 'Розклад: 2–3 рази на тиждень (напр. Пн/Ср/Пт), тренування A і B чергуються: тиждень 1 — A, B, A; тиждень 2 — B, A, B. Якщо виходить лише 2 рази — просто A і B.',
};

/** Band storage rule shared by both programs. */
export const STORAGE_NOTE: LocalizedText = {
  en: 'Store bands indoors: TPE stiffens in the cold and tears faster.',
  uk: 'Зберігайте резинки в квартирі: на морозі TPE дубіє й швидше рветься.',
};

/**
 * Equipment rules for indoor band training: protective sleeves, the door anchor
 * and where heavy bands may be used.
 */
export const EQUIPMENT_NOTE: LocalizedText = {
  en: 'Protective sleeves go under the band on your shoulders in squats so it doesn’t press on the neck (if you return to the balcony in spring, wrap them around the column so the band doesn’t fray). Door anchor: hinge side only, door closed (ideally locked) so it’s pulled into the frame and nobody opens it; interior doors — bands 1–3 only. Heavy bands only in exercises where you stand or lie on the band.',
  uk: 'Захисні накладки підкладайте під резинку на плечах у присіданні, щоб не тиснула на шию (якщо навесні повернетеся на балкон — обгортайте ними колону, щоб резинка не перетиралася). Дверний анкер: лише з боку петель, двері зачинені (краще на замок), тягнути так, щоб двері притискалися до коробки; на міжкімнатних дверях — лише рівні 1–3. Важкі резинки — лише у вправах стоячи чи лежачи на резинці.',
};
