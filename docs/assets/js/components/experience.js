/**
 * Section/Experience — one carousel (day timeline + Explore the region).
 * Scroll-snap track + pinned captions (fade out → +48px right-entry).
 * Strip / drag / keys. Optional CTA via [data-experience-cta].
 * Figma layout: 1161:24818 / 1161:31629.
 */

const DRAG_CLICK_THRESHOLD = 6;
const CAPTION_OUT_MS = 220;

const reducedMotion = () =>
  typeof window.matchMedia === "function"
  && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wrap = (i, n) => ((i % n) + n) % n;

export function init(root = document) {
  root.querySelectorAll("[data-experience]").forEach((section) => {
    initScroll(section);
  });
}

function initScroll(section) {
  const scroller = section.querySelector("[data-experience-track]");
  const slides = [...section.querySelectorAll("[data-experience-slide]")];
  const nextBtn = section.querySelector("[data-experience-next]");
  const stripItems = [...section.querySelectorAll("[data-experience-goto]")];
  const feature = section.querySelector("[data-experience-feature]");
  const eyebrow = feature?.querySelector("[data-experience-eyebrow]");
  const title = feature?.querySelector("[data-experience-title]");
  const cta = feature?.querySelector("[data-experience-cta]");
  if (!scroller || !slides.length) return;

  let index = 0;
  let captionIndex = -1;
  let captionTimer = 0;
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragMoved = false;

  const slideScrollLeft = (slide) =>
    slide.getBoundingClientRect().left
    - scroller.getBoundingClientRect().left
    + scroller.scrollLeft;

  const activeIndex = () => {
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const left = scroller.scrollLeft;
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

  const applyCaption = (i) => {
    const slide = slides[i];
    if (!slide || !feature) return;
    if (eyebrow) {
      eyebrow.textContent = slide.getAttribute("data-experience-eyebrow") || "";
    }
    if (title) {
      title.textContent = slide.getAttribute("data-experience-title") || "";
    }
    if (cta) {
      const label = slide.getAttribute("data-experience-cta") || "";
      const href = slide.getAttribute("data-experience-href") || "#";
      const icon = cta.querySelector(".text-link__icon");
      cta.setAttribute("href", href);
      cta.replaceChildren(document.createTextNode(label), ...(icon ? [icon] : []));
    }
  };

  const playCaptionIn = () => {
    if (!feature || reducedMotion()) {
      feature?.classList.remove("is-entering", "is-leaving");
      return;
    }
    feature.classList.remove("is-leaving", "is-entering");
    void feature.offsetWidth;
    feature.classList.add("is-entering");
    const done = (event) => {
      if (event.target !== feature) return;
      feature.classList.remove("is-entering");
      feature.removeEventListener("animationend", done);
    };
    feature.addEventListener("animationend", done);
  };

  const syncCaption = (i, { instant = false } = {}) => {
    if (!feature) return;
    if (i === captionIndex && !feature.classList.contains("is-leaving")) return;
    window.clearTimeout(captionTimer);
    const first = captionIndex < 0;
    captionIndex = i;

    if (first || instant || reducedMotion()) {
      feature.classList.remove("is-entering", "is-leaving");
      applyCaption(i);
      return;
    }

    feature.classList.remove("is-entering");
    feature.classList.add("is-leaving");
    captionTimer = window.setTimeout(() => {
      if (captionIndex !== i) return;
      applyCaption(i);
      feature.classList.remove("is-leaving");
      playCaptionIn();
    }, CAPTION_OUT_MS);
  };

  const applyChrome = (i, { instantCaption = false } = {}) => {
    index = i;
    section.setAttribute("data-experience-index", String(i));
    stripItems.forEach((btn) => {
      const active = Number(btn.getAttribute("data-experience-goto")) === i;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      if (active) {
        btn.setAttribute("aria-current", "true");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    slides.forEach((slide, si) => {
      slide.setAttribute("aria-hidden", si === i ? "false" : "true");
    });
    syncCaption(i, { instant: instantCaption });
  };

  const scrollToIndex = (nextIndex, { instant = false } = {}) => {
    const i = wrap(nextIndex, slides.length);
    const slide = slides[i];
    if (!slide) return;
    const wrapping = Math.abs(i - index) > 1
      && ((index === slides.length - 1 && i === 0)
        || (index === 0 && i === slides.length - 1));
    const behavior = instant || wrapping || reducedMotion() ? "auto" : "smooth";
    scroller.scrollTo({ left: slideScrollLeft(slide), behavior });
    applyChrome(i, { instantCaption: instant });
  };

  applyChrome(0, { instantCaption: true });
  section.classList.add("is-ready");

  nextBtn?.addEventListener("pointerup", (event) => {
    event.preventDefault();
    if (dragMoved) return;
    scrollToIndex(index + 1 >= slides.length ? 0 : index + 1);
  });

  stripItems.forEach((btn) => {
    btn.addEventListener("pointerup", (event) => {
      event.preventDefault();
      const i = Number(btn.getAttribute("data-experience-goto"));
      if (Number.isFinite(i)) scrollToIndex(i);
    });
  });

  let scrollRaf = 0;
  scroller.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = 0;
      applyChrome(activeIndex());
    });
  }, { passive: true });

  scroller.addEventListener("scrollend", () => {
    applyChrome(activeIndex());
  });

  const onPointerDown = (event) => {
    if (event.pointerType === "touch") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button, a, .experience__strip")) {
      return;
    }
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartScroll = scroller.scrollLeft;
    dragMoved = false;
    scroller.classList.add("is-dragging");
    scroller.setPointerCapture?.(dragPointerId);
  };

  const onPointerMove = (event) => {
    if (dragPointerId === null || event.pointerId !== dragPointerId) return;
    const dx = event.clientX - dragStartX;
    if (Math.abs(dx) > DRAG_CLICK_THRESHOLD) dragMoved = true;
    scroller.scrollLeft = dragStartScroll - dx;
  };

  const endDrag = (event) => {
    if (dragPointerId === null || (event && event.pointerId !== dragPointerId)) {
      return;
    }
    dragPointerId = null;
    scroller.classList.remove("is-dragging");
    window.requestAnimationFrame(() => {
      scrollToIndex(activeIndex());
    });
    if (dragMoved) {
      const suppress = (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        scroller.removeEventListener("click", suppress, true);
      };
      scroller.addEventListener("click", suppress, true);
      window.setTimeout(() => {
        scroller.removeEventListener("click", suppress, true);
        dragMoved = false;
      }, 0);
    }
  };

  scroller.addEventListener("pointerdown", onPointerDown);
  scroller.addEventListener("pointermove", onPointerMove);
  scroller.addEventListener("pointerup", endDrag);
  scroller.addEventListener("pointercancel", endDrag);

  scroller.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToIndex(index + 1 >= slides.length ? 0 : index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToIndex(index - 1 < 0 ? slides.length - 1 : index - 1);
    }
  });
}
