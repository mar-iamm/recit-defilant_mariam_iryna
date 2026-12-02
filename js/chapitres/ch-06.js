function createCalques(calques, classe) {
  return calques.map((calque, index) => `
    <img class="${classe} ${classe}--${index + 1}" src="${calque.src}" alt="" />
  `).join("");
}

export function createMedia(chapter) {
  const scene11 = chapter.contenu.scene11;
  const scene12 = chapter.contenu.scene12;
  const arbre = scene11.calques.find(calque => calque.id === "arbre-plein");
  const arbresFond = createCalques(scene12.arbresFond, "ch06-finale__bois-brumeux");
  const arbresLateraux = createCalques(scene12.arbresLateraux, "ch06-finale__arbre-lateral");
  const solProche = createCalques(scene12.solProche, "ch06-finale__montagne");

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
        <svg class="ch06-filtres" xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true">
          <defs>
      <filter id="ch06-bois" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.12941176470588237 0.25882352941176473 0.38823529411764707 0.6039215686274509" />
          <feFuncG type="table" tableValues="0.12549019607843137 0.24705882352941178 0.3686274509803922 0.5686274509803921" />
          <feFuncB type="table" tableValues="0.10588235294117647 0.20784313725490197 0.30980392156862746 0.47058823529411764" />
        </feComponentTransfer>
      </filter>
      <filter id="ch06-sol" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.13333333333333333 0.20784313725490197 0.3137254901960784 0.47058823529411764" />
          <feFuncG type="table" tableValues="0.1568627450980392 0.23921568627450981 0.36470588235294116 0.5058823529411764" />
          <feFuncB type="table" tableValues="0.12549019607843137 0.18823529411764706 0.27058823529411763 0.41568627450980394" />
        </feComponentTransfer>
      </filter>
          </defs>
        </svg>
        <div class="ch06-finale__fond" aria-hidden="true">${arbresFond}</div>
        <div class="ch06-finale__arbre">
          <img class="ch06-finale__arbre-image" src="${arbre.src}" alt="Le grand arbre retrouve sa vitalité" />
        </div>
        <div class="ch06-finale__sol-proche" aria-hidden="true">${solProche}</div>
        <div class="ch06-finale__lateraux" aria-hidden="true">${arbresLateraux}</div>
        <div class="ch06-finale__avant" aria-hidden="true">
          <img class="ch06-finale__sol-avant" src="${scene12.avantPlan.src}" alt="" />
        </div>
        <div class="ch06-finale__phrase"><p>${scene12.phrase}</p></div>
      </div>
    </div>
  `;
}

export function animate(section, chapter) {
  const finale = section.querySelector(".ch06-finale");
  const arbre = section.querySelector(".ch06-finale__arbre");
  if (!finale || !arbre) return;

  const arbresFond = finale.querySelectorAll(".ch06-finale__bois-brumeux");
  const arbresLateraux = finale.querySelectorAll(".ch06-finale__arbre-lateral");
  const solProche = finale.querySelectorAll(".ch06-finale__montagne");
  const avant = finale.querySelector(".ch06-finale__sol-avant");
  const phrase = finale.querySelector(".ch06-finale__phrase");
  const arbres = [...arbresFond, ...arbresLateraux];
  const sols = [...solProche, avant];
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.set(arbre, {
      autoAlpha: 0,
      scale: 1.35,
      filter: "blur(0px)",
      transformOrigin: "50% 50%"
    });
    gsap.set([...arbres, ...sols, phrase], { autoAlpha: 0 });
    gsap.set(phrase, { y: 20 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: finale,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      }
    });

    tl.to(arbre, { autoAlpha: 1, duration: 0.25, ease: "none" }, 0);
    tl.to(arbre, { scale: 1, duration: 0.75, ease: "none" }, 0.25);
    tl.to(arbre, { scale: 0.64, filter: "blur(2px)", duration: 2.9, ease: "none" }, 1);
    tl.to(arbresFond, { autoAlpha: 1, duration: 0.25, stagger: 0.12, ease: "none" }, 1.1);
    tl.to(arbresLateraux, { autoAlpha: 1, duration: 0.25, stagger: 0.12, ease: "none" }, 2);
    tl.to(sols, { autoAlpha: 1, duration: 0.35, ease: "none" }, 2.45);
    tl.to(phrase, { autoAlpha: 1, y: 0, duration: 0.40, ease: "none" }, 4.5);
    tl.to({}, { duration: 0.60 }, 4.9);
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(arbre, { autoAlpha: 1, scale: 0.64, filter: "blur(2px)" });
    gsap.set([...arbres, ...sols, phrase], { autoAlpha: 1 });
  });
}
