// importe les fonctions pour calculer le chemin et le rayon du halo
import { pointsDuChemin, mesurerRayon } from "../utils.js";

// crée le contenu html du chapitre 5 à partir des données du récit
export function createMedia(chapter) {
  // récupère les données des scènes 9 et 10
  const scene09 = chapter.contenu.scene09;
  const scene10 = chapter.contenu.scene10;

  // récupère les images de l'arbre et des trois calques intérieurs
  const sources = {
    arbre: scene09.calques.find(calque => calque.id === "arbre-tordu").src,
    ecorce: scene10.calques.find(calque => calque.id === "ecorce-avant").src,
    parois: scene10.calques.find(calque => calque.id === "parois-interieures").src,
    coeur: scene10.calques.find(calque => calque.id === "coeur-profond").src
  };

  // transforme les textes en paragraphes
  function creerPhrases(textes, classe) {
    return textes.map(texte => `<p class="${classe}">${texte}</p>`).join("");
  }

  // prépare les phrases du voyage et du retour
  const phrasesRetour = creerPhrases(scene10.texteRetour || [], "ch05-retour__phrase");
  const phrases = creerPhrases(
    chapter.texte.slice(scene09.texteDebut, scene10.texteFin),
    "ch05-voyage__phrase"
  );

  // crée la lueur avec son halo et son image
  const lumiere = `<div class="lueur-orbite" aria-hidden="true">
    <div class="lueur-halo"></div>
    <img class="lueur-image" src="${scene09.lueur}" alt="lueur-image">
  </div>`;

  // génère le html de l'introduction, du filtre svg, des calques, du chemin et des textes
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

        <svg class="ch05-filtres" width="0" height="0" aria-hidden="true">
          <defs>
            <filter id="ch05-contours-doux" x="-10%" y="-10%" width="120%" height="120%">
              <feMorphology in="SourceAlpha" operator="erode" radius="5" result="alphaInterieure" />
              <feGaussianBlur in="alphaInterieure" stdDeviation="12" result="alphaFondue" />
              <feComposite in="SourceGraphic" in2="alphaFondue" operator="in" />
            </filter>
          </defs>
        </svg>
        <div class="ch05-voyage__fond-reveille"></div>

        <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--arbre">
          <div class="ch05-voyage__decor">
            <img alt="arbre-voyage" class="ch05-voyage__arbre" src="${sources.arbre}"/>
          </div>

          <div class="ch05-voyage__couleurs lueur-revelation">
            <img alt="arbre-voyage" class="ch05-voyage__arbre" src="${sources.arbre}"/>
          </div>
          <div class="ch05-voyage__couleur-finale">
            <img alt="arbre-voyage" class="ch05-voyage__arbre" src="${sources.arbre}"/>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--ecorce">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--ecorce">
            <div class="ch05-voyage__decor">
              <img alt="ecorce" class="ch05-voyage__interieur" src="${sources.ecorce}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="ecorce" class="ch05-voyage__interieur" src="${sources.ecorce}"/>
            </div>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--parois">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--parois">
            <div class="ch05-voyage__decor">
              <img alt="parois" class="ch05-voyage__interieur" src="${sources.parois}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="parois" class="ch05-voyage__interieur" src="${sources.parois}"/>
            </div>
          </div>
        </div>

        <div class="ch05-voyage__fenetre ch05-voyage__fenetre--coeur">
          <div aria-hidden="true" class="ch05-voyage__plan ch05-voyage__plan--coeur">
            <div class="ch05-voyage__decor">
              <img alt="coeur" class="ch05-voyage__interieur" src="${sources.coeur}"/>
            </div>

            <div class="ch05-voyage__couleurs lueur-revelation">
              <img alt="coeur" class="ch05-voyage__interieur" src="${sources.coeur}"/>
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

// prépare les animations du chapitre 5
export function animate(section) {
  // récupère le voyage et vérifie qu'il existe
  const voyage = section.querySelector(".ch05-voyage");

  if (!voyage) return;

  // permet d'adapter les animations selon les préférences de l'utilisateur
  const mm = gsap.matchMedia();

  // active les animations si le mouvement réduit n'est pas demandé
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // récupère l'écran et les quatre plans du voyage
    const ecran = voyage.querySelector(".ch05-voyage__ecran");
    const arbre = voyage.querySelector(".ch05-voyage__plan--arbre");
    const ecorce = voyage.querySelector(".ch05-voyage__plan--ecorce");
    const parois = voyage.querySelector(".ch05-voyage__plan--parois");
    const coeur = voyage.querySelector(".ch05-voyage__plan--coeur");

    // récupère le chemin et les éléments de la lueur
    const chemin = voyage.querySelector(".ch05-voyage__chemin");
    const orbite = voyage.querySelector(".lueur-orbite");
    const lueur = voyage.querySelector(".lueur-image");
    const halo = voyage.querySelector(".lueur-halo");

    // récupère les calques colorés
    const couchesCouleurs = Array.from(
      voyage.querySelectorAll(".lueur-revelation")
    );

    // récupère les phrases du voyage
    const phrases = Array.from(
      voyage.querySelectorAll(".ch05-voyage__phrase")
    );

    // récupère les phrases du retour
    const phrasesRetour = Array.from(
      voyage.querySelectorAll(".ch05-retour__phrase")
    );

    // regroupe les phrases et les découpe en mots avec splittext
    const toutesPhrases = [...phrases, ...phrasesRetour];
    const decoupages = toutesPhrases.map(phrase => SplitText.create(phrase, {
      type: "words",
      mask: "words"
    }));

    // calcule le chemin de la lueur, son retour et le rayon du halo
    const trajectoire = pointsDuChemin(chemin, ecran);
    const trajectoireRetour = [...trajectoire].reverse();
    let rayonBase = mesurerRayon(ecran);

    // définit les valeurs de départ du halo
    const effet = {
      facteur: 0.70,
      presence: 1,
      exterieur: 0,
      grossissementFinal: 1
    };

    // associe chaque calque coloré à son plan
    const calquesRevelation = couchesCouleurs.map(couche => ({
      couche,
      plan: couche.closest(".ch05-voyage__plan")
    }));

    // récupère le fond du renouveau et l'arbre coloré
    const fondReveille = ecran.querySelector(".ch05-voyage__fond-reveille");
    const couleurFinale = arbre.querySelector(".ch05-voyage__couleur-finale");

    // ajuste la largeur et la hauteur de base du halo
    function dimensionnerHalo() {
      halo.style.width = `${rayonBase * 2}px`;
      halo.style.height = `${rayonBase * 2}px`;
    }

    // met à jour le halo et la partie éclairée des illustrations
    function actualiserHalo() {
      // calcule le rayon selon le grossissement du halo
      const rayon = rayonBase * effet.facteur * effet.grossissementFinal;

      // révèle les couleurs autour de la lueur avant le réveil de l'arbre
      if (effet.exterieur < 1) {
        // récupère la position de la lueur à l'écran
        const position = orbite.getBoundingClientRect();
        const centreX = position.left;
        const centreY = position.top;

        // adapte la découpe à chaque plan visible
        calquesRevelation.forEach(({ couche, plan }) => {
          if (plan.style.visibility === "hidden") return;

          // calcule la taille du calque après le zoom
          const rect = couche.getBoundingClientRect();
          const echelle = couche.offsetWidth
            ? rect.width / couche.offsetWidth
            : 1;

          // évite une division par zéro
          if (!echelle) return;

          // calcule la position et le rayon de la découpe ronde
          const x = (centreX - rect.left) / echelle;
          const y = (centreY - rect.top) / echelle;
          const rayonLocal = rayon / echelle;
          const decoupe = `circle(${rayonLocal}px at ${x}px ${y}px)`;

          // applique la découpe au calque coloré
          couche.style.clipPath = decoupe;
          couche.style.webkitClipPath = decoupe;
        });
      }

      // ajuste la taille et la transparence de la lueur et du halo
      halo.style.transform = `translate(-50%, -50%) scale(${effet.facteur * effet.grossissementFinal})`;
      halo.style.opacity = String(effet.presence);
      lueur.style.opacity = String(effet.presence);
    }

    // cache le fond du renouveau et la version colorée de l'arbre
    gsap.set([fondReveille, couleurFinale], {
      autoAlpha: 0
    });

    // cache l'arbre et définit son point de zoom
    gsap.set(arbre, {
      autoAlpha: 0,
      scale: 1,
      transformOrigin: "50% 26%"
    });

    // cache l'écorce et les parois et définit leur taille de départ
    gsap.set([ecorce, parois], {
      autoAlpha: 0,
      scale: 0.86,
      transformOrigin: "50% 50%"
    });

    // cache le cœur et définit sa taille de départ
    gsap.set(coeur, {
      autoAlpha: 0,
      scale: 0.90,
      transformOrigin: "50% 50%"
    });

    // place la lueur au début du chemin et la cache
    gsap.set(orbite, {
      x: trajectoire[0].x,
      y: trajectoire[0].y,
      autoAlpha: 0
    });

    // cache toutes les phrases au départ
    gsap.set(toutesPhrases, {
      autoAlpha: 0
    });

    // cache les mots et les décale légèrement vers le bas
    decoupages.forEach(decoupage => {
      gsap.set(decoupage.words, {
        autoAlpha: 0,
        y: 10
      });
    });

    // prépare le halo avant les animations
    dimensionnerHalo();
    actualiserHalo();

    // crée la timeline liée au défilement et actualise le halo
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

    // fait disparaître un plan pendant que le suivant apparaît
    function changerPlan(planDepart, planArrivee, debut, duree) {
      tl.to(planDepart, {
        autoAlpha: 0,
        duration: duree,
        ease: "none"
      }, debut);

      tl.to(planArrivee, {
        autoAlpha: 1,
        duration: duree,
        ease: "none"
      }, debut);
    }

    // fait apparaître l'arbre
    tl.to(arbre, {
      autoAlpha: 1,
      duration: 0.28,
      ease: "none"
    }, 0);

    // fait apparaître la lueur
    tl.to(orbite, {
      autoAlpha: 1,
      duration: 0.28,
      ease: "none"
    }, 0.06);

    // fait avancer la lueur vers le creux de l'arbre
    tl.to(orbite, {
      motionPath: {
        path: trajectoire,
        curviness: 0,
        autoRotate: false
      },
      duration: 1.00,
      ease: "none"
    }, 0.34);

    // zoome vers l'intérieur de l'arbre
    tl.to(arbre, {
      scale: 4.5,
      y: () => ecran.clientHeight * 0.20,
      duration: 1.30,
      ease: "none"
    }, 0.50);

    // passe de l'arbre à l'écorce
    changerPlan(arbre, ecorce, 1.30, 0.24);

    // zoome dans l'écorce
    tl.to(ecorce, {
      scale: 1.58,
      duration: 0.95,
      ease: "none"
    }, 1.30);

    // déplace la lueur vers le centre des calques
    tl.to(orbite, {
      x: () => ecran.clientWidth * 0.50,
      y: () => ecran.clientHeight * 0.50,
      duration: 2.16,
      ease: "none"
    }, 1.34);

    // réduit le halo pendant le voyage
    tl.to(effet, {
      facteur: 0.54,
      duration: 1.20,
      ease: "none"
    }, 1.35);

    // passe de l'écorce aux parois
    changerPlan(ecorce, parois, 2.25, 0.24);

    // zoome dans les parois
    tl.to(parois, {
      scale: 1.58,
      duration: 0.95,
      ease: "none"
    }, 2.25);

    // passe des parois au cœur
    changerPlan(parois, coeur, 3.20, 0.24);

    // zoome dans le cœur de l'arbre
    tl.to(coeur, {
      scale: 1.20,
      duration: 0.92,
      ease: "none"
    }, 3.20);

    // crée une fonction pour faire apparaître et disparaître une phrase
    function animerPhrase(phrase, mots, debut, duree, entree, sortie) {
      // rend la phrase visible
      tl.set(phrase, {
        autoAlpha: 1
      }, debut);

      // fait apparaître les mots un par un en les faisant monter
      tl.to(mots, {
        autoAlpha: 1,
        y: 0,
        duration: entree,
        stagger: {
          amount: entree * 0.80
        },
        ease: "none"
      }, debut);

      // fait disparaître la phrase à la fin de son affichage
      tl.to(phrase, {
        autoAlpha: 0,
        duration: sortie,
        ease: "none"
      }, debut + duree - sortie);
    }

    // calcule le temps disponible pour chaque phrase du voyage
    const dernierePhrase = 5.36;
    const dureePhrase = dernierePhrase / Math.max(phrases.length, 1);

    // anime les phrases du voyage les unes après les autres
    phrases.forEach((phrase, index) => {
      const debut = index * dureePhrase + 0.06;
      const entree = Math.min(0.12, dureePhrase * 0.25);
      const sortie = Math.min(0.12, dureePhrase * 0.22);

      animerPhrase(phrase, decoupages[index].words, debut, dureePhrase, entree, sortie);
    });

    // dézoome le cœur pour commencer le retour
    tl.to(coeur, {
      scale: 0.90,
      duration: 0.85,
      ease: "none"
    }, 5.65);

    // agrandit progressivement le halo
    tl.to(effet, {
      facteur: 0.72,
      duration: 1.05,
      ease: "sine.inOut"
    }, 5.75);

    // revient du cœur aux parois
    changerPlan(coeur, parois, 6.45, 0.25);

    // dézoome les parois
    tl.to(parois, {
      scale: 0.86,
      duration: 0.95,
      ease: "none"
    }, 6.45);

    // continue d'agrandir le halo
    tl.to(effet, {
      facteur: 1.05,
      duration: 1.15,
      ease: "sine.inOut"
    }, 6.75);

    // revient des parois à l'écorce
    changerPlan(parois, ecorce, 7.45, 0.25);

    // dézoome l'écorce
    tl.to(ecorce, {
      scale: 0.86,
      duration: 0.95,
      ease: "none"
    }, 7.45);

    // agrandit le halo avant la sortie
    tl.to(effet, {
      facteur: 1.48,
      duration: 1.20,
      ease: "sine.inOut"
    }, 7.90);

    // replace la lueur vers la sortie de l'arbre
    tl.to(orbite, {
      x: () => ecran.clientWidth * 0.50,
      y: () => ecran.clientHeight * (185 / 700),
      duration: 0.55,
      ease: "none"
    }, 7.90);

    // revient à l'extérieur de l'arbre
    changerPlan(ecorce, arbre, 8.48, 0.30);

    // ramène l'arbre à sa taille et à sa position de départ
    tl.to(arbre, {
      scale: 1,
      y: 0,
      duration: 1.50,
      ease: "none"
    }, 8.48);

    // fait suivre le chemin inverse à la lueur
    tl.to(orbite, {
      motionPath: {
        path: trajectoireRetour,
        curviness: 0,
        autoRotate: false
      },
      duration: 1.40,
      ease: "none"
    }, 8.48);

    // agrandit encore le halo
    tl.to(effet, {
      facteur: 1.55,
      duration: 0.85,
      ease: "sine.inOut"
    }, 9.15);

    // agrandit et remonte légèrement l'arbre
    tl.to(arbre, {
      scale: 1.08,
      y: () => -ecran.clientHeight * 0.05,
      duration: 2.05,
      ease: "sine.inOut"
    }, 10.02);

    // calcule le grossissement du halo selon la taille de l'écran
    tl.to(effet, {
      facteur: () => Math.min(
        3.4,
        Math.max(
          2.4,
          Math.min(ecran.clientWidth, ecran.clientHeight) * 0.34 / rayonBase
        )
      ),
      duration: 1.35,
      ease: "sine.inOut"
    }, 10.05);

    // arrête la mise à jour des découpes de couleur
    tl.set(effet, {
      exterieur: 1
    }, 11.38);

    // fait apparaître le fond vert et l'arbre entièrement coloré
    tl.to([fondReveille, couleurFinale], {
      autoAlpha: 1,
      duration: 0.85,
      ease: "sine.inOut"
    }, 11.38);

    // fait disparaître le calque éclairé par la lueur
    tl.to(arbre.querySelector(".ch05-voyage__couleurs"), {
      autoAlpha: 0,
      duration: 0.85,
      ease: "sine.inOut"
    }, 11.38);

    // calcule le temps disponible pour les phrases du retour
    const dureeRetour = 6.25 / Math.max(phrasesRetour.length, 1);

    // anime les phrases du retour avec la même fonction
    phrasesRetour.forEach((phrase, index) => {
      const debut = 5.75 + index * dureeRetour;
      animerPhrase(phrase, decoupages[phrases.length + index].words, debut, dureeRetour, 0.16, 0.16);
    });

    // agrandit le halo une dernière fois
    tl.to(effet, {
      grossissementFinal: 1.8,
      duration: 0.50,
      ease: "sine.inOut"
    }, 10.95);

    // fait disparaître le halo et la lueur
    tl.to(effet, {
      presence: 0,
      duration: 1.00,
      ease: "sine.inOut"
    }, 11.45);

    // cache complètement la lueur
    tl.set(orbite, {
      autoAlpha: 0
    }, 12.48);

    // garde un temps d'attente à la fin du chapitre
    tl.to({}, {
      duration: 0.35
    }, 13.20);

    // recalcule les chemins et le halo quand les dimensions changent
    function ajusterAuResize() {
      // met à jour les points du chemin de départ
      trajectoire.splice(
        0,
        trajectoire.length,
        ...pointsDuChemin(chemin, ecran)
      );

      // met à jour les points du chemin de retour
      trajectoireRetour.splice(
        0,
        trajectoireRetour.length,
        ...trajectoire.slice().reverse()
      );

      // recalcule le rayon et actualise la timeline
      rayonBase = mesurerRayon(ecran);
      dimensionnerHalo();
      tl.invalidate();
      actualiserHalo();
    }

    // lance les ajustements avant chaque actualisation de scrolltrigger
    ScrollTrigger.addEventListener("refreshInit", ajusterAuResize);

    // retire les animations et les écouteurs quand ils ne sont plus nécessaires
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", ajusterAuResize);

      // remet les phrases dans leur état de départ
      decoupages.forEach(decoupage => {
        decoupage.revert();
      });

      // arrête la timeline
      tl.kill();

      // retire les découpes ajoutées par le javascript
      calquesRevelation.forEach(({ couche }) => {
        couche.style.removeProperty("clip-path");
        couche.style.removeProperty("-webkit-clip-path");
      });
    };
  });
}