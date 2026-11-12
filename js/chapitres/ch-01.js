export function createMedia(chapter) {
  return "";
}

export function animate(section, chapter) {
  const q = gsap.utils.selector("h2");
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".dessine-moi", {
      duration: 1,
      drawSVG: 0,
      stagger: 0.1,
    });
  });
}
