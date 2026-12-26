/**
 * Section/Facilities — swap the open door / active tab.
 * Mobile tabs (1161:24814); desktop width wipe via grid (1330:49350).
 * Keeps door order stable; content fades after the resize settles.
 */

const SWITCH_MS = 950;

const reducedMotion = () =>
  typeof window.matchMedia === "function"
  && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function init(root = document) {
  root.querySelectorAll("[data-facilities]").forEach((section) => {
    initSection(section);
  });
}

function initSection(section) {
  const doors = [...section.querySelectorAll("[data-facilities-door]")];
  const tabs = [...section.querySelectorAll("[data-facilities-tab]")];
  if (!doors.length) return;

  const headingId = "facilities-heading";
  let active =
    section.getAttribute("data-facilities-active")
    || doors.find((door) => door.classList.contains("facilities__door--open"))
      ?.getAttribute("data-facilities-door")
    || doors[0].getAttribute("data-facilities-door");
  let locked = false;
  let unlockTimer = 0;

  /** Drive desktop column wipe from door order — ids differ per resort. */
  const syncOpenColumn = (id) => {
    const openIndex = doors.findIndex(
      (door) => door.getAttribute("data-facilities-door") === id,
    );
    if (openIndex < 0) return;

    section.setAttribute("data-facilities-open-index", String(openIndex + 1));

    const cols = doors
      .map((_, i) => (i === openIndex ? "var(--facilities-open)" : "var(--facilities-rail)"))
      .join(" ");
    section.style.setProperty("--facilities-cols", cols);
  };

  const setOpen = (id, { scrollTab = true, animate = true } = {}) => {
    if (!id) return;
    // Allow a forced sync on init (animate: false); skip no-ops while animating.
    if (id === active && animate) return;
    if (locked && animate) return;

    active = id;
    section.setAttribute("data-facilities-active", id);
    syncOpenColumn(id);

    if (animate && !reducedMotion()) {
      locked = true;
      section.classList.add("is-facilities-switching");
      window.clearTimeout(unlockTimer);
      unlockTimer = window.setTimeout(() => {
        locked = false;
        section.classList.remove("is-facilities-switching");
      }, SWITCH_MS);
    } else {
      locked = false;
      section.classList.remove("is-facilities-switching");
    }

    doors.forEach((door) => {
      const isOpen = door.getAttribute("data-facilities-door") === id;
      const label =
        door.querySelector(".facilities__door-title")?.textContent?.trim()
        || door.getAttribute("data-facilities-door");
      door.classList.toggle("facilities__door--open", isOpen);
      door.setAttribute("aria-expanded", isOpen ? "true" : "false");
      door.tabIndex = isOpen ? -1 : 0;
      if (isOpen) {
        door.removeAttribute("role");
        door.removeAttribute("aria-label");
      } else {
        door.setAttribute("role", "button");
        door.setAttribute("aria-label", `Show ${label}`);
      }

      const title = door.querySelector(".facilities__title");
      if (title) {
        if (isOpen) {
          title.id = headingId;
        } else {
          title.removeAttribute("id");
        }
      }
    });

    tabs.forEach((tab) => {
      const selected = tab.getAttribute("data-facilities-tab") === id;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      if (selected && scrollTab) {
        tab.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
      }
    });
  };

  doors.forEach((door) => {
    door.addEventListener("click", () => {
      if (door.classList.contains("facilities__door--open")) return;
      setOpen(door.getAttribute("data-facilities-door"));
    });

    door.addEventListener("keydown", (event) => {
      if (door.classList.contains("facilities__door--open")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setOpen(door.getAttribute("data-facilities-door"));
      }
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setOpen(tab.getAttribute("data-facilities-tab"));
    });
  });

  setOpen(active, { scrollTab: false, animate: false });
}
