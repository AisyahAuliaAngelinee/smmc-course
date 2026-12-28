import {
  BookOpen,
  Brain,
  ClipboardCheck,
  HeartPulse,
  IdCard,
  Network,
  Newspaper,
  ReceiptText,
  Shirt,
  Stethoscope,
} from "lucide-react";
// Kuncinya sama dengan daftar ikon di server/src/courses/course.model.ts.
export const icons = {
  book: BookOpen,
  stethoscope: Stethoscope,
  heart: HeartPulse,
  clipboard: ClipboardCheck,
  brain: Brain,
  card: IdCard,
  shirt: Shirt,
  news: Newspaper,
  price: ReceiptText,
  organization: Network,
};
export type IconName = keyof typeof icons;
