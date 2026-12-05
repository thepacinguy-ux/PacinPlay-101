const RETRY_KEY = "pacinplay:chunk-recovery-attempt";
const BUILD_VERSION = "current";

function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /failed to fetch dynamically imported module|importing a module script failed|chunkloaderror|loading chunk/i.test(message);
}

async function clearRuntimeCaches() {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
  } catch {
    // Cache storage may be unavailable in private browsing; reload still recovers HTML.
  }
}

function hardReloadWithFreshUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("v", `${BUILD_VERSION}-${Date.now()}`);
  window.location.replace(url.toString());
}

export function isDynamicImportError(error: unknown): boolean {
  return isChunkLoadError(error);
}

export async function recoverFromChunkError() {
  if (typeof window === "undefined") return;
  const alreadyRetried = window.sessionStorage.getItem(RETRY_KEY) === "1";
  if (alreadyRetried) return;
  window.sessionStorage.setItem(RETRY_KEY, "1");
  await clearRuntimeCaches();
  hardReloadWithFreshUrl();
}

export function clearChunkRecoveryAttempt() {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(RETRY_KEY);
}

export function retryDynamicImport<T>(loader: () => Promise<T>): Promise<T> {
  return loader().catch(async (error) => {
    if (!isChunkLoadError(error)) throw error;
    const alreadyRetried = typeof window !== "undefined" && window.sessionStorage.getItem(RETRY_KEY) === "1";
    if (!alreadyRetried) {
      await recoverFromChunkError();
    }
    throw error;
  });
}
