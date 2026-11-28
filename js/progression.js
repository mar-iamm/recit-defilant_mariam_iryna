export function createProgressBar() {
  return Vue.createApp({
    data() {
      return { progress: 0 };
    },
    methods: {
      updateProgress() {
        const scrollTop = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        this.progress = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;
      }
    },
    mounted() {
      window.addEventListener("scroll", this.updateProgress);
      window.addEventListener("resize", this.updateProgress);
      this.updateProgress();
    }
  }).mount("#barre-progression");
}
