export function createMedia(chapter) {
  const template = document.querySelector("#ch05-intro-template");
  const bloc = template.content.firstElementChild.cloneNode(true);

  bloc.querySelector(".ch05-intro__numero").textContent = `CHAPITRE ${chapter.numero}`;
  bloc.querySelector(".ch05-intro__titre").textContent = chapter.titre;

  return bloc.outerHTML;
}

export function animate(section) {
  const intro = section.querySelector(".ch05-intro");
  if (!intro) return;

  const numero = intro.querySelector(".ch05-intro__numero");
  const titre = intro.querySelector(".ch05-intro__titre");
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });

    tl.fromTo(numero, {
      autoAlpha: 0,
      y: 16
    }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.24,
      ease: "none"
    }, 0.08);

    tl.fromTo(titre, {
      autoAlpha: 0,
      y: 24
    }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.28,
      ease: "none"
    }, 0.16);

    tl.to([numero, titre], {
      autoAlpha: 0,
      y: -18,
      duration: 0.20,
      ease: "none"
    }, 0.80);
  });
}
