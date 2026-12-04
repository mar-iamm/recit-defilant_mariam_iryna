// exécute une fonction une seule fois lorsque l'élément entre dans la zone observée
export function observeOnce(element, callback, margin = "0px") {
  // crée un observateur pour détecter l'arrivée de l'élément
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // vérifie si l'élément est dans la zone observée
        if (!entry.isIntersecting) return;

        // exécute la fonction associée à l'élément
        callback(entry.target);

        // arrête d'observer l'élément après la première détection
        observer.unobserve(entry.target);
      });
    },
    // permet d'ajuster la zone de détection
    { rootMargin: margin }
  );

  // commence à observer l'élément
  observer.observe(element);
}

// calcule les points du chemin svg selon les dimensions de l'écran
export function pointsDuChemin(trace, ecran) {
  // récupère la longueur totale du chemin
  const longueur = trace.getTotalLength();

  // récupère les dimensions de l'écran
  const largeur = ecran.clientWidth;
  const hauteur = ecran.clientHeight;

  // répartit 81 points sur toute la longueur du chemin
  return Array.from({ length: 81 }, (_, index) => {
    const point = trace.getPointAtLength(longueur * index / 80);

    // adapte les coordonnées du svg aux dimensions de l'écran
    return {
      x: point.x / 1000 * largeur,
      y: point.y / 700 * hauteur
    };
  });
}

// récupère la valeur du rayon du halo en pixels
export function mesurerRayon(ecran) {
  // crée un élément temporaire invisible pour mesurer le rayon
  const mesure = document.createElement("span");
  mesure.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:var(--rayon);height:0;";

  // ajoute l'élément à l'écran et mesure sa largeur
  ecran.append(mesure);
  const largeur = mesure.getBoundingClientRect().width;

  // retire l'élément temporaire après la mesure
  mesure.remove();

  // retourne le rayon mesuré ou une valeur par défaut de 70 pixels
  return largeur > 0 ? largeur : 70;
}