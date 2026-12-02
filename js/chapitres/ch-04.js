// importe les fonctions pour calculer les chemins et la taille du halo
import { pointsDuChemin, mesurerRayon } from "../utils.js";

// crée le contenu html du chapitre 4 à partir des données du récit
export function createMedia(chapter) {
  // récupère les données des deux scènes
  const scene07 = chapter.contenu.scene07;
  const scene08 = chapter.contenu.scene08;

  // récupère les illustrations de la branche et de l'arbre
  const branche = scene07.calques.find(calque => calque.id === "branche-oblique");
  const arbre = scene08.calques.find(calque => calque.id === "arbre-tordu");

  // crée les paragraphes d'une scène à partir des textes du récit
  function creerPhrases(scene, classe) {
    return chapter.texte
      .slice(scene.texteDebut, scene.texteFin)
      .map(texte => `<p class="${classe}">${texte}</p>`)
      .join("");
  }

  // récupère les phrases des deux scènes
  const phrases07 = creerPhrases(scene07, "ch04-s07__phrase");
  const phrases08 = creerPhrases(scene08, "ch04-s08__phrase");

  // crée la lueur avec son halo et son image
  const lumiere = `<div class="lueur-orbite" aria-hidden="true">
    <div class="lueur-halo"></div>
    <img class="lueur-image" src="${scene07.lueur}" alt="">
  </div>`;

  // génère le html de l'introduction et des deux scènes
  // chaque scène contient une version sombre et une version colorée de son illustration
  // les chemins svg servent au déplacement de la lueur et les phrases sont placées à la fin
  return `
<div class="ch04-intro">
<div class="ch04-intro__ecran">
<div class="ch04-intro__contenu">
<p class="ch04-intro__numero">CHAPITRE ${chapter.numero}</p>
<p class="ch04-intro__titre">${chapter.titre}</p>
</div>
</div>
</div>

<div class="ch04-parcours">
<div class="ch04-parcours__ecran">
<div aria-hidden="true" class="ch04-parcours__monde">
<div class="ch04-s07__plan">
<div class="ch04-s07__decor">
<img alt="" class="ch04-s07__arbre ch04-s07__arbre--gris" src="${branche.src}"/>
</div>
<div class="ch04-s07__couleurs lueur-revelation">
<img alt="" class="ch04-s07__arbre ch04-s07__arbre--couleur" src="${branche.src}"/>
</div>
</div>
<div class="ch04-s08__plan">
<div class="ch04-s08__decor">
<img alt="" class="ch04-s08__arbre ch04-s08__arbre--gris" src="${arbre.src}"/>
</div>
<div class="ch04-s08__couleurs lueur-revelation">
<img alt="" class="ch04-s08__arbre ch04-s08__arbre--couleur" src="${arbre.src}"/>
</div>
</div>
</div>
<svg aria-hidden="true" class="ch04-s07__svg" preserveAspectRatio="none" viewBox="0 0 1000 700">
<path class="ch04-s07__chemin" d="${scene07.chemin}"></path>
<path class="ch04-s07__chemin-retour" d="${scene07.cheminRetour}"></path>
</svg>
<div class="ch04-parcours__emplacement-lueur">${lumiere}</div>
<div class="ch04-parcours__narration">
<div class="ch04-s07__narration">${phrases07}</div>
<div class="ch04-s08__narration">${phrases08}</div>
</div>
</div>
</div>
  `;
}

