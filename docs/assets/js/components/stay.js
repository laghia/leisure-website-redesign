/**
 * Stay section — swap background, title, body, explore link when a resort is selected.
 * Figma Block/Stay 1161:22619 (Cape Schanck / Cobram / Torquay designed; others use fallback).
 * Image crossfades; copy fades briefly. Instant when prefers-reduced-motion.
 */

const RESORTS = {
  "cape-schanck": {
    id: "cape-schanck",
    name: "Cape Schanck",
    region: "VIC",
    pickerLabel: "Cape Schanck, VIC",
    title: "Cape Schanck, Mornington Peninsula",
    body: "Take in coastal views at our award-winning, 5-star resort. Enjoy our golf course, luxurious day spa, restaurants, local produce and wine.",
    bodyMobile: "Cast a line, teach the kids a new skill and enjoy a little time together by the river.",
    image: "/leisure-website-redesign/assets/images/stay/cape-schanck.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/cape-schanck.html",
  },
  cobram: {
    id: "cobram",
    name: "Cobram",
    region: "VIC",
    pickerLabel: "Cobram, VIC",
    title: "Cobram, Murray River",
    body: "Escape to the tranquil surrounds of the Murray River. Spend your days by the pool, explore scenic walking trails or enjoy quality time with the family in a relaxed country setting.",
    bodyMobile:
      "Escape to the tranquil surrounds of the Murray River. Spend your days by the pool or enjoy quality time with the family.",
    image: "/leisure-website-redesign/assets/images/stay/cobram.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/cobram.html",
  },
  torquay: {
    id: "torquay",
    name: "Torquay",
    region: "VIC",
    pickerLabel: "Torquay, VIC",
    title: "Torquay, Surf Coast",
    body: "Unwind along Victoria’s spectacular Surf Coast. Tee off with ocean views, indulge in a luxurious day spa or spend your days exploring the coastline and enjoying locally inspired dining.",
    bodyMobile:
      "Unwind along Victoria’s Surf Coast with ocean views, spa, coastline walks and locally inspired dining.",
    image: "/leisure-website-redesign/assets/images/stay/torquay.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/torquay.html",
  },
  goldfields: {
    id: "goldfields",
    name: "Goldfields",
    region: "VIC",
    pickerLabel: "Goldfields, VIC",
    title: "Goldfields, Central Victoria",
    body: "Discover heritage towns, regional dining and a relaxing resort escape in Victoria’s Goldfields.",
    image: "/leisure-website-redesign/assets/images/stay/cape-schanck.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/goldfields.html",
    fallback: true,
  },
  healesville: {
    id: "healesville",
    name: "Healesville",
    region: "VIC",
    pickerLabel: "Healesville, VIC",
    title: "Healesville, Yarra Valley",
    body: "Escape to the Yarra Valley for wine country, wildlife and a peaceful resort stay among the hills.",
    image: "/leisure-website-redesign/assets/images/stay/cape-schanck.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/healesville.html",
    fallback: true,
  },
  inverloch: {
    id: "inverloch",
    name: "Inverloch",
    region: "VIC",
    pickerLabel: "Inverloch, VIC",
    title: "Inverloch, Bass Coast",
    body: "Coastal walks, family-friendly beaches and a relaxed Bass Coast getaway await at Inverloch.",
    image: "/leisure-website-redesign/assets/images/stay/cobram.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/inverloch.html",
    fallback: true,
  },
  noosa: {
    id: "noosa",
    name: "Noosa",
    region: "QLD",
    pickerLabel: "Noosa, QLD",
    title: "Noosa, Sunshine Coast",
    body: "Wake to hinterland and coastal views on the Sunshine Coast, with dining, spa and day trips to Noosa.",
    image: "/leisure-website-redesign/assets/images/stay/torquay.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/noosa.html",
    fallback: true,
  },
  royalpines: {
    id: "royalpines",
    name: "Royal Pines",
    region: "QLD",
    pickerLabel: "Royal Pines, QLD",
    title: "Royal Pines, Gold Coast",
    body: "Championship golf, resort dining and Gold Coast convenience in a leafy Royal Pines setting.",
    image: "/leisure-website-redesign/assets/images/stay/cape-schanck.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/royalpines.html",
    fallback: true,
  },
  hobart: {
    id: "hobart",
    name: "Hobart",
    region: "TAS",
    pickerLabel: "Hobart, TAS",
    title: "Hobart, Tasmania",
    body: "Base yourself near Hobart for harbour views, local produce and easy access to Tasmania’s south.",
    image: "/leisure-website-redesign/assets/images/stay/cobram.jpg",
    href: "/leisure-website-redesign/travel-experiences/resorts/hobart.html",
    fallback: true,
  },
};

