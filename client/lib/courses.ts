import { levels, topicCourses, type SavedCourse, type Text } from "./content";
// Course siap tampil: teks sudah sesuai bahasa dan perubahan pengelola sudah diterapkan.
export type Course = Omit<SavedCourse, "hidden">;
export const isBuiltinCourse = (id: string) =>
  [...levels, ...topicCourses].some((c) => c.id === id);
export function allCourses(
  saved: SavedCourse[],
  t: (text: Text) => string,
): Course[] {
  const english = t({ id: "id", en: "en" }) === "en";
  const changes = new Map(saved.map((c) => [c.id, c]));
  const builtin = (list: typeof levels, group: Course["group"]): Course[] =>
    list.map((c) => ({
      id: c.id,
      title: t(c.title),
      category: t(c.category),
      desc: t(c.desc),
      group,
      color: c.color,
      icon: c.icon,
    }));
  return [
    ...[...builtin(levels, "levels"), ...builtin(topicCourses, "topics")].map(
      (c) => changes.get(c.id) || c,
    ),
    ...saved.filter((c) => !isBuiltinCourse(c.id)),
  ]
    .filter((c) => !("hidden" in c && c.hidden))
    .map((c) => (english ? { ...c, ...c.en } : c));
}
