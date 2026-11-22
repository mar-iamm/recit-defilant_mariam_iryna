export function createMedia(chapter) {
  return "";
}

export function animate(section, chapter) {
  const scene = section.querySelector(".ch01-scene");
  const intro = section.querySelector(".ch01-intro");
  if (!scene || !intro) return;

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const titreInitial = intro.parentElement.querySelector(".ch01-scene__titre");
    const numero = intro.querySelector(".ch01-intro__numero");
    const titre = intro.querySelector(".ch01-intro__titre");
    const back = scene.querySelector(".ch01-scene__back");
    const middle = scene.querySelector(".ch01-scene__middle");
    const front = scene.querySelector(".ch01-scene__front");

    gsap.set(titreInitial, {
      autoAlpha: 1
    });

    gsap.set([numero, titre], {
      autoAlpha: 0
    });

    gsap.set([back, middle, front], {
      transformOrigin: "50% 50%"
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: scene,
        start: "top top",
        end: "+=100svh",
        scrub: 1.4,
        pin: scene,
        pinSpacing: false,
        invalidateOnRefresh: true
      }
    });

    timeline.to(titreInitial, {
      autoAlpha: 0,
      y: -18,
      duration: 0.38,
      ease: "none"
    }, 0.12);

    timeline.fromTo(numero,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.38, ease: "none" },
      0.42
    );

    timeline.fromTo(titre,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.42, ease: "none" },
      0.52
    );

    timeline.to(back, {
      scale: 1.10,
      duration: 1.55,
      ease: "none"
    }, 0);

    timeline.to(middle, {
      scale: 1.14,
      duration: 1.55,
      ease: "none"
    }, 0);

    timeline.to(front, {
      scale: 1.18,
      duration: 1.55,
      ease: "none"
    }, 0);

    timeline.to([numero, titre], {
      autoAlpha: 0,
      y: -24,
      duration: 0.28,
      ease: "none"
    }, 1.18);

    return () => timeline.kill();
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(intro.parentElement.querySelector(".ch01-scene__titre"), {
      autoAlpha: 0
    });

    gsap.set([intro.querySelector(".ch01-intro__numero"), intro.querySelector(".ch01-intro__titre")], {
      autoAlpha: 1
    });
  });
}
