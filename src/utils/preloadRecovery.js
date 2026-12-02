export const PRELOAD_RELOAD_KEY = 'gitm_preload_reload';
export const PRELOAD_CLEAR_DELAY_MS = 10000;

function resolveSessionStorage(getStorage) {
  try {
    const store = typeof getStorage === 'function' ? getStorage() : getStorage;
    if (
      !store ||
      typeof store.getItem !== 'function' ||
      typeof store.setItem !== 'function' ||
      typeof store.removeItem !== 'function'
    ) {
      return null;
    }
    return store;
  } catch {
    return null;
  }
}

export function handlePreloadError({ event, getStorage, reload } = {}) {
  const store = resolveSessionStorage(getStorage);
  if (!store) {
    // Without persistent sessionStorage, reloading could loop; fall through to the error boundary.
    return false;
  }

  try {
    if (store.getItem(PRELOAD_RELOAD_KEY)) {
      return false;
    }
    store.setItem(PRELOAD_RELOAD_KEY, '1');
  } catch {
    return false;
  }

  event?.preventDefault?.();
  reload?.();
  return true;
}

export function clearPreloadReloadFlag(getStorage) {
  const store = resolveSessionStorage(getStorage);
  if (!store) return false;
  try {
    store.removeItem(PRELOAD_RELOAD_KEY);
    return true;
  } catch {
    return false;
  }
}

export function installPreloadRecovery({
  target = typeof window !== 'undefined' ? window : null,
  getStorage = () => (typeof window !== 'undefined' ? window.sessionStorage : null),
  reload = () => window.location.reload(),
  schedule = setTimeout,
  clearDelayMs = PRELOAD_CLEAR_DELAY_MS,
} = {}) {
  if (!target || typeof target.addEventListener !== 'function') {
    return () => {};
  }

  const listener = (event) => {
    handlePreloadError({ event, getStorage, reload });
  };

  target.addEventListener('vite:preloadError', listener);
  const timerId = schedule(() => {
    clearPreloadReloadFlag(getStorage);
  }, clearDelayMs);

  return () => {
    target.removeEventListener?.('vite:preloadError', listener);
    clearTimeout(timerId);
  };
}
