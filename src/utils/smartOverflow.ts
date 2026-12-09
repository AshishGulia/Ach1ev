/**
 * Backbone Lock & Inner Content Scroll Guard
 *
 * Keeps the outer document/window frame (`html`, `body`, `#root`) locked at (0, 0)
 * so main layout columns, top headers, and the outer sidebar frame never shift,
 * while allowing all inner scroll containers (landing page `.auth-portal-scroll`,
 * dashboard `.atelier-main`, note editor, library, shelf, mnemonics, goals, and
 * sidebar segment list) to scroll freely from top to bottom using native `overflow-y: auto`.
 */

export function initSmartOverflowGuard(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  // Remove any legacy data-overflow-* attributes that could block scrolling
  const clearLegacyAttributes = () => {
    document
      .querySelectorAll<HTMLElement>('[data-overflow-y], [data-overflow-x]')
      .forEach((el) => {
        el.removeAttribute('data-overflow-y');
        el.removeAttribute('data-overflow-x');
      });
  };

  const keepWindowBackboneLocked = () => {
    if (window.scrollX !== 0 || window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
    if (document.documentElement.scrollTop !== 0) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body && document.body.scrollTop !== 0) {
      document.body.scrollTop = 0;
    }
  };

  clearLegacyAttributes();
  window.addEventListener('scroll', keepWindowBackboneLocked, { passive: true });

  return () => {
    window.removeEventListener('scroll', keepWindowBackboneLocked);
  };
}
