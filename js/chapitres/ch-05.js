
export function createMedia(chapter) {
  const intro = document.querySelector("#ch05-intro-template").content.firstElementChild.cloneNode(true);
  const voyage = document.querySelector("#ch05-voyage-template").content.firstElementChild.cloneNode(true);
  const scene09 = chapter.contenu.scene09;
  const scene10 = chapter.contenu.scene10;

  intro.querySelector(".ch05-intro__numero").textContent = `CHAPITRE ${chapter.numero}`;
  intro.querySelector(".ch05-intro__titre").textContent = chapter.titre;

  const sources = {
    arbre: scene09.calques.find(calque => calque.id === "arbre-tordu").src,
    ecorce: scene10.calques.find(calque => calque.id === "ecorce-avant").src,
    parois: scene10.calques.find(calque => calque.id === "parois-interieures").src,
    coeur: scene10.calques.find(calque => calque.id === "coeur-profond").src
  };

  Object.entries(sources).forEach(([nom, src]) => {
    voyage.querySelectorAll(`.ch05-voyage__plan--${nom} img`).forEach(image => {
      image.src = src;
    });
  });

  voyage.querySelector(".ch05-voyage__chemin").setAttribute("d", scene09.chemin);

  const lumiere = document.querySelector("#lueur-template").content.firstElementChild.cloneNode(true);
  lumiere.querySelector(".lueur-image").src = scene09.lueur;
  voyage.querySelector(".ch05-voyage__emplacement-lueur").append(lumiere);

  const phrases = (chapter.texte.join(" ").match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
    .map(texte => texte.trim())
    .filter(Boolean)
    .slice(scene09.texteDebut, scene10.texteFin);

  const narration = voyage.querySelector(".ch05-voyage__narration");
  const modele = narration.querySelector(".ch05-voyage__phrase");
  modele.remove();

  phrases.forEach(texte => {
    const phrase = modele.cloneNode(true);
    phrase.textContent = texte;
    narration.append(phrase);
  });

  return intro.outerHTML + voyage.outerHTML;
}

export function animate(section) {
  const intro = section.querySelector(".ch05-intro");
  const voyage = section.querySelector(".ch05-voyage");
  if (!intro || !voyage) return;

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const numero = intro.querySelector(".ch05-intro__numero");
    const titre = intro.querySelector(".ch05-intro__titre");
    const ecran = voyage.querySelector(".ch05-voyage__ecran");
    const arbre = voyage.querySelector(".ch05-voyage__plan--arbre");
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
    const couchesCouleurs = Array.from(voyage.querySelectorAll(".lueur-revelation"));
    const phrases = Array.from(voyage.querySelectorAll(".ch05-voyage__phrase"));

    const decoupages = phrases.map(phrase => SplitText.create(phrase, {
      type: "words",
      mask: "words"
    }));

    const introTl = gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });

    introTl.fromTo(numero,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.24, ease: "none" },
      0.08
    );

    introTl.fromTo(titre,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.28, ease: "none" },
      0.16
    );

    introTl.to([numero, titre], {
      autoAlpha: 0,
      y: -18,
      duration: 0.20,
      ease: "none"
    }, 0.80);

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
    let rayonBase = mesurerRayon();

    const effet = {
      facteur: 0.70,
      presence: 1
    };

    function actualiserHalo() {
      const rayon = rayonBase * effet.facteur;
      const position = orbite.getBoundingClientRect();
      const centreX = position.left;
      const centreY = position.top;

      couchesCouleurs.forEach(couche => {
        const rect = couche.getBoundingClientRect();
        const echelle = couche.offsetWidth ? rect.width / couche.offsetWidth : 1;

        if (!echelle) return;

        const x = (centreX - rect.left) / echelle;
        const y = (centreY - rect.top) / echelle;
        const rayonLocal = rayon / echelle;

        const masque = `radial-gradient(circle ${rayonLocal}px at ${x}px ${y}px, #000 0%, #000 67%, rgba(0,0,0,.75) 82%, transparent 100%)`;

        couche.style.webkitMaskImage = masque;
        couche.style.maskImage = masque;
      });

      halo.style.width = `${rayon * 2}px`;
      halo.style.height = `${rayon * 2}px`;
      halo.style.opacity = String(effet.presence);
      lueur.style.opacity = String(effet.presence);
    }

    gsap.set([arbre, ecorce, parois, coeur], {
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

    gsap.set(phrases, {
      autoAlpha: 0
    });

    decoupages.forEach(decoupage => {
      gsap.set(decoupage.words, {
        autoAlpha: 0,
        y: 10
      });
    });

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

    tl.to(effet, {
      presence: 0,
      facteur: 0.28,
      duration: 0.60,
      ease: "none",
      onUpdate: actualiserHalo
    }, 3.72);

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

    const pause = {
      valeur: 0
    };

    tl.to(pause, {
      valeur: 1,
      duration: 0.30,
      ease: "none"
    }, 5.30);

    function ajusterAuResize() {
      trajectoire.splice(0, trajectoire.length, ...pointsDuChemin(chemin));
      rayonBase = mesurerRayon();
      tl.invalidate();
      actualiserHalo();
    }

    ScrollTrigger.addEventListener("refreshInit", ajusterAuResize);

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", ajusterAuResize);
      decoupages.forEach(decoupage => decoupage.revert());
      introTl.kill();
      tl.kill();
      gsap.set([ecorce, parois, coeur], { clearProps: "filter" });
      filtreSVG.remove();
    };
  });
}