const FADE_MS = 280;
const CROSSFADE_MS = 550;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isMobileLayout() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function whenImageReady(img) {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
      resolve();
    };
    img.addEventListener("load", done);
    img.addEventListener("error", done);
  });
}

function applyCopy(root, resort) {
  const title = root.querySelector("[data-stay-title]");
  const body = root.querySelector("[data-stay-body]");
  const explore = root.querySelector("[data-stay-explore]");
  const pickerLabel = root.querySelector("[data-stay-picker-label]");

  if (title) title.textContent = resort.title;
  if (body) {
    body.textContent =
      isMobileLayout() && resort.bodyMobile ? resort.bodyMobile : resort.body;
  }
  if (explore) {
    explore.href = resort.href;
    explore.setAttribute("aria-label", `Explore ${resort.name}`);
  }
  if (pickerLabel) pickerLabel.textContent = resort.pickerLabel;
}

function applyActiveState(root, resort) {
  root.querySelectorAll("[data-stay-id]").forEach((btn) => {
    const active = btn.getAttribute("data-stay-id") === resort.id;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  root.dataset.stayActive = resort.id;
}

function getMedia(root) {
  return root.querySelector(".stay__media");
}

function ensureVisibleImage(media) {
  let img = media.querySelector("img.is-visible");
  if (!img) {
    img = media.querySelector("img[data-stay-image]");
    img?.classList.add("is-visible");
  }
  return img;
}

async function crossfadeImage(media, src) {
  const current = ensureVisibleImage(media);
  if (!current) return;

  if (current.getAttribute("src") === src) return;

  if (prefersReducedMotion()) {
    current.src = src;
    current.alt = "";
    await whenImageReady(current);
    return;
  }

  const next = document.createElement("img");
  next.width = 1600;
  next.height = 1000;
  next.alt = "";
  next.decoding = "async";
  next.setAttribute("data-stay-image", "");
  media.insertBefore(next, media.querySelector(".stay__scrim") || null);

  next.src = src;
  await whenImageReady(next);

  // Force paint at opacity 0 before revealing
  void next.offsetWidth;
  next.classList.add("is-visible");
  current.classList.remove("is-visible");

  await wait(CROSSFADE_MS);

  current.remove();
}

async function applyResort(root, resort, { animate = true } = {}) {
  if (root.dataset.stayBusy === "true") return;
  if (root.dataset.stayActive === resort.id && animate) return;

  root.dataset.stayBusy = "true";
  applyActiveState(root, resort);

  const media = getMedia(root);
  const motionOk = animate && !prefersReducedMotion();

  const copyFade = (async () => {
    if (motionOk) {
      root.classList.add("is-fading-copy");
      await wait(FADE_MS);
    }
    applyCopy(root, resort);
    if (motionOk) {
      // Allow opacity:0 to paint before fading back in
      void root.offsetWidth;
      root.classList.remove("is-fading-copy");
      await wait(FADE_MS);
    }
  })();

  const imageFade = media
    ? crossfadeImage(media, resort.image)
    : Promise.resolve();

  await Promise.all([copyFade, imageFade]);
  root.dataset.stayBusy = "false";
}

export function init(root = document) {
  const sections = root.querySelectorAll("[data-stay]");
  sections.forEach((section) => {
    const media = getMedia(section);
    const initialImg = media?.querySelector("img[data-stay-image]");
    initialImg?.classList.add("is-visible");

    const initialId = section.dataset.stayActive || "cape-schanck";
    const initial = RESORTS[initialId] || RESORTS["cape-schanck"];
    applyResort(section, initial, { animate: false });

    const menu = section.querySelector("[data-stay-menu]");
    const picker = section.querySelector("[data-stay-picker]");
    const menuClose = section.querySelector("[data-stay-menu-close]");

    const setMenuOpen = (open) => {
      if (!menu) return;
      menu.classList.toggle("is-open", open);
      menu.hidden = !open;
      document.documentElement.classList.toggle("nav-drawer-open", open);
      if (open) menuClose?.focus();
      else picker?.focus();
    };

    picker?.addEventListener("pointerup", (event) => {
      event.preventDefault();
      setMenuOpen(true);
    });

    menuClose?.addEventListener("pointerup", (event) => {
      event.preventDefault();
      setMenuOpen(false);
    });

    section.querySelectorAll("[data-stay-id]").forEach((btn) => {
      btn.addEventListener("pointerup", (event) => {
        event.preventDefault();
        const id = btn.getAttribute("data-stay-id");
        const resort = RESORTS[id];
        if (!resort) return;
        applyResort(section, resort);
        if (menu?.classList.contains("is-open")) setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu?.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      const id = section.dataset.stayActive;
      const resort = RESORTS[id];
      if (!resort || section.dataset.stayBusy === "true") return;
      applyCopy(section, resort);
    });
  });
}
