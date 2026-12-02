export function observeOnce(element, callback, margin = "0px") {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        callback(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: margin }
  );
  observer.observe(element);
}

export function pointsDuChemin(trace, ecran) {
  const longueur = trace.getTotalLength();
  const largeur = ecran.clientWidth;
  const hauteur = ecran.clientHeight;

  return Array.from({ length: 81 }, (_, index) => {
    const point = trace.getPointAtLength(longueur * index / 80);

    return {
      x: point.x / 1000 * largeur,
      y: point.y / 700 * hauteur
    };
  });
}

export function mesurerRayon(ecran) {
  const mesure = document.createElement("span");
  mesure.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:var(--rayon);height:0;";
  ecran.append(mesure);
  const largeur = mesure.getBoundingClientRect().width;
  mesure.remove();

  return largeur > 0 ? largeur : 70;
}
