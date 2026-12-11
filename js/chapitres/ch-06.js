// crée les images des calques et ajoute une classe numérotée à chacune
function createCalques(calques, classe) {
  return calques.map((calque, index) => `
    <img class="${classe} ${classe}--${index + 1}" src="${calque.src}" alt="" />
  `).join("");
}

// crée le contenu html du chapitre 6 à partir des données du récit
export function createMedia(chapter) {
  // récupère les données des scènes 11 et 12
  const scene11 = chapter.contenu.scene11;
  const scene12 = chapter.contenu.scene12;

  // récupère l'illustration de l'arbre principal
  const arbre = scene11.calques.find(calque => calque.id === "arbre-plein");

  // crée les illustrations des différents plans de la forêt
  const arbresFond = createCalques(scene12.arbresFond, "ch06-finale__bois-brumeux");
  const arbresLateraux = createCalques(scene12.arbresLateraux, "ch06-finale__arbre-lateral");
  const solProche = createCalques(scene12.solProche, "ch06-finale__montagne");

  // génère le html de l'introduction et de la scène finale
  // les filtres svg donnent des couleurs différentes aux arbres et au sol
  // les illustrations sont placées sur plusieurs plans pour créer de la profondeur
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
          <img class="ch06-finale__sol-avant" src="${scene12.avantPlan.src}" alt="avant-plan" />
        </div>

        <div class="ch06-finale__phrase"><p>${scene12.phrase}</p></div>
      </div>
    </div>
  `;
}

// prépare les animations du chapitre 6
export function animate(section) {
  // récupère la scène finale et vérifie qu'elle existe
  const finale = section.querySelector(".ch06-finale");
  if (!finale) return;

  // récupère l'arbre principal et vérifie qu'il existe
  const arbre = finale.querySelector(".ch06-finale__arbre");
  if (!arbre) return;

  // récupère les arbres en arrière-plan et sur les côtés
  const arbresFond = finale.querySelectorAll(".ch06-finale__bois-brumeux");
  const arbresLateraux = finale.querySelectorAll(".ch06-finale__arbre-lateral");

  // récupère les montagnes et le sol au premier plan
  const solProche = finale.querySelectorAll(".ch06-finale__montagne");
  const avant = finale.querySelector(".ch06-finale__sol-avant");

  // récupère la dernière phrase du récit
  const phrase = finale.querySelector(".ch06-finale__phrase");

  // regroupe les éléments du sol et du décor
  const sols = [...solProche, avant];
  const decor = [...arbresFond, ...arbresLateraux, ...sols];

  // permet d'adapter les animations selon les préférences de l'utilisateur
  const mm = gsap.matchMedia();

  // active les animations si le mouvement réduit n'est pas demandé
  mm.add("(prefers-reduced-motion: no-preference)", () => {

    // cache et agrandit l'arbre avant le début du dézoom
    gsap.set(arbre, {
      autoAlpha: 0,
      scale: 1.35,
      filter: "blur(0px)",
      transformOrigin: "50% 50%"
    });

    // cache toutes les illustrations du décor au départ
    gsap.set(decor, {
      autoAlpha: 0
    });

    // cache la phrase et la décale légèrement vers le bas
    gsap.set(phrase, {
      autoAlpha: 0,
      y: 20
    });

    // crée la timeline liée au défilement de la scène finale
    const tl = gsap.timeline({
      defaults: {
        ease: "none"
      },
      scrollTrigger: {
        trigger: finale,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        invalidateOnRefresh: true
      }
    });

    // fait apparaître l'arbre principal
    tl.to(arbre, {
      autoAlpha: 1,
      duration: 0.25
    }, 0);

    // ramène progressivement l'arbre à sa taille normale
    tl.to(arbre, {
      scale: 1,
      duration: 0.75
    }, 0.25);

    // continue le dézoom et ajoute un léger flou pour créer de la profondeur
    tl.to(arbre, {
      scale: 0.64,
      filter: "blur(2px)",
      duration: 2.9
    }, 1);

    // fait apparaître les arbres en arrière-plan les uns après les autres
    tl.to(arbresFond, {
      autoAlpha: 1,
      duration: 0.25,
      stagger: 0.12
    }, 1.1);

    // fait apparaître les arbres sur les côtés les uns après les autres
    tl.to(arbresLateraux, {
      autoAlpha: 1,
      duration: 0.25,
      stagger: 0.12
    }, 2);

    // fait apparaître les montagnes et le sol au premier plan
    tl.to(sols, {
      autoAlpha: 1,
      duration: 0.35
    }, 2.45);

    // fait apparaître la dernière phrase en la faisant monter
    tl.to(phrase, {
      autoAlpha: 1,
      y: 0,
      duration: 0.40
    }, 4.5);

    // garde un temps d'attente pour laisser le temps de lire la phrase
    tl.to({}, {
      duration: 0.60
    }, 4.9);
  });

  // affiche directement la scène finale lorsque le mouvement réduit est demandé
  mm.add("(prefers-reduced-motion: reduce)", () => {

    // affiche l'arbre dans son état final sans dézoom
    gsap.set(arbre, {
      autoAlpha: 1,
      scale: 0.64,
      filter: "blur(2px)"
    });

    // affiche toutes les illustrations et la phrase sans animation
    gsap.set([...decor, phrase], {
      autoAlpha: 1
    });
  });
}