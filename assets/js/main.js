/**
 * Entry point. Import and init() interactive components as they are built.
 */

import { init as initNav } from "./components/nav.js";
import { init as initCarousel } from "./components/carousel.js";

export function init() {
  initNav();
  initCarousel();
}

init();
