/** Fade/slide elements marked with [data-reveal] into view as they scroll on screen. */
export function initReveal(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach((n) => n.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.classList.add('is-visible');
        io.unobserve(en.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((n) => io.observe(n));
}
