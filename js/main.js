import * as ch01 from "./chapitres/ch-01.js";
import * as ch02 from "./chapitres/ch-02.js";
import * as ch03 from "./chapitres/ch-03.js";
import * as ch04 from "./chapitres/ch-04.js";
import * as ch05 from "./chapitres/ch-05.js";
import * as ch06 from "./chapitres/ch-06.js";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, MotionPathPlugin);

const chapterModules = [ch01, ch02, ch03, ch04, ch05, ch06];

async function loadChapters() {
  const response = await fetch("data/data.json");
  if (!response.ok) throw new Error("Impossible de charger data/data.json");
  return response.json();
}

function createChapter(chapter, chapterModule) {
  const template = document.querySelector("#chapitre-template");
  if (!template) throw new Error("Le template chapitre-template est introuvable dans index.html");

  const section = template.content.firstElementChild.cloneNode(true);
  section.id = chapter.id;
  section.querySelector("h2").textContent = chapter.titre;

  const media = chapterModule.createMedia(chapter);

  if (chapter.id === "ch-05") {
    section.insertAdjacentHTML("beforeend", media);
  }

  if (chapter.id !== "ch-04") {
    chapter.texte.forEach(texte => {
      const paragraphe = document.createElement("p");
      paragraphe.textContent = texte;
      section.append(paragraphe);
    });
  }

  if (chapter.id !== "ch-05") {
    section.insertAdjacentHTML("beforeend", media);
  }

  return section;
}

async function init() {
  const chapters = await loadChapters();
  const recit = document.querySelector("#recit");

  chapters.forEach((chapter, index) => {
    recit.append(createChapter(chapter, chapterModules[index]));
  });

  chapters.forEach((chapter, index) => {
    const section = document.getElementById(chapter.id);
    chapterModules[index].animate(section, chapter);
  });

  ScrollTrigger.refresh();
}

init().catch(error => console.error(error));
