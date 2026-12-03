// MGSS: independently load the shared search component.
import("/component/search/search.mjs").catch(error => console.warn("MGSS unavailable", error));
(function() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const navLinks = document.getElementById("nav-menu");
  const navToggle = document.getElementById("nav-toggle");

  // load saved theme or default to dark
  const saved = localStorage.getItem("theme-preference") || "dark";
  setTheme(saved);

  toggleBtn?.addEventListener("click", () => {
    const current = localStorage.getItem("theme-preference") || "dark";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
  });

  function setTheme(mode) {
    root.classList.remove("light", "dark");
    root.classList.add(mode);
    localStorage.setItem("theme-preference", mode);
    updateIcon(mode);
    toggleBtn?.setAttribute("aria-pressed", mode === "dark");
  }

  function updateIcon(mode) {
    if (toggleBtn) toggleBtn.textContent = mode === "light" ? "☀️" : "🌙";
  }

  // ------------------------------
  // MOBILE NAV + HAMBURGER ANIMATION
  // ------------------------------
  navToggle?.addEventListener("click", () => {
    navLinks?.classList.toggle("show");
    navToggle.classList.toggle("active");   // <-- ADDED
  });

  navToggle?.addEventListener("keypress", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      navLinks?.classList.toggle("show");
      navToggle.classList.toggle("active"); // <-- ADDED
    }
  });
})();


function titleCaseSlug(slug) {
  const specialNames = {
    "mgu": "MGU",
    "k-12": "K-12",
    "html": "HTML",
    "css": "CSS",
    "js": "JavaScript",
    "ai": "AI",
    "pdf": "PDF",
    "docx": "DOCX",
    "ode": "ODE",
    "pde": "PDE"
  };

  if (specialNames[slug]) return specialNames[slug];

  return slug
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

function buildBreadcrumbs() {
  const breadcrumb = document.getElementById("breadcrumb");
  if (!breadcrumb) return;

  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts.at(-1) === 'index.html') parts.pop();
  const ol = document.createElement('ol');
  function item(name, href) { const li=document.createElement('li'); if(href){const a=document.createElement('a');a.href=href;a.textContent=name;li.append(a);}else{li.textContent=name;li.setAttribute('aria-current','page');}ol.append(li); }
  item('Home', parts.length ? '/index.html' : null);
  let route='/';
  parts.forEach((part,i)=>{route+=part+'/';item(titleCaseSlug(part.replace(/\.html$/i,'')),i===parts.length-1?null:route+'index.html');});
  breadcrumb.replaceChildren(ol);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", buildBreadcrumbs);
} else {
  buildBreadcrumbs();
}
