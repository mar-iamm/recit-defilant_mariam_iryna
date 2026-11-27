import { observeOnce } from "../utils.js";

//Le fetch(), dans le fichier de votre chapitre

const KANARI_URL = "https://kanari.io/api/events?hours=72";

async function loadFires() {
  const response = await fetch(KANARI_URL);
  if (!response.ok) {
    throw new Error("Données feux introuvables (" + response.status + ")");
  }
  const data = await response.json();
  return data.meta.totalEvents;
}

// Charger au bon moment

export function animate(section, chapter) {
  const fireCount = section.querySelector(".fire-count");

  observeOnce(
    fireCount,
    (el) => showFires(el, section),
    "0px 0px 50% 0px"
  );
}

// Prévoir la panne

async function showFires(el, section) {
  let totalEvents;
  try {
    totalEvents = await loadFires();
  } catch (error) {
    console.error(error);
    totalEvents = 19645;
    section.querySelector(".source").textContent =
      "Données hors ligne : relevé du 26 novembre (kanari.io)";
  }

  el.textContent = totalEvents.toLocaleString("fr-CA");
}