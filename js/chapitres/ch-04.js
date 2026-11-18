export function createMedia(chapter) {
  const template = document.querySelector("#ch04-template");
  const templateLueur = document.querySelector("#lueur-template");
  const scene07 = chapter.contenu.scene07;
  const scene08 = chapter.contenu.scene08;

  if (!template || !templateLueur) {
    throw new Error("Template du chapitre 4 ou de la lueur introuvable dans index.html");
  }

  const arbre08 = scene08?.calques?.find(calque => calque.id === "arbre-tordu");
  const sol08 = scene08?.calques?.find(calque => calque.id === "sol-foret");

  if (!scene07?.calques?.[0]?.src || !arbre08?.src || !sol08?.src) {
    throw new Error("Médias des scènes 7 et 8 manquants dans data.json");
  }

  const bloc = template.content.firstElementChild.cloneNode(true);

  bloc.querySelectorAll(".ch04-s07__arbre").forEach(image => {
    image.src = scene07.calques[0].src;
  });

  bloc.querySelectorAll(".ch04-s08__arbre").forEach(image => {
    image.src = arbre08.src;
  });

  bloc.querySelectorAll(".ch04-s08__sol").forEach(image => {
    image.src = sol08.src;
  });

  const lumiere = templateLueur.content.firstElementChild.cloneNode(true);
  lumiere.querySelector(".lueur-image").src = scene07.lueur;
  bloc.querySelector(".ch04-parcours__emplacement-lueur").append(lumiere);

  bloc.querySelector(".ch04-s07__chemin").setAttribute("d", scene07.chemin);
  bloc.querySelector(".ch04-s07__chemin-retour").setAttribute("d", scene07.cheminRetour);

  [
    { configuration: scene07, classe: "ch04-s07" },
    { configuration: scene08, classe: "ch04-s08" }
  ].forEach(({ configuration, classe }) => {
    const narration = bloc.querySelector(`.${classe}__narration`);
    const modele = narration.querySelector(`.${classe}__phrase`);
    modele.remove();

    chapter.texte
      .slice(configuration.texteDebut, configuration.texteFin)
      .forEach(texte => {
        const phrase = modele.cloneNode(true);
        phrase.textContent = texte;
        narration.append(phrase);
      });
  });

  return bloc.outerHTML;
}

