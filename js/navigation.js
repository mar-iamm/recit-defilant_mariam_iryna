export function createNavigation(chapters) {
  return Vue.createApp({
    data() {
      return {
        chapters: chapters,
        activeChapterIndex: 0
      };
    },
    methods: {
      goTo(id) {
        const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(id).scrollIntoView({
          behavior: mouvementReduit ? "auto" : "smooth"
        });
        this.activeChapterIndex = this.chapters.findIndex(chapter => chapter.id === id);
      },
      updateActive() {
        const position = window.scrollY + window.innerHeight / 2;
        this.chapters.forEach((chapter, index) => {
          const section = document.getElementById(chapter.id);
          const debut = section.getBoundingClientRect().top + window.scrollY;
          if (debut <= position) {
            this.activeChapterIndex = index;
          }
        });
      }
    },
    mounted() {
      window.addEventListener("scroll", this.updateActive);
      this.updateActive();
    }
  }).mount("#navigation");
}
