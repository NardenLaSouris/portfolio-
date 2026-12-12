/* Retour en haut de page + ouverture toujours en haut.
   - Le navigateur ne restaure plus l'ancienne position au rechargement.
   - Les liens du menu (#contact, #projets…) défilent sans laisser l'ancre dans l'URL,
     donc rouvrir ou recharger l'adresse ramène en haut de la page.
   - Une ancre venant d'une autre page du site (ex. « Me contacter » depuis ORION) reste suivie. */
(() => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const cleanUrl = () => history.replaceState(history.state, "", location.pathname + location.search);

  let internal = false;
  try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
  const target = location.hash && (() => {
    try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; }
  })();

  if (location.hash) cleanUrl();
  if (target && internal) {
    // Arrivée depuis une autre page du site : on va à la section demandée.
    window.addEventListener("load", () => target.scrollIntoView({ behavior: "instant", block: "start" }), { once: true });
  } else {
    toTop();
    window.addEventListener("load", toTop, { once: true });
    window.addEventListener("pageshow", (e) => e.persisted && toTop());
  }

  // Liens internes : défilement sans ancre dans l'URL (le lien d'évitement garde son comportement).
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("skip")) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ block: "start" });
    if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  });

  // Bouton flèche en bas à droite.
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "totop";
  btn.setAttribute("aria-label", "Revenir en haut de la page");
  btn.title = "Revenir en haut";
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  btn.addEventListener("click", () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    const skip = document.querySelector(".brand") || document.querySelector("a, button");
    if (skip) skip.focus({ preventScroll: true });
  });
  document.body.appendChild(btn);

  let ticking = false;
  const update = () => {
    ticking = false;
    btn.classList.toggle("is-visible", window.scrollY > Math.min(600, window.innerHeight * 0.8));
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
