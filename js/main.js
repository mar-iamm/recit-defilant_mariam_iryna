import * as ch01 from "./chapitres/ch-01.js";
import * as ch02 from "./chapitres/ch-02.js";
import * as ch03 from "./chapitres/ch-03.js";
import * as ch04 from "./chapitres/ch-04.js";
import * as ch05 from "./chapitres/ch-05.js";
import * as ch06 from "./chapitres/ch-06.js";
import * as chFeux from "./chapitres/ch-feux.js";

import { createNavigation } from "./navigation.js";
import { createProgressBar } from "./progression.js";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, MotionPathPlugin);

const chapterModules = {
  "ch-01": ch01,
  "ch-02": ch02,
  "ch-03": ch03,
  "ch-04": ch04,
  "ch-05": ch05,
  "ch-06": ch06,
  "ch-feux": chFeux,
};

async function loadChapters() {
  const response = await fetch("data/data.json");

  if (!response.ok) {
    throw new Error("Impossible de charger data/data.json");
  }

  return response.json();
}

function ajouterLueur(section, emplacement, source) {
  const template = document.querySelector("#lueur-template");
  const lueur = template.content.firstElementChild.cloneNode(true);

  lueur.querySelector(".lueur-image").src = source;
  section.querySelector(emplacement).append(lueur);
}

function ajouterPhrases(conteneur, classePhrase, textes) {
  conteneur.replaceChildren();

  textes.forEach((texte) => {
    const phrase = document.createElement("p");
    phrase.className = classePhrase;
    phrase.textContent = texte;
    conteneur.append(phrase);
  });
}

function remplirChapitre04(section, chapter) {
  const scene07 = chapter.contenu.scene07;
  const scene08 = chapter.contenu.scene08;

  const branche = scene07.calques.find(
    (calque) => calque.id === "branche-oblique",
  );
  const arbre = scene08.calques.find((calque) => calque.id === "arbre-tordu");

  section.querySelectorAll(".ch04-s07__arbre").forEach((image) => {
    image.src = branche.src;
  });

  section.querySelectorAll(".ch04-s08__arbre").forEach((image) => {
    image.src = arbre.src;
  });

  section.querySelector(".ch04-s07__chemin").setAttribute("d", scene07.chemin);
  section
    .querySelector(".ch04-s07__chemin-retour")
    .setAttribute("d", scene07.cheminRetour);

  ajouterLueur(section, ".ch04-parcours__emplacement-lueur", scene07.lueur);

  ajouterPhrases(
    section.querySelector(".ch04-s07__narration"),
    "ch04-s07__phrase",
    chapter.texte.slice(scene07.texteDebut, scene07.texteFin),
  );

  ajouterPhrases(
    section.querySelector(".ch04-s08__narration"),
    "ch04-s08__phrase",
    chapter.texte.slice(scene08.texteDebut, scene08.texteFin),
  );
}

function remplirChapitre05(section, chapter) {
  const intro = section.querySelector(".ch05-intro");
  const voyage = section.querySelector(".ch05-voyage");

  const scene09 = chapter.contenu.scene09;
  const scene10 = chapter.contenu.scene10;

  intro.querySelector(".ch05-intro__numero").textContent =
    `CHAPITRE ${chapter.numero}`;
  intro.querySelector(".ch05-intro__titre").textContent = chapter.titre;

  const sources = {
    arbre: scene09.calques.find((calque) => calque.id === "arbre-tordu").src,
    ecorce: scene10.calques.find((calque) => calque.id === "ecorce-avant").src,
    parois: scene10.calques.find((calque) => calque.id === "parois-interieures")
      .src,
    coeur: scene10.calques.find((calque) => calque.id === "coeur-profond").src,
  };

  Object.entries(sources).forEach(([nom, src]) => {
    voyage
      .querySelectorAll(`.ch05-voyage__plan--${nom} img`)
      .forEach((image) => {
        image.src = src;
      });
  });

  voyage
    .querySelector(".ch05-voyage__chemin")
    .setAttribute("d", scene09.chemin);

  ajouterLueur(section, ".ch05-voyage__emplacement-lueur", scene09.lueur);

  const phrases = (
    chapter.texte.join(" ").match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []
  )
    .map((texte) => texte.trim())
    .filter(Boolean)
    .slice(scene09.texteDebut, scene10.texteFin);

  ajouterPhrases(
    voyage.querySelector(".ch05-voyage__narration"),
    "ch05-voyage__phrase",
    phrases,
  );
}

function remplirChapitre01(section, chapter) {
  section.querySelector(".ch01-intro__numero").textContent =
    `CHAPITRE ${chapter.numero}`;
  section.querySelector(".ch01-intro__titre").textContent = chapter.titre;
}

function createChapter(chapter) {
  const section = document.getElementById(chapter.id);
  const chapterModule = chapterModules[chapter.id];

  if (!section || !chapterModule) {
    throw new Error(`Chapitre introuvable : ${chapter.id}`);
  }

  section.querySelector("h2").textContent = chapter.titre;

  if (chapter.id === "ch-01") {
    remplirChapitre01(section, chapter);
  } else if (chapter.id === "ch-04") {
    remplirChapitre04(section, chapter);
  } else if (chapter.id === "ch-05") {
    remplirChapitre05(section, chapter);
  } else if (chapter.id === "ch-06") {
    section.insertAdjacentHTML("beforeend", chapterModule.createMedia(chapter));
  } else {
    chapter.texte.forEach((texte) => {
      const paragraphe = document.createElement("p");
      paragraphe.textContent = texte;
      section.append(paragraphe);
    });

    section.insertAdjacentHTML("beforeend", chapterModule.createMedia(chapter));
  }

  return section;
}

async function init() {
  const chapters = await loadChapters();

  chapters.forEach((chapter) => {
    createChapter(chapter);
  });

  chapters.forEach((chapter) => {
    const section = document.getElementById(chapter.id);
    chapterModules[chapter.id].animate(section, chapter);
  });

  const fireSection = document.getElementById("ch-feux");
  if (fireSection) {
    chFeux.animate(fireSection);
  }

  ScrollTrigger.refresh();

  const chaptersNodeList = document.querySelectorAll("#chapitres > .chapitre");

  const chaptersArr = Array.from(chaptersNodeList).map((section) => ({
    id: section.id,
    titre: section.querySelector("h2")?.textContent || section.id,
  }));

  window.nav = createNavigation(chaptersArr);
  window.bar = createProgressBar();
}

init().catch((error) => console.error(error));
