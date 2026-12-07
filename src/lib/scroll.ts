export function scrollMainToHash(hash: string) {
  const id = hash.replace("#", "");
  if (!id) return;
  const run = () => {
    const target = document.getElementById(id);
    const main = document.querySelector(".main");
    if (!target || !(main instanceof HTMLElement)) return;
    const top = target.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 64;
    main.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };
  window.requestAnimationFrame(run);
}
