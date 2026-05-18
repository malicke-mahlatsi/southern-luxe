const listings = [
  {
    name: "The Bungalow",
    category: "Eat",
    location: "Clifton, Cape Town",
    region: "Cape Town",
    rating: 4.8,
    price: "$$$$",
    status: "Open",
    type: "Fine Dining",
    description: "Refined coastal dining with Atlantic views and impeccable service.",
    tags: ["Seafood", "Wine List", "Ocean View"],
    image: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "La Residence",
    category: "Stay",
    location: "Franschhoek",
    region: "Franschhoek",
    rating: 4.9,
    price: "$$$$",
    status: "Open",
    type: "Boutique Hotel",
    description: "Historic charm meets modern luxury in the heart of wine country.",
    tags: ["5-Star", "Spa", "Vineyard Views"],
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Londolozi Founders Camp",
    category: "Safari",
    location: "Sabi Sand, Mpumalanga",
    region: "Kruger",
    rating: 4.9,
    price: "$$$$$",
    status: "Open",
    type: "Safari Lodge",
    description: "Iconic safari experience with world-class guides and conservation.",
    tags: ["All-Inclusive", "Big 5", "Conservation"],
    image: "https://images.unsplash.com/photo-1549366021-9f761d040a94?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Boulders Beach",
    category: "Visit",
    location: "Simon's Town, Cape Peninsula",
    region: "Cape Town",
    rating: 4.6,
    price: "$",
    status: "Open",
    type: "Attraction",
    description: "An iconic protected beach famous for its African penguin colony.",
    tags: ["Wildlife", "Beach", "Family Friendly"],
    image: "https://images.unsplash.com/photo-1580184488787-48e7a811ec0d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "FYN Restaurant",
    category: "Eat",
    location: "Cape Town City Centre",
    region: "Cape Town",
    rating: 4.8,
    price: "$$$$$",
    status: "Open",
    type: "Fine Dining",
    description: "Award-winning dining experience shaped by local ingredients.",
    tags: ["Innovative", "Tasting Menu", "Award Winning"],
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Delaire Graff Estate",
    category: "Wine",
    location: "Stellenbosch",
    region: "Franschhoek",
    rating: 4.7,
    price: "$$$",
    status: "Open",
    type: "Wine Estate",
    description: "Luxury wines, art, gardens, and breathtaking mountain views.",
    tags: ["Wine Tasting", "Fine Dining", "Luxury"],
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Table Mountain",
    category: "Visit",
    location: "City Bowl, Cape Town",
    region: "Cape Town",
    rating: 4.8,
    price: "$$",
    status: "Open",
    type: "Attraction",
    description: "The city's most unforgettable natural landmark and viewpoint.",
    tags: ["Hiking", "Cableway", "Viewpoint"],
    image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Umhlanga Oyster Box",
    category: "Stay",
    location: "Umhlanga, Durban",
    region: "Durban",
    rating: 4.8,
    price: "$$$$",
    status: "Open",
    type: "Luxury Hotel",
    description: "Timeless oceanfront hospitality on the KwaZulu-Natal coast.",
    tags: ["Oceanfront", "Spa", "Family Friendly"],
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Ellerman House Spa",
    category: "Wellness",
    location: "Bantry Bay, Cape Town",
    region: "Cape Town",
    rating: 4.7,
    price: "$$$$",
    status: "Closed",
    type: "Wellness",
    description: "A serene wellness escape with fine art, ocean air, and privacy.",
    tags: ["Spa", "Private", "Ocean Views"],
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=85",
  },
];

const state = {
  category: "All",
  query: "",
  location: "",
  price: "All",
  rating: 0,
  openOnly: false,
  carouselIndex: 0,
  carouselDirection: 1,
  saved: new Set(),
  savedPages: new Set(),
};