// prépare les animations du chapitre 4
export function animate(section) {
  // récupère le parcours et arrête la fonction s'il n'existe pas
  const parcours = section.querySelector(".ch04-parcours");
  if (!parcours) return;

  // récupère l'écran et les deux plans du parcours
  const ecran = parcours.querySelector(".ch04-parcours__ecran");
  const plan07 = parcours.querySelector(".ch04-s07__plan");
  const plan08 = parcours.querySelector(".ch04-s08__plan");

  // récupère les chemins de montée et de retour de la lueur
  const chemin = parcours.querySelector(".ch04-s07__chemin");
  const cheminRetour = parcours.querySelector(".ch04-s07__chemin-retour");

  // récupère les éléments de la lueur
  const orbite = parcours.querySelector(".lueur-orbite");
  const halo = parcours.querySelector(".lueur-halo");
  const lueur = parcours.querySelector(".lueur-image");

  // récupère les calques colorés et les phrases des deux scènes
  const couchesCouleurs = Array.from(parcours.querySelectorAll(".lueur-revelation"));
  const phrases07 = Array.from(parcours.querySelectorAll(".ch04-s07__phrase"));
  const phrases08 = Array.from(parcours.querySelectorAll(".ch04-s08__phrase"));

  // permet d'adapter les animations selon les préférences de l'utilisateur
  const mm = gsap.matchMedia();

  // définit le point d'origine et la taille du dézoom
  const ORIGINE = { x: 0.145, y: 0.70 };
  const ECHELLE = 0.35;

  // définit les positions de départ et de fin de la lueur dans la scène 8
  const LUEUR_DEBUT = { x: 0.50, y: 0.44 };
  const LUEUR_FIN = { x: 0.50, y: 0.67 };

  // définit la taille du halo dans la scène 8 et le moment de la transition
  const RAYON_SCENE8 = { debut: 0.80, stable: 0.70 };
  const T_LUEUR = 0.92;

  // active les animations seulement si le mouvement réduit n'est pas demandé
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // regroupe les phrases des deux scènes
    const phrases = [...phrases07, ...phrases08];

    // sépare les phrases en mots pour les animer un par un
    const decoupages = phrases.map(phrase => SplitText.create(phrase, {
      type: "words",
      mask: "words"
    }));

    // calcule les points des deux chemins selon la taille de l'écran
    const montee = pointsDuChemin(chemin, ecran);
    const retour = pointsDuChemin(cheminRetour, ecran);

    // définit les valeurs de départ de la taille, de l'intensité et de la présence de la lueur
    const effet = {
      facteur: 1,
      intensite: 0.62,
      scene08: 0,
      presence: 1
    };

    // récupère le rayon de base du halo et prépare le dézoom
    let rayonBase = mesurerRayon(ecran);
    const camera = { z: 0 };

    // change la taille des deux plans selon la position de la caméra
    function appliquerCamera() {
      gsap.set(plan07, {
        scale: Math.pow(ECHELLE, camera.z)
      });

      gsap.set(plan08, {
        scale: Math.pow(ECHELLE, camera.z - 1),
        x: 0
      });
    }

    // met à jour le halo et la partie colorée des illustrations
    function actualiserHalo() {
      // calcule le rayon et récupère la position de la lueur à l'écran
      const rayon = rayonBase * effet.facteur * effet.presence;
      const rectLueur = orbite.getBoundingClientRect();
      const centreX = rectLueur.left;
      const centreY = rectLueur.top;

      // adapte la position et la taille du masque au dézoom de chaque calque
      couchesCouleurs.forEach(couche => {
        const rect = couche.getBoundingClientRect();
        const echelle = couche.offsetWidth > 0 ? rect.width / couche.offsetWidth : 1;
        const x = (centreX - rect.left) / echelle;
        const y = (centreY - rect.top) / echelle;
        const rayonLocal = Math.max(rayon / echelle, 0.5);

        // crée un masque rond avec des contours doux
        const masque = `radial-gradient(circle ${rayonLocal}px at ${x}px ${y}px, #000 0%, #000 67%, rgba(0,0,0,.75) 82%, transparent 100%)`;

        // applique le masque aux illustrations colorées
        couche.style.webkitMaskImage = masque;
        couche.style.maskImage = masque;
      });

      // ajuste la taille du halo selon son rayon
      halo.style.width = `${rayon * 2}px`;
      halo.style.height = `${rayon * 2}px`;

      // ajuste la transparence du halo selon la scène et la présence de la lueur
      const fondu = effet.scene08;

      halo.style.opacity = String(
        (effet.intensite + (1 - effet.intensite) * fondu) * effet.presence
      );

      // limite la transparence calculée de l'image de la lueur
      const opaciteLueur = Math.max(
        0.2,
        Math.min(1, 0.70 + effet.intensite * 0.30)
      );

      // applique la transparence finale à l'image
      lueur.style.opacity = String(
        (opaciteLueur + (1 - opaciteLueur) * fondu) * effet.presence
      );
    }

    // cache et prépare le premier plan avec son point d'origine
    gsap.set(plan07, {
      transformOrigin: `${ORIGINE.x * 100}% ${ORIGINE.y * 100}%`,
      x: 0,
      y: 0,
      autoAlpha: 0,
      scale: 1
    });

    // cache et agrandit le deuxième plan avec son origine au centre
    gsap.set(plan08, {
      transformOrigin: "50% 50%",
      x: 0,
      y: 0,
      autoAlpha: 0,
      scale: 1 / ECHELLE
    });

    // place la lueur au début du chemin et la cache
    gsap.set(orbite, {
      x: montee[0].x,
      y: montee[0].y,
      autoAlpha: 0
    });

    // cache toutes les phrases au départ
    gsap.set(phrases, {
      autoAlpha: 0
    });

    // cache les mots et les décale légèrement vers le bas
    decoupages.forEach(decoupage => {
      gsap.set(decoupage.words, {
        autoAlpha: 0,
        y: 10
      });
    });

    // met à jour le halo avant le début des animations
    actualiserHalo();

    // crée la timeline liée au défilement et met à jour le halo à chaque changement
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

    // fait apparaître la scène 7
    tl.to(plan07, {
      autoAlpha: 1,
      duration: 0.20,
      ease: "none"
    }, 0);

    // fait apparaître la lueur
    tl.to(orbite, {
      autoAlpha: 1,
      duration: 0.20,
      ease: "none"
    }, 0);

    // fait disparaître la lueur pendant le changement de scène
    tl.to(effet, {
      presence: 0,
      duration: 0.18,
      ease: "sine.inOut"
    }, T_LUEUR);

    // prépare les nouvelles valeurs du halo pour la scène 8
    tl.set(effet, {
      scene08: 1,
      facteur: RAYON_SCENE8.debut,
      intensite: 0.24
    }, T_LUEUR + 0.18);

    // fait réapparaître la lueur dans la scène 8
    tl.to(effet, {
      presence: 1,
      duration: 0.20,
      ease: "sine.inOut"
    }, T_LUEUR + 0.30);

    // fait monter la lueur le long du premier chemin sans la faire tourner
    tl.to(orbite, {
      motionPath: {
        path: montee,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.70,
      ease: "none"
    }, 0);

    // fait revenir la lueur le long du deuxième chemin
    tl.to(orbite, {
      motionPath: {
        path: retour,
        curviness: 0,
        autoRotate: false
      },
      duration: 0.26,
      ease: "none"
    }, 0.74);

    // crée une fonction pour animer chaque phrase
    function animerPhrase(phrase, decoupage, debut, duree) {
      // calcule le temps d'apparition et de disparition de la phrase
      const entree = Math.min(0.08, duree * 0.25);
      const sortie = Math.min(0.07, duree * 0.20);

      // rend la phrase visible
      tl.set(phrase, {
        autoAlpha: 1
      }, debut);

      // fait apparaître les mots un par un en les faisant monter
      tl.to(decoupage.words, {
        autoAlpha: 1,
        y: 0,
        duration: entree,
        stagger: {
          amount: entree * 0.75
        },
        ease: "none"
      }, debut);

      // fait disparaître la phrase à la fin de son temps d'affichage
      tl.to(phrase, {
        autoAlpha: 0,
        duration: sortie,
        ease: "none"
      }, debut + duree - sortie);
    }

    // calcule le temps disponible pour chaque phrase de la scène 7
    const duree07 = phrases07.length ? 1 / phrases07.length : 0;

    // anime les phrases de la scène 7 les unes après les autres
    phrases07.forEach((phrase, index) => {
      animerPhrase(
        phrase,
        decoupages[index],
        index * duree07 + 0.006,
        duree07 - 0.012
      );
    });

    // fait varier la taille et l'intensité du halo pour créer des clignotements
    [
      { t: 0.258, facteur: 1.28, intensite: 0.96, duree: 0.090 },
      { t: 0.348, facteur: 1.12, intensite: 0.62, duree: 0.065 },
      { t: 0.632, facteur: 1.21, intensite: 0.96, duree: 0.018 },
      { t: 0.650, facteur: 1.09, intensite: 0.31, duree: 0.017 },
      { t: 0.667, facteur: 1.26, intensite: 1.00, duree: 0.018 },
      { t: 0.685, facteur: 1.07, intensite: 0.28, duree: 0.016 },
      { t: 0.701, facteur: 1.30, intensite: 1.00, duree: 0.019 },
      { t: 0.720, facteur: 1.12, intensite: 0.55, duree: 0.018 },
      { t: 0.740, facteur: 1.52, intensite: 0.82, duree: 0.260 }
    ].forEach(({ t, facteur, intensite, duree }) => {
      // ajoute chaque variation du halo à la timeline
      tl.to(effet, {
        facteur,
        intensite,
        duration: duree,
        ease: "sine.inOut"
      }, t);
    });

    // dézoome les deux plans pendant la transition
    tl.to(camera, {
      z: 1,
      duration: 0.67,
      ease: "none",
      onUpdate: appliquerCamera
    }, 1.00);

    // fait disparaître la scène 7
    tl.to(plan07, {
      autoAlpha: 0,
      duration: 0.18,
      ease: "sine.inOut"
    }, 0.94);

    // fait apparaître la scène 8
    tl.to(plan08, {
      autoAlpha: 1,
      duration: 0.30,
      ease: "sine.inOut"
    }, 1.12);

    // replace la lueur au point de départ de la scène 8
    tl.set(orbite, {
      x: () => ecran.clientWidth * LUEUR_DEBUT.x,
      y: () => ecran.clientHeight * LUEUR_DEBUT.y
    }, T_LUEUR + 0.18);

    // fait descendre la lueur dans la scène 8
    tl.to(orbite, {
      x: () => ecran.clientWidth * LUEUR_FIN.x,
      y: () => ecran.clientHeight * LUEUR_FIN.y,
      duration: 0.45,
      ease: "none"
    }, T_LUEUR + 0.30);

    // réduit la taille du halo après la transition
    tl.to(effet, {
      facteur: RAYON_SCENE8.stable,
      intensite: 0.16,
      duration: 0.24,
      ease: "sine.out"
    }, T_LUEUR + 0.30);

    // anime la première phrase de la scène 8 si elle existe
    if (phrases08[0]) {
      animerPhrase(
        phrases08[0],
        decoupages[phrases07.length],
        1.14,
        0.37
      );
    }

    // anime la deuxième phrase de la scène 8 si elle existe
    if (phrases08[1]) {
      animerPhrase(
        phrases08[1],
        decoupages[phrases07.length + 1],
        1.54,
        0.38
      );

      // fait clignoter et rétrécir le halo vers la fin de la scène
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
        // ajoute chaque changement du halo à la timeline
        tl.to(effet, {
          facteur: facteur * RAYON_SCENE8.stable / 0.43,
          intensite,
          duration: duree,
          ease: "sine.inOut"
        }, t);
      });
    }

    // fait disparaître le dernier plan
    tl.to(plan08, {
      autoAlpha: 0,
      duration: 0.55,
      ease: "sine.inOut"
    }, 1.92);

    // fait disparaître progressivement le halo et la lueur
    tl.to(effet, {
      presence: 0,
      duration: 0.52,
      ease: "sine.inOut"
    }, 1.95);

    // recalcule les chemins et le halo quand les dimensions sont actualisées
    function ajusterAuResize() {
      montee.splice(0, montee.length, ...pointsDuChemin(chemin, ecran));
      retour.splice(0, retour.length, ...pointsDuChemin(cheminRetour, ecran));
      rayonBase = mesurerRayon(ecran);

      // demande à la timeline de recalculer ses valeurs
      tl.invalidate();
      actualiserHalo();
    }

    // lance les ajustements avant chaque actualisation de scrolltrigger
    ScrollTrigger.addEventListener("refreshInit", ajusterAuResize);

    // retire les animations et les écouteurs quand ils ne sont plus nécessaires
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", ajusterAuResize);
      decoupages.forEach(decoupage => decoupage.revert());
      tl.kill();
    };
  });
}