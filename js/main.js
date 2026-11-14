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
  return await response.json();
}

function createChapter(chapter, chapterModule) {
  const paragraphs = chapter.id === "ch-04"
    ? ""
    : chapter.texte.map(texte => `<p>${texte}</p>`).join("");

  return `
    <section class="chapitre" id="${chapter.id}">
      <h2>${chapter.titre}</h2>
      ${paragraphs}
      ${chapterModule.createMedia(chapter)}
    </section>
  `;
}

async function init() {
  const chapters = await loadChapters();
  const recit = document.querySelector("#recit");

  recit.innerHTML = chapters
    .map((chapter, index) => createChapter(chapter, chapterModules[index]))
    .join("");

  chapters.forEach((chapter, index) => {
    const section = document.getElementById(chapter.id);
    chapterModules[index].animate(section, chapter);
  });

  ScrollTrigger.refresh();
}

init().catch(error => console.error(error));
