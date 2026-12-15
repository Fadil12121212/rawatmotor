const DB_NAME = "rawatmotor_photos_db";
const STORE_NAME = "photos";
const DB_VERSION = 1;

function openPhotoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveBikePhoto(
  vehicleId: string,
  dataUrl: string
): Promise<void> {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(dataUrl, vehicleId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadBikePhoto(
  vehicleId: string
): Promise<string | null> {
  try {
    const db = await openPhotoDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(vehicleId);
      req.onsuccess = () => {
        db.close();
        resolve(typeof req.result === "string" ? req.result : null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteBikePhoto(vehicleId: string): Promise<void> {
  try {
    const db = await openPhotoDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(vehicleId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore cleanly
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function exportAllPhotosAsDataUrls(
  vehicleIds: string[]
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (vehicleIds.length === 0) return result;

  try {
    const db = await openPhotoDB();
    await Promise.all(
      vehicleIds.map(
        (id) =>
          new Promise<void>((resolve) => {
            try {
              const tx = db.transaction(STORE_NAME, "readonly");
              const store = tx.objectStore(STORE_NAME);
              const req = store.get(id);
              req.onsuccess = async () => {
                const val = req.result;
                if (typeof val === "string" && val.startsWith("data:image/")) {
                  result[id] = val;
                } else if (val instanceof Blob) {
                  try {
                    const dataUrl = await blobToDataUrl(val);
                    if (dataUrl.startsWith("data:image/")) {
                      result[id] = dataUrl;
                    }
                  } catch {
                    // Skip unreadable blob
                  }
                }
                resolve();
              };
              req.onerror = () => resolve();
            } catch {
              resolve();
            }
          })
      )
    );
    db.close();
  } catch {
    // IndexedDB unavailable; return empty map
  }
  return result;
}

export async function importPhotosFromDataUrls(
  photos: Record<string, string>
): Promise<number> {
  let restored = 0;
  const entries = Object.entries(photos);
  for (const [vehicleId, dataUrl] of entries) {
    if (
      typeof dataUrl === "string" &&
      dataUrl.startsWith("data:image/") &&
      vehicleId.trim().length > 0
    ) {
      try {
        await saveBikePhoto(vehicleId, dataUrl);
        restored++;
      } catch {
        // Continue restoring remaining photos
      }
    }
  }
  return restored;
}
