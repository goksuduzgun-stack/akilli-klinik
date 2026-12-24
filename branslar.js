"use strict";

const slides = [...document.querySelectorAll(".slide")];
const links = [...document.querySelectorAll(".pin, .copy nav a")];
const outlines = document.querySelectorAll("[data-region]");
const next = document.querySelector(".next");
let active = -1;

function renderRegion() {
  const distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const index = Math.max(0, Math.min(slides.length - 1, Math.round(scrollY / distance * (slides.length - 1))));
  if (index === active) return;
  active = index;
  const id = slides[index].id;
  slides.forEach((slide, number) => {
    slide.classList.toggle("active", number === index);
    slide.inert = number !== index;
  });
  outlines.forEach((outline) => outline.classList.toggle("active", outline.dataset.region === id));
  links.forEach((link) => {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  next.href = "#" + slides[(index + 1) % slides.length].id;
  next.textContent = index === slides.length - 1 ? "Başa dön ↑" : "Sonraki bölge ↓";
}

function goToRegion(hash, instant = false) {
  const index = slides.findIndex((slide) => "#" + slide.id === hash);
  if (index < 0) return;
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({top: distance * index / (slides.length - 1), behavior: instant ? "instant" : "auto"});
}

for (const link of [...links, next]) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    history.replaceState(null, "", link.hash);
    goToRegion(link.hash);
  });
}
window.addEventListener("scroll", renderRegion, {passive:true});
window.addEventListener("resize", renderRegion);
window.addEventListener("hashchange", () => goToRegion(location.hash));
goToRegion(location.hash, true);
renderRegion();
