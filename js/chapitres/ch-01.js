export function createMedia(chapter) {
  const scene = chapter.contenu.scene01;

  return `
    <div class="ch01-scene">
      <div class="ch01-scene__fond"></div>

      <div class="ch01-scene__back" aria-hidden="true">
        <img
          class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--1"
          src="${scene.boisBrumeux}"
          alt=""
        />

        <img
          class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--2"
          src="${scene.boisBrumeux}"
          alt=""
        />

        <img
          class="ch01-scene__bois-brumeux ch01-scene__bois-brumeux--3"
          src="${scene.boisBrumeux}"
          alt=""
        />
      </div>

      <div class="ch01-scene__middle" aria-hidden="true">
        <img
          class="ch01-scene__bois-mort ch01-scene__bois-mort--1"
          src="${scene.boisMort}"
          alt=""
        />

        <img
          class="ch01-scene__bois-mort ch01-scene__bois-mort--2"
          src="${scene.boisMort}"
          alt=""
        />
      </div>

      <div class="ch01-scene__front" aria-hidden="true">
        <img
          class="ch01-scene__arbre ch01-scene__arbre--1"
          src="${scene.arbre}"
          alt=""
        />

        <img
          class="ch01-scene__arbre ch01-scene__arbre--2"
          src="${scene.arbre}"
          alt=""
        />
      </div>

      <div class="ch01-scene__titre" aria-label="${scene.titre}">
        <p>${scene.titre}</p>
      </div>

      <div class="ch01-intro">
        <div class="ch01-intro__contenu">
          <p class="ch01-intro__numero">
            CHAPITRE ${chapter.numero}
          </p>

          <p class="ch01-intro__titre">
            ${chapter.titre}
          </p>
        </div>
      </div>
    </div>

    <div class="lueur">
      <img class="lueur__image" src="${scene.lueur}" alt="" />
    </div>
  `;
}

export function animate(section, chapter) {
  section.classList.add("ch01-css-motion");
}