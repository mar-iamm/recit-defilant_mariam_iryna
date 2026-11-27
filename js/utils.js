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