"use client";
import { useEffect, useState, type ComponentProps } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
	Activity,
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	CalendarDays,
	ChevronRight,
	GraduationCap,
	HeartPulse,
	LayoutDashboard,
	LogOut,
	Menu,
	Search as SearchIcon,
	ShieldCheck,
	Sparkles,
	Megaphone,
	Plus,
	Check,
	ExternalLink,
	PenTool,
	MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "./ui/dialog";
import { Button } from "./ui/button";
import { Select } from "./ui/select";
import Avatar from "./avatar";
import ManageActions from "./manage-actions";
import Anatomy from "./anatomy";
import AnnouncementSpotlight from "./announcement-spotlight";
import Announcements from "./announcements";
import Calendar from "./calendar";
import { tint } from "./color-picker";
import CardTools from "./card-tools";
import CourseForm, { type CourseData } from "./course-form";
import Guide from "./guide";
import MaterialForm, { type MaterialData } from "./material-form";
import MiniCalendar from "./mini-calendar";
import Preferences from "./preferences";
import SelectionBar from "./selection-bar";
import Search, { type SearchItem } from "./search";
import { api, deleteEach } from "@/lib/api";
import { allCourses, isBuiltinCourse } from "@/lib/courses";
import {
	allModules,
	courseModules,
	hasContent,
	isBuiltin,
	sharedCourses,
	type Module,
} from "@/lib/modules";
import { icons } from "@/lib/icons";
import { usePreferences } from "@/lib/preferences";
import { eventStart, type Event } from "@/lib/events";
import { features } from "@/lib/features";
import { DEMO_ROLE_KEY, demo } from "@/lib/demo";
import {
	demoAppointments,
	type Appointment,
	type Material,
	type SavedCourse,
} from "@/lib/content";
const Whiteboard = dynamic(() => import("./whiteboard"), {
	ssr: false,
	loading: () => <p>…</p>,
});
const pages = [
	["dashboard", { id: "Ringkasan", en: "Overview" }, LayoutDashboard],
	["announcement", { id: "Pengumuman", en: "Announcements" }, Megaphone],
	["course", { id: "Course", en: "Course" }, BookOpen],
	["appointment", { id: "Appointment", en: "Appointment" }, CalendarDays],
	["anatomy-3d", { id: "Anatomi 3D", en: "3D Anatomy" }, Activity],
	["calendar", { id: "Kalender", en: "Calendar" }, CalendarDays],
] as const;
const nav = pages.filter(
	([key]) => key !== "appointment" || features.appointment,
);
// Profil pengelola dari server Discord SMMC.
type User = {
	id: string;
	name: string;
	role: string;
	title: string;
	avatar: string;
};
export default function Portal() {
	const { tr, tx, tv, te } = usePreferences();
	// Halaman dan course berasal dari URL agar tetap sama setelah refresh.
	const [page = "dashboard", courseId = ""] = usePathname()
		.split("/")
		.filter(Boolean);
	const [search, setSearch] = useState(""),
		[role, setRole] = useState("student"),
		[menu, setMenu] = useState(false),
		[collapsed, setCollapsed] = useState(false),
		[modal, setModal] = useState<string | null>(null),
		// Hasil login atau logout dari alamat URL, ditampilkan setelah bahasa diketahui.
		[notice, setNotice] = useState<{
			type: "success" | "error";
			id: string;
			en?: string;
		} | null>(null),
		[appointments, setAppointments] = useState<Appointment[]>(
			demo && features.appointment ? demoAppointments : [],
		),
		// null berarti masih dimuat.
		[savedCourses, setSavedCourses] = useState<SavedCourse[] | null>(null),
		[editedCourseId, setEditedCourseId] = useState(""),
		[materials, setMaterials] = useState<Material[]>([]),
		[materialId, setMaterialId] = useState(""),
		// Kartu yang dicentang untuk dihapus sekaligus.
		[picked, setPicked] = useState<string[]>([]),
		[events, setEvents] = useState<Event[]>([]),
		[appointmentId, setAppointmentId] = useState(""),
		[user, setUser] = useState<User | null>(null),
		[busy, setBusy] = useState(false);
	useEffect(() => {
		try {
			setCollapsed(localStorage.getItem("smmc-sidebar") === "collapsed");
		} catch {}
		const params = new URLSearchParams(location.search);
		const loginError = params.get("login_error");
		const loggedIn = params.has("login");
		if (loginError) setNotice({ type: "error", id: loginError });
		if (params.has("logout"))
			setNotice({
				type: "success",
				id: "Berhasil logout.",
				en: "You are logged out.",
			});
		if (params.has("contact")) setModal("contact");
		const handled = ["login_error", "login", "logout", "contact"].filter((k) =>
			params.has(k),
		);
		if (handled.length) {
			handled.forEach((k) => params.delete(k));
			const query = params.toString();
			history.replaceState(
				null,
				"",
				location.pathname + (query ? "?" + query : "") + location.hash,
			);
		}
		if (demo) {
			try {
				if (sessionStorage.getItem(DEMO_ROLE_KEY) === "staff") setRole("staff");
				const a = localStorage.getItem("smmc-appointments");
				if (a && features.appointment) setAppointments(JSON.parse(a));
				setSavedCourses(
					JSON.parse(localStorage.getItem("smmc-courses") || "[]"),
				);
				setMaterials(
					JSON.parse(localStorage.getItem("smmc-materials") || "[]"),
				);
			} catch {}
		} else {
			fetch("/api/me")
				.then((r) => (r.ok ? r.json() : null))
				.then((u) => {
					setUser(u);
					if (!u) return;
					setRole(u.role);
					if (loggedIn)
						setNotice({
							type: "success",
							id: `Berhasil login sebagai ${u.name}.`,
							en: `Logged in as ${u.name}.`,
						});
				})
				.catch(() => {});
			if (features.appointment)
				fetch("/api/appointments")
					.then((r) => r.json())
					.then((a) => Array.isArray(a) && setAppointments(a))
					.catch(() => {});
			fetch("/api/courses")
				.then((r) => r.json())
				.then((c) => setSavedCourses(Array.isArray(c) ? c : []))
				.catch(() => setSavedCourses([]));
			fetch("/api/materials")
				.then((r) => r.json())
				.then((m) => Array.isArray(m) && setMaterials(m))
				.catch(() => {});
		}
	}, []);
	// Tombol Back dan Forward browser menutup dialog milik halaman sebelumnya.
	useEffect(() => {
		const close = () => {
			setModal(null);
			setMenu(false);
		};
		addEventListener("popstate", close);
		return () => removeEventListener("popstate", close);
	}, []);
	useEffect(() => setPicked([]), [page, courseId]);
	useEffect(() => {
		if (!notice) return;
		const { type, id, en } = notice;
		toast[type](en ? tr(id, en) : te(id), { id: "auth" });
	}, [notice]);
	// Di ponsel sidebar berupa laci; di layar lebar menyusut menjadi ikon.
	function toggleSidebar() {
		if (matchMedia("(max-width: 700px)").matches) {
			setMenu(!menu);
			return;
		}
		setCollapsed(!collapsed);
		try {
			localStorage.setItem("smmc-sidebar", collapsed ? "open" : "collapsed");
		} catch {}
	}
	function go(p: string) {
		const path = p === "dashboard" ? "/" : "/" + p;
		if (location.pathname !== path) history.pushState(null, "", path);
		setSearch("");
		setMenu(false);
	}
	function openCourse(id: string) {
		go("course/" + id);
		setModal(null);
		window.scrollTo(0, 0);
	}
	function persist(a: Appointment[]) {
		setAppointments(a);
		if (demo) localStorage.setItem("smmc-appointments", JSON.stringify(a));
	}
	async function submitAppointment(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		const data = Object.fromEntries(new FormData(e.currentTarget));
		const a = {
			...data,
			id: crypto.randomUUID(),
			status: "Menunggu",
		} as Appointment;
		try {
			if (
				new Date(a.date + "T" + a.time + ":00+07:00").getTime() <= Date.now() ||
				!/^\d{2}:00$/.test(a.time)
			)
				throw Error(
					tr(
						"Pilih jam bulat pada tanggal mendatang.",
						"Choose a full hour on a future date.",
					),
				);
			// Tanpa demo, server yang memutuskan ketersediaan slot.
			if (
				demo &&
				appointments.some(
					(x) =>
						x.mentor === a.mentor &&
						x.date === a.date &&
						x.time === a.time &&
						!["Ditolak", "Dibatalkan"].includes(x.status),
				)
			)
				throw Error(
					tr(
						"Slot mentor sudah dipesan.",
						"This mentor slot is already booked.",
					),
				);
			if (demo) {
				persist([...appointments, a]);
				toast.success(
					tr(
						"Appointment demo tersimpan di perangkat ini.",
						"Demo appointment saved on this device.",
					),
				);
			} else {
				const r = await fetch("/api/appointments", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(data),
				});
				if (!r.ok)
					throw new Error(te((await r.json()).message || "Gagal menyimpan"));
				persist([...appointments, await r.json()]);
				toast.success(
					tr("Pengajuan appointment terkirim.", "Appointment request sent."),
				);
			}
			setModal(null);
		} catch (e) {
			toast.error((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	async function editAppointment(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		const data = Object.fromEntries(new FormData(e.currentTarget));
		try {
			if (!demo) await api("PUT", "/appointments/" + appointmentId, data);
			persist(
				appointments.map((a) =>
					a.id === appointmentId ? { ...a, ...data } : a,
				),
			);
			setModal(null);
			toast.success(tr("Appointment diperbarui.", "Appointment updated."));
		} catch (e) {
			toast.error(te((e as Error).message));
		} finally {
			setBusy(false);
		}
	}
	async function removeAppointment(id: string) {
		try {
			if (!demo) await api("DELETE", "/appointments/" + id);
			persist(appointments.filter((a) => a.id !== id));
			toast.success(tr("Appointment dihapus.", "Appointment deleted."));
		} catch (e) {
			toast.error(te((e as Error).message));
		}
	}
	function saveCourses(list: SavedCourse[]) {
		setSavedCourses(list);
		if (demo) localStorage.setItem("smmc-courses", JSON.stringify(list));
	}
	async function submitCourse(data: CourseData) {
		setBusy(true);
		try {
			const id = editedCourse?.id;
			const item = (
				demo
					? { ...data, id: id || crypto.randomUUID() }
					: await api(
							id ? "PUT" : "POST",
							"/courses" + (id ? "/" + id : ""),
							data,
						)
			) as SavedCourse;
			const list = savedCourses || [];
			saveCourses(
				list.some((c) => c.id === item.id)
					? list.map((c) => (c.id === item.id ? item : c))
					: [...list, item],
			);
			if (id) setModal(null);
			else openCourse(item.id);
			toast.success(
				id
					? tr("Course diperbarui.", "Course updated.")
					: tr("Course berhasil diterbitkan.", "Course published."),
			);
		} catch (e) {
			toast.error(te((e as Error).message));
		} finally {
			setBusy(false);
		}
	}
	async function removeCourses(ids: string[]) {
		const { removed, error } = await deleteEach("/courses", ids, demo);
		setPicked((all) => all.filter((id) => !removed.includes(id)));
		saveCourses([
			...(savedCourses || []).filter((c) => !removed.includes(c.id)),
			...removed
				.filter(isBuiltinCourse)
				.map((id) => ({ id, hidden: true }) as SavedCourse),
		]);
		if (error) toast.error(te(error));
		else
			toast.success(
				removed.length > 1
					? tr(
							`${removed.length} course dihapus.`,
							`${removed.length} courses deleted.`,
						)
					: tr("Course dihapus.", "Course deleted."),
			);
	}
	function saveMaterials(list: Material[]) {
		setMaterials(list);
		if (demo) localStorage.setItem("smmc-materials", JSON.stringify(list));
	}
	async function removeMaterials(ids: string[]) {
		const { removed, error } = await deleteEach("/materials", ids, demo);
		if (removed.length) setModal(null);
		setPicked((all) => all.filter((id) => !removed.includes(id)));
		// Modul bawaan ditandai tersembunyi karena aslinya ada di kode.
		saveMaterials([
			...materials.filter((m) => !removed.includes(m.id)),
			...removed
				.filter(isBuiltin)
				.map((id) => ({ id, hidden: true }) as Material),
		]);
		if (error) toast.error(te(error));
		else
			toast.success(
				removed.length > 1
					? tr(
							`${removed.length} materi dihapus.`,
							`${removed.length} materials deleted.`,
						)
					: tr("Materi dihapus.", "Material deleted."),
			);
	}
	async function submitMaterial(data: MaterialData) {
		setBusy(true);
		try {
			const id = editedMaterial?.id;
			const item = (
				demo
					? { ...data, id: id || crypto.randomUUID() }
					: await api(
							id ? "PUT" : "POST",
							"/materials" + (id ? "/" + id : ""),
							data,
						)
			) as Material;
			saveMaterials(
				materials.some((m) => m.id === item.id)
					? materials.map((m) => (m.id === item.id ? item : m))
					: [...materials, item],
			);
			if (isBuiltin(item.id)) setModal(null);
			else openCourse(item.courseId);
			toast.success(
				id
					? tr("Materi diperbarui.", "Material updated.")
					: tr("Materi berhasil diterbitkan.", "Material published."),
			);
		} catch (e) {
			toast.error(te((e as Error).message));
		} finally {
			setBusy(false);
		}
	}
	async function changeStatus(id: string, status: string) {
		try {
			if (!demo) {
				const r = await fetch("/api/appointments/" + id, {
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ status }),
				});
				if (!r.ok) {
					const body = await r.json().catch(() => null);
					throw Error(te(body?.message || "Appointment gagal diperbarui"));
				}
			}
			persist(appointments.map((a) => (a.id === id ? { ...a, status } : a)));
			toast.success(
				tr("Status appointment diperbarui", "Appointment status updated"),
			);
		} catch (e) {
			toast.error((e as Error).message);
		}
	}
	async function contact(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (demo) {
			toast.info(
				tr(
					"Mode demo: tidak ada pesan yang dikirim ke Discord.",
					"Demo mode: no message was sent to Discord.",
				),
			);
			return;
		}
		setBusy(true);
		try {
			const r = await fetch("/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
			});
			if (!r.ok)
				throw Error(te((await r.json()).message || "Pesan belum terkirim"));
			toast.success(
				tr("Permohonan terkirim ke chat-ooc.", "Request sent to chat-ooc."),
			);
			setModal(null);
		} catch (e) {
			toast.error((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	const courses = allCourses(savedCourses || [], tx),
		levels = courses.filter((c) => c.group === "levels"),
		activeCourse = courses.find((c) => c.id === courseId),
		// Form ubah selalu berisi teks bahasa Indonesia.
		editedCourse =
			modal === "edit-course"
				? allCourses(savedCourses || [], (t) => t.id).find(
						(c) => c.id === editedCourseId,
					)
				: undefined,
		// Teks Inggrisnya mengisi bagian "Versi Inggris" pada form.
		englishCourse =
			editedCourse &&
			allCourses(savedCourses || [], (t) => t.en).find(
				(c) => c.id === editedCourseId,
			),
		// Materi dari course yang dihapus ikut disembunyikan; panduan tetap ada di Ringkasan.
		modules = allModules(materials, tx).filter(
			(m) => m.guide || courses.some((c) => c.id === m.courseId),
		),
		activeModule = modules.find((m) => m.id === materialId),
		// Form ubah selalu berisi teks bahasa Indonesia, seperti data lain di server.
		editedMaterial =
			modal === "edit-material"
				? allModules(materials, (t) => t.id).find((m) => m.id === materialId)
				: undefined,
		englishMaterial =
			editedMaterial &&
			allModules(materials, (t) => t.en).find((m) => m.id === materialId),
		editedAppointment =
			modal === "edit-appointment"
				? appointments.find((a) => a.id === appointmentId)
				: undefined;
	function openModule(m: Module) {
		// Pengelola tetap bisa membuka modul kosong untuk mengisinya.
		if (!hasContent(m) && !staff) {
			toast.info(
				tr(
					"Materi ini masih dalam tahap penyusunan Diklat.",
					"Diklat is still preparing this material.",
				),
			);
			return;
		}
		setMaterialId(m.id);
		setModal("material");
	}
	const filtered = courses.filter((c) =>
		(c.title + " " + c.desc + " " + c.category)
			.toLowerCase()
			.includes(search.toLowerCase()),
	);
	const courseGroups = [
		{
			key: "levels",
			title: tr("Jenjang karier", "Career levels"),
			items: filtered.filter((c) => c.group === "levels"),
			grid: "large",
		},
		{
			key: "topics",
			title: tr("Pengetahuan rumah sakit", "Hospital knowledge"),
			items: filtered.filter((c) => c.group === "topics"),
			grid: "topics",
		},
	];
	const staff = role === "staff";
	const options = (values: string[]) =>
		values.map((value) => ({ value, label: tv(value) }));
	const pageModules = activeCourse
		? courseModules(modules, activeCourse.id)
		: [];
	const selection = (id: string) => ({
		checked: picked.includes(id),
		onCheck: (v: boolean) =>
			setPicked((all) => (v ? [...all, id] : all.filter((x) => x !== id))),
	});
	// Panduan bersama tidak dihitung karena tetap ada di Ringkasan.
	const lostWith = (ids: string[]) => {
		const count = modules.filter(
			(m) => !m.guide && ids.includes(m.courseId),
		).length;
		return count
			? tr(
					`${count} materi di dalamnya ikut hilang.`,
					`${count} materials inside will disappear too.`,
				)
			: undefined;
	};
	const courseActions = (c: (typeof courses)[number]) => ({
		...selection(c.id),
		warning: lostWith([c.id]),
		onEdit: () => {
			setEditedCourseId(c.id);
			setModal("edit-course");
		},
		onDelete: () => removeCourses([c.id]),
	});
	const courseSelection = (items: typeof courses) =>
		staff && (
			<SelectionBar
				items={items}
				noun={tr("course", "courses")}
				picked={picked}
				onPick={setPicked}
				warning={lostWith(
					items.filter((c) => picked.includes(c.id)).map((c) => c.id),
				)}
				onDelete={removeCourses}
			/>
		);
	const materialSelection = (items: Module[], noun: string) =>
		staff && (
			<SelectionBar
				items={items}
				noun={noun}
				picked={picked}
				onPick={setPicked}
				warning={
					items.some((m) => m.guide && picked.includes(m.id))
						? tr(
								"Panduan bersama hilang dari Ringkasan dan semua course yang memakainya.",
								"Shared guides are removed from the Overview and every course that uses them.",
							)
						: undefined
				}
				onDelete={removeMaterials}
			/>
		);
	const materialActions = (m: Module) => ({
		warning:
			m.guide &&
			tr("Juga hilang dari: ", "Also removed from: ") +
				[
					...sharedCourses(m, courses).map((c) => c.title),
					tr("Ringkasan", "Overview"),
				].join(", ") +
				".",
		onEdit: () => {
			setMaterialId(m.id);
			setModal("edit-material");
		},
		onDelete: () => removeMaterials([m.id]),
	});
	const searchItems: SearchItem[] = [
		...nav.map(([key, name]) => ({
			id: "page-" + key,
			label: tx(name),
			kind: tr("Halaman", "Page"),
			open: () => go(key),
		})),
		...courses.map((c) => ({
			id: "course-" + c.id,
			label: c.title,
			kind: "Course",
			keywords: c.desc + " " + c.category,
			open: () => openCourse(c.id),
		})),
		...modules.map((m) => {
			const course = courses.find((c) => c.id === m.courseId);
			return {
				id: "module-" + m.id,
				label: m.title,
				kind: m.guide
					? tr("Panduan", "Guide")
					: m.builtin && course
						? course.title
						: tr("Materi", "Material"),
				keywords: [
					m.guide ? tx(m.guide.subtitle) : "",
					m.content,
					...m.sections.flatMap((s) =>
						s.steps.flatMap((step) => [step.title, step.text]),
					),
				].join(" "),
				open: () => {
					if (!m.guide) openCourse(m.courseId);
					if (hasContent(m)) openModule(m);
				},
			};
		}),
		...appointments.map((a) => ({
			id: "appointment-" + a.id,
			label: a.title,
			kind: "Appointment",
			keywords: `${a.date} ${tv(a.type)} ${tv(a.mentor)}`,
			open: () => go("appointment"),
		})),
	];
	return (
		<div className={collapsed ? "app-shell collapsed" : "app-shell"}>
			<aside id="sidebar" className={menu ? "sidebar mobile-open" : "sidebar"}>
				<a className="brand" href="/" aria-label="SMMC Course">
					<span className="brand-mark">
						<Activity size={25} />
					</span>
					<span className="sidebar-text">
						SMMC<span className="brand-sub">COURSE</span>
					</span>
				</a>
				<div className="workspace-label">
					{tr("RUANG BELAJAR", "LEARNING SPACE")}
				</div>
				<nav>
					{nav.map(([key, name, Icon]) => {
						const label = tx(name);
						return (
							<button
								key={key}
								className={page === key ? "nav-item active" : "nav-item"}
								onClick={() => go(key)}
								aria-label={label}
								title={collapsed ? label : undefined}>
								<Icon size={19} />
								<span className="sidebar-text">{label}</span>
								{key === "course" && (
									<span className="nav-count">{courses.length}</span>
								)}
							</button>
						);
					})}
				</nav>
				<div className="sidebar-bottom">
					{staff && <Avatar name={user?.name || "DK"} src={user?.avatar} />}
					<div className="sidebar-text">
						<strong>
							{demo ? "Preview SMMC" : user?.name || tr("Tamu", "Guest")}
						</strong>
						<small>
							{demo
								? "Demo workspace"
								: user?.title || tr("Ruang belajar", "Learning space")}
						</small>
					</div>
					{user && (
						<button
							aria-label={tr("Keluar", "Log out")}
							className="icon-button"
							onClick={async () => {
								const r = await fetch("/api/logout", {
									method: "POST",
								}).catch(() => null);
								if (r?.ok) location.replace(location.pathname + "?logout=ok");
								else
									toast.error(
										tr("Logout gagal. Coba lagi.", "Logout failed. Try again."),
									);
							}}>
							<LogOut size={17} />
						</button>
					)}
				</div>
			</aside>
			{menu && (
				<button
					className="sidebar-backdrop"
					aria-label={tr("Tutup sidebar", "Close sidebar")}
					onClick={() => setMenu(false)}
				/>
			)}
			<div className="main-shell">
				<header className="topbar">
					<div className="breadcrumb">
						<button
							className="icon-button menu-toggle"
							onClick={toggleSidebar}
							aria-label={tr("Buka atau tutup sidebar", "Toggle sidebar")}
							aria-controls="sidebar">
							<Menu size={20} />
						</button>
						{activeCourse ? (
							<button className="crumb" onClick={() => go("course")}>
								Course
							</button>
						) : (
							<span>{tr("Ruang kerja", "Workspace")}</span>
						)}
						<ChevronRight size={14} />
						<strong>
							{activeCourse?.title ||
								tx((nav.find((n) => n[0] === page) || nav[0])[1])}
						</strong>
					</div>
					<div className="header-actions">
						<Search items={searchItems} />
						<Preferences />
						{demo && staff && (
							<button
								className="button button-sm secondary"
								onClick={() => {
									sessionStorage.removeItem(DEMO_ROLE_KEY);
									setRole("student");
									setModal(null);
									toast.success(tr("Berhasil logout.", "You are logged out."));
								}}>
								<LogOut size={15} /> {tr("Keluar Diklat", "Leave Diklat")}
							</button>
						)}
						{!staff && !user && (
							<Link className="button button-sm" href="/login">
								<GraduationCap size={15} /> {tr("Untuk Diklat", "For Diklat")}
							</Link>
						)}
						{staff && (
							<>
								<span className="header-divider" />
								<Avatar small name={user?.name || "DK"} src={user?.avatar} />
							</>
						)}
					</div>
				</header>
				<main>
					{demo && (
						<div className="demo-note">
							<span className="status-dot" />{" "}
							{tr(
								"Preview lokal · Data simulasi",
								"Local preview · Simulated data",
							)}{" "}
							<span>
								{tr("Belajar. Berlatih. Peduli.", "Learn. Practice. Care.")}
							</span>
						</div>
					)}
					<AnimatePresence mode="wait">
						<motion.div
							className="page-content"
							key={page + courseId}
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.2 }}>
							{page === "dashboard" && (
								<>
									<AnnouncementSpotlight
										demo={demo}
										onManage={staff ? () => go("announcement") : undefined}
									/>
									<section className="welcome">
										<div>
											<div className="eyebrow">SATU MIMPI MEDICAL CENTER</div>
											<h1>E-learning RSSM</h1>
											<p>
												{tr(
													"Setiap langkah belajar membawa kita lebih dekat pada pelayanan yang lebih baik.",
													"Every step of learning brings us closer to better care.",
												)}
											</p>
										</div>
									</section>
									<section className="hero">
										<div className="hero-copy">
											<span className="hero-tag">
												<Sparkles size={14} />{" "}
												{tr("PERJALANAN BELAJARMU", "YOUR LEARNING JOURNEY")}
											</span>
											<h2>
												{tr("Ilmu yang bertumbuh.", "Knowledge that grows.")}
												<br />
												{tr(
													"Kepedulian yang berdampak.",
													"Care that makes a difference.",
												)}
											</h2>
											<p>
												{tr(
													"Mulai perjalanan medismu dengan materi terarah, mentor berpengalaman, dan praktik yang bermakna.",
													"Start your medical journey with guided material, experienced mentors and meaningful practice.",
												)}
											</p>
											<Button className="light" onClick={() => go("course")}>
												{tr("Jelajahi course", "Explore courses")}{" "}
												<ArrowRight size={17} />
											</Button>
										</div>
										<div className="hero-art" aria-hidden="true">
											<div className="orbit orbit-one" />
											<div className="orbit orbit-two" />
											<div className="floating-pill pill-one">
												<ShieldCheck size={19} />{" "}
												{tr("Belajar dengan tujuan", "Learn with purpose")}
											</div>
											<div className="medical-card">
												<div className="art-head">
													<span className="tiny-cross">+</span> SMMC MEDICAL
												</div>
												<div className="art-heart">
													<HeartPulse size={100} strokeWidth={1.2} />
												</div>
												<div className="art-lines">
													<i />
													<i />
													<i />
												</div>
												<span className="art-badge">
													<Check size={15} />{" "}
													{tr(
														"Siap membawa perubahan",
														"Ready to make a difference",
													)}
												</span>
											</div>
											<div className="floating-pill pill-two">
												<GraduationCap size={23} />
												<div>
													<b>
														{tr("Selangkah lebih dekat", "One step closer")}
													</b>
													<small>
														{tr("ke babak berikutnya", "to your next chapter")}
													</small>
												</div>
											</div>
											<span className="art-star">✦</span>
										</div>
									</section>
									<section className="stats">
										<div>
											<span className="stat-icon mint">
												<BookOpen />
											</span>
											<div>
												<b>
													{levels.length}{" "}
													<small>
														{tr("jenjang pembelajaran", "learning levels")}
													</small>
												</b>
												<p>
													{tr(
														"Perjalanan dari dasar hingga spesialis",
														"From the basics to specialist",
													)}
												</p>
											</div>
										</div>
										<div>
											<span className="stat-icon peach">
												<CalendarDays />
											</span>
											<div>
												<b>
													{appointments.filter((a) => a.status !== "Ditolak")
														.length +
														events.filter((e) => eventStart(e) > Date.now())
															.length}{" "}
													<small>
														{tr("agenda belajar", "study sessions")}
													</small>
												</b>
												<p>
													{tr(
														"Siapkan diri untuk sesi berikutnya",
														"Get ready for your next session",
													)}
												</p>
											</div>
										</div>
									</section>
									<div className="section-heading">
										<div>
											<h2>
												{tr(
													"Temukan jalur belajarmu",
													"Find your learning path",
												)}
											</h2>
											<p>
												{tr(
													"Kurikulum bertahap untuk setiap perjalanan karier medis.",
													"A step-by-step curriculum for every medical career.",
												)}
											</p>
										</div>
										<button
											className="text-button"
											onClick={() => go("course")}>
											{tr("Semua course", "All courses")}{" "}
											<ArrowRight size={16} />
										</button>
									</div>
									{courseSelection(levels)}
									<div className="course-grid">
										{levels.map((c) => {
											const Icon = icons[c.icon as keyof typeof icons];
											return (
												<div className="course-item" key={c.id}>
													<button
														className="course-card"
														onClick={() => openCourse(c.id)}>
														<div className={"course-art " + c.color}>
															<span className="level-label">{c.category}</span>
															<div className="art-circle">
																<Icon size={66} strokeWidth={1.3} />
															</div>
															<span className="decoration-plus">+</span>
															<span className="art-index">
																{String(levels.indexOf(c) + 1).padStart(2, "0")}
															</span>
														</div>
														<div className="course-body">
															<span className="course-category">
																{tr("JALUR BELAJAR", "LEARNING PATH")}
															</span>
															<h3>
																{c.title}
																<ArrowUpRight size={19} />
															</h3>
															{c.desc && <p>{c.desc}</p>}
														</div>
													</button>
													{staff && (
														<CardTools title={c.title} {...courseActions(c)} />
													)}
												</div>
											);
										})}
									</div>
									<div className="bottom-grid">
										<section>
											<div className="section-heading">
												<div>
													<h2>
														{tr("Panduan sehari-hari", "Everyday guides")}
													</h2>
													<p>
														{tr(
															"Hal penting untuk memulai duty dengan percaya diri.",
															"The essentials for starting duty with confidence.",
														)}
													</p>
												</div>
											</div>
											{materialSelection(
												modules.filter((m) => m.guide),
												tr("panduan", "guides"),
											)}
											<div className="guide-grid">
												{modules.map((m) => {
													const g = m.guide;
													if (!g) return null;
													const Icon = icons[(m.icon || g.icon) as keyof typeof icons];
													return (
														<div className="guide-item" key={m.id}>
															<button
																className="guide-card"
																onClick={() => openModule(m)}>
																<span
																	className={
																		"guide-icon" + (m.color ? " tinted" : "")
																	}
																	style={m.color ? tint(m.color) : undefined}>
																	<Icon size={22} />
																</span>
																<div>
																	<h4>{m.title}</h4>
																	<p>{tx(g.subtitle)}</p>
																</div>
																<ChevronRight size={17} />
															</button>
															{staff && (
																<CardTools
																	title={m.title}
																	{...selection(m.id)}
																	{...materialActions(m)}
																/>
															)}
														</div>
													);
												})}
											</div>
										</section>
										<MiniCalendar
											appointments={appointments}
											demo={demo}
											onOpen={() => go("calendar")}
											onLoad={setEvents}
											onCreate={
												features.appointment
													? () => {
															go("appointment");
															setModal("appointment");
														}
													: undefined
											}
										/>
									</div>
									<p className="footnote">
										{tr(
											"Materi di luar panduan referensi menunggu publikasi Diklat.",
											"Material beyond the reference guides is awaiting publication by Diklat.",
										)}
									</p>
								</>
							)}
							{page === "course" && activeCourse && (
								<>
									<PageHeading
										title={activeCourse.title}
										description={activeCourse.desc}
									/>
									<section className="course-detail">
										<div className="toolbar">
											<span className="badge">
												{tr(
													"Kurikulum awal · Menunggu publikasi Diklat",
													"Initial curriculum · Awaiting publication by Diklat",
												)}
											</span>
											{staff && (
												<Button onClick={() => setModal("add-material")}>
													<Plus size={17} />{" "}
													{tr("Tambah materi", "Add material")}
												</Button>
											)}
										</div>
										{materialSelection(pageModules, tr("materi", "materials"))}
										<div className="module-grid large">
											{pageModules.map((m, i) => (
												<ModuleCard
													key={m.id}
													actions={
														staff
															? { ...selection(m.id), ...materialActions(m) }
															: undefined
													}
													number={i + 1}
													color={activeCourse.color}
													customColor={m.color}
													icon={m.icon || m.guide?.icon}
													title={m.title}
													status={
														!hasContent(m)
															? tr("Segera tersedia", "Coming soon")
															: m.guide
																? tr("Panduan tersedia", "Guide available")
																: tr(
																		"Materi Diklat tersedia",
																		"Diklat material available",
																	)
													}
													onClick={() => openModule(m)}
												/>
											))}
										</div>
										{!pageModules.length && (
											<div className="empty">
												{tr("Belum ada materi.", "No material yet.")}
											</div>
										)}
									</section>
								</>
							)}
							{page === "course" && courseId && !activeCourse && (
								<div className="empty">
									{savedCourses
										? tr("Course tidak ditemukan.", "Course not found.")
										: tr("Memuat…", "Loading…")}
								</div>
							)}
							{page === "course" && !courseId && (
								<>
									<PageHeading
										title="Course"
										description={tr(
											"Satu perjalanan, banyak kesempatan untuk bertumbuh.",
											"One journey, many chances to grow.",
										)}
									/>
									<div className="toolbar">
										<div className="search">
											<SearchIcon size={18} />
											<input
												aria-label={tr("Cari course", "Search courses")}
												placeholder={tr(
													"Cari jenjang atau materi…",
													"Search levels or material…",
												)}
												value={search}
												onChange={(e) => setSearch(e.target.value)}
											/>
										</div>
										{staff ? (
											<Button onClick={() => setModal("add-course")}>
												<Plus size={17} /> {tr("Tambah course", "Add course")}
											</Button>
										) : (
											<span>
												{filtered.length} {tr("course", "courses")}
											</span>
										)}
									</div>
									{courseSelection(filtered)}
									{courseGroups.map(({ key, title, items, grid }) =>
										items.length ? (
											<section className="course-group" key={key}>
												<div className="section-heading">
													<h2>{title}</h2>
												</div>
												<div className={"course-grid " + grid}>
													{items.map((c) => {
														const Icon = icons[c.icon as keyof typeof icons];
														return (
															<div className="course-item" key={c.id}>
																<button
																	className="course-card"
																	onClick={() => openCourse(c.id)}>
																	<div className={"course-art " + c.color}>
																		<span className="level-label">
																			{c.category}
																		</span>
																		<div className="art-circle">
																			<Icon size={76} strokeWidth={1.3} />
																		</div>
																	</div>
																	<div className="course-body">
																		<h3>
																			{c.title}
																			<ArrowUpRight size={19} />
																		</h3>
																		{c.desc && <p>{c.desc}</p>}
																	</div>
																</button>
																{staff && (
																	<CardTools
																		title={c.title}
																		{...courseActions(c)}
																	/>
																)}
															</div>
														);
													})}
												</div>
											</section>
										) : null,
									)}
									{!filtered.length && (
										<div className="empty">
											{tr(
												"Tidak ada course yang cocok dengan pencarian.",
												"No courses match your search.",
											)}
										</div>
									)}
								</>
							)}
							{page === "announcement" && (
								<>
									<PageHeading
										title={tr("Pengumuman", "Announcements")}
										description={tr(
											"Informasi terbaru dari tim Diklat untuk seluruh anggota.",
											"The latest information from the Diklat team for everyone.",
										)}
									/>
									<Announcements staff={staff} demo={demo} />
								</>
							)}
							{page === "appointment" && (
								<>
									<PageHeading
										title={
											role === "staff"
												? tr("Kelola appointment", "Manage appointments")
												: "Appointment"
										}
										description={tr(
											"Jadwalkan pembelajaran atau evaluasi kenaikan jabatan bersama mentor.",
											"Schedule a learning session or promotion evaluation with a mentor.",
										)}
									/>
									<Button onClick={() => setModal("appointment")}>
										<Plus size={17} />{" "}
										{tr("Buat appointment", "Create appointment")}
									</Button>
									<div className="table-wrap">
										<table>
											<thead>
												<tr>
													<th>{tr("Agenda", "Session")}</th>
													<th>{tr("Jenis", "Type")}</th>
													<th>{tr("Jadwal", "Schedule")}</th>
													<th>Mentor</th>
													<th>Status</th>
													<th>{tr("Aksi", "Action")}</th>
												</tr>
											</thead>
											<tbody>
												{appointments.map((a) => (
													<tr key={a.id}>
														<td>
															<strong>{a.title}</strong>
															{staff && a.name && <small>{a.name}</small>}
														</td>
														<td>{tv(a.type)}</td>
														<td>
															{a.date}
															<small>{a.time} WIB</small>
														</td>
														<td>{tv(a.mentor)}</td>
														<td>
															<span
																className={
																	"badge " +
																	(a.status === "Disetujui" ? "approved" : "")
																}>
																{tv(a.status)}
															</span>
														</td>
														<td>
															{staff ? (
																<div className="row-actions">
																	{a.status === "Menunggu" && (
																		<div className="inline-actions">
																			<button
																				onClick={() =>
																					changeStatus(a.id, "Disetujui")
																				}>
																				{tr("Setujui", "Approve")}
																			</button>
																			<button
																				onClick={() =>
																					changeStatus(a.id, "Ditolak")
																				}>
																				{tr("Tolak", "Reject")}
																			</button>
																		</div>
																	)}
																	<ManageActions
																		label={a.title}
																		onEdit={() => {
																			setAppointmentId(a.id);
																			setModal("edit-appointment");
																		}}
																		onDelete={() => removeAppointment(a.id)}
																	/>
																</div>
															) : a.status === "Menunggu" ? (
																<button
																	className="text-button"
																	onClick={() =>
																		changeStatus(a.id, "Dibatalkan")
																	}>
																	{tr("Batalkan", "Cancel")}
																</button>
															) : (
																<span>—</span>
															)}
														</td>
													</tr>
												))}
											</tbody>
										</table>
										{!appointments.length && (
											<div className="empty">
												{tr("Belum ada appointment.", "No appointments yet.")}
											</div>
										)}
									</div>
								</>
							)}
							{page === "calendar" && (
								<>
									<PageHeading
										title={tr("Kalender", "Calendar")}
										description={tr(
											"Rencanakan waktu untuk belajar, berlatih, dan berkembang.",
											"Plan time to learn, practise and grow.",
										)}
									/>
									<Calendar
										appointments={appointments}
										staff={role === "staff"}
										demo={demo}
									/>
								</>
							)}
							{page === "anatomy-3d" && (
								<>
									<PageHeading
										title={tr(
											"Anatomi 3D & Studio Belajar",
											"3D Anatomy & Learning Studio",
										)}
										description={tr(
											"Eksplorasi struktur tubuh secara interaktif bersama materi belajarmu.",
											"Explore the structures of the body interactively alongside your material.",
										)}
									/>
									{features.whiteboard && (
										<div className="toolbar">
											<button
												className="button"
												onClick={() => setModal("board")}>
												<PenTool size={17} />{" "}
												{tr("Buka kanvas anotasi", "Open annotation canvas")}
											</button>
											<a
												className="text-button"
												href="https://github.com/wangzh12023/human-atlas-3d"
												target="_blank"
												rel="noreferrer">
												Human Atlas 3D <ExternalLink size={15} />
											</a>
										</div>
									)}
									{process.env.NEXT_PUBLIC_ANATOMY_URL ? (
										<Anatomy src={process.env.NEXT_PUBLIC_ANATOMY_URL} />
									) : (
										<div className="anatomy-empty">
											<Activity size={72} strokeWidth={1} />
											<h2>Human Atlas 3D</h2>
											<p>
												{tr(
													"Viewer siap dihubungkan setelah aset Human Atlas tersedia.",
													"The viewer can be connected once the Human Atlas assets are available.",
												)}
											</p>
											<p>
												{tr(
													"2.298 struktur · Model pria & wanita · Lapisan anatomi",
													"2,298 structures · Male & female models · Anatomical layers",
												)}
											</p>
											<span className="badge">
												{tr(
													"Unduhan aset belum tersedia pada lingkungan ini",
													"The assets have not been downloaded in this environment",
												)}
											</span>
										</div>
									)}
									<p className="footnote">
										{tr(
											"Human Atlas 3D · wangzh12023 · Kode MIT; data BodyParts3D / DBCLS dan Human Reference Atlas berlisensi CC BY 4.0. Diterjemahkan dan diringkas oleh SMMC. Untuk pembelajaran.",
											"Human Atlas 3D · wangzh12023 · MIT code; BodyParts3D / DBCLS and Human Reference Atlas data licensed under CC BY 4.0. Translated and condensed by SMMC. For learning.",
										)}
									</p>
								</>
							)}
						</motion.div>
					</AnimatePresence>
					<footer>
						© 2026 SMMC Course{" "}
						<span>
							{tr("Untuk pelayanan yang lebih baik.", "Made for better care.")}{" "}
							<span className="footer-dot">•</span> Satu Mimpi Medical Center
						</span>
					</footer>
				</main>
			</div>
			<Dialog
				title={
					modal === "add-course"
						? tr("Tambah course", "Add course")
						: modal === "edit-course"
							? tr("Ubah course", "Edit course")
							: modal === "appointment"
								? tr("Buat appointment", "Create appointment")
								: modal === "contact"
									? tr("Hubungi Direksi", "Contact the Board")
									: modal === "material"
										? activeModule?.title || tr("Materi", "Material")
										: modal === "edit-material"
											? tr("Ubah materi", "Edit material")
											: modal === "edit-appointment"
												? tr("Ubah appointment", "Edit appointment")
												: modal === "add-material"
													? tr("Tambah materi", "Add material")
													: tr("Kanvas anotasi", "Annotation canvas")
				}
				open={!!modal}
				onOpenChange={(o) => !o && setModal(null)}>
				{modal === "material" && activeModule && (
					<>
						{staff && (
							<ManageActions
								label={activeModule.title}
								{...materialActions(activeModule)}
							/>
						)}
						<Guide key={activeModule.id} module={activeModule} />
					</>
				)}
				{(modal === "add-course" || editedCourse) && staff && (
					<CourseForm
						key={editedCourse?.id || "new"}
						draft={editedCourse}
						translated={englishCourse}
						busy={busy}
						onSave={submitCourse}
					/>
				)}
				{(modal === "add-material" || editedMaterial) && staff && (
					<MaterialForm
						courses={courses}
						key={editedMaterial?.id || "new"}
						courseId={courseId}
						draft={editedMaterial}
						translated={englishMaterial}
						busy={busy}
						onSave={submitMaterial}
					/>
				)}
				{(modal === "appointment" || (editedAppointment && staff)) && (
					<form
						onSubmit={editedAppointment ? editAppointment : submitAppointment}>
						{!editedAppointment && (
							<p className="modal-intro">
								{tr(
									"Pilih waktu yang kamu inginkan. Tim Diklat akan mengonfirmasi jadwalmu.",
									"Choose the time you want. The Diklat team will confirm your schedule.",
								)}
							</p>
						)}
						{(editedAppointment || (!demo && !user)) && (
							<label>
								{editedAppointment
									? tr("Nama pemohon", "Requester name")
									: tr("Nama kamu", "Your name")}
								<input
									name="name"
									defaultValue={editedAppointment?.name}
									required
									minLength={2}
									maxLength={editedAppointment ? 100 : 80}
									placeholder={tr(
										"Nama karakter di server",
										"Character name on the server",
									)}
								/>
							</label>
						)}
						<label>
							{tr("Judul agenda", "Session title")}
							<input
								name="title"
								defaultValue={editedAppointment?.title}
								required
								minLength={3}
								maxLength={120}
								placeholder={tr(
									"Contoh: Evaluasi kenaikan Koas",
									"Example: Co-ass promotion evaluation",
								)}
							/>
						</label>
						<div className="form-grid">
							<label>
								{tr("Jenis appointment", "Appointment type")}
								<Select
									name="type"
									defaultValue={editedAppointment?.type}
									options={options([
										"Pembelajaran",
										"Ujian kenaikan jabatan",
										"Konsultasi materi",
									])}
								/>
							</label>
							<label>
								Mentor
								<Select
									name="mentor"
									defaultValue={editedAppointment?.mentor}
									options={options(["Tim FTO", "Tim Diklat", "Direksi"])}
								/>
							</label>
							<label>
								{tr("Tanggal", "Date")}
								<input
									name="date"
									type="date"
									defaultValue={editedAppointment?.date}
									required
									min={
										editedAppointment
											? undefined
											: new Date().toLocaleDateString("en-CA", {
													timeZone: "Asia/Jakarta",
												})
									}
								/>
							</label>
							<label>
								{tr("Waktu (WIB)", "Time (WIB)")}
								<input
									name="time"
									type="time"
									step="3600"
									defaultValue={editedAppointment?.time}
									required
								/>
							</label>
							{editedAppointment && (
								<label>
									Status
									<Select
										name="status"
										defaultValue={editedAppointment.status}
										options={options([
											"Menunggu",
											"Disetujui",
											"Ditolak",
											"Dibatalkan",
										])}
									/>
								</label>
							)}
						</div>
						<button className="button" disabled={busy}>
							{busy
								? tr("Menyimpan…", "Saving…")
								: editedAppointment
									? tr("Simpan perubahan", "Save changes")
									: tr("Ajukan appointment", "Request appointment")}
							<ArrowRight size={16} />
						</button>
					</form>
				)}
				{modal === "contact" && (
					<form onSubmit={contact}>
						<p className="modal-intro">
							{tr(
								"Kirim permohonan akses ke channel chat-ooc dengan mention role Direksi.",
								"Send an access request to the chat-ooc channel, mentioning the Direksi role.",
							)}
						</p>
						<label>
							{tr("Nama sesuai server", "Name on the server")}
							<input
								name="name"
								required
								minLength={2}
								maxLength={80}
								placeholder={tr(
									"Nama karakter di server",
									"Character name on the server",
								)}
							/>
						</label>
						<label>
							Role
							<Select
								name="role"
								options={options(["Staff Management", "Direksi"])}
							/>
						</label>
						<div className="info-box">
							{tr(
								"Nama: [Nama sesuai dengan nama di server]",
								"Name: [Your name on the server]",
							)}
							<br />
							Role: [Staff management/Direksi]
						</div>
						<button className="button" disabled={busy}>
							{busy
								? tr("Mengirim…", "Sending…")
								: tr("Kirim permohonan", "Send request")}
							<MessageCircle size={17} />
						</button>
					</form>
				)}
				{modal === "board" && (
					<>
						<p className="modal-intro">
							{tr(
								"Excalidraw · Gambar, teks, panah, impor gambar, dan ekspor. Tersimpan otomatis pada browser ini.",
								"Excalidraw · Drawing, text, arrows, image import and export. Saved automatically in this browser.",
							)}
						</p>
						<Whiteboard />
					</>
				)}
			</Dialog>
		</div>
	);
}
function ModuleCard({
	number,
	color,
	customColor,
	icon = "book",
	title,
	status,
	actions,
	onClick,
}: {
	number: number;
	// Warna course, dipakai bila materi tidak memiliki warna sendiri.
	color: string;
	customColor?: string;
	icon?: string;
	title: string;
	status: string;
	// Kosong berarti pengunjung tidak dapat mengelola materi.
	actions?: Omit<ComponentProps<typeof CardTools>, "title">;
	onClick: () => void;
}) {
	const { tr } = usePreferences();
	const Icon = icons[icon as keyof typeof icons];
	return (
		<div className="course-item">
			<button className="course-card" onClick={onClick}>
				<div
					className={"course-art " + (customColor ? "tinted" : color)}
					style={customColor ? tint(customColor) : undefined}>
					<span className="level-label">
						{tr("Modul", "Module")} {number}
					</span>
					<div className="art-circle">
						<Icon size={66} strokeWidth={1.3} />
					</div>
				</div>
				<div className="course-body">
					<h3>
						{title}
						<ArrowUpRight size={19} />
					</h3>
					<p>{status}</p>
				</div>
			</button>
			{actions && <CardTools title={title} {...actions} />}
		</div>
	);
}
function PageHeading({
	title,
	description,
}: {
	title: string;
	description: string;
}) {
	const { tr } = usePreferences();
	return (
		<section className="page-heading">
			<div className="eyebrow">
				{tr("RUANG BELAJAR SMMC", "SMMC LEARNING SPACE")}
			</div>
			<h1>{title}</h1>
			{description && <p>{description}</p>}
		</section>
	);
}