const categories = ["All", "Eat", "Stay", "Visit", "Safari", "Wine", "Wellness"];
const cardsGrid = document.querySelector("#cardsGrid");
const resultCount = document.querySelector("#resultCount");
const searchInput = document.querySelector("#searchInput");
const locationInput = document.querySelector("#locationInput");
const openOnly = document.querySelector("#openOnly");
const themeToggle = document.querySelector("#themeToggle");
const resultsButton = document.querySelector("#resultsButton");
const commandPalette = document.querySelector("#commandPalette");
const commandInput = document.querySelector("#commandInput");
const dockSearch = document.querySelector("#dockSearch");
const introScreen = document.querySelector("#introScreen");
const introEnter = document.querySelector("#introEnter");
const topbar = document.querySelector("#topbar");
const brandToggle = document.querySelector("#brandToggle");
const savePageButton = document.querySelector("#savePageButton");
const profileButton = document.querySelector(".profile-button");
const toast = document.querySelector("#toast");
const filterPanel = document.querySelector("#filterPanel");
const filterToggle = document.querySelector("#filterToggle");

const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"></use></svg>`;

function filteredListings() {
  return listings.filter((listing) => {
    const searchTarget = `${listing.name} ${listing.category} ${listing.location} ${listing.type} ${listing.tags.join(" ")}`.toLowerCase();
    const matchesQuery = searchTarget.includes(state.query.toLowerCase());
    const matchesLocation = !state.location || listing.region === state.location || listing.location.includes(state.location);
    const matchesCategory = state.category === "All" || listing.category === state.category;
    const matchesPrice = state.price === "All" || listing.price === state.price;
    const matchesRating = listing.rating >= Number(state.rating);
    const matchesOpen = !state.openOnly || listing.status === "Open";
    return matchesQuery && matchesLocation && matchesCategory && matchesPrice && matchesRating && matchesOpen;
  });
}

function wrapIndex(index, total) {
  if (!total) return 0;
  return ((index % total) + total) % total;
}

