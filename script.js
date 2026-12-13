const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const gallery = $("#gallery");
const searchInput = $("#searchInput");
const resultCount = $("#resultCount");
const emptyState = $("#emptyState");
const filterButtons = $$(".filter-tab");
const sortSelect = $("#sortSelect");
const favoritesToggle = $("#favoritesToggle");
const favoriteCount = $("#favoriteCount");
const lightbox = $("#lightbox");
const lightboxImg = $("#lightboxImg");
const imageLoading = $("#imageLoading");
const themeBtn = $("#themeBtn");
const themeIcon = $(".theme-icon");

const artworkData = [
  { id: 1, src: "images/IMG_7831.png", alt: "Fanart 1", title: "Fanart 1", artist: "Tiw", category: "oc" },
  { id: 2, src: "images/781_20260928202203.png", alt: "Fanart 2", title: "Fanart 2", artist: "Tiw", category: "oc" },
  { id: 3, src: "images/771_20260923165732.png", alt: "Fanart 3", title: "Fanart 3", artist: "Tiw", category: "oc" },
  { id: 4, src: "images/IMG_20260918_173716.jpg", alt: "Fanart 4", title: "Fanart 4", artist: "Tiw", category: "oc" },
  { id: 5, src: "images/785_20260929141943.png", alt: "Fanart 5", title: "Fanart 5", artist: "Tiw", category: "oc" },
  { id: 6, src: "images/1000061300.png", alt: "Fanart 6", title: "Fanart 6", artist: "Tiw", category: "oc" },
  { id: 7, src: "images/788_20260930085435.png", alt: "Fanart 7", title: "Fanart 7", artist: "Tiw", category: "oc" },
  { id: 8, src: "images/809_20261002185435.png", alt: "Fanart 8", title: "Fanart 8", artist: "Tiw", category: "oc" }
];

const FAVORITES_KEY = "fanart-archive-favorites";
const THEME_KEY = "fanart-archive-theme";
let activeFilter = "all";
let searchQuery = "";
let showFavorites = false;
let favorites = readFavorites();
let visibleArtworks = [];
let currentLightboxIndex = 0;
let touchStartX = 0;

function readFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  updateFavoriteCount();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function getVisibleArtworks() {
  const query = searchQuery.trim().toLowerCase();
  let items = artworkData.filter((art) => {
    const matchesFilter = activeFilter === "all" || art.category === activeFilter;
    const matchesSearch = !query || [art.title, art.artist, art.category].some((value) => value.toLowerCase().includes(query));
    const matchesFavorites = !showFavorites || favorites.has(art.id);
    return matchesFilter && matchesSearch && matchesFavorites;
  });

  if (sortSelect.value === "oldest") items.sort((a, b) => a.id - b.id);
  else if (sortSelect.value === "title") items.sort((a, b) => a.title.localeCompare(b.title));
  else items.sort((a, b) => b.id - a.id);
  return items;
}

function updateFavoriteCount() {
  favoriteCount.textContent = favorites.size;
  favoritesToggle.setAttribute("aria-pressed", String(showFavorites));
  favoritesToggle.classList.toggle("selected", showFavorites);
  favoritesToggle.querySelector("span").textContent = showFavorites ? "♥" : "♡";
}

function renderGallery() {
  visibleArtworks = getVisibleArtworks();
  resultCount.textContent = visibleArtworks.length;
  gallery.innerHTML = "";
  emptyState.classList.toggle("hidden", visibleArtworks.length !== 0);

  gallery.innerHTML = visibleArtworks.map((art, index) => `
    <article class="gallery-card" style="--card-index:${index}">
      <button class="artwork-open" type="button" data-id="${art.id}" aria-label="Open ${escapeHTML(art.title)}">
        <img src="${escapeHTML(art.src)}" alt="${escapeHTML(art.alt)}" loading="lazy" decoding="async">
        <span class="card-shade"></span>
        <span class="card-meta"><span class="card-title">${escapeHTML(art.title)}</span><span class="card-artist">by ${escapeHTML(art.artist)}</span></span>
      </button>
      <button class="favorite-button ${favorites.has(art.id) ? "is-favorite" : ""}" type="button" data-favorite="${art.id}" aria-label="${favorites.has(art.id) ? "Remove from" : "Add to"} favorites" aria-pressed="${favorites.has(art.id)}">${favorites.has(art.id) ? "♥" : "♡"}</button>
      <span class="card-index">NO. ${String(art.id).padStart(2, "0")}</span>
    </article>
  `).join("");

  gallery.querySelectorAll(".artwork-open").forEach((button) => {
    button.addEventListener("click", () => {
      const index = visibleArtworks.findIndex((art) => art.id === Number(button.dataset.id));
      if (index >= 0) openLightbox(index);
    });
  });

  gallery.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.favorite);
      favorites.has(id) ? favorites.delete(id) : favorites.add(id);
      saveFavorites();
      renderGallery();
    });
  });
}

function openLightbox(index) {
  const art = visibleArtworks[index];
  if (!art) return;
  currentLightboxIndex = index;
  lightboxImg.classList.remove("loaded");
  imageLoading.classList.remove("hidden");
  lightboxImg.onload = () => {
    imageLoading.classList.add("hidden");
    lightboxImg.classList.add("loaded");
  };
  lightboxImg.onerror = () => imageLoading.classList.add("hidden");
  lightboxImg.src = art.src;
  lightboxImg.alt = art.alt;
  $("#lightboxTitle").textContent = art.title;
  $("#lightboxArtist").textContent = `by ${art.artist}`;
  $("#lightboxCategory").textContent = art.category.toUpperCase();
  $("#lightboxCounter").textContent = `${String(index + 1).padStart(2, "0")} / ${String(visibleArtworks.length).padStart(2, "0")}`;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("viewer-open");
  $("#lightboxClose").focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("viewer-open");
  lightboxImg.src = "";
}

function changeLightbox(direction) {
  if (!visibleArtworks.length) return;
  currentLightboxIndex = (currentLightboxIndex + direction + visibleArtworks.length) % visibleArtworks.length;
  openLightbox(currentLightboxIndex);
}

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderGallery();
});
filterButtons.forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach((item) => {
    const active = item === button;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  renderGallery();
}));
sortSelect.addEventListener("change", renderGallery);
favoritesToggle.addEventListener("click", () => {
  showFavorites = !showFavorites;
  updateFavoriteCount();
  renderGallery();
});
$("#resetFilters").addEventListener("click", () => {
  activeFilter = "all";
  searchQuery = "";
  showFavorites = false;
  searchInput.value = "";
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  updateFavoriteCount();
  renderGallery();
});

$("#lightboxClose").addEventListener("click", closeLightbox);
$("#lightboxBackdrop").addEventListener("click", closeLightbox);
$("#navPrev").addEventListener("click", () => changeLightbox(-1));
$("#navNext").addEventListener("click", () => changeLightbox(1));
lightbox.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 50) changeLightbox(distance > 0 ? -1 : 1);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) && !lightbox.classList.contains("open")) {
    event.preventDefault();
    searchInput.focus();
  }
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") changeLightbox(-1);
  if (event.key === "ArrowRight") changeLightbox(1);
});

function applyTheme(theme) {
  document.body.classList.toggle("light-mode", theme === "light");
  themeIcon.textContent = theme === "light" ? "☀" : "☾";
  themeBtn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
}
themeBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("light-mode") ? "dark" : "light";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
$("#year").textContent = new Date().getFullYear();
updateFavoriteCount();
renderGallery();
