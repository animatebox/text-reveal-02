/**
 * AnimateBox.dev — Text Reveal 02 (HTML/JS)
 * https://animatebox.dev
 *
 * Scroll-scrubbed character reveal (GSAP + ScrollTrigger).
 * © AnimateBox.dev — free / licensed use per product terms.
 */

/* Classic script — expects window.gsap + window.ScrollTrigger (file:// safe). */
const gsap = globalThis.gsap;
const ScrollTrigger = globalThis.ScrollTrigger;
if (!gsap) {
  throw new Error(
    "createTextReveal02: window.gsap missing — load ../vendor/gsap/dist/gsap.min.js first",
  );
}
if (!ScrollTrigger) {
  throw new Error(
    "createTextReveal02: window.ScrollTrigger missing — load ../vendor/gsap/dist/ScrollTrigger.min.js after gsap.min.js",
  );
}
gsap.registerPlugin(ScrollTrigger);

const DEFAULTS = {
  duration: 0.7,
  stagger: 0.02,
  delay: 0,
  ease: "none",
  /** Initial horizontal offset in px (negative = from the left) */
  x: -7,
  /** Starting opacity before scrub completes */
  fromOpacity: 0.12,
  start: "top 80%",
  end: "top 20%",
  /** ScrollTrigger scrub lag; false disables scrub (one-shot play) */
  scrub: 1,
  once: false,
  /** Optional override; otherwise reads root textContent */
  text: null,
  /** Theme tokens applied as CSS variables */
  color: null,
  mutedColor: null,
  background: null,
  accent: null,
};

/**
 * @param {HTMLElement} root
 * @param {string} text
 */
function setPlainText(root, text) {
  root.textContent = text;
}

/**
 * Split text into word shells, then character inners.
 * Spaces stay as text nodes so wrapping stays natural.
 * @param {HTMLElement} root
 * @returns {HTMLElement[]} character elements to animate
 */
function splitIntoChars(root) {
  const raw = (root.textContent || "").replace(/\s+/g, " ").trim();
  root.textContent = "";

  const chars = [];
  if (!raw) return chars;

  const tokens = raw.split(" ");
  tokens.forEach((token, index) => {
    const word = document.createElement("span");
    word.className = "ab-text-reveal-02__word";
    word.setAttribute("aria-hidden", "true");

    Array.from(token).forEach((ch) => {
      const char = document.createElement("span");
      char.className = "ab-text-reveal-02__char";
      char.textContent = ch;
      word.appendChild(char);
      chars.push(char);
    });

    root.appendChild(word);
    if (index < tokens.length - 1) {
      root.appendChild(document.createTextNode(" "));
    }
  });

  return chars;
}

/**
 * @param {HTMLElement} root
 * @param {typeof DEFAULTS} opts
 */
function applyTheme(root, opts) {
  if (opts.color) root.style.setProperty("--ab-tr02-color", opts.color);
  if (opts.mutedColor) root.style.setProperty("--ab-tr02-muted", opts.mutedColor);
  if (opts.background) root.style.setProperty("--ab-tr02-bg", opts.background);
  if (opts.accent) root.style.setProperty("--ab-tr02-accent", opts.accent);
}

/**
 * @param {HTMLElement | string} target
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{ destroy: () => void; setOptions: (next: object) => void; refresh: () => void }}
 */
function createTextReveal02(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!root) throw new Error("createTextReveal02: root element not found");

  const opts = { ...DEFAULTS, ...options };
  let destroyed = false;
  /** @type {ScrollTrigger[]} */
  let triggers = [];
  /** @type {gsap.core.Tween | null} */
  let tween = null;
  let accessibleLabel = "";
  /** @type {(() => void) | null} */
  let onResize = null;

  root.classList.add("ab-text-reveal-02");
  root.dataset.animatebox = "text-reveal-02";
  root.dataset.abBrand = "AnimateBox.dev";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  root.dataset.reduced = reducedMotion ? "true" : "false";

  function teardownAnimation() {
    if (tween) {
      tween.kill();
      tween = null;
    }
    triggers.forEach((t) => t.kill());
    triggers = [];
    ScrollTrigger.getAll().forEach((st) => {
      if (st.trigger === root) st.kill();
    });
  }

  function build() {
    teardownAnimation();
    applyTheme(root, opts);

    if (typeof opts.text === "string" && opts.text.length) {
      setPlainText(root, opts.text);
    }

    accessibleLabel = (root.textContent || "").replace(/\s+/g, " ").trim();
    if (accessibleLabel) {
      root.setAttribute("aria-label", accessibleLabel);
    }

    const targets = splitIntoChars(root);
    if (!targets.length) return;

    if (reducedMotion) {
      gsap.set(targets, { x: 0, opacity: 1, clearProps: "transform" });
      root.dataset.revealed = "true";
      return;
    }

    gsap.set(targets, {
      opacity: opts.fromOpacity,
      x: opts.x,
      force3D: true,
    });

    const scrubValue =
      opts.scrub === false || opts.scrub === null
        ? false
        : opts.scrub === true
          ? 1
          : opts.scrub;

    const tweenVars = {
      x: 0,
      y: 0,
      opacity: 1,
      duration: opts.duration,
      ease: scrubValue ? opts.ease : opts.ease === "none" ? "power2.out" : opts.ease,
      delay: opts.delay,
      stagger: opts.stagger,
      overwrite: "auto",
      onComplete: () => {
        root.dataset.revealed = "true";
      },
    };

    if (scrubValue !== false) {
      tween = gsap.to(targets, {
        ...tweenVars,
        scrollTrigger: {
          trigger: root,
          start: opts.start,
          end: opts.end,
          scrub: scrubValue,
          invalidateOnRefresh: true,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    } else {
      tween = gsap.to(targets, {
        ...tweenVars,
        scrollTrigger: {
          trigger: root,
          start: opts.start,
          once: opts.once,
          toggleActions: opts.once
            ? "play none none none"
            : "play reverse play reverse",
          invalidateOnRefresh: true,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    }
  }

  build();

  let resizeTimer = 0;
  onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (destroyed) return;
      if (accessibleLabel) setPlainText(root, accessibleLabel);
      build();
      ScrollTrigger.refresh();
    }, 180);
  };
  window.addEventListener("resize", onResize);

  return {
    setOptions(next = {}) {
      Object.assign(opts, next);
      if (accessibleLabel && typeof opts.text !== "string") {
        setPlainText(root, accessibleLabel);
      }
      build();
      ScrollTrigger.refresh();
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      destroyed = true;
      window.clearTimeout(resizeTimer);
      if (onResize) window.removeEventListener("resize", onResize);
      teardownAnimation();
      if (accessibleLabel) setPlainText(root, accessibleLabel);
      root.removeAttribute("aria-label");
      delete root.dataset.revealed;
      delete root.dataset.reduced;
    },
  };
}

globalThis.createTextReveal02 = createTextReveal02;
