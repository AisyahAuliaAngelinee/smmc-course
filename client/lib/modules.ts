import type { Course } from "./courses";
import {
  courses,
  guides,
  type Guide,
  type Material,
  type Section,
  type Text,
} from "./content";
export type Module = Material & {
  sections: Section[];
  // Modul bawaan berasal dari lib/content; perubahannya tersimpan sebagai materi ber-ID sama.
  builtin: boolean;
  guide?: Guide;
};
type Translate = (text: Text) => string;
export const isBuiltin = (id: string) => id.startsWith("builtin-");
export const hasContent = (m: Module) =>
  !!m.content || !!m.images?.length || m.sections.length > 0 || !!m.link || !!m.files?.length;
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
type Topic = (typeof courses)[number]["topics"][number];
// Panduan yang dipakai beberapa course memiliki satu ID, jadi isinya selalu sama.
const topicId = (courseId: string, t: Topic) =>
  t.guide ? "builtin-guide-" + t.guide : `builtin-${courseId}-${slug(t.id)}`;
const coursesWith = (guideId: string) =>
  courses.filter((c) => c.topics.some((t) => t.guide === guideId));
function fromGuide(g: Guide, t: Translate): Module {
  const section = (label: Text | undefined, steps: Guide["steps"]) => ({
    label: label ? t(label) : "",
    steps: steps.map(([title, text, image]) => ({
      title: t(title),
      text: t(text),
      ...(image ? { image } : {}),
    })),
  });
  return {
    id: "builtin-guide-" + g.id,
    courseId: coursesWith(g.id)[0]?.id || "general",
    title: t(g.title),
    content: g.extra ? t(g.extra) : "",
    sections: [
      section(g.stepsLabel, g.steps),
      ...(g.alternative
        ? [section(g.alternative.label, g.alternative.steps)]
        : []),
    ],
    builtin: true,
    guide: g,
  };
}
// Semua modul yang tampil: bawaan (dengan perubahannya) lalu materi tambahan.
export function allModules(materials: Material[], t: Translate): Module[] {
  const english = t({ id: "id", en: "en" }) === "en";
  const saved = new Map(materials.map((m) => [m.id, m]));
  const localized = (m: Material) => {
    const text = (english && m.en) || m;
    return {
      ...m,
      title: text.title,
      content: text.content,
      sections: text.sections || [],
    };
  };
  const builtin: Module[] = [
    ...guides.map((g) => fromGuide(g, t)),
    ...courses.flatMap((c) =>
      c.topics
        .filter((topic) => !topic.guide)
        .map((topic) => ({
          id: topicId(c.id, topic),
          courseId: c.id,
          title: t(topic),
          content: "",
          sections: [],
          builtin: true,
        })),
    ),
  ];
  return [
    ...builtin
      .filter((m) => !saved.get(m.id)?.hidden)
      .map((m) => {
        const edited = saved.get(m.id);
        return edited ? { ...m, ...localized(edited) } : m;
      }),
    ...materials
      .filter((m) => !isBuiltin(m.id))
      .map((m) => ({ ...localized(m), builtin: false })),
  ];
}
export function courseModules(modules: Module[], courseId: string) {
  const topics = courses.find((c) => c.id === courseId)?.topics || [];
  return [
    ...topics.flatMap(
      (t) => modules.find((m) => m.id === topicId(courseId, t)) || [],
    ),
    ...modules.filter((m) => !m.builtin && m.courseId === courseId),
  ];
}
// Course yang ikut berubah saat panduan bersama diubah atau dihapus.
export function sharedCourses(m: Module, visible: Course[]) {
  const ids = m.guide ? coursesWith(m.guide.id).map((c) => c.id) : [];
  return visible.filter((c) => ids.includes(c.id));
}
