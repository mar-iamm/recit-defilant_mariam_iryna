// importe les modules des différents chapitres
import * as ch01 from "./chapitres/ch-01.js";
import * as ch02 from "./chapitres/ch-02.js";
import * as ch03 from "./chapitres/ch-03.js";
import * as ch04 from "./chapitres/ch-04.js";
import * as ch05 from "./chapitres/ch-05.js";
import * as ch06 from "./chapitres/ch-06.js";
import * as chFeux from "./chapitres/ch-feux.js";

// importe les fonctions de navigation et de progression
import { createNavigation } from "./navigation.js";
import { createProgressBar } from "./progression.js";

// enregistre les plugins gsap utilisés dans le récit
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, MotionPathPlugin);

// ajoute les paragraphes avant le contenu visuel d'un chapitre
function createMediaAvecTexte(chapter, chapterModule) {
  const texte = chapter.texte.map(phrase => `<p>${phrase}</p>`).join("");

  return texte + chapterModule.createMedia(chapter);
}

// regroupe les modules dans l'ordre des chapitres
const chapterModules = [
  ch01,
  {
    createMedia: chapter => createMediaAvecTexte(chapter, ch02),
    animate: ch02.animate
  },
  {
    createMedia: chapter => createMediaAvecTexte(chapter, ch03),
    animate: ch03.animate
  },
  ch04,
  ch05,
  ch06
];

// récupère les données du récit depuis le fichier json
async function loadChapters() {
  const response = await fetch("data/data.json");

  // vérifie si le fichier a été chargé correctement
  if (!response.ok) {
    throw new Error("Impossible de charger data/data.json");
  }

  // retourne les données du fichier
  return response.json();
}

// crée la structure html d'un chapitre avec son titre et son contenu
function createChapter(chapter, chapterModule) {
  return `
    <section id="${chapter.id}" class="chapitre">
      <h2>${chapter.titre}</h2>
      ${chapterModule.createMedia(chapter)}
    </section>
  `;
}

// initialise le récit, la navigation et les animations
async function init() {
  // charge les données et récupère le conteneur du récit
  const chapters = await loadChapters();
  const recit = document.getElementById("recit");

  // génère le html de tous les chapitres
  const html = chapters
    .map((chapter, index) => createChapter(chapter, chapterModules[index]))
    .join("");

  // ajoute les chapitres et la section sur les feux dans la page
  recit.innerHTML = `
    <section id="chapitres" class="recit__chapitres" aria-label="Chapitres du récit">
      ${html}
      ${chFeux.createMedia()}
    </section>
  `;

  // attend le chargement des polices avant de lancer les animations
  await document.fonts.ready;

  // récupère les chapitres sauf la section sur les feux
  const chaptersArr = Array.from(
    document.querySelectorAll("#chapitres > .chapitre:not(#ch-feux)")
  ).map(section => ({
    id: section.id,
    titre: section.querySelector("h2").textContent
  }));

  // initialise les applications vue de navigation et de progression
  window.nav = createNavigation(chaptersArr);
  window.bar = createProgressBar();

  // lance les animations de chaque chapitre
  chapters.forEach((chapter, index) => {
    const section = document.getElementById(chapter.id);
    const chapterModule = chapterModules[index];

    // vérifie si le chapitre possède une fonction d'animation
    if (typeof chapterModule?.animate === "function") {
      chapterModule.animate(section, chapter);
    } else {
      console.warn(`Animation manquante : ${chapter.id}`);
    }
  });

  // lance les animations de la section sur les feux si elle existe
  const fireSection = document.getElementById("ch-feux");

  if (fireSection) {
    chFeux.animate(fireSection);
  }

  // recalcule les positions des animations liées au défilement
  ScrollTrigger.refresh();
}

// lance l'initialisation et affiche les erreurs dans la console
init().catch(error => console.error(error));