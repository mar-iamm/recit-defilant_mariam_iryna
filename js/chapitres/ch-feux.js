import { observeOnce } from "../utils.js";

const KANARI_URL = "https://kanari.io/api/events?hours=72";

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

async function loadFires() {
  const response = await fetch(KANARI_URL);
  if (!response.ok) {
    throw new Error("Données feux introuvables (" + response.status + ")");
  }
  const data = await response.json();
  const totalEvents = data.meta.totalEvents;
  if (!Number.isInteger(totalEvents) || totalEvents < 0) {
    throw new Error("Données feux invalides");
  }
  return totalEvents;
}

async function showFires(section) {
  const statut = section.querySelector(".feux__statut");
  try {
    const totalEvents = await loadFires();
    const date = new Date().toLocaleDateString("fr-CA", { dateStyle: "long" });
    statut.textContent = "Données consultées le " + date + ".";
    return totalEvents;
  } catch (error) {
    console.error(error);
    statut.textContent = "Données hors ligne : relevé du 26 novembre 2026.";
    return 19645;
  }
}

export function animate(section) {
  const phrase1 = section.querySelector(".feux__phrase--1");
  const phrase2 = section.querySelector(".feux__phrase--2");
  const statistiques = section.querySelector(".feux__statistiques");
  const fireCount = section.querySelector(".fire-count");
  const source = section.querySelector(".source");
  const statut = section.querySelector(".feux__statut");
  let totalEvents = null;
  const compteur = { progression: 0 };

  function afficherNombre() {
    if (totalEvents === null) return;
    const nombre = Math.round(totalEvents * compteur.progression);
    fireCount.textContent = nombre.toLocaleString("fr-CA");
  }

  observeOnce(section, async () => {
    totalEvents = await showFires(section);
    afficherNombre();
  }, "0px 0px 50% 0px");

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    compteur.progression = 0;
    afficherNombre();
    gsap.set([phrase1, phrase2, statistiques], { autoAlpha: 0, y: 20 });
    gsap.set([source, statut], { autoAlpha: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });

    tl.to(phrase1, { autoAlpha: 1, y: 0, duration: 0.5, ease: "none" }, 0);
    tl.to(phrase1, { autoAlpha: 0, y: -20, duration: 0.4, ease: "none" }, 1.2);
    tl.to(phrase2, { autoAlpha: 1, y: 0, duration: 0.5, ease: "none" }, 1.6);
    tl.to(phrase2, { autoAlpha: 0, y: -20, duration: 0.4, ease: "none" }, 2.8);
    tl.to(statistiques, { autoAlpha: 1, y: 0, duration: 0.5, ease: "none" }, 3.2);
    tl.to(compteur, { progression: 1, duration: 1.5, ease: "none", onUpdate: afficherNombre }, 3.4);
    tl.to([source, statut], { autoAlpha: 1, duration: 0.4, ease: "none" }, 4.9);
    tl.to({}, { duration: 0.6 });
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    compteur.progression = 1;
    afficherNombre();
    gsap.set([phrase1, phrase2, statistiques, source, statut], { autoAlpha: 1, y: 0 });
  });
}
