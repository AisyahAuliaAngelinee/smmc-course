import { notFound } from "next/navigation";
import Portal from "@/components/portal";
import { courses, pageIds } from "@/lib/content";
export function generateStaticParams() {
	return [
		{ slug: [] },
		...pageIds.map((id) => ({ slug: [id] })),
		...courses.map((c) => ({ slug: ["course", c.id] })),
	];
}
// Course buatan pengelola tidak dikenal saat build, jadi keberadaannya diperiksa Portal.
// Alamat lain di luar daftar menghasilkan 404.
export default async function Page({
	params,
}: {
	params: Promise<{ slug?: string[] }>;
}) {
	const { slug = [] } = await params;
	const [page, courseId, ...rest] = slug;
	const known =
		!page ||
		(courseId === undefined
			? pageIds.includes(page)
			: page === "course" && /^[a-z0-9-]{1,80}$/.test(courseId));
	if (!known || rest.length) notFound();
	return <Portal />;
}
