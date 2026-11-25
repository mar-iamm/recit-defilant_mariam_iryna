
export function createMedia() {
  return "";
}

export function animate(section, chapter) {
  const numero = section.querySelector(".ch06-intro__numero");
  const titre = section.querySelector(".ch06-intro__titre");
  const scene = section.querySelector(".ch06-scene11");
  const arbre = section.querySelector(".ch06-scene11__arbre");

  if (numero) {
    numero.textContent = `CHAPITRE ${chapter.numero}`;
  }

  if (titre) {
    titre.textContent = chapter.titre;
  }

  if (!scene || !arbre) return;

  gsap.set(arbre, {
    autoAlpha: 0,
    scale: 1.12
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: scene,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.7,
      invalidateOnRefresh: true
    }
  });

  tl.to(arbre, {
    autoAlpha: 1,
    duration: 0.25,
    ease: "none"
  }, 0);

  tl.to(arbre, {
    scale: 1,
    duration: 0.75,
    ease: "none"
  }, 0.25);
}
