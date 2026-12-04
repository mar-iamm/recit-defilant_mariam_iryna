export function createMedia(chapter) {
  const texte = chapter.texte
    .map(phrase => `<p>${phrase}</p>`)
    .join("");

  return `
    <div class="ch03-intro">
      <div class="ch03-intro__ecran">
        <div class="ch03-intro__contenu">
          <p class="ch03-intro__numero">CHAPITRE ${chapter.numero}</p>
          <p class="ch03-intro__titre">${chapter.titre}</p>
        </div>
      </div>
    </div>

    ${texte}
  `;
}

export function animate() {}
