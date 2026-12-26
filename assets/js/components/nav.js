/**
 * Nav: mobile drawer + content-aware compact/expanded switch.
 * Desktop links stay on one line; if they don’t fit, use mobile chrome (Figma 1161:21674).
 * Drawer: Figma 1311:23898 (T&E Not Logged In).
 */

export function init(root = document) {
  const navs = root.querySelectorAll("[data-nav]");
  navs.forEach((nav) => {
    const toggle = nav.querySelector("[data-nav-toggle]");
    const drawer = nav.querySelector("[data-nav-drawer]");
    const closeBtn = nav.querySelector("[data-nav-close]");
    const linksRow = nav.querySelector(".nav__row--links");
    const links = nav.querySelector(".nav__links");
    const switcher = nav.querySelector("[data-nav-switcher]");
    const switcherMenu = switcher
      ? nav.querySelector(`#${switcher.getAttribute("aria-controls")}`)
      : null;

    const setOpen = (open) => {
      if (!toggle || !drawer) return;
      nav.classList.toggle("is-open", open);
      drawer.classList.toggle("is-open", open);
      drawer.toggleAttribute("data-open", open);
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.documentElement.classList.toggle("nav-drawer-open", open);

      if (open) {
        setSwitcherOpen(false);
        (closeBtn || drawer.querySelector("a, button"))?.focus();
      }
    };

    const setSwitcherOpen = (open) => {
      if (!switcher || !switcherMenu) return;
      switcher.setAttribute("aria-expanded", open ? "true" : "false");
      switcherMenu.hidden = !open;
      nav.classList.toggle("is-switcher-open", open);
    };

    if (switcher && switcherMenu) {
      const switcherWrap = switcher.closest(".nav__switcher-wrap") || switcher;

      switcher.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setSwitcherOpen(switcherMenu.hidden);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || switcherMenu.hidden) return;
        setSwitcherOpen(false);
        switcher.focus();
      });

      document.addEventListener("pointerdown", (event) => {
        if (switcherMenu.hidden) return;
        if (switcherWrap.contains(event.target)) return;
        setSwitcherOpen(false);
      });
    }

    if (toggle && drawer) {
      setOpen(false);

      // Prefer click on <button> — more reliable than pointerup-only on some
      // mobile browsers (and still fires for mouse, touch, and keyboard).
      toggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setOpen(!drawer.classList.contains("is-open"));
      });

      closeBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        toggle.focus();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !drawer.classList.contains("is-open")) return;
        setOpen(false);
        toggle.focus();
      });

      // Close on tap outside the drawer panel (drawer is full-bleed, so only
      // relevant if a future variant is inset — keep for safety).
      document.addEventListener("pointerdown", (event) => {
        if (!drawer.classList.contains("is-open")) return;
        if (drawer.contains(event.target) || toggle.contains(event.target)) return;
        setOpen(false);
      });
    }

    if (!links || !linksRow) {
      nav.classList.add("nav--ready");
      return;
    }

    /* Hysteresis so sub-pixel / font reflow doesn’t flip compact↔expanded */
    const FIT_SLACK = 1;
    const COLLAPSE_SLACK = 24;
    let expanded = false;

    const syncLayout = () => {
      // Probe desktop layout: nowrap links overflow when they don’t fit
      nav.classList.add("nav--expanded");
      void links.offsetWidth;

      const overflow = links.scrollWidth - links.clientWidth;
      if (expanded) {
        // Stay expanded until clearly overflowing
        expanded = overflow <= COLLAPSE_SLACK;
      } else {
        // Stay compact until clearly fitting
        expanded = overflow <= FIT_SLACK;
      }

      nav.classList.toggle("nav--expanded", expanded);
      nav.classList.add("nav--ready");

      if (expanded && drawer?.classList.contains("is-open")) {
        setOpen(false);
      }
    };

    const schedule = () => window.requestAnimationFrame(syncLayout);

    syncLayout();

    // Re-check after webfonts — widths change once Suisse/Poppins load
    if (document.fonts?.ready) {
      document.fonts.ready.then(schedule).catch(() => {});
    }

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(schedule);
      observer.observe(nav);
      const inner = nav.querySelector(".nav__inner");
      if (inner) observer.observe(inner);
    } else {
      window.addEventListener("resize", schedule);
    }
  });
}