function carouselOffset(index, current, total) {
  let offset = index - current;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

function carouselClass(offset) {
  if (offset === 0) return "is-active";
  if (offset === -1) return "is-prev";
  if (offset === 1) return "is-next";
  if (offset === -2) return "is-prev-2";
  if (offset === 2) return "is-next-2";
  return offset < 0 ? "is-far-left" : "is-far-right";
}

function showcaseListings(places = filteredListings()) {
  if (!places.length) return [];
  if (places.length > 1) return places;
  return [places[0], ...listings.filter((listing) => listing.name !== places[0].name)];
}

function moveCarousel(direction, total = showcaseListings().length) {
  if (!total) return;
  state.carouselDirection = direction;
  state.carouselIndex = wrapIndex(state.carouselIndex + direction, total);
  renderCards();
}

function showcaseServices(place) {
  return place.tags.slice(0, 3);
}

function renderCards() {
  const places = filteredListings();
  const showcasePlaces = showcaseListings(places);
  resultCount.textContent = `${places.length} curated places`;
  resultsButton.textContent = `Show ${places.length} results`;

  if (!places.length) {
    cardsGrid.classList.remove("is-carousel");
    cardsGrid.innerHTML = `
      <div class="empty-state">
        <h3>No places match this view.</h3>
        <p>Adjust the filters or clear your search to discover more Southern Luxe recommendations.</p>
      </div>
    `;
    return;
  }

  state.carouselIndex = wrapIndex(state.carouselIndex, showcasePlaces.length);
  cardsGrid.classList.add("is-carousel");
  const galleryCards = showcasePlaces
    .map((place, index) => {
      const services = showcaseServices(place);
      const isActive = index === state.carouselIndex;
      return `
        <article
          class="place-card showcase-card single-showcase-card hover-expand-card ${isActive ? "is-active" : "is-collapsed"}"
          data-slide="${index}"
          tabindex="0"
          role="button"
          aria-current="${isActive ? "true" : "false"}"
          aria-label="${isActive ? "Current recommendation" : "Preview recommendation"} ${index + 1}: ${place.name}"
        >
          <div class="place-media" style="--image: url('${place.image}')">
            <div class="showcase-media-top">
              <span class="showcase-tagline">${place.status}. ${place.location}.</span>
              <button class="save-card ${state.saved.has(place.name) ? "is-saved" : ""}" data-save="${place.name}" aria-label="Save ${place.name}">
                ${icon("icon-bookmark")}<span>${state.saved.has(place.name) ? "Saved" : "Save"}</span>
              </button>
            </div>
            <div class="collapsed-preview" aria-hidden="true">
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${place.name}</strong>
              <em>${place.category}</em>
            </div>
          </div>
          <div class="place-body">
            <span class="showcase-kicker">${place.type}</span>
            <h3>${place.name}</h3>
            <p>${place.description}</p>
            <button class="showcase-cta" type="button" data-view="${place.name}">View experience</button>
          </div>
          <div class="showcase-footer">
            <span>Southern Luxe</span>
            <div class="tags">${services.map((tag) => `<span>${tag}</span>`).join("")}</div>
          </div>
          <span class="badge">SA Select</span>
          <span class="rating">${place.rating.toFixed(1)}</span>
        </article>
      `;
    })
    .join("");

  cardsGrid.innerHTML = `
    <div class="clip-carousel-shell single-showcase-shell hover-expand-shell" aria-label="Southern Luxe recommendations carousel" aria-live="polite">
      <div class="single-showcase-stage hover-expand-gallery" data-direction="${state.carouselDirection > 0 ? "next" : "prev"}">
        ${galleryCards}
      </div>
      <div class="clip-carousel-controls carousel-navigator" aria-label="Carousel controls">
        <button class="clip-carousel-nav is-prev" type="button" data-carousel="prev" aria-label="Previous recommendation">
          ${icon("icon-arrow")}
        </button>
        <div class="clip-carousel-dots" aria-label="Choose recommendation">
          ${showcasePlaces
            .map(
              (_, index) => `
            <button
              type="button"
              class="${index === state.carouselIndex ? "is-active" : ""}"
              data-carousel-dot="${index}"
              aria-label="Go to recommendation ${index + 1}"
              aria-current="${index === state.carouselIndex ? "true" : "false"}"
            ></button>
          `
            )
            .join("")}
        </div>
        <button class="clip-carousel-nav is-next" type="button" data-carousel="next" aria-label="Next recommendation">
          ${icon("icon-arrow")}
        </button>
      </div>
    </div>
  `;

  wireSpotlightCards();
  revealAnimatedItems();
}

function setThemeButton() {
  const isDark = document.body.classList.contains("dark");
  themeToggle.classList.toggle("is-dark", isDark);
  themeToggle.classList.toggle("is-light", !isDark);
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
}

function updateSavePageButton() {
  const isSaved = state.savedPages.has(state.category);
  savePageButton.classList.toggle("is-saved", isSaved);
  savePageButton.setAttribute("aria-label", `${isSaved ? "Unsave" : "Save"} ${state.category} page`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function setNavExpanded(expanded, options = {}) {
  const { locked = false } = options;
  topbar.classList.toggle("is-collapsed", !expanded);
  topbar.classList.toggle("is-expanded", expanded);
  document.body.classList.toggle("nav-expanded", expanded);
  brandToggle.setAttribute("aria-expanded", String(expanded));
  if (locked) {
    topbar.dataset.locked = expanded ? "true" : "false";
  }
}

function revealAnimatedItems() {
  const targets = document.querySelectorAll(".collection-card, .place-card");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  targets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index * 45, 360)}ms`;
    observer.observe(target);
  });
}

function wireSpotlightCards() {
  document.querySelectorAll(".place-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

function openCommandPalette() {
  commandPalette.classList.add("is-open");
  commandPalette.setAttribute("aria-hidden", "false");
  commandInput.focus();
}

function closeCommandPalette() {
  commandPalette.classList.remove("is-open");
  commandPalette.setAttribute("aria-hidden", "true");
  commandInput.value = "";
}

function setFilterSheet(open) {
  document.body.classList.toggle("filters-open", open);
  filterToggle?.setAttribute("aria-expanded", String(open));
}

function enterSite() {
  if (!document.body.classList.contains("intro-active")) return;
  document.body.classList.add("intro-exiting");

  window.setTimeout(() => {
    document.body.classList.remove("intro-active", "intro-exiting");
    introScreen.setAttribute("aria-hidden", "true");
    window.scrollTo(0, 0);
  }, 780);
}

function routeForCategory(category) {
  return `#${category.toLowerCase()}`;
}

function categoryFromHash() {
  const normalized = window.location.hash.replace("#", "").toLowerCase();
  return categories.find((category) => category.toLowerCase() === normalized) || "All";
}

function setCategory(category, options = {}) {
  state.category = category;
  const { pushRoute = true, scrollToListings = false, announce = false } = options;

  document.querySelectorAll("[data-category]").forEach((item) => {
    const isActive = item.dataset.category === category;
    item.classList.toggle("is-active", isActive);
    if (item.classList.contains("nav-link")) {
      if (isActive) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    }
  });

  if (pushRoute && window.location.hash !== routeForCategory(category)) {
    window.history.pushState({ category }, "", routeForCategory(category));
  }

  renderCards();
  updateSavePageButton();

  if (scrollToListings) {
    document.querySelector(".listing-zone").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (announce) {
    showToast(`${category} page loaded`);
  }
}

brandToggle.addEventListener("mouseenter", () => {
  setNavExpanded(true);
});

topbar.addEventListener("mouseleave", () => {
  if (topbar.dataset.locked !== "true") setNavExpanded(false);
});

brandToggle.addEventListener("focus", () => {
  setNavExpanded(true);
});

brandToggle.addEventListener("click", (event) => {
  event.preventDefault();
  setNavExpanded(true, { locked: true });
  showToast("Southern Luxe menu expanded");
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setNavExpanded(true, { locked: true });
    setCategory(link.dataset.category, { scrollToListings: true, announce: true });
  });
});

