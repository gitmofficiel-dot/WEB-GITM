// Run non-critical work only after the browser has painted the first frame:
// requestIdleCallback when available, otherwise a short timeout.
// Returns a cancel function.
export default function deferAfterPaint(fn) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 1000);
  return () => clearTimeout(id);
}
