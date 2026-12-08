import type { Program, ProfileId } from '@/types';
import { maleProgram } from './male';
import { femaleProgram } from './female';

/** Programs by profile. */
export const PROGRAMS: Readonly<Record<ProfileId, Program>> = {
  male: maleProgram,
  female: femaleProgram,
};
