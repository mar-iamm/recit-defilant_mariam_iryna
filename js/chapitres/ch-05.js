export function createMedia(chapter) {
  const scene09 = chapter.contenu.scene09;
  const scene10 = chapter.contenu.scene10;

  const sources = {
    arbre: scene09.calques.find(calque => calque.id === "arbre-tordu").src,
    ecorce: scene10.calques.find(calque => calque.id === "ecorce-avant").src,
    parois: scene10.calques.find(calque => calque.id === "parois-interieures").src,
    coeur: scene10.calques.find(calque => calque.id === "coeur-profond").src
  };

  const phrasesRetour = (scene10.texteRetour || [])
    .map(texte => `<p class="ch05-retour__phrase">${texte}</p>`)
    .join("");

  const phrases = (chapter.texte.join(" ").match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
    .map(texte => texte.trim())
    .filter(Boolean)
    .slice(scene09.texteDebut, scene10.texteFin)
    .map(texte => `<p class="ch05-voyage__phrase">${texte}</p>`)
    .join("");

  const lumiere = `<div class="lueur-orbite" aria-hidden="true">
    <div class="lueur-halo"></div>
    <img class="lueur-image" src="${scene09.lueur}" alt="">
  </div>`;

  return `
    <div class="ch05-intro">
      <div class="ch05-intro__ecran">
        <div class="ch05-intro__contenu">
          <p class="ch05-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch05-intro__titre">${chapter.titre}</p>
        </div>
      </div>
    </div>

    <div class="ch05-voyage">
      <div class="ch05-voyage__ecran">

        <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--arbre">
          <div class="ch05-voyage__decor">
            <img alt="" class="ch05-voyage__arbre" src="${sources.arbre}"/>
          </div>

          <div class="ch05-voyage__couleurs lueur-revelation">
            <img alt="" class="ch05-voyage__arbre" src="${sources.arbre}"/>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--ecorce">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--ecorce">
            <div class="ch05-voyage__decor">
              <img alt="" class="ch05-voyage__interieur" src="${sources.ecorce}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="" class="ch05-voyage__interieur" src="${sources.ecorce}"/>
            </div>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--parois">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--parois">
            <div class="ch05-voyage__decor">
              <img alt="" class="ch05-voyage__interieur" src="${sources.parois}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="" class="ch05-voyage__interieur" src="${sources.parois}"/>
            </div>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--coeur">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--coeur">
            <div class="ch05-voyage__decor">
              <img alt="" class="ch05-voyage__interieur" src="${sources.coeur}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="" class="ch05-voyage__interieur" src="${sources.coeur}"/>
            </div>
          </div>
        </div>

        <svg
          aria-hidden="true"
          class="ch05-voyage__svg"
          preserveAspectRatio="none"
          viewBox="0 0 1000 700"
        >
          <path class="ch05-voyage__chemin" d="${scene09.chemin}"></path>
        </svg>

        <div class="ch05-voyage__emplacement-lueur">${lumiere}</div>

        <div class="ch05-voyage__narration">
          ${phrases}${phrasesRetour}
        </div>

      </div>
    </div>
  `;
}

export function animate(section, chapter) {
  const intro = section.querySelector(".ch05-intro");
  const voyage = section.querySelector(".ch05-voyage");

  if (!intro || !voyage) return;

  const narration = voyage.querySelector(".ch05-voyage__narration");

  if (!narration.querySelector(".ch05-retour__phrase")) {
    (chapter.contenu.scene10.texteRetour || []).forEach(texte => {
      const phrase = document.createElement("p");
      phrase.className = "ch05-retour__phrase";
      phrase.textContent = texte;
      narration.append(phrase);
    });
  }

  const mm = gsap.matchMedia();

  mm.add("(min-width: 0px)", () => {
    const ecran = voyage.querySelector(".ch05-voyage__ecran");
    const arbre = voyage.querySelector(".ch05-voyage__plan--arbre");
    const imageArbre = arbre.querySelector(".ch05-voyage__decor .ch05-voyage__arbre");
    const ecorce = voyage.querySelector(".ch05-voyage__plan--ecorce");
    const parois = voyage.querySelector(".ch05-voyage__plan--parois");
    const coeur = voyage.querySelector(".ch05-voyage__plan--coeur");

    const espaceSVG = "http://www.w3.org/2000/svg";
    const filtreSVG = document.createElementNS(espaceSVG, "svg");
    const filtre = document.createElementNS(espaceSVG, "filter");
    const erosion = document.createElementNS(espaceSVG, "feMorphology");
    const flouAlpha = document.createElementNS(espaceSVG, "feGaussianBlur");
    const fusion = document.createElementNS(espaceSVG, "feComposite");

    filtreSVG.setAttribute("width", "0");
    filtreSVG.setAttribute("height", "0");
    filtreSVG.setAttribute("aria-hidden", "true");
    filtreSVG.style.position = "absolute";
    filtreSVG.style.pointerEvents = "none";

    filtre.setAttribute("id", "ch05-contours-doux");
    filtre.setAttribute("x", "-10%");
    filtre.setAttribute("y", "-10%");
    filtre.setAttribute("width", "120%");
    filtre.setAttribute("height", "120%");

    erosion.setAttribute("in", "SourceAlpha");
    erosion.setAttribute("operator", "erode");
    erosion.setAttribute("radius", "5");
    erosion.setAttribute("result", "alphaInterieure");

    flouAlpha.setAttribute("in", "alphaInterieure");
    flouAlpha.setAttribute("stdDeviation", "12");
    flouAlpha.setAttribute("result", "alphaFondue");

    fusion.setAttribute("in", "SourceGraphic");
    fusion.setAttribute("in2", "alphaFondue");
    fusion.setAttribute("operator", "in");

    filtre.append(erosion, flouAlpha, fusion);
    filtreSVG.append(filtre);
    document.body.append(filtreSVG);

    gsap.set([ecorce, parois, coeur], {
      filter: "url(#ch05-contours-doux)"
    });

    const chemin = voyage.querySelector(".ch05-voyage__chemin");
    const orbite = voyage.querySelector(".lueur-orbite");
    const lueur = voyage.querySelector(".lueur-image");
    const halo = voyage.querySelector(".lueur-halo");

    const couchesCouleurs = Array.from(
      voyage.querySelectorAll(".lueur-revelation")
    );

    const phrases = Array.from(
      voyage.querySelectorAll(".ch05-voyage__phrase")
    );

    const phrasesRetour = Array.from(
      voyage.querySelectorAll(".ch05-retour__phrase")
    );

    const decoupages = phrases.map(phrase => SplitText.create(phrase, {
      type: "words",
      mask: "words"
    }));

    const decoupagesRetour = phrasesRetour.map(phrase => SplitText.create(phrase, {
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
      mesure.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:var(--rayon);height:0;";
      ecran.append(mesure);

      const largeur = mesure.getBoundingClientRect().width;
      mesure.remove();

      return largeur || 70;
    }

    const trajectoire = pointsDuChemin(chemin);
    const trajectoireRetour = [...trajectoire].reverse();
    let rayonBase = mesurerRayon();

    const effet = {
      facteur: 0.70,
      presence: 1,
      exterieur: 0,
      grossissementFinal: 1
    };

    const calquesRevelation = couchesCouleurs.map(couche => ({
      couche,
      plan: couche.closest(".ch05-voyage__plan")
    }));

    const fondReveille = document.createElement("div");
    fondReveille.className = "ch05-voyage__fond-reveille";
    ecran.prepend(fondReveille);

    const couleurFinale = document.createElement("div");
    couleurFinale.className = "ch05-voyage__couleur-finale";

    const imageCouleurFinale = arbre
      .querySelector(".ch05-voyage__couleurs .ch05-voyage__arbre")
      .cloneNode(true);

    couleurFinale.append(imageCouleurFinale);
    arbre.append(couleurFinale);

    function dimensionnerHalo() {
      halo.style.width = `${rayonBase * 2}px`;
      halo.style.height = `${rayonBase * 2}px`;
    }

    function actualiserHalo() {
      const rayon = rayonBase * effet.facteur * effet.grossissementFinal;

      if (effet.exterieur < 1) {
        const position = orbite.getBoundingClientRect();
        const centreX = position.left;
        const centreY = position.top;

        calquesRevelation.forEach(({ couche, plan }) => {
          if (plan.style.visibility === "hidden") return;

          const rect = couche.getBoundingClientRect();
          const echelle = couche.offsetWidth
            ? rect.width / couche.offsetWidth
            : 1;

          if (!echelle) return;

          const x = (centreX - rect.left) / echelle;
          const y = (centreY - rect.top) / echelle;
          const rayonLocal = rayon / echelle;
          const decoupe = `circle(${rayonLocal}px at ${x}px ${y}px)`;

          couche.style.clipPath = decoupe;
          couche.style.webkitClipPath = decoupe;
        });
      }

      halo.style.transform = `translate(-50%, -50%) scale(${effet.facteur * effet.grossissementFinal})`;
      halo.style.opacity = String(effet.presence);
      lueur.style.opacity = String(effet.presence);
    }

    gsap.set([arbre, ecorce, parois, coeur], {
      autoAlpha: 0
    });

    gsap.set([fondReveille, couleurFinale], {
      autoAlpha: 0
    });

    gsap.set(arbre, {
      scale: 1,
      transformOrigin: "50% 26%"
    });

    gsap.set(ecorce, {
      scale: 0.86,
      transformOrigin: "50% 50%"
    });

    gsap.set(parois, {
      scale: 0.86,
      transformOrigin: "50% 50%"
    });

    gsap.set(coeur, {
      scale: 0.90,
      transformOrigin: "50% 50%"
    });

    gsap.set(orbite, {
      x: trajectoire[0].x,
      y: trajectoire[0].y,
      autoAlpha: 0
    });

    gsap.set([...phrases, ...phrasesRetour], {
      autoAlpha: 0
    });

    [...decoupages, ...decoupagesRetour].forEach(decoupage => {
      gsap.set(decoupage.words, {
        autoAlpha: 0,
        y: 10
      });
    });

    dimensionnerHalo();
    actualiserHalo();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: voyage,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      },
      onUpdate: actualiserHalo
    });

    tl.to(arbre, {
      autoAlpha: 1,
      duration: 0.28,
      ease: "none"
    }, 0);

    tl.to(orbite, {
      autoAlpha: 1,
      duration: 0.28,
      ease: "none"
    }, 0.06);

    tl.to(orbite, {
      motionPath: {
        path: trajectoire,
        curviness: 0,
        autoRotate: false
      },
      duration: 1.00,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0.34);

    tl.to(arbre, {
      scale: 4.5,
      y: () => ecran.clientHeight * 0.20,
      duration: 1.30,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0.50);

    tl.to(arbre, {
      autoAlpha: 0,
      duration: 0.24,
      ease: "none"
    }, 1.30);

    tl.to(ecorce, {
      autoAlpha: 1,
      duration: 0.24,
      ease: "none"
    }, 1.30);

    tl.to(ecorce, {
      scale: 1.58,
      duration: 0.95,
      ease: "none",
      onUpdate: actualiserHalo
    }, 1.30);

    tl.to(orbite, {
      x: () => ecran.clientWidth * 0.50,
      y: () => ecran.clientHeight * 0.50,
      duration: 2.16,
      ease: "none",
      onUpdate: actualiserHalo
    }, 1.34);

    tl.to(effet, {
      facteur: 0.54,
      duration: 1.20,
      ease: "none",
      onUpdate: actualiserHalo
    }, 1.35);

    tl.to(ecorce, {
      autoAlpha: 0,
      duration: 0.24,
      ease: "none"
    }, 2.25);

    tl.to(parois, {
      autoAlpha: 1,
      duration: 0.24,
      ease: "none"
    }, 2.25);

    tl.to(parois, {
      scale: 1.58,
      duration: 0.95,
      ease: "none",
      onUpdate: actualiserHalo
    }, 2.25);

    tl.to(parois, {
      autoAlpha: 0,
      duration: 0.24,
      ease: "none"
    }, 3.20);

    tl.to(coeur, {
      autoAlpha: 1,
      duration: 0.24,
      ease: "none"
    }, 3.20);

    tl.to(coeur, {
      scale: 1.20,
      duration: 0.92,
      ease: "none",
      onUpdate: actualiserHalo
    }, 3.20);

    const dernierePhrase = 5.36;
    const dureePhrase = dernierePhrase / Math.max(phrases.length, 1);

    phrases.forEach((phrase, index) => {
      const debut = index * dureePhrase + 0.06;
      const entree = Math.min(0.12, dureePhrase * 0.25);
      const sortie = Math.min(0.12, dureePhrase * 0.22);
      const mots = decoupages[index].words;

      tl.set(phrase, {
        autoAlpha: 1
      }, debut);

      tl.to(mots, {
        autoAlpha: 1,
        y: 0,
        duration: entree,
        stagger: {
          amount: entree * 0.80
        },
        ease: "none"
      }, debut);

      tl.to(phrase, {
        autoAlpha: 0,
        duration: sortie,
        ease: "none"
      }, debut + dureePhrase - sortie);
    });

    tl.to({}, {
      duration: 0.30
    }, 5.30);

    tl.to(coeur, {
      scale: 0.90,
      duration: 0.85,
      ease: "none",
      onUpdate: actualiserHalo
    }, 5.65);

    tl.to(effet, {
      facteur: 0.72,
      duration: 1.05,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 5.75);

    tl.to(coeur, {
      autoAlpha: 0,
      duration: 0.25,
      ease: "none"
    }, 6.45);

    tl.to(parois, {
      autoAlpha: 1,
      duration: 0.25,
      ease: "none"
    }, 6.45);

    tl.to(parois, {
      scale: 0.86,
      duration: 0.95,
      ease: "none",
      onUpdate: actualiserHalo
    }, 6.45);

    tl.to(effet, {
      facteur: 1.05,
      duration: 1.15,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 6.75);

    tl.to(parois, {
      autoAlpha: 0,
      duration: 0.25,
      ease: "none"
    }, 7.45);

    tl.to(ecorce, {
      autoAlpha: 1,
      duration: 0.25,
      ease: "none"
    }, 7.45);

    tl.to(ecorce, {
      scale: 0.86,
      duration: 0.95,
      ease: "none",
      onUpdate: actualiserHalo
    }, 7.45);

    tl.to(effet, {
      facteur: 1.48,
      duration: 1.20,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 7.90);

    tl.to(orbite, {
      x: () => ecran.clientWidth * 0.50,
      y: () => ecran.clientHeight * (185 / 700),
      duration: 0.55,
      ease: "none",
      onUpdate: actualiserHalo
    }, 7.90);

    tl.to(ecorce, {
      autoAlpha: 0,
      duration: 0.30,
      ease: "none"
    }, 8.48);

    tl.to(arbre, {
      autoAlpha: 1,
      duration: 0.30,
      ease: "none"
    }, 8.48);

    tl.to(arbre, {
      scale: 1,
      y: 0,
      duration: 1.50,
      ease: "none",
      onUpdate: actualiserHalo
    }, 8.48);

    tl.to(orbite, {
      motionPath: {
        path: trajectoireRetour,
        curviness: 0,
        autoRotate: false
      },
      duration: 1.40,
      ease: "none",
      onUpdate: actualiserHalo
    }, 8.48);

    tl.to(effet, {
      facteur: 1.55,
      duration: 0.85,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 9.15);

    tl.to(arbre, {
      scale: 1.08,
      y: () => -ecran.clientHeight * 0.05,
      duration: 2.05,
      ease: "sine.inOut"
    }, 10.02);

    tl.to(effet, {
      facteur: () => Math.min(
        3.4,
        Math.max(
          2.4,
          Math.min(ecran.clientWidth, ecran.clientHeight) * 0.34 / rayonBase
        )
      ),
      duration: 1.35,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 10.05);

    tl.set(effet, {
      exterieur: 1
    }, 11.38);

    tl.to([fondReveille, couleurFinale], {
      autoAlpha: 1,
      duration: 0.85,
      ease: "sine.inOut"
    }, 11.38);

    tl.to(arbre.querySelector(".ch05-voyage__couleurs"), {
      autoAlpha: 0,
      duration: 0.85,
      ease: "sine.inOut"
    }, 11.38);

    const dureeRetour = 6.25 / Math.max(phrasesRetour.length, 1);

    phrasesRetour.forEach((phrase, index) => {
      const debut = 5.75 + index * dureeRetour;
      const entree = 0.16;
      const sortie = 0.16;

      tl.set(phrase, {
        autoAlpha: 1
      }, debut);

      tl.to(decoupagesRetour[index].words, {
        autoAlpha: 1,
        y: 0,
        duration: entree,
        stagger: {
          amount: entree * 0.80
        },
        ease: "none"
      }, debut);

      tl.to(phrase, {
        autoAlpha: 0,
        duration: sortie,
        ease: "none"
      }, debut + dureeRetour - sortie);
    });

    tl.to(effet, {
      grossissementFinal: 1.8,
      duration: 0.50,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 10.95);

    tl.to(effet, {
      presence: 0,
      duration: 1.00,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 11.45);

    tl.set(orbite, {
      autoAlpha: 0
    }, 12.48);

    tl.to({}, {
      duration: 0.35
    }, 13.20);

    function ajusterAuResize() {
      trajectoire.splice(
        0,
        trajectoire.length,
        ...pointsDuChemin(chemin)
      );

      trajectoireRetour.splice(
        0,
        trajectoireRetour.length,
        ...trajectoire.slice().reverse()
      );

      rayonBase = mesurerRayon();
      dimensionnerHalo();
      tl.invalidate();
      actualiserHalo();
    }

    ScrollTrigger.addEventListener("refreshInit", ajusterAuResize);

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", ajusterAuResize);

      [...decoupages, ...decoupagesRetour].forEach(decoupage => {
        decoupage.revert();
      });

      tl.kill();

      gsap.set([ecorce, parois, coeur], {
        clearProps: "filter"
      });

      filtreSVG.remove();
      fondReveille.remove();
      couleurFinale.remove();

      calquesRevelation.forEach(({ couche }) => {
        couche.style.removeProperty("clip-path");
        couche.style.removeProperty("-webkit-clip-path");
      });
    };
  });
}