// Run in the browser console on the local production preview.
(async () => {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const check = (ok, message) => {
    if (!ok) throw new Error(message);
  };

  for (const mode of ["read denied", "write denied", "saved"]) {
    // Load the same bundle in isolation, without changing the visitor's storage.
    const frame = document.createElement("iframe");
    document.body.append(frame);
    try {
      const win = frame.contentWindow;
      const doc = win.document;
      const find = (selector) => doc.querySelector(selector);
      let saved = "dark";
      Object.defineProperty(win, "localStorage", {
        value: {
          getItem(key) {
            if (mode === "read denied") throw new Error(mode);
            return key === "theme" ? saved : null;
          },
          setItem(key, value) {
            if (mode === "write denied") throw new Error(mode);
            if (key === "theme") saved = value;
          },
        },
      });

      const motion = new EventTarget();
      motion.matches = mode !== "saved";
      const match = win.matchMedia.bind(win);
      win.matchMedia = (query) => query.includes("reduced-motion") ? motion : match(query);
      doc.body.innerHTML = '<div id="root"></div>';
      const script = doc.createElement("script");
      script.type = "module";
      script.src = document.querySelector('script[type="module"]').src;
      doc.body.append(script);
      for (let i = 0; i < 100 && !doc.documentElement.dataset.theme; i++) await wait(50);

      const initial = mode === "read denied" ? "light" : "dark";
      check(find(".theme-toggle") && doc.documentElement.dataset.theme === initial, mode + " startup");
      check(saved === "dark", "startup must preserve an unreadable preference");
      find(".theme-toggle").click();
      await wait(100);
      const next = initial === "dark" ? "light" : "dark";
      check(find(".theme-toggle") && doc.documentElement.dataset.theme === next, mode + " toggle");
      if (mode === "saved") check(saved === "light", "persist theme");

      const play = '[aria-label="Play photo slideshow"]';
      if (!motion.matches) {
        check(find('[aria-label="Pause photo slideshow"]'), "autoplay initially enabled");
        motion.matches = true;
        motion.dispatchEvent(new MediaQueryListEvent("change", { matches: true }));
        await wait(100);
      }
      check(find(play), "reduced motion pauses autoplay");
      find('[aria-label="Show next photo"]').click();
      await wait(100);
      check(find(".photo-indicator:nth-child(2)").ariaPressed === "true", "manual advance");
    } finally {
      frame.remove();
    }
  }

  const filters = [...document.querySelectorAll(".filter-button")];
  check(filters.length === 5, "filter options");
  for (const button of filters.reverse()) {
    button.click();
    await wait(100);
    const type = button.textContent;
    const cards = [...document.querySelectorAll(".project-card")];
    const count = { All: 9, "AI & ML": 2, "Full Stack": 2, "Developer Tools": 3, Learning: 2 }[type];
    const displayed = document.querySelector(".project-count").textContent;
    check(cards.length === count && Number.parseInt(displayed) === count, type);
    for (const card of cards) {
      const title = card.querySelector("h3").textContent;
      const links = [...card.querySelectorAll("a")];
      if (type !== "All") check(card.querySelector(".project-category").textContent === type, title);
      if (["Java Projects", "Web Development Projects"].includes(title)) {
        check(!card.querySelector(".project-links"), title);
      } else if (title === "Docker Learning Lab") {
        check(links.length === 1 && links[0].href === "https://docker-learning-orcin.vercel.app/", title);
      } else {
        check(links[0]?.href.startsWith("https://github.com/Bokka-kartik/"), title);
      }
    }
  }
  check(document.querySelectorAll(".project-links a").length === 10, "six sources and four demos");
  return "Portfolio preview checks passed";
})();
