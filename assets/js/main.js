/**
 * Entry point. Import and init() interactive components as they are built.
 */

import { init as initNav } from "./components/nav.js";
import { init as initCarousel } from "./components/carousel.js";
import { init as initStay } from "./components/stay.js";
import { init as initAutoplayVideo } from "./components/autoplay-video.js";

export function init() {
  initNav();
  initCarousel();
  initStay();
  initAutoplayVideo();
}

init();
