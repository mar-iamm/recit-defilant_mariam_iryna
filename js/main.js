import * as ch01 from "./chapitres/ch-01.js";
import * as ch02 from "./chapitres/ch-02.js";
import * as ch03 from "./chapitres/ch-03.js";
import * as ch04 from "./chapitres/ch-04.js";
import * as ch05 from "./chapitres/ch-05.js";
import * as ch06 from "./chapitres/ch-06.js";
import * as chFeux from "./chapitres/ch-feux.js";

import { createNavigation } from "./navigation.js";
import { createProgressBar } from "./progression.js";

gsap.registerPlugin(
  ScrollTrigger,
  DrawSVGPlugin,
  SplitText,
  MotionPathPlugin
);

function createMediaAvecTexte(chapter, chapterModule) {
  const texte = chapter.texte
    .map((phrase) => `<p>${phrase}</p>`)
    .join("");

  return texte + chapterModule.createMedia(chapter);
}

const chapterModules = [
  ch01,
  {
    createMedia: (chapter) => createMediaAvecTexte(chapter, ch02),
    animate: ch02.animate,
  },
  {
    createMedia: (chapter) => createMediaAvecTexte(chapter, ch03),
    animate: ch03.animate,
  },
  ch04,
  ch05,
  ch06,
];

async function loadChapters() {
  const response = await fetch("data/data.json");

  if (!response.ok) {
    throw new Error("Impossible de charger data/data.json");
  }

  return response.json();
}

function createChapter(chapter, chapterModule) {
  return `
    <section id="${chapter.id}" class="chapitre">
      <h2>${chapter.titre}</h2>
      ${chapterModule.createMedia(chapter)}
    </section>
  `;
}

function createFireSection() {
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
              Événements de feu recensés dans le monde
              sur une période de 72 heures.
            </p>

            <p class="source">
              Source :
              <a
                href="https://kanari.io"
                target="_blank"
                rel="noopener noreferrer"
              >
                kanari.io
              </a>
            </p>

            <p class="feux__statut" aria-live="polite"></p>

          </div>

        </div>
      </div>
    </section>
  `;
}

async function init() {
  const chapters = await loadChapters();
  const recit = document.getElementById("recit");

  const html = chapters
    .map((chapter, index) =>
      createChapter(chapter, chapterModules[index])
    )
    .join("");

  recit.innerHTML = `
    <section
      id="chapitres"
      class="recit__chapitres"
      aria-label="Chapitres du récit"
    >
      ${html}
      ${createFireSection()}
    </section>
  `;

  await document.fonts.ready;

  const chaptersNodeList = document.querySelectorAll(
    "#chapitres > .chapitre:not(#ch-feux)"
  );

  const chaptersArr = Array.from(chaptersNodeList).map(
    (section) => ({
      id: section.id,
      titre: section.querySelector("h2").textContent,
    })
  );

  window.nav = createNavigation(chaptersArr);
  window.bar = createProgressBar();

  chapters.forEach((chapter, index) => {
    const section = document.getElementById(chapter.id);
    const chapterModule = chapterModules[index];

    if (typeof chapterModule?.animate === "function") {
      chapterModule.animate(section, chapter);
    } else {
      console.warn(`Animation manquante : ${chapter.id}`);
    }
  });

  const fireSection = document.getElementById("ch-feux");

  if (fireSection) {
    chFeux.animate(fireSection);
  }

  ScrollTrigger.refresh();
}

init().catch((error) => console.error(error));