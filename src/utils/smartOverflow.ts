/**
 * Smart Overflow & Content-Only Scroll Enforcer
 *
 * Ensures that across the landing page, sidebar segment list, and all workspace
 * sections/panels:
 * 1. Outer backbone frames (html, body, #root, fixed headers, outer sidebars, workspace shells)
 *    remain locked in place (no rubber-band or outer page shift).
 * 2. Scroll/swipe is enabled ONLY on inner content containers whose content actually
 *    overflows (scrollHeight > clientHeight or scrollWidth > clientWidth).
 * 3. Whenever content fits completely inside its container, scrolling/swiping is
 *    disabled (data-overflow-y="fit" / data-overflow-x="fit").
 */

const SCROLL_CANDIDATE_SELECTOR = [
  '[data-smart-scroll]',
  '.auth-portal-scroll',
  '.atelier-main',
  '.custom-scrollbar',
  '.an-canvas',
  '.sh-scroll',
  '.shelfwise-main',
  '.shelfwise-sec-list',
  '[class*="overflow-y-auto"]',
  '[class*="overflow-x-auto"]',
  '[class*="overflow-auto"]',
].join(', ');

function evaluateElementOverflow(el: HTMLElement) {
  if (!el || !el.isConnected) return;

  // Skip tiny or hidden elements
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;

  const style = window.getComputedStyle(el);
  const mode = el.getAttribute('data-smart-scroll');

  const checkY =
    mode === 'y' ||
    mode === 'both' ||
    el.classList.contains('overflow-y-auto') ||
    el.classList.contains('overflow-auto') ||
    el.classList.contains('custom-scrollbar') ||
    el.classList.contains('atelier-main') ||
    el.classList.contains('an-canvas') ||
    el.classList.contains('auth-portal-scroll') ||
    style.overflowY === 'auto' ||
    style.overflowY === 'scroll';

  const checkX =
    mode === 'x' ||
    mode === 'both' ||
    el.classList.contains('overflow-x-auto') ||
    el.classList.contains('overflow-auto') ||
    el.classList.contains('an-canvas') ||
    style.overflowX === 'auto' ||
    style.overflowX === 'scroll';

  if (checkY) {
    const overflowsY = el.scrollHeight > el.clientHeight + 2;
    const nextY = overflowsY ? 'scroll' : 'fit';
    if (el.getAttribute('data-overflow-y') !== nextY) {
      el.setAttribute('data-overflow-y', nextY);
    }
    if (!overflowsY && el.scrollTop !== 0) {
      el.scrollTop = 0;
    }
  }

  if (checkX) {
    const overflowsX = el.scrollWidth > el.clientWidth + 2;
    const nextX = overflowsX ? 'scroll' : 'fit';
    if (el.getAttribute('data-overflow-x') !== nextX) {
      el.setAttribute('data-overflow-x', nextX);
    }
    if (!overflowsX && el.scrollLeft !== 0) {
      el.scrollLeft = 0;
    }
  }
}

export function initSmartOverflowGuard(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let rafId: number | null = null;
  const observed = new WeakSet<Element>();

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.target instanceof HTMLElement) {
              evaluateElementOverflow(entry.target);
            }
          }
        })
      : null;

  const scanAll = () => {
    rafId = null;
    const nodes = document.querySelectorAll<HTMLElement>(SCROLL_CANDIDATE_SELECTOR);
    nodes.forEach((node) => {
      if (resizeObserver && !observed.has(node)) {
        observed.add(node);
        resizeObserver.observe(node);
      }
      evaluateElementOverflow(node);
    });
  };

  const scheduleScan = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(scanAll);
  };

  const mutationObserver = new MutationObserver(() => {
    scheduleScan();
  });

  mutationObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  });

  window.addEventListener('resize', scheduleScan, { passive: true });
  scheduleScan();

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    mutationObserver.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener('resize', scheduleScan);
  };
}
