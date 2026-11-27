export function createMedia(chapter) {
  const scene11 = chapter.contenu.scene11;
  const arbre = scene11.calques.find(calque => calque.id === "arbre-plein");

  return `
    <div class="ch06-intro">
      <div class="ch06-intro__ecran">
        <div class="ch06-intro__contenu">
          <p class="ch06-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch06-intro__titre">${chapter.titre}</p>
        </div>
      </div>
    </div>

    <div class="ch06-scene11">
      <div class="ch06-scene11__ecran">
        <div class="ch06-scene11__arbre">
          <img
            class="ch06-scene11__arbre-gris"
            src="${arbre.src}"
            alt=""
          />
        </div>
      </div>
    </div>
  `;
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
    scale: 2.5,
    y: 20,
    transformOrigin: "50% 50%"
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
    y: 0,
    duration: 0.75,
    ease: "none"
  }, 0.25);
}