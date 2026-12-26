/**
 * Scroll-snap carousel: prev/next buttons and sync pagination dots.
 * Builds one dot per slide (max 10). Hides dots/arrows when nothing overflows.
 */

const MAX_DOTS = 10;

export function init(root = document) {
  root.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-carousel-track]");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    const arrows = prev?.closest("[data-carousel-arrows]")
      ?? prev?.closest(".latest-offers__arrows")
      ?? prev?.closest(".featured-offers__controls")
      ?? prev?.closest(".rooms__arrows")
      ?? null;
    const dotsNav = carousel.querySelector("[data-carousel-dots]")
      ?? carousel.querySelector(".latest-offers__dots")
      ?? carousel.querySelector(".featured-offers__dots")
      ?? carousel.querySelector(".rooms__dots")
      ?? null;
    if (!track) return;

    const slides = [...track.children];
    if (!slides.length) return;

    /** Dot BEM class from the nav that owns them (`foo__dots` → `foo__dot`). */
    const dotsBlock = dotsNav
      ? [...dotsNav.classList].find((c) => c.endsWith("__dots"))
      : null;
    const dotClass = dotsBlock
      ? `${dotsBlock.slice(0, -1)}`
      : "latest-offers__dot";

    /** Rebuild dots to match slide count (capped). */
    let dots = [];
    if (dotsNav) {
      const count = Math.min(slides.length, MAX_DOTS);
      const label = dotsNav.getAttribute("aria-label") || "Slides";
      dotsNav.replaceChildren();
      for (let i = 0; i < count; i += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = dotClass;
        dot.setAttribute("data-carousel-dot", "");
        dot.setAttribute("aria-label", `${label.replace(/leisure-website-redesign/s$/i, "")} ${i + 1}`);
        dotsNav.appendChild(dot);
      }
      dots = [...dotsNav.querySelectorAll("[data-carousel-dot]")];
    }

    /** Slide’s left edge relative to the track’s scrollable content. */
    const slideScrollLeft = (slide) =>
      slide.getBoundingClientRect().left
      - track.getBoundingClientRect().left
      + track.scrollLeft;

    const scrollToIndex = (index) => {
      const i = Math.max(0, Math.min(index, slides.length - 1));
      const slide = slides[i];
      if (!slide) return;
      track.scrollTo({ left: slideScrollLeft(slide), behavior: "smooth" });
    };

    const activeIndex = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const left = track.scrollLeft;
      if (maxScroll > 0 && left >= maxScroll - 2) {
        return slides.length - 1;
      }
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const dist = Math.abs(slideScrollLeft(slide) - left);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    };

    const syncDots = () => {
      const i = activeIndex();
      dots.forEach((dot, di) => {
        const on = di === i;
        dot.classList.toggle("is-active", on);
        if (on) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    };

    const needsScroll = () => track.scrollWidth > track.clientWidth + 1;

    const syncOverflow = () => {
      const scrollable = needsScroll();
      if (dotsNav) {
        dotsNav.hidden = !scrollable;
      }
      // Rooms toolbars keep arrows in the Figma chrome (disabled when idle).
      // Other carousels hide arrows entirely when nothing overflows.
      if (arrows) {
        const keepRoomsChrome = arrows.classList.contains("rooms__arrows");
        if (!keepRoomsChrome) {
          arrows.hidden = !scrollable;
        } else {
          arrows.hidden = false;
        }
        arrows.setAttribute("data-carousel-scrollable", scrollable ? "true" : "false");
      }
      if (prev) prev.disabled = !scrollable;
      if (next) next.disabled = !scrollable;
      if (scrollable) {
        syncDots();
      }
    };

    prev?.addEventListener("pointerup", (event) => {
      event.preventDefault();
      if (!needsScroll()) return;
      scrollToIndex(activeIndex() - 1);
    });

    next?.addEventListener("pointerup", (event) => {
      event.preventDefault();
      if (!needsScroll()) return;
      scrollToIndex(activeIndex() + 1);
    });

    dots.forEach((dot, i) => {
      dot.addEventListener("pointerup", (event) => {
        event.preventDefault();
        if (!needsScroll()) return;
        scrollToIndex(i);
      });
    });

    track.addEventListener("scroll", () => {
      window.requestAnimationFrame(syncDots);
    }, { passive: true });

    const scheduleOverflowCheck = () => {
      window.requestAnimationFrame(syncOverflow);
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(scheduleOverflowCheck);
      observer.observe(track);
      slides.forEach((slide) => observer.observe(slide));
    } else {
      window.addEventListener("resize", scheduleOverflowCheck);
    }

    syncDots();
    syncOverflow();
  });
}
