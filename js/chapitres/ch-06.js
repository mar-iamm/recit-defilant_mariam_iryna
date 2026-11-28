function createCalques(calques, classe) {
  return calques
    .map((calque, index) => `
      <img
        class="${classe} ${classe}--${index + 1}"
        src="${calque.src}"
        alt=""
      />
    `)
    .join("");
}

function createFiltre(id, couleurs) {
  const rouge = couleurs
    .map(couleur => parseInt(couleur.slice(1, 3), 16) / 255)
    .join(" ");

  const vert = couleurs
    .map(couleur => parseInt(couleur.slice(3, 5), 16) / 255)
    .join(" ");

  const bleu = couleurs
    .map(couleur => parseInt(couleur.slice(5, 7), 16) / 255)
    .join(" ");

  return `
    <filter id="${id}" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0" />

      <feComponentTransfer>
        <feFuncR type="table" tableValues="${rouge}" />
        <feFuncG type="table" tableValues="${vert}" />
        <feFuncB type="table" tableValues="${bleu}" />
      </feComponentTransfer>
    </filter>
  `;
}

export function createMedia(chapter) {
  const scene11 = chapter.contenu.scene11;
  const scene12 = chapter.contenu.scene12;

  const arbre = scene11.calques.find(
    calque => calque.id === "arbre-plein"
  );

  const arbresFond = createCalques(
    scene12.arbresFond,
    "ch06-finale__bois-brumeux"
  );

  const arbresLateraux = createCalques(
    scene12.arbresLateraux,
    "ch06-finale__arbre-lateral"
  );

  const solProche = createCalques(
    scene12.solProche,
    "ch06-finale__montagne"
  );

  const filtres = `
    <svg
      class="ch06-filtres"
      xmlns="http://www.w3.org/2000/svg"
      width="0"
      height="0"
      aria-hidden="true"
    >
      <defs>
        ${createFiltre("ch06-bois", [
          "#21201b",
          "#423f35",
          "#635e4f",
          "#9a9178"
        ])}

        ${createFiltre("ch06-sol", [
          "#222820",
          "#353d30",
          "#505d45",
          "#78816a"
        ])}
      </defs>
    </svg>
  `;

  return `
    <div class="ch06-intro">
      <div class="ch06-intro__ecran">
        <div class="ch06-intro__contenu">
          <p class="ch06-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch06-intro__titre">${chapter.titre}</p>
        </div>
      </div>
    </div>

    <div class="ch06-finale">
      <div class="ch06-finale__ecran">

        ${filtres}

        <div class="ch06-finale__fond" aria-hidden="true">
          ${arbresFond}
        </div>

        <div class="ch06-finale__arbre">
          <img
            class="ch06-finale__arbre-image"
            src="${arbre.src}"
            alt="Le grand arbre retrouve sa vitalité"
          />
        </div>

        <div class="ch06-finale__sol-proche" aria-hidden="true">
          ${solProche}
        </div>

        <div class="ch06-finale__lateraux" aria-hidden="true">
          ${arbresLateraux}
        </div>

        <div class="ch06-finale__avant" aria-hidden="true">
          <img
            class="ch06-finale__sol-avant"
            src="${scene12.avantPlan.src}"
            alt=""
          />
        </div>

        <div class="ch06-finale__phrase">
          <p>${scene12.phrase}</p>
        </div>

      </div>
    </div>
  `;
}

export function animate(section, chapter) {
  const finale = section.querySelector(".ch06-finale");
  const arbre = section.querySelector(".ch06-finale__arbre");

  if (!finale || !arbre) return;

  const arbresFond = finale.querySelectorAll(
    ".ch06-finale__bois-brumeux"
  );

  const arbresLateraux = finale.querySelectorAll(
    ".ch06-finale__arbre-lateral"
  );

  const solProche = finale.querySelectorAll(
    ".ch06-finale__montagne"
  );

  const avant = finale.querySelector(".ch06-finale__sol-avant");
  const phrase = finale.querySelector(".ch06-finale__phrase");

  const arbres = [
    ...arbresFond,
    ...arbresLateraux
  ];

  const sols = [
    ...solProche,
    avant
  ];

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.set(arbre, {
      autoAlpha: 0,
      scale: 1.35,
      filter: "blur(0px)",
      transformOrigin: "50% 50%"
    });

    gsap.set([
      ...arbres,
      ...sols,
      phrase
    ], {
      autoAlpha: 0
    });

    gsap.set(phrase, {
      y: 20
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: finale,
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

    tl.to(arbre, {
      scale: 0.64,
      filter: "blur(2px)",
      duration: 2.9,
      ease: "none"
    }, 1);

    tl.to(arbresFond, {
      autoAlpha: 1,
      duration: 0.25,
      stagger: 0.12,
      ease: "none"
    }, 1.1);

    tl.to(arbresLateraux, {
      autoAlpha: 1,
      duration: 0.25,
      stagger: 0.12,
      ease: "none"
    }, 2);

    tl.to(sols, {
      autoAlpha: 1,
      duration: 0.35,
      ease: "none"
    }, 2.45);

    tl.to(phrase, {
      autoAlpha: 1,
      y: 0,
      duration: 0.40,
      ease: "none"
    }, 4.5);

    tl.to({}, {
      duration: 0.60
    }, 4.9);
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(arbre, {
      autoAlpha: 1,
      scale: 0.64,
      filter: "blur(20px)"
    });

    gsap.set([
      ...arbres,
      ...sols,
      phrase
    ], {
      autoAlpha: 1
    });
  });
}