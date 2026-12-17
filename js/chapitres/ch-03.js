// construit le HTML du chapitre 3 à partir des données du récit

export function createMedia(chapter) {
  const scene = chapter.contenu.scene03;
  // prépare la narration et la lueur en reprenant son balisage commun

  const phrases = chapter.texte
    .map((texte) => `<p class="ch03-narration__phrase">${texte}</p>`)
    .join("");
  const lumiere = `<div class="lueur-orbite" aria-hidden="true">
    <div class="lueur-halo"></div>
    <img class="lueur-image" src="${scene.lueur}" alt="">
  </div>`;

  return `
    <div class="ch03-intro">
      <div class="ch03-intro__ecran">
        <div class="ch03-scene" aria-hidden="true">
          <div
            class="ch03-scene__back"
            style="background-image: url('${scene.boisBrumeux}'), url('${scene.boisBrumeux}')"
          ></div>

          <div
            class="ch03-scene__middle"
            style="background-image: url('${scene.solForet}')"
          >
            <img
              class="ch03-scene__arbre-tordu"
              src="${scene.arbreTordu}"
              alt=""
            />
          </div>
        </div>

        <div class="ch03-histoire">
          <div class="ch03-histoire__ecran">
            <div class="ch03-histoire__emplacement-lueur">${lumiere}</div>
          </div>
        </div>

        <div class="ch03-scene__front" aria-hidden="true">
          <img
            class="ch03-scene__tronc ch03-scene__tronc--1"
            src="${scene.tronc}"
            alt=""
          />
          <img
            class="ch03-scene__tronc ch03-scene__tronc--2"
            src="${scene.tronc}"
            alt=""
          />
        </div>

        <div class="ch03-intro__contenu">
          <p class="ch03-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch03-intro__titre">${chapter.titre}</p>
        </div>

        <div class="ch03-histoire__narration">
          ${phrases}
        </div>
      </div>
    </div>
  `;
}

// GSAP----------------------
// relie le zoom de la scène et le récit au défilement

