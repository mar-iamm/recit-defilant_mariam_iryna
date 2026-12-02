// importe la fonction qui détecte l'arrivée de la section à l'écran
import { observeOnce } from "../utils.js";

// adresse de l'api pour récupérer les données des dernières 72 heures
const KANARI_URL = "https://kanari.io/api/events?hours=72";

// crée le contenu html de la section sur les feux de forêt
export function createMedia() {
  return `
    <section id="ch-feux" class="chapitre">
      <div class="feux__ecran">
        <div class="feux__contenu">
          <h2 class="feux__phrase feux__phrase--1">
            Dans notre histoire, la forêt a retrouvé la vie.
          </h2>
          <p class="feux__phrase feux__phrase--2">
            Mais dans notre monde, les forêts continuent de brûler.
          </p>
          <div class="feux__statistiques">
            <p class="fire-count">...</p>
            <p class="feux__description">
              Événements de feu recensés dans le monde sur une période de 72 heures.
            </p>
            <p class="source">
              Source : <a href="https://kanari.io" target="_blank" rel="noopener noreferrer">kanari.io</a>
            </p>
            <p class="feux__statut" aria-live="polite"></p>
          </div>
        </div>
      </div>
    </section>
  `;
}

// récupère les données des feux de forêt depuis l'api
async function loadFires() {
  // envoie une requête à l'api
  const response = await fetch(KANARI_URL);

  // vérifie si la requête a réussi
  if (!response.ok) {
    throw new Error("Données feux introuvables (" + response.status + ")");
  }

  // transforme la réponse en données json et récupère le nombre de feux
  const data = await response.json();
  const totalEvents = data.meta?.totalEvents;

  // vérifie que le nombre reçu est un entier positif ou nul
  if (!Number.isInteger(totalEvents) || totalEvents < 0) {
    throw new Error("Données feux invalides");
  }

  // retourne le nombre total d'événements de feu
  return totalEvents;
}

// récupère les données et affiche leur date de consultation
async function showFires(section) {
  // récupère le texte qui indique le statut des données
  const statut = section.querySelector(".feux__statut");

  try {
    // récupère le nombre de feux et la date actuelle
    const totalEvents = await loadFires();
    const date = new Date().toLocaleDateString("fr-CA", {
      dateStyle: "long"
    });

    // affiche la date de consultation des données
    statut.textContent = "Données consultées le " + date + ".";

    return totalEvents;
  } catch (error) {
    // affiche l'erreur dans la console
    console.error(error);

    // utilise les données de secours si l'api ne répond pas
    statut.textContent = "Données hors ligne : relevé du 26 novembre 2026.";

    return 19645;
  }
}

// prépare les animations de la section sur les feux
export function animate(section) {
  // récupère les deux phrases d'introduction
  const phrase1 = section.querySelector(".feux__phrase--1");
  const phrase2 = section.querySelector(".feux__phrase--2");

  // récupère les statistiques et le compteur
  const statistiques = section.querySelector(".feux__statistiques");
  const fireCount = section.querySelector(".fire-count");

  // regroupe la source et le statut des données
  const informations = [
    section.querySelector(".source"),
    section.querySelector(".feux__statut")
  ];

  // prépare les valeurs de départ du compteur
  let totalEvents = null;
  const compteur = { progression: 0 };

  // actualise le nombre affiché selon la progression du compteur
  function afficherNombre() {
    // attend que les données soient disponibles
    if (totalEvents === null) return;

    // calcule et arrondit le nombre à afficher
    const nombre = Math.round(totalEvents * compteur.progression);

    // affiche le nombre avec le format français canadien
    fireCount.textContent = nombre.toLocaleString("fr-CA");
  }

  // récupère les données une seule fois lorsque la section approche de l'écran
  observeOnce(section, async () => {
    totalEvents = await showFires(section);
    afficherNombre();
  }, "0px 0px 50% 0px");

  // permet d'adapter les animations selon les préférences de l'utilisateur
  const mm = gsap.matchMedia();

  // active les animations si le mouvement réduit n'est pas demandé
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // remet le compteur à zéro
    compteur.progression = 0;
    afficherNombre();

    // cache les phrases et les statistiques et les décale vers le bas
    gsap.set([phrase1, phrase2, statistiques], {
      autoAlpha: 0,
      y: 20
    });

    // cache la source et le statut des données
    gsap.set(informations, {
      autoAlpha: 0
    });

    // crée la timeline liée au défilement de la section
    const tl = gsap.timeline({
      defaults: {
        ease: "none"
      },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });

    // crée une fonction pour faire apparaître et disparaître une phrase
    function animerPhrase(phrase, debut, fin) {
      // fait apparaître la phrase en la faisant monter
      tl.to(phrase, {
        autoAlpha: 1,
        y: 0,
        duration: 0.5
      }, debut);

      // fait disparaître la phrase vers le haut
      tl.to(phrase, {
        autoAlpha: 0,
        y: -20,
        duration: 0.4
      }, fin);
    }

    // anime la première phrase
    animerPhrase(phrase1, 0, 1.2);

    // anime la deuxième phrase
    animerPhrase(phrase2, 1.6, 2.8);

    // fait apparaître les statistiques
    tl.to(statistiques, {
      autoAlpha: 1,
      y: 0,
      duration: 0.5
    }, 3.2);

    // augmente progressivement le compteur jusqu'au nombre total
    tl.to(compteur, {
      progression: 1,
      duration: 1.5,
      onUpdate: afficherNombre
    }, 3.4);

    // fait apparaître la source et la date des données
    tl.to(informations, {
      autoAlpha: 1,
      duration: 0.4
    }, 4.9);

    // laisse un temps de lecture à la fin de la section
    tl.to({}, {
      duration: 0.6
    });
  });

  // affiche directement le contenu si le mouvement réduit est demandé
  mm.add("(prefers-reduced-motion: reduce)", () => {
    // affiche directement le nombre total sans animation
    compteur.progression = 1;
    afficherNombre();

    // affiche les phrases, les statistiques et les informations
    gsap.set([phrase1, phrase2, statistiques, ...informations], {
      autoAlpha: 1,
      y: 0
    });
  });
}