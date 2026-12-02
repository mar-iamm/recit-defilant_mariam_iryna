export function createMedia(chapter) {
  const scene = chapter.contenu.scene01;
  const phrases = chapter.texte
    .map(texte => `<p class="ch01-narration__phrase">${texte}</p>`)
    .join("");

  return `
    <div class="ch01-intro">
      <div class="ch01-intro__ecran">
        <div class="ch01-scene">
          <div class="ch01-scene__fond"></div>

          <div class="ch01-scene__back" aria-hidden="true">
            <img
              class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--1"
              src="${scene.boisBrumeux}"
              alt=""
            />

            <img
              class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--2"
              src="${scene.boisBrumeux}"
              alt=""
            />

            <img
              class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--3"
              src="${scene.boisBrumeux}"
              alt=""
            />
          </div>

          <div class="ch01-scene__middle" aria-hidden="true">
            <img
              class="ch01-scene__bois-mort ch01-scene__bois-mort--1"
              src="${scene.boisMort}"
              alt=""
            />

            <img
              class="ch01-scene__bois-mort ch01-scene__bois-mort--2"
              src="${scene.boisMort}"
              alt=""
            />
          </div>

          <div class="ch01-scene__front" aria-hidden="true">
            <img
              class="ch01-scene__arbre ch01-scene__arbre--1"
              src="${scene.arbre}"
              alt=""
            />

            <img
              class="ch01-scene__arbre ch01-scene__arbre--2"
              src="${scene.arbre}"
              alt=""
            />
          </div>

          <div class="ch01-scene__titre" aria-label="${scene.titre}">
            <p>${scene.titre}</p>
          </div>
        </div>

        <div class="ch01-intro__contenu">
          <p class="ch01-intro__numero">
            CHAPITRE ${chapter.numero}
          </p>

          <p class="ch01-intro__titre">
            ${chapter.titre}
          </p>
        </div>

        <div class="ch01-histoire">
          <div class="ch01-histoire__ecran">
            <img class="ch01-histoire__lueur" src="${scene.lueur}" alt="" />
            <div class="ch01-histoire__narration">
              ${phrases}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function animate(section, chapter) {
  section.classList.add("ch01-css-motion");

  const intro = section.querySelector(".ch01-intro");
  const sceneTitle = section.querySelector(".ch01-scene__titre");
  const numero = section.querySelector(".ch01-intro__numero");
  const introTitle = section.querySelector(".ch01-intro__titre");
  const histoire = section.querySelector(".ch01-histoire");
  const lueur = section.querySelector(".ch01-histoire__lueur");
  const fond = section.querySelector(".ch01-scene__back");
  const milieu = section.querySelector(".ch01-scene__middle");
  const premierPlan = section.querySelector(".ch01-scene__front");
  const phrases = Array.from(
    section.querySelectorAll(".ch01-narration__phrase")
  );
  if (
    !intro ||
    !sceneTitle ||
    !numero ||
    !introTitle ||
    !histoire ||
    !lueur ||
    !fond ||
    !milieu ||
    !premierPlan ||
    phrases.length === 0
  ) return;

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.registerPlugin(SplitText);

    const title = SplitText.create(introTitle, {
      type: "words, chars"
    });
    const decoupages = phrases.map(phrase => SplitText.create(phrase, {
      type: "lines",
      mask: "lines"
    }));

    const finTransition = () => (
      intro.getBoundingClientRect().top +
      window.scrollY +
      window.innerHeight * 2
    );

    gsap.set(sceneTitle, { autoAlpha: 1, y: 0 });
    gsap.set(numero, { autoAlpha: 0, y: 16 });
    gsap.set(introTitle, { autoAlpha: 0, y: 24 });
    gsap.set(title.chars, { autoAlpha: 0, y: 40 });
    gsap.set(histoire, { autoAlpha: 0 });
    gsap.set(lueur, { autoAlpha: 0, y: 24, scale: 1 });
    gsap.set(fond, { scale: 1.04 });
    gsap.set(milieu, { scale: 1 });
    gsap.set(premierPlan, { scale: 1 });
    gsap.set(phrases, { autoAlpha: 0 });

    decoupages.forEach(decoupage => {
      gsap.set(decoupage.lines, { autoAlpha: 0, yPercent: 100 });
    });

    const transition = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: "top top",
        end: finTransition,
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    transition.to({}, { duration: 1 });
    transition.to(fond, { scale: 1.10, duration: 1, ease: "none" }, 0);
    transition.to(milieu, { scale: 1.14, duration: 1, ease: "none" }, 0);
    transition.to(premierPlan, { scale: 1.18, duration: 1, ease: "none" }, 0);
    transition.to(sceneTitle, {
      autoAlpha: 0,
      y: -18,
      duration: 0.26,
      ease: "none"
    }, 0.12);
    transition.to(numero, {
      autoAlpha: 1,
      y: 0,
      duration: 0.16,
      ease: "none"
    }, 0.26);
    transition.to(introTitle, {
      autoAlpha: 1,
      y: 0,
      duration: 0.01,
      ease: "none"
    }, 0.4);
    transition.to(title.chars, {
      autoAlpha: 1,
      y: 0,
      duration: 0.25,
      stagger: 0.025,
      ease: "none"
    }, 0.4);
    transition.to([numero, introTitle], {
      autoAlpha: 0,
      y: -18,
      duration: 0.14,
      ease: "none"
    }, 0.82);
    transition.set(histoire, { autoAlpha: 1 }, 0.82);
    transition.to(lueur, {
      autoAlpha: 1,
      y: 0,
      duration: 0.18,
      ease: "none"
    }, 0.82);

    const narration = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: finTransition,
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      }
    });

    narration.to({}, { duration: 0.01 });
    phrases.forEach((phrase, index) => {
      narration.set(phrase, { autoAlpha: 1 });
      narration.to(decoupages[index].lines, {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.6,
        stagger: 0.2,
        ease: "none"
      });
      narration.to(phrase, {
        autoAlpha: 0,
        duration: 0.07,
        ease: "none"
      });
    });

    gsap.fromTo(lueur, {
      y: 0
    }, {
      y: -12,
      duration: 1.2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      immediateRender: false,
      scrollTrigger: {
        trigger: intro,
        start: finTransition,
        end: "bottom bottom",
        toggleActions: "play pause resume pause"
      }
    });
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(phrases, { autoAlpha: 1 });
    gsap.set(lueur, { autoAlpha: 1, scale: 1, y: 0 });
    gsap.set(histoire, { autoAlpha: 1 });
    gsap.set(sceneTitle, { autoAlpha: 0 });
    gsap.set(numero, { autoAlpha: 1 });
    gsap.set(introTitle, { autoAlpha: 1 });
  });
}
