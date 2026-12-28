import type { Lesson } from "./types";
import { nivel0 } from "./nivel0";
import { nivel1 } from "./nivel1";
import { nivel2 } from "./nivel2";
import { nivel3 } from "./nivel3";
import { nivel4 } from "./nivel4";
import { nivel5 } from "./nivel5";
import { nivel6 } from "./nivel6";
import { nivel7 } from "./nivel7";
import { nivel8 } from "./nivel8";
import { nivel9 } from "./nivel9";
import { nivel10 } from "./nivel10";
import { nivel11 } from "./nivel11";
import { nivel12 } from "./nivel12";
import { nivel13 } from "./nivel13";
import { nivel14 } from "./nivel14";
import { nivel15 } from "./nivel15";
import { nivel16 } from "./nivel16";
import { nivel17 } from "./nivel17";
import { nivel18 } from "./nivel18";
import { nivel19 } from "./nivel19";
import { nivel20 } from "./nivel20";
import { nivel21 } from "./nivel21";

export { levels } from "./levels";

export const lessons: Lesson[] = [...nivel0, ...nivel1, ...nivel2, ...nivel3, ...nivel4, ...nivel5, ...nivel6, ...nivel7, ...nivel8, ...nivel9, ...nivel10, ...nivel11, ...nivel12, ...nivel13, ...nivel14, ...nivel15, ...nivel16, ...nivel17, ...nivel18, ...nivel19, ...nivel20, ...nivel21].sort(
  (a, b) => a.level - b.level || a.order - b.order,
);

export function getLesson(slug: string) {
  return lessons.find((l) => l.slug === slug);
}

export function lessonsOfLevel(level: number) {
  return lessons.filter((l) => l.level === level);
}

export const allTerms = lessons
  .flatMap((l) => l.terms.map((t) => ({ ...t, lesson: l.slug, lessonTitle: l.title })))
  .sort((a, b) => a.es.localeCompare(b.es, "es"));
