
export function createMedia(chapter) {
  return "";
}

export function animate(section, chapter) {
  gsap.to(section.querySelector("h2"), {
    scale: 1.5,
    rotation: 10,
    duration: 1,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });
}
