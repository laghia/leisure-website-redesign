/**
 * Looping silent background films (Golf, RACV Club).
 * Plays only when motion is allowed; still/poster remains for reduced-motion.
 */

export function init(root = document) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const videos = root.querySelectorAll("[data-autoplay-video]");

  videos.forEach((video) => {
    if (reduced) {
      video.pause();
      return;
    }
    const play = () => {
      const attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(() => {});
      }
    };
    if (video.readyState >= 2) play();
    else video.addEventListener("loadeddata", play, { once: true });
  });
}
