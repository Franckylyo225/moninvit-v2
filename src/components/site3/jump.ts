/** Fait défiler jusqu'au premier repère `data-jump` visible (les versions ordinateur et mobile coexistent). */
export function jumpTo(key: string) {
  const el = Array.from(document.querySelectorAll<HTMLElement>(`[data-jump="${key}"]`)).find(
    (n) => n.offsetParent !== null,
  );
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 24;
  window.scrollTo({ top: y, behavior: "smooth" });
}
