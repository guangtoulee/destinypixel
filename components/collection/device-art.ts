// Only explicit artwork bookmarks belong here. No account ID, inputs, readings
// or derived chart objects are retained. Never store an arbitrary image URL.
export type DeviceArt =
  | { id: string; savedAt: number; kind: "portrait"; pillar: string }
  | { id: string; savedAt: number; kind: "wallpaper"; png: Blob };

const store = "art";

function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("destinypixel-art", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(store, { keyPath: "id" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function access<T>(
  mode: IDBTransactionMode,
  action: (items: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await database();
  try {
    // A successful request can still be followed by a quota error on commit.
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(store, mode);
      const request = action(transaction.objectStore(store));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function prepareArt(source: string | Blob): Promise<DeviceArt> {
  if (typeof source === "string") {
    const stem = "甲乙丙丁戊己庚辛壬癸".indexOf(source[0]);
    const branch = "子丑寅卯辰巳午未申酉戌亥".indexOf(source[1]);
    if (
      source.length !== 2 ||
      stem < 0 ||
      branch < 0 ||
      stem % 2 !== branch % 2
    )
      throw new Error("Invalid portrait");
    return {
      kind: "portrait",
      id: source,
      pillar: source,
      savedAt: Date.now(),
    };
  }
  if (source.type !== "image/png" || !source.size)
    throw new Error("Expected a PNG");
  const bytes = await source.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const id = Array.from(new Uint8Array(hash), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  // Keep a fresh blob, never a File with potentially identifying file metadata.
  return {
    kind: "wallpaper",
    id,
    savedAt: Date.now(),
    png: new Blob([bytes], { type: source.type }),
  };
}
export async function collectArt(source: string | Blob) {
  const art = await prepareArt(source);
  await access("readwrite", (items) => items.put(art));
}
export function removeArt(id: string) {
  return access("readwrite", (items) => items.delete(id));
}
export async function listArt() {
  const saved: DeviceArt[] = await access("readonly", (items) =>
    items.getAll(),
  );
  return saved.sort((a, b) => b.savedAt - a.savedAt);
}
