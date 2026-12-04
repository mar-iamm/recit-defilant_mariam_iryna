
export function createMedia(chapter) {
  const texte = chapter.texte
    .map(phrase => `<p>${phrase}</p>`)
    .join("");

  return `
    <div class="ch02-intro">
      <div class="ch02-intro__ecran">
        <div class="ch02-intro__contenu">
          <p class="ch02-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch02-intro__titre">${chapter.titre}</p>
        </div>
      </div>
    </div>

    ${texte}
  `;
}

export function animate() {}