export function animate(section) {
  // récupère les éléments de la scène et vérifie qu'ils sont présents

  const intro = section.querySelector(".ch03-intro");
  const ecran = section.querySelector(".ch03-intro__ecran");
  const scene = section.querySelector(".ch03-scene");
  const numero = section.querySelector(".ch03-intro__numero");
  const introTitle = section.querySelector(".ch03-intro__titre");
  const histoire = section.querySelector(".ch03-histoire");
  const lueur = section.querySelector(".lueur-orbite");
  const emplacementLueur = section.querySelector(
    ".ch03-histoire__emplacement-lueur",
  );
  const back = section.querySelector(".ch03-scene__back");
  const middle = section.querySelector(".ch03-scene__middle");
  const arbreTordu = section.querySelector(".ch03-scene__arbre-tordu");
  const front = section.querySelector(".ch03-scene__front");
  const troncs = Array.from(section.querySelectorAll(".ch03-scene__tronc"));
  const phrases = Array.from(
    section.querySelectorAll(".ch03-narration__phrase"),
  );

  if (
    !intro ||
    !ecran ||
    !scene ||
    !numero ||
    !introTitle ||
    !histoire ||
    !lueur ||
    !emplacementLueur ||
    !back ||
    !middle ||
    !arbreTordu ||
    !front ||
    troncs.length !== 2 ||
    phrases.length === 0
  )
    return;

  const mm = gsap.matchMedia();

  // GSAP----------------------
  // anime le titre, les couches du décor et la lueur si le mouvement est autorisé

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.registerPlugin(SplitText);

    // GSAP----------------------
    // découpe le titre et les phrases pour les révéler progressivement

    const title = SplitText.create(introTitle, {
      type: "words, chars",
    });
    const decoupages = phrases.map((phrase) =>
      SplitText.create(phrase, {
        type: "lines",
        mask: "lines",
      }),
    );

    // GSAP----------------------
    // définit les bornes du zoom, de l'introduction et du fondu final

    const finTransition = () =>
      intro.getBoundingClientRect().top +
      window.scrollY +
      window.innerHeight * 2;
    // démarre au milieu du fondu (11 % avant la fin de la transition)
    const debutAnimations = () => finTransition() - window.innerHeight * 0.22;
    const finZoom = () =>
      intro.getBoundingClientRect().top +
      window.scrollY +
      intro.offsetHeight -
      window.innerHeight;
    const finAvantPlan = () =>
      finTransition() + (finZoom() - finTransition()) * 0.73;
    const finIntro = () =>
      intro.getBoundingClientRect().top + window.scrollY + intro.offsetHeight;
    const debutFonduFinal = () => finIntro() - window.innerHeight;

    // GSAP----------------------
    // prépare l'état initial des titres, des couches, de la lueur et des phrases

    gsap.set(numero, { autoAlpha: 0, y: 16 });
    gsap.set(introTitle, { autoAlpha: 0, y: 24 });
    gsap.set(title.chars, { autoAlpha: 0, y: 40 });
    gsap.set([scene, front], { autoAlpha: 0 });
    gsap.set(back, { scale: 1.04 });
    gsap.set(middle, { scale: 0.72, filter: "blur(5px)" });
    gsap.set(arbreTordu, { scale: 0.625 });
    gsap.set(front, { scale: 1 });
    gsap.set(troncs[0], { x: () => window.innerWidth * 0.075 });
    gsap.set(troncs[1], { x: () => -window.innerWidth * 0.075 });
    gsap.set(histoire, { autoAlpha: 0 });
    gsap.set(lueur, { autoAlpha: 0, y: 24, scale: 1 });
    gsap.set(phrases, { autoAlpha: 0 });
    decoupages.forEach((decoupage) => {
      gsap.set(decoupage.lines, { autoAlpha: 0, yPercent: 100 });
    });

    // GSAP----------------------
    // termine l'introduction avant de révéler le décor et la lueur

    const transition = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: "top top",
        end: finTransition,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    transition.to(
      back,
      {
        scale: 1.1,
        duration: 1,
        ease: "none",
      },
      0,
    );
    transition.to(
      middle,
      {
        scale: 0.72,
        duration: 1,
        ease: "none",
      },
      0,
    );
    transition.to(
      front,
      {
        scale: 1.18,
        duration: 1,
        ease: "none",
      },
      0,
    );
    transition.to(
      arbreTordu,
      {
        scale: 0.625,
        duration: 1,
        ease: "none",
      },
      0,
    );
    transition.to(
      numero,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.16,
        ease: "none",
      },
      0.26,
    );
    transition.to(
      introTitle,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.01,
        ease: "none",
      },
      0.4,
    );
    transition.to(
      title.chars,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.25,
        stagger: 0.025,
        ease: "none",
      },
      0.4,
    );
    transition.to(
      [numero, introTitle],
      {
        autoAlpha: 0,
        y: -18,
        duration: 0.14,
        ease: "none",
      },
      0.82,
    );
    transition.set(histoire, { autoAlpha: 1 }, 0.82);
    transition.to(
      lueur,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.18,
        ease: "none",
      },
      0.82,
    );
    transition.to(
      [scene, front],
      {
        autoAlpha: 1,
        duration: 0.18,
        ease: "none",
      },
      0.82,
    );

    // GSAP----------------------
    // agrandit le fond et rapproche les couches du premier plan

    gsap.fromTo(
      back,
      {
        scale: 1.1,
        filter: "blur(7px)",
      },
      {
        scale: 1.8,
        filter: "blur(3px)",
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: finZoom,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );

    gsap.fromTo(
      middle,
      {
        scale: 0.72,
        filter: "blur(8px)",
      },
      {
        scale: 1,
        filter: "blur(0px)",
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: finZoom,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );

    gsap.fromTo(
      arbreTordu,
      {
        scale: 0.625,
      },
      {
        scale: 1,
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: finZoom,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );

    troncs.forEach((tronc, index) => {
      gsap.fromTo(
        tronc,
        {
          x: () => window.innerWidth * (index === 0 ? 0.075 : -0.075),
        },
        {
          x: 0,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: intro,
            start: debutAnimations,
            end: finAvantPlan,
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });

    gsap.fromTo(
      front,
      {
        scale: 1.18,
        filter: "blur(0px) brightness(0.90) contrast(1.1) saturate(0.85)",
      },
      {
        scale: 3,
        filter: "blur(6px) brightness(0.60) contrast(1.2) saturate(0.95)",
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: finAvantPlan,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );

    gsap.fromTo(
      emplacementLueur,
      {
        y: 0,
      },
      {
        y: () => window.innerHeight * 0.23,
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: finZoom,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
    // GSAP----------------------
    // fait disparaître tout l'écran à la fin du chapitre

    gsap.fromTo(
      ecran,
      {
        autoAlpha: 1,
      },
      {
        autoAlpha: 0,
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutFonduFinal,
          end: finIntro,
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );

    // GSAP----------------------
    // déroule les phrases de narration pendant la traversée du décor

    const narration = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: debutAnimations,
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    });

    narration.to({}, { duration: 0.01 });
    phrases.forEach((phrase, index) => {
      narration.set(phrase, { autoAlpha: 1 });
      narration.to(decoupages[index].lines, {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.6,
        stagger: 0.2,
        ease: "none",
      });
      narration.to(phrase, {
        autoAlpha: 0,
        duration: 0.07,
        ease: "none",
      });
    });

    // GSAP----------------------
    // anime le léger rebond de la lueur pendant le récit

    gsap.fromTo(
      lueur,
      {
        y: 0,
      },
      {
        y: -12,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        immediateRender: false,
        scrollTrigger: {
          trigger: intro,
          start: debutAnimations,
          end: "bottom bottom",
          toggleActions: "play pause resume pause",
        },
      },
    );
  });

  // GSAP----------------------
  // laisse le titre, la lueur et toutes les phrases accessibles sans animation

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(phrases, { autoAlpha: 1 });
    gsap.set(middle, { scale: 1, filter: "blur(0px)" });
    gsap.set(arbreTordu, { scale: 1 });
    gsap.set(troncs, { x: 0 });
    gsap.set(front, {
      scale: 1,
      filter: "brightness(0.90) contrast(1.1) saturate(0.85)",
    });
    gsap.set(lueur, { autoAlpha: 1, scale: 1, y: 0 });
    gsap.set(histoire, { autoAlpha: 1 });
    gsap.set(numero, { autoAlpha: 1 });
    gsap.set(introTitle, { autoAlpha: 1 });
  });
}
