/**
 * Entry point. Import and init() interactive components as they are built.
 */

import { init as initNav } from "./components/nav.js";
import { init as initCarousel } from "./components/carousel.js";
import { init as initStay } from "./components/stay.js";
import { init as initExperience } from "./components/experience.js";
import { init as initFacilities } from "./components/facilities.js";
import { init as initBooking } from "./components/booking.js";
import { init as initAutoplayVideo } from "./components/autoplay-video.js";

export function init() {
  initNav();
  initCarousel();
  initStay();
  initExperience();
  initFacilities();
  initBooking();
  initAutoplayVideo();
}

init();