export function animate(section, chapter) {
  const parcours = section.querySelector(".ch04-parcours");
  if (!parcours) return;

  const ecran = parcours.querySelector(".ch04-parcours__ecran");
  const plan07 = parcours.querySelector(".ch04-s07__plan");
  const plan08 = parcours.querySelector(".ch04-s08__plan");
  const chemin = parcours.querySelector(".ch04-s07__chemin");
  const cheminRetour = parcours.querySelector(".ch04-s07__chemin-retour");
  const orbite = parcours.querySelector(".lueur-orbite");
  const halo = parcours.querySelector(".lueur-halo");
  const lueur = parcours.querySelector(".lueur-image");
  const couchesCouleurs = Array.from(parcours.querySelectorAll(".lueur-revelation"));
  const branches = parcours.querySelectorAll(".ch04-s07__arbre");
  const phrases07 = Array.from(parcours.querySelectorAll(".ch04-s07__phrase"));
  const phrases08 = Array.from(parcours.querySelectorAll(".ch04-s08__phrase"));

  const mm = gsap.matchMedia();

  const ORIGINE = { x: 0.145, y: 0.70 };
  const ECHELLE = 0.35;
  const DECALAGE_ARBRE = 0.12;
  const LUEUR_DEBUT = { x: ORIGINE.x + DECALAGE_ARBRE, y: 0.58 };
  const LUEUR_FIN = { x: ORIGINE.x + DECALAGE_ARBRE + 0.02, y: 0.68 };
  const RAYON_SCENE8 = { debut: 0.80, stable: 0.70 };
  const T_LUEUR = 0.92;

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const phrases = [...phrases07, ...phrases08];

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
      mesure.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:var(--rayon);height:0;";
      ecran.append(mesure);

      const largeur = mesure.getBoundingClientRect().width;
      mesure.remove();

      return largeur > 0 ? largeur : 70;
    }

    const montee = pointsDuChemin(chemin);
    const retour = pointsDuChemin(cheminRetour);

    const effet = {
      facteur: 1,
      intensite: 0.62,
      faiblesse: 0,
      scene08: 0,
      presence: 1
    };

    let rayonBase = mesurerRayon();

    const camera = { z: 0 };

    function appliquerCamera() {
      gsap.set(plan07, { scale: Math.pow(ECHELLE, camera.z) });
      gsap.set(plan08, {
        scale: Math.pow(ECHELLE, camera.z - 1),
        x: ecran.clientWidth * DECALAGE_ARBRE * camera.z
      });
    }

    function actualiserHalo() {
      const rayon = rayonBase * effet.facteur * effet.presence;
      const rectLueur = orbite.getBoundingClientRect();
      const centreX = rectLueur.left;
      const centreY = rectLueur.top;

      couchesCouleurs.forEach(couche => {
        const rect = couche.getBoundingClientRect();

        const echelle = couche.offsetWidth > 0 ? rect.width / couche.offsetWidth : 1;
        const x = (centreX - rect.left) / echelle;
        const y = (centreY - rect.top) / echelle;
        const rayonLocal = Math.max(rayon / echelle, 0.5);

        const masque = `radial-gradient(circle ${rayonLocal}px at ${x}px ${y}px, #000 0%, #000 67%, rgba(0,0,0,.75) 82%, transparent 100%)`;

        couche.style.webkitMaskImage = masque;
        couche.style.maskImage = masque;
      });

      halo.style.width = `${rayon * 2}px`;
      halo.style.height = `${rayon * 2}px`;
      const fondu = effet.scene08;

      halo.style.opacity = String((effet.intensite + (1 - effet.intensite) * fondu) * effet.presence);

      const opaciteLueur = Math.max(0.2, Math.min(1,
        0.70 + effet.intensite * 0.30 - effet.faiblesse * 0.42
      ));

      lueur.style.opacity = String((opaciteLueur + (1 - opaciteLueur) * fondu) * effet.presence);
    }

    gsap.set([plan07, plan08], {
      transformOrigin: `${ORIGINE.x * 100}% ${ORIGINE.y * 100}%`
    });

    gsap.set(plan07, { x: 0, y: 0, autoAlpha: 1, scale: 1 });
    gsap.set(plan08, { x: 0, y: 0, autoAlpha: 0, scale: 1 / ECHELLE });

    gsap.set(orbite, {
      x: montee[0].x,
      y: montee[0].y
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
        trigger: parcours,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      },
      onUpdate: actualiserHalo
    });

    tl.to(effet, {
      presence: 0,
      duration: 0.18,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, T_LUEUR);

    tl.set(effet, {
      scene08: 1,
      facteur: RAYON_SCENE8.debut,
      intensite: 0.24
    }, T_LUEUR + 0.18);

    tl.to(effet, {
      presence: 1,
      duration: 0.20,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, T_LUEUR + 0.30);

    tl.to(orbite, {
      motionPath: {
        path: montee,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.70,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0);

    tl.to(orbite, {
      motionPath: {
        path: retour,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.26,
      ease: "none",
      onUpdate: actualiserHalo
    }, 0.74);

    tl.fromTo(branches,
      { rotation: -0.5, x: -2 },
      {
        rotation: 0.8,
        x: 3,
        duration: 0.27,
        ease: "sine.inOut"
      },
      0
    );

    tl.to(branches, {
      rotation: -0.7,
      x: -3,
      duration: 0.24,
      ease: "sine.inOut"
    }, 0.27);

    tl.to(branches, {
      rotation: 0.6,
      x: 2,
      duration: 0.25,
      ease: "sine.inOut"
    }, 0.51);

    tl.to(branches, {
      rotation: 0,
      x: 0,
      duration: 0.24,
      ease: "sine.inOut"
    }, 0.76);

    function animerPhrase(phrase, decoupage, debut, duree) {
      const entree = Math.min(0.08, duree * 0.25);
      const sortie = Math.min(0.07, duree * 0.20);

      tl.set(phrase, {
        autoAlpha: 1
      }, debut);

      tl.to(decoupage.words, {
        autoAlpha: 1,
        y: 0,
        duration: entree,
        stagger: {
          amount: entree * 0.75
        },
        ease: "none"
      }, debut);

      tl.to(phrase, {
        autoAlpha: 0,
        duration: sortie,
        ease: "none"
      }, debut + duree - sortie);
    }

    const duree07 = 1 / phrases07.length;

    phrases07.forEach((phrase, index) => {
      animerPhrase(
        phrase,
        decoupages[index],
        index * duree07 + 0.006,
        duree07 - 0.012
      );
    });

    tl.to(effet, {
      facteur: 1.28,
      intensite: 0.96,
      duration: 0.090,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.258);

    tl.to(effet, {
      facteur: 1.12,
      intensite: 0.62,
      duration: 0.065,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.348);

    tl.to(effet, {
      facteur: 1.21,
      intensite: 0.96,
      duration: 0.018,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.632);

    tl.to(effet, {
      facteur: 1.09,
      intensite: 0.31,
      duration: 0.017,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.650);

    tl.to(effet, {
      facteur: 1.26,
      intensite: 1.00,
      duration: 0.018,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.667);

    tl.to(effet, {
      facteur: 1.07,
      intensite: 0.28,
      duration: 0.016,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.685);

    tl.to(effet, {
      facteur: 1.30,
      intensite: 1.00,
      duration: 0.019,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.701);

    tl.to(effet, {
      facteur: 1.12,
      intensite: 0.55,
      duration: 0.018,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.720);

    tl.to(effet, {
      facteur: 1.52,
      intensite: 0.82,
      duration: 0.26,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, 0.74);

    tl.to(camera, {
      z: 1,
      duration: 0.67,
      ease: "sine.inOut",
      onUpdate: () => {
        appliquerCamera();
        actualiserHalo();
      }
    }, 1.00);

    tl.to(plan08, {
      autoAlpha: 1,
      duration: 0.06,
      ease: "none",
      onUpdate: actualiserHalo
    }, 1.00);

    tl.to(plan07, {
      autoAlpha: 0,
      duration: 0.02,
      ease: "none",
      onUpdate: actualiserHalo
    }, 1.06);

    tl.set(orbite, {
      x: () => ecran.clientWidth * LUEUR_DEBUT.x,
      y: () => ecran.clientHeight * LUEUR_DEBUT.y
    }, T_LUEUR + 0.18);

    tl.to(orbite, {
      x: () => ecran.clientWidth * LUEUR_FIN.x,
      y: () => ecran.clientHeight * LUEUR_FIN.y,
      duration: 0.45,
      ease: "sine.inOut",
      onUpdate: actualiserHalo
    }, T_LUEUR + 0.30);

    tl.to(effet, {
      facteur: RAYON_SCENE8.stable,
      intensite: 0.16,
      faiblesse: 1,
      duration: 0.24,
      ease: "sine.out",
      onUpdate: actualiserHalo
    }, T_LUEUR + 0.30);

    if (phrases08[0]) {
      animerPhrase(
        phrases08[0],
        decoupages[phrases07.length],
        1.14,
        0.37
      );
    }

    if (phrases08[1]) {
      animerPhrase(
        phrases08[1],
        decoupages[phrases07.length + 1],
        1.54,
        0.38
      );

      [
        { t: 1.58, facteur: 0.48, intensite: 0.37, duree: 0.035 },
        { t: 1.615, facteur: 0.40, intensite: 0.12, duree: 0.035 },
        { t: 1.65, facteur: 0.45, intensite: 0.30, duree: 0.040 },
        { t: 1.69, facteur: 0.37, intensite: 0.09, duree: 0.035 },
        { t: 1.725, facteur: 0.41, intensite: 0.23, duree: 0.040 },
        { t: 1.765, facteur: 0.32, intensite: 0.06, duree: 0.035 },
        { t: 1.80, facteur: 0.34, intensite: 0.12, duree: 0.060 },
        { t: 1.86, facteur: 0.29, intensite: 0.05, duree: 0.060 }
      ].forEach(({ t, facteur, intensite, duree }) => {
        tl.to(effet, {
          facteur: facteur * RAYON_SCENE8.stable / 0.43,
          intensite,
          duration: duree,
          ease: "sine.inOut",
          onUpdate: actualiserHalo
        }, t);
      });
    }

    function ajusterAuResize() {
      montee.splice(0, montee.length, ...pointsDuChemin(chemin));
      retour.splice(0, retour.length, ...pointsDuChemin(cheminRetour));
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