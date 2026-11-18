export function createMedia(chapter) {
  const template = document.querySelector("#ch04-s07-template");
  const templateLueur = document.querySelector("#lueur-template");
  if (!template || !templateLueur) throw new Error("Un template de la scène ou de la lueur est introuvable dans index.html");

  const scene = chapter.contenu.scene07;
  const bloc = template.content.firstElementChild.cloneNode(true);
  const arbre = scene.calques[0].src;

  bloc.querySelectorAll(".ch04-s07__arbre").forEach(image => {
    image.src = arbre;
  });

  const lumiere = templateLueur.content.firstElementChild.cloneNode(true);
  lumiere.querySelector(".lueur-image").src = scene.lueur;
  bloc.querySelector(".ch04-s07__emplacement-lueur").append(lumiere);
  bloc.querySelector(".ch04-s07__chemin").setAttribute("d", scene.chemin);
  bloc.querySelector(".ch04-s07__chemin-retour").setAttribute("d", scene.cheminRetour);

  const modelePhrase = bloc.querySelector(".ch04-s07__phrase");
  const narration = modelePhrase.parentElement;
  modelePhrase.remove();

  chapter.texte.slice(scene.texteDebut, scene.texteFin).forEach(texte => {
    const phrase = modelePhrase.cloneNode(true);
    phrase.textContent = texte;
    narration.append(phrase);
  });

  return bloc.outerHTML;
}

export function animate(section, chapter) {
  const scene = section.querySelector(".ch04-s07");
  if (!scene) return;

  const ecran = scene.querySelector(".ch04-s07__ecran");
  const chemin = scene.querySelector(".ch04-s07__chemin");
  const cheminRetour = scene.querySelector(".ch04-s07__chemin-retour");
  const orbite = scene.querySelector(".lueur-orbite");
  const halo = scene.querySelector(".lueur-halo");
  const lueur = scene.querySelector(".lueur-image");
  const couleurs = scene.querySelector(".lueur-revelation");
  const arbres = scene.querySelectorAll(".ch04-s07__arbre");
  const phrases = Array.from(scene.querySelectorAll(".ch04-s07__phrase"));
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const decoupages = phrases.map(phrase => SplitText.create(phrase, {
      type: "words",
      mask: "words"
    }));

    function pointsDuChemin(trace) {
      const longueur = trace.getTotalLength();
      const largeur = ecran.clientWidth;
      const hauteur = ecran.clientHeight;

      return Array.from({ length: 81 }, (_, index) => {
        const point = trace.getPointAtLength(longueur * index / 80);
        return {
          x: point.x / 1000 * largeur,
          y: point.y / 700 * hauteur
        };
      });
    }

    function mesurerRayon() {
      const mesure = document.createElement("span");
      mesure.style.cssText = "position:absolute;display:block;visibility:hidden;pointer-events:none;width:var(--rayon);height:0;";
      ecran.appendChild(mesure);
      const largeur = mesure.getBoundingClientRect().width;
      mesure.remove();
      return largeur > 0 ? largeur : 55;
    }

    const pointsMontee = pointsDuChemin(chemin);
    const pointsRetour = pointsDuChemin(cheminRetour);
    const effet = { facteur: 1, intensite: 0.62 };
    let rayonBase = mesurerRayon();

    function actualiserHalo() {
      const rayon = Math.round(rayonBase * effet.facteur * 10) / 10;
      const rectEcran = ecran.getBoundingClientRect();
      const rectLueur = orbite.getBoundingClientRect();
      const x = rectLueur.left - rectEcran.left;
      const y = rectLueur.top - rectEcran.top;

      const masque = `radial-gradient(circle ${rayon}px at ${x}px ${y}px, #000 0%, #000 67%, rgba(0,0,0,.75) 82%, transparent 100%)`;

      couleurs.style.webkitMaskImage = masque;
      couleurs.style.maskImage = masque;
      halo.style.width = `${rayon * 2}px`;
      halo.style.height = `${rayon * 2}px`;
      halo.style.opacity = String(effet.intensite);
      lueur.style.opacity = String(Math.min(1, 0.70 + effet.intensite * 0.30));
    }

    gsap.set(orbite, { x: pointsMontee[0].x, y: pointsMontee[0].y });
    gsap.set(phrases, { autoAlpha: 0 });
    decoupages.forEach(decoupage => {
      gsap.set(decoupage.words, { autoAlpha: 0, y: 10 });
    });
    actualiserHalo();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      },
      onUpdate: actualiserHalo
    });

    tl.to(orbite, {
      motionPath: {
        path: pointsMontee,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.70,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0);

    tl.to(orbite, {
      motionPath: {
        path: pointsRetour,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.26,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0.74);

    tl.fromTo(arbres,
      { rotation: -0.5, x: -2 },
      { rotation: 0.8, x: 3, duration: 0.27, ease: "sine.inOut" },
      0
    );
    tl.to(arbres, { rotation: -0.7, x: -3, duration: 0.24, ease: "sine.inOut" }, 0.27);
    tl.to(arbres, { rotation: 0.6, x: 2, duration: 0.25, ease: "sine.inOut" }, 0.51);
    tl.to(arbres, { rotation: 0, x: 0, duration: 0.24, ease: "sine.inOut" }, 0.76);

    const intervalle = 1 / phrases.length;

    phrases.forEach((phrase, index) => {
      const debut = index * intervalle + 0.008;
      const fin = (index + 1) * intervalle - 0.018;

      tl.set(phrase, { autoAlpha: 1 }, debut);
      tl.to(decoupages[index].words, {
        autoAlpha: 1,
        y: 0,
        duration: 0.035,
        stagger: { amount: 0.045 },
        ease: "none"
      }, debut);
      tl.to(phrase, { autoAlpha: 0, duration: 0.025, ease: "none" }, fin);
    });

    tl.to(effet, { facteur: 1.28, intensite: 0.96, duration: 0.090, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.258);
    tl.to(effet, { facteur: 1.12, intensite: 0.62, duration: 0.065, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.348);

    tl.to(effet, { facteur: 1.21, intensite: 0.96, duration: 0.018, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.632);
    tl.to(effet, { facteur: 1.09, intensite: 0.31, duration: 0.017, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.650);
    tl.to(effet, { facteur: 1.26, intensite: 1.00, duration: 0.018, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.667);
    tl.to(effet, { facteur: 1.07, intensite: 0.28, duration: 0.016, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.685);
    tl.to(effet, { facteur: 1.30, intensite: 1.00, duration: 0.019, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.701);
    tl.to(effet, { facteur: 1.12, intensite: 0.55, duration: 0.018, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.720);
    tl.to(effet, { facteur: 1.52, intensite: 0.82, duration: 0.26, ease: "sine.inOut", onUpdate: actualiserHalo }, 0.74);

    function ajusterAuResize() {
      const nouveauxPointsMontee = pointsDuChemin(chemin);
      const nouveauxPointsRetour = pointsDuChemin(cheminRetour);
      pointsMontee.splice(0, pointsMontee.length, ...nouveauxPointsMontee);
      pointsRetour.splice(0, pointsRetour.length, ...nouveauxPointsRetour);
      rayonBase = mesurerRayon();
      tl.invalidate();
      actualiserHalo();
    }

    ScrollTrigger.addEventListener("refreshInit", ajusterAuResize);

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", ajusterAuResize);
      decoupages.forEach(decoupage => decoupage.revert());
      tl.kill();
    };
  });
}