document.querySelectorAll(".floating-dock [data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    setCategory(button.dataset.category, { scrollToListings: true, announce: true });
  });
});

document.querySelectorAll("#priceFilter button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#priceFilter button").forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    state.price = button.dataset.price;
    renderCards();
  });
});

document.querySelectorAll("#ratingFilter button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#ratingFilter button").forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    state.rating = Number(button.dataset.rating);
    renderCards();
  });
});

document.querySelectorAll(".toolbar-actions .chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".toolbar-actions .chip").forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    showToast(`${button.textContent.trim()} collection selected`);
  });
});

document.querySelectorAll(".toolbar-actions .view-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".toolbar-actions .view-toggle").forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    showToast(`${button.textContent.trim()} view activated`);
  });
});

document.querySelectorAll(".check-list input").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    document.querySelectorAll(".check-list input").forEach((item) => {
      if (item !== checkbox) item.checked = false;
    });
    state.location = checkbox.checked ? checkbox.value : "";
    renderCards();
  });
});

cardsGrid.addEventListener("click", (event) => {
  const carouselButton = event.target.closest("[data-carousel]");
  const carouselDot = event.target.closest("[data-carousel-dot]");
  const button = event.target.closest("[data-save]");
  const viewButton = event.target.closest("[data-view]");

  if (carouselButton) {
    moveCarousel(carouselButton.dataset.carousel === "next" ? 1 : -1);
    return;
  }

  if (carouselDot) {
    const nextIndex = Number(carouselDot.dataset.carouselDot);
    state.carouselDirection = nextIndex >= state.carouselIndex ? 1 : -1;
    state.carouselIndex = nextIndex;
    renderCards();
    return;
  }

  if (viewButton) {
    showToast(`${viewButton.dataset.view} guide opening soon`);
    return;
  }

  if (!button) return;
  const name = button.dataset.save;
  if (state.saved.has(name)) {
    state.saved.delete(name);
    showToast(`${name} removed from saved places`);
  } else {
    state.saved.add(name);
    showToast(`${name} saved to your trip board`);
  }
  renderCards();
});

cardsGrid.addEventListener("click", (event) => {
  const slide = event.target.closest("[data-slide]");
  if (!slide || slide.classList.contains("is-active")) return;
  state.carouselIndex = Number(slide.dataset.slide);
  renderCards();
});

cardsGrid.addEventListener("pointerover", (event) => {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const slide = event.target.closest("[data-slide]");
  if (!slide || slide.classList.contains("is-active")) return;
  if (slide.contains(event.relatedTarget)) return;
  state.carouselDirection = Number(slide.dataset.slide) >= state.carouselIndex ? 1 : -1;
  state.carouselIndex = Number(slide.dataset.slide);
  renderCards();
});

cardsGrid.addEventListener("keydown", (event) => {
  if (!["Enter", " "].includes(event.key)) return;
  const slide = event.target.closest("[data-slide]");
  if (!slide) return;
  event.preventDefault();
  state.carouselDirection = Number(slide.dataset.slide) >= state.carouselIndex ? 1 : -1;
  state.carouselIndex = Number(slide.dataset.slide);
  renderCards();
});

