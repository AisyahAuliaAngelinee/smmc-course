// Pesan gagal berasal dari server dalam bahasa Indonesia; terjemahkan dengan te().
export async function api(method: string, path: string, body?: unknown) {
  const r = await fetch("/api" + path, {
    method,
    headers: {
      "Content-Type": body instanceof Blob ? body.type : "application/json",
    },
    body:
      body === undefined || body instanceof Blob ? body : JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw Error(data?.message || "Permintaan gagal diproses.");
  return data;
}
// Menghapus satu per satu; yang sudah terhapus tetap dilaporkan walaupun sisanya gagal.
export async function deleteEach(path: string, ids: string[], demo: boolean) {
  const removed: string[] = [];
  try {
    for (const id of ids) {
      if (!demo) await api("DELETE", path + "/" + id);
      removed.push(id);
    }
  } catch (e) {
    return { removed, error: (e as Error).message };
  }
  return { removed, error: "" };
}
