import Portal from "@/components/portal";
import { courses, pageIds } from "@/lib/content";
// Portal membaca halaman dari URL; alamat di luar daftar ini menghasilkan 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    { slug: [] },
    ...pageIds.map((id) => ({ slug: [id] })),
    ...courses.map((c) => ({ slug: ["course", c.id] })),
  ];
}
export default function Page() {
  return <Portal />;
}