let carouselPaused = false;
cardsGrid.addEventListener("mouseenter", () => {
  carouselPaused = true;
});

cardsGrid.addEventListener("mouseleave", () => {
  carouselPaused = false;
});

window.setInterval(() => {
  if (carouselPaused || document.body.classList.contains("intro-active")) return;
  if (cardsGrid.querySelector(".hover-expand-gallery")) return;
  moveCarousel(1);
}, 3600);

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderCards();
});

locationInput.addEventListener("input", (event) => {
  state.location = event.target.value;
  renderCards();
});

openOnly.addEventListener("change", (event) => {
  state.openOnly = event.target.checked;
  renderCards();
});

document.querySelector("#clearFilters").addEventListener("click", () => {
  state.query = "";
  state.location = "";
  state.price = "All";
  state.rating = 0;
  state.openOnly = false;
  searchInput.value = "";
  locationInput.value = "";
  openOnly.checked = false;
  document.querySelectorAll(".check-list input").forEach((item) => (item.checked = false));
  document.querySelectorAll("#priceFilter button, #ratingFilter button").forEach((item) => item.classList.remove("is-active"));
  document.querySelector('#priceFilter button[data-price="All"]').classList.add("is-active");
  document.querySelector('#ratingFilter button[data-rating="0"]').classList.add("is-active");
  renderCards();
});

filterToggle?.addEventListener("click", () => {
  setFilterSheet(!document.body.classList.contains("filters-open"));
});

filterPanel?.addEventListener("click", (event) => {
  if (event.target === resultsButton && window.matchMedia("(max-width: 920px)").matches) {
    setFilterSheet(false);
  }
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  setThemeButton();
  showToast(`${document.body.classList.contains("dark") ? "Night" : "Sunset"} mode active`);
});

savePageButton.addEventListener("click", () => {
  if (state.savedPages.has(state.category)) {
    state.savedPages.delete(state.category);
    showToast(`${state.category} page removed from saved pages`);
  } else {
    state.savedPages.add(state.category);
    showToast(`${state.category} page saved`);
  }
  updateSavePageButton();
});

profileButton.addEventListener("click", () => {
  showToast("Demo profile panel ready for the next build phase");
});

document.querySelectorAll(".ad-card button, .sponsored-wide a, .text-link").forEach((action) => {
  action.addEventListener("click", (event) => {
    event.preventDefault();
    showToast(`${action.textContent.trim()} opened in demo mode`);
  });
});

document.addEventListener("keydown", (event) => {
  if (document.body.classList.contains("intro-active") && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    enterSite();
    return;
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openCommandPalette();
  }

  if (event.key === "Escape") {
    closeCommandPalette();
    setFilterSheet(false);
  }
});

searchInput.addEventListener("focus", () => {
  searchInput.closest(".search-wrap").classList.add("is-focused");
});

searchInput.addEventListener("blur", () => {
  searchInput.closest(".search-wrap").classList.remove("is-focused");
});

dockSearch.addEventListener("click", openCommandPalette);

commandPalette.addEventListener("click", (event) => {
  if (event.target === commandPalette) closeCommandPalette();
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    const command = button.dataset.command;
    if (["Safari", "Wine", "Wellness"].includes(command)) {
      setCategory(command, { scrollToListings: true, announce: true });
    } else {
      state.query = command;
      searchInput.value = command;
      renderCards();
      showToast(`Searching ${command}`);
    }
    closeCommandPalette();
    document.querySelector(".listing-zone").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

commandInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  searchInput.value = event.target.value;
  renderCards();
});

introEnter.addEventListener("click", enterSite);

window.addEventListener("popstate", () => {
  setCategory(categoryFromHash(), { pushRoute: false });
});

window.addEventListener("load", () => {
  window.setTimeout(() => document.body.classList.remove("is-loading"), 450);
});

window.setTimeout(() => document.body.classList.remove("is-loading"), 1200);

setThemeButton();
setCategory(categoryFromHash(), { pushRoute: false });
updateSavePageButton();
setNavExpanded(true, { locked: true });
