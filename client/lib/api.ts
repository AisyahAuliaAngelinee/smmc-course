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
