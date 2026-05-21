const service = window.SouthernLuxeService;
const auth = window.SouthernLuxeAuth;
const categoryMeta = service.meta;
const experiences = service.all;
const categories = ["all", "eat", "stay", "visit", "safari", "wine", "wellness"];
const fallbackSponsorSlots = [
  {
    id: "fallback-spotlight",
    placement: "home.hero",
    label: "Partner Placement",
    title: "Reserve a Southern Luxe spotlight",
    description: "Cinematic placement for hotels, estates, lodges, restaurants, and wellness partners ready to reach high-value travellers.",
    ctaText: "Request media kit",
    ctaUrl: "/profile?tab=account",
    metric: "01",
    active: true,
  },
  {
    id: "fallback-campaign",
    placement: "category.native",
    label: "Concierge Campaign",
    title: "Launch a seasonal feature",
    description: "Editorial campaign space for openings, signature menus, estate weekends, spa rituals, and destination-led offers.",
    ctaText: "Plan campaign",
    ctaUrl: "/profile?tab=account",
    metric: "02",
    active: true,
  },
  {
    id: "fallback-context",
    placement: "detail.sidebar",
    label: "Verified Partner",
    title: "Promote with context",
    description: "Native sponsor cards sit beside relevant recommendations so client marketing feels useful, elegant, and premium.",
    ctaText: "Become a partner",
    ctaUrl: "/profile?tab=account",
    metric: "03",
    active: true,
  },
];
const sponsorSlots = (window.SL_SPONSORED_PLACEMENTS || fallbackSponsorSlots).filter((slot) => slot.active !== false);

const dom = {
  main: document.querySelector("main"),
  introScreen: document.querySelector("#introScreen"),
  introEnter: document.querySelector("#introEnter"),
  topbar: document.querySelector("#topbar"),
  brandToggle: document.querySelector("#brandToggle"),
  searchInput: document.querySelector("#searchInput"),
  themeToggle: document.querySelector("#themeToggle"),
  savePageButton: document.querySelector("#savePageButton"),
  profileButton: document.querySelector(".profile-button"),
  dockSearch: document.querySelector("#dockSearch"),
  commandPalette: document.querySelector("#commandPalette"),
  commandInput: document.querySelector("#commandInput"),
  toast: document.querySelector("#toast"),
};

const homeTemplate = dom.main.innerHTML;

const state = {
  route: { name: "home", category: "all" },
  category: "all",
  query: "",
  filters: {
    province: "",
    region: "",
    priceTier: "all",
    rating: 0,
    openOnly: false,
    feature: "",
  },
  carouselIndex: 0,
  carouselDirection: 1,
  profileTab: "overview",
  saved: service.getSavedIds(),
};

const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"></use></svg>`;
const titleCase = (value) => (value === "all" ? "All" : categoryMeta[value]?.title || value);
const routeForCategory = (category) => (category === "all" ? "/" : `/${category}`);
const detailRoute = (experience) => `/experience/${experience.slug}`;

function slugFromCategoryName(name) {
  const normalized = String(name || "").toLowerCase();
  return categories.find((category) => category === normalized || categoryMeta[category]?.title.toLowerCase() === normalized) || "all";
}

function parseRoute() {
  const hash = window.location.hash.replace("#", "").split("?")[0].toLowerCase();
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const segments = path.split("/").filter(Boolean);
  const params = new URLSearchParams(window.location.search);

  if (hash && categories.includes(hash)) return { name: "home", category: hash };
  if (hash === "saved") return { name: "saved" };
  if (hash.startsWith("experience/")) return { name: "detail", slug: hash.split("/")[1] };
  if (path === "/" || path === "/index.html") return { name: "home", category: "all" };
  if (segments[0] === "experience" && segments[1]) return { name: "detail", slug: segments[1] };
  if (segments[0] === "saved" || (segments[0] === "profile" && segments[1] === "saved")) return { name: "saved" };
  if (segments[0] === "profile") return { name: "profile", tab: params.get("tab") || "overview" };
  if (segments[0] === "login") return { name: "auth", mode: "login" };
  if (segments[0] === "register") return { name: "auth", mode: "register" };
  if (segments[0] === "search") return { name: "category", category: "all", query: params.get("q") || state.query };
  if (segments[0] === "experiences" && categories.includes(segments[1])) return { name: "category", category: segments[1] };
  if (categories.includes(segments[0])) return { name: "category", category: segments[0] };
  return { name: "home", category: "all" };
}

function navigate(path, options = {}) {
  const { replace = false } = options;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (path !== current) {
    window.history[replace ? "replaceState" : "pushState"]({}, "", path);
  }
  renderRoute();
}

function resetFilters(partial = {}) {
  state.filters = {
    province: "",
    region: "",
    priceTier: "all",
    rating: 0,
    openOnly: false,
    feature: "",
    ...partial,
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setThemeButton() {
  const isDark = document.body.classList.contains("dark");
  dom.themeToggle.classList.toggle("is-dark", isDark);
  dom.themeToggle.classList.toggle("is-light", !isDark);
  dom.themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => dom.toast.classList.remove("is-visible"), 2200);
}

function setNavExpanded(expanded, options = {}) {
  dom.topbar.classList.toggle("is-collapsed", !expanded);
  dom.topbar.classList.toggle("is-expanded", expanded);
  document.body.classList.toggle("nav-expanded", expanded);
  dom.brandToggle.setAttribute("aria-expanded", String(expanded));
  if (options.locked) dom.topbar.dataset.locked = expanded ? "true" : "false";
}

function enterSite() {
  if (typeof window.southernLuxeEnter === "function") {
    window.southernLuxeEnter();
    return;
  }
  document.body.classList.remove("intro-active", "intro-exiting");
  dom.introScreen.setAttribute("aria-hidden", "true");
  window.scrollTo(0, 0);
}

function updateNavigation() {
  const user = auth?.currentUser?.();
  const activeCategory =
    state.route.name === "detail"
      ? service.bySlug(state.route.slug)?.category
      : ["home", "category"].includes(state.route.name)
        ? state.category
        : "";
  document.querySelectorAll("[data-category]").forEach((item) => {
    const category = slugFromCategoryName(item.dataset.category);
    const isActive = Boolean(activeCategory) && category === activeCategory;
    item.classList.toggle("is-active", isActive);
    if (item.classList.contains("nav-link")) {
      if (isActive) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
      item.setAttribute("href", routeForCategory(category));
    }
  });
  dom.searchInput.value = state.query;
  dom.savePageButton.classList.toggle("is-saved", state.route.name === "saved");
  dom.savePageButton.setAttribute("aria-label", state.route.name === "saved" ? "Saved collections open" : "Open saved collections");
  dom.profileButton.textContent = user?.initials || "M";
  dom.profileButton.classList.toggle("is-signed-in", Boolean(user));
  dom.profileButton.setAttribute("aria-label", user ? `Open ${user.name}'s Southern Luxe profile` : "Sign in or create profile");
}

function saveToggle(id) {
  if (state.saved.has(id)) {
    state.saved.delete(id);
    showToast("Removed from Saved Collections");
  } else {
    state.saved.add(id);
    showToast("Saved to your Southern Luxe collections");
  }
  service.saveSavedIds(state.saved);
  renderRoute({ preserveScroll: true });
}

function getFiltered(category = state.category) {
  return service.filterExperiences({
    category,
    query: state.query,
    ...state.filters,
  });
}

function renderPills(items, className = "badge-pills") {
  return `<div class="${className}">${items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`;
}

function currentOpeningHours(experience) {
  const hours = Array.isArray(experience.openingHours) ? experience.openingHours : [];
  if (!hours.length || typeof hours[0] === "string") return null;
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: experience.timezone || "Africa/Johannesburg" }).format(new Date());
  return hours.find((item) => {
    const label = item.day.toLowerCase();
    if (label.includes(day.toLowerCase())) return true;
    if (label.includes("monday to thursday")) return ["Monday", "Tuesday", "Wednesday", "Thursday"].includes(day);
    if (label.includes("friday to saturday")) return ["Friday", "Saturday"].includes(day);
    return false;
  });
}

function statusMeta(experience) {
  const status = String(experience.openingStatus || "open").toLowerCase();
  if (status === "closed") return { className: "closed", label: "Closed" };
  if (status === "appointment" || status === "by appointment") return { className: "appointment", label: "By appointment" };
  if (status === "seasonal") return { className: "seasonal", label: "Seasonal" };
  const today = currentOpeningHours(experience);
  return { className: "open", label: today?.close ? `Open until ${today.close}` : "Open now" };
}

function renderStatusPill(experience, extraClass = "") {
  const meta = statusMeta(experience);
  return `<span class="status-pill is-${meta.className} ${extraClass}" aria-label="Experience status: ${escapeHtml(meta.label)}"><span class="status-dot"></span>${escapeHtml(meta.label)}</span>`;
}

function statsFor(category = "all", source = experiences) {
  const items = category === "all" ? source : source.filter((item) => item.category === category);
  const safeItems = items.length ? items : source;
  const averageRating = safeItems.reduce((sum, item) => sum + item.rating, 0) / safeItems.length;
  const openCount = safeItems.filter((item) => statusMeta(item).className === "open").length;
  const reviewSignals = safeItems.reduce((sum, item) => sum + Number(item.reviewCount || 0), 0);
  const regions = new Set(safeItems.map((item) => item.region).filter(Boolean));
  return {
    total: safeItems.length,
    averageScore: (averageRating * 2).toFixed(1),
    openCount,
    reviewSignals,
    regions: regions.size,
  };
}

function renderLiveStats(category = "all", className = "") {
  const stats = statsFor(category);
  const label = category === "all" ? "Southern Luxe live signals" : `${titleCase(category)} live signals`;
  return `
    <section class="live-stats-panel glass-panel ${className}" aria-label="${escapeHtml(label)}">
      <div class="live-stats-intro">
        <span class="eyebrow">Live-ready intelligence</span>
        <h2>${escapeHtml(label)}</h2>
        <p>Current figures are powered by curated seed data and structured so review, availability, and partner performance feeds can plug in cleanly.</p>
      </div>
      <dl class="live-stat-grid">
        <div><dt>Curated places</dt><dd>${renderRollInText(String(stats.total), "roll-in-text stat-number")}</dd></div>
        <div><dt>Luxe score</dt><dd>${renderRollInText(stats.averageScore, "roll-in-text stat-number")}</dd></div>
        <div><dt>Open now</dt><dd>${renderRollInText(String(stats.openCount), "roll-in-text stat-number")}</dd></div>
        <div><dt>Review signals</dt><dd>${renderRollInText(stats.reviewSignals.toLocaleString(), "roll-in-text stat-number")}</dd></div>
      </dl>
    </section>
  `;
}

function renderSponsorSlot(slot = sponsorSlots[0], extraClass = "") {
  const body = slot.description || slot.body || "";
  const cta = slot.ctaText || slot.cta || "Learn more";
  const url = slot.ctaUrl || "/profile?tab=account";
  return `
    <article class="ad-card sl-ad-slot ${extraClass}" data-ad-slot="${escapeHtml(slot.id || "sponsor")}" data-ad-placement="${escapeHtml(slot.placement || "native")}">
      <span>${escapeHtml(slot.label)}</span>
      <i aria-hidden="true">${escapeHtml(slot.metric)}</i>
      <h3>${escapeHtml(slot.title)}</h3>
      <p>${escapeHtml(body)}</p>
      <button type="button" data-ad-click="${escapeHtml(slot.id || "sponsor")}" data-route="${escapeHtml(url)}">${escapeHtml(cta)} ${icon("icon-arrow")}</button>
    </article>
  `;
}

function renderSponsorSuite(context = "home") {
  const slots = context === "detail" ? sponsorSlots.slice(1, 3) : sponsorSlots;
  return `
    <section class="sponsor-suite commerce-panel" aria-label="Southern Luxe partner marketing opportunities">
      ${slots.map((slot, index) => renderSponsorSlot(slot, `is-slot-${index + 1}`)).join("")}
    </section>
  `;
}

function recordAdEvent(id, type = "impression") {
  try {
    const key = "southern-luxe-ad-events";
    const events = JSON.parse(window.localStorage.getItem(key) || "[]");
    events.push({ id, type, at: new Date().toISOString(), route: window.location.pathname });
    window.localStorage.setItem(key, JSON.stringify(events.slice(-200)));
  } catch {
    // Tracking is intentionally non-blocking.
  }
}

function formatOpeningHours(experience) {
  const hours = Array.isArray(experience.openingHours) ? experience.openingHours : [];
  if (!hours.length) return "Hours prepared for concierge confirmation.";
  return hours
    .map((item) => (typeof item === "string" ? escapeHtml(item) : `${escapeHtml(item.day)}: ${escapeHtml(item.open)} - ${escapeHtml(item.close)}`))
    .join("<br>");
}

function renderScoreBars(experience) {
  const labels = {
    service: "Service",
    setting: "Setting",
    design: "Design",
    value: "Value",
    experience: "Experience",
    food: "Food",
    wellness: "Wellness",
    conservation: "Conservation",
  };
  const breakdown = experience.scoreBreakdown || {};
  const ordered = ["service", "setting", "design", "food", "experience", "wellness", "conservation", "value"].filter((key) => breakdown[key]);
  return `
    <div class="score-bars" aria-label="Southern Luxe score breakdown">
      ${ordered
        .map((key, index) => {
          const score = Math.max(0, Math.min(100, Number(breakdown[key]) || 0));
          return `
            <div class="score-row" style="--score: ${score}%; --delay: ${index * 80}ms">
              <div><span>${labels[key]}</span><strong>${renderRollInText((score / 10).toFixed(1), "roll-in-text score-row-value")}</strong></div>
              <i><b></b></i>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderRollInText(text, className = "roll-in-text") {
  return `<span class="${className}" aria-label="${escapeHtml(text)}">${String(text)
    .split("")
    .map((character, index) => `<span aria-hidden="true" style="--roll-delay: ${index * 42}ms">${character === " " ? "&nbsp;" : escapeHtml(character)}</span>`)
    .join("")}</span>`;
}

function renderSaveButton(experience, extraClass = "") {
  const saved = state.saved.has(experience.id);
  return `
    <button class="save-card platform-save ${extraClass} ${saved ? "is-saved" : ""}" data-save-id="${experience.id}" aria-label="${saved ? "Unsave" : "Save"} ${escapeHtml(experience.name)}">
      ${icon("icon-bookmark")}<span>${saved ? "Saved" : "Save"}</span>
    </button>
  `;
}

function renderExperienceCard(experience, mode = "grid") {
  return `
    <article class="experience-card ${mode === "list" ? "is-list" : ""}">
      <a class="experience-media" href="${detailRoute(experience)}" data-route="${detailRoute(experience)}" style="--image: url('${experience.image}')">
        <span class="experience-category">${escapeHtml(categoryMeta[experience.category].title)}</span>
        <span class="rating">${experience.rating.toFixed(1)}</span>
      </a>
      ${renderSaveButton(experience)}
      <div class="experience-body">
        <div class="eyebrow">${escapeHtml(experience.subcategory)} &middot; ${escapeHtml(experience.priceTier)}</div>
        <h3><a href="${detailRoute(experience)}" data-route="${detailRoute(experience)}">${escapeHtml(experience.name)}</a></h3>
        <p>${escapeHtml(experience.shortDescription)}</p>
        <div class="meta-line">
          <span>${escapeHtml(experience.location)}</span>
          <span>${experience.reviewCount.toLocaleString()} reviews</span>
        </div>
        <div class="card-meta-row">${renderStatusPill(experience)}<span class="price-chip">${escapeHtml(experience.priceTier)}</span></div>
        ${renderPills(experience.badges.slice(0, 3))}
      </div>
    </article>
  `;
}

function renderExperienceGridWithAds(results) {
  if (!results.length) return renderEmptyState(state.category);
  const nativeAd = sponsorSlots.find((slot) => slot.placement === "category.native") || sponsorSlots[1] || sponsorSlots[0];
  return results
    .map((item, index) => `${renderExperienceCard(item)}${index === 2 && nativeAd ? renderSponsorSlot(nativeAd, "native-grid-ad") : ""}`)
    .join("");
}

function renderFooter() {
  return `
    <footer class="southern-footer">
      <div>
        <h2>Southern Luxe</h2>
        <p>Curated South African luxury, beautifully. A premium discovery guide for places worth planning around.</p>
      </div>
      ${[
        ["Eat", "Fine Dining", "Rooftop Dining", "Wine Pairing", "Coastal Dining"],
        ["Stay", "Boutique Hotels", "Safari Lodges", "Villas", "Coastal Escapes"],
        ["Visit", "Landmarks", "Beaches", "Cultural Icons", "Nature"],
        ["Safari", "Big Five", "Private Reserves", "Conservation Lodges", "Family Safari"],
        ["Wine & Wellness", "Wine Estates", "Spa Retreats", "Wellness Hotels", "Vineyard Stays"],
      ]
        .map(
          ([heading, ...links]) => `
            <nav>
              <strong>${heading}</strong>
              ${links.map((link) => `<a href="/search?q=${encodeURIComponent(link)}" data-route="/search?q=${encodeURIComponent(link)}">${link}</a>`).join("")}
            </nav>
          `
        )
        .join("")}
      <div class="footer-bottom">
        <span>&copy; 2026 Southern Luxe</span>
        <a href="/" data-route="/">Terms</a>
        <a href="/" data-route="/">Privacy</a>
      </div>
    </footer>
  `;
}

function renderHome() {
  state.category = state.route.category || "all";
  dom.main.innerHTML = `${homeTemplate}${renderFooter()}`;
  hydrateHome();
  renderHomeShowcase();
}

function homeFiltered() {
  return service.filterExperiences({
    category: state.category,
    query: state.query,
    region: state.filters.region,
    priceTier: state.filters.priceTier,
    rating: state.filters.rating,
    openOnly: state.filters.openOnly,
  });
}

function showcaseListings(places = homeFiltered()) {
  const curated = places.length ? places : experiences;
  const preferred = curated.slice(0, 9);
  if (preferred.length > 1) return preferred;
  return [...preferred, ...experiences.filter((item) => item.id !== preferred[0]?.id)].slice(0, 9);
}

function renderHomeShowcase() {
  const cardsGrid = document.querySelector("#cardsGrid");
  const resultCount = document.querySelector("#resultCount");
  const resultsButton = document.querySelector("#resultsButton");
  if (!cardsGrid) return;
  const places = homeFiltered();
  const showcasePlaces = showcaseListings(places);
  resultCount.textContent = `${places.length} curated places`;
  resultsButton.textContent = `Show ${places.length} results`;

  if (!places.length) {
    cardsGrid.classList.remove("is-carousel");
    cardsGrid.innerHTML = `<div class="empty-state"><h3>No places match this view.</h3><p>Adjust filters or clear your search to discover more Southern Luxe recommendations.</p></div>`;
    return;
  }

  state.carouselIndex = ((state.carouselIndex % showcasePlaces.length) + showcasePlaces.length) % showcasePlaces.length;
  cardsGrid.classList.add("is-carousel");
  cardsGrid.innerHTML = `
    <div class="clip-carousel-shell single-showcase-shell hover-expand-shell" aria-label="Southern Luxe recommendations carousel" aria-live="polite">
      <div class="single-showcase-stage hover-expand-gallery" data-direction="${state.carouselDirection > 0 ? "next" : "prev"}">
        ${showcasePlaces
          .map((place, index) => {
            const isActive = index === state.carouselIndex;
            return `
              <article class="place-card showcase-card single-showcase-card hover-expand-card ${isActive ? "is-active" : "is-collapsed"}" data-slide="${index}" tabindex="0" role="button" aria-current="${isActive ? "true" : "false"}" aria-label="${isActive ? "Current recommendation" : "Preview recommendation"} ${index + 1}: ${escapeHtml(place.name)}">
                <div class="place-media" style="--image: url('${place.image}')">
                  <div class="showcase-media-top">
                    <span class="showcase-tagline">${escapeHtml(statusMeta(place).label)}. ${escapeHtml(place.location)}.</span>
                    ${renderSaveButton(place)}
                  </div>
                  <div class="collapsed-preview" aria-hidden="true">
                    <span>${String(index + 1).padStart(2, "0")}</span>
                    <strong>${escapeHtml(place.name)}</strong>
                    <em>${escapeHtml(place.category)}</em>
                  </div>
                </div>
                <div class="place-body">
                  <span class="showcase-kicker">${escapeHtml(place.subcategory)}</span>
                  <h3>${escapeHtml(place.name)}</h3>
                  <p>${escapeHtml(place.shortDescription)}</p>
                  <button class="showcase-cta" type="button" data-route="${detailRoute(place)}">View experience</button>
                </div>
                <div class="showcase-footer"><span>Southern Luxe</span><div class="tags">${place.features.slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div></div>
                <span class="badge">SA Select</span>
                <span class="rating">${place.rating.toFixed(1)}</span>
              </article>
            `;
          })
          .join("")}
      </div>
      ${renderNavigator(showcasePlaces.length)}
    </div>
  `;
}

function renderNavigator(total) {
  return `
    <div class="clip-carousel-controls carousel-navigator" aria-label="Carousel controls">
      <button class="clip-carousel-nav is-prev" type="button" data-carousel="prev" aria-label="Previous recommendation">${icon("icon-arrow")}</button>
      <div class="clip-carousel-dots" aria-label="Choose recommendation">
        ${Array.from({ length: total }, (_, index) => `<button type="button" class="${index === state.carouselIndex ? "is-active" : ""}" data-carousel-dot="${index}" aria-label="Go to recommendation ${index + 1}" aria-current="${index === state.carouselIndex ? "true" : "false"}"></button>`).join("")}
      </div>
      <button class="clip-carousel-nav is-next" type="button" data-carousel="next" aria-label="Next recommendation">${icon("icon-arrow")}</button>
    </div>
  `;
}

function hydrateHome() {
  const title = document.querySelector(".listing-toolbar h2");
  if (title) title.textContent = state.category === "all" ? "Elite Recommendations" : `${titleCase(state.category)} Recommendations`;
  const directory = document.querySelector(".directory-layout");
  if (directory && !document.querySelector(".home-live-stats")) {
    directory.insertAdjacentHTML("beforebegin", renderLiveStats(state.category, "home-live-stats"));
  }
  const commerce = document.querySelector(".directory-layout .commerce-panel");
  if (commerce) commerce.outerHTML = renderSponsorSuite("home");
  const search = document.querySelector("#searchInput");
  const location = document.querySelector("#locationInput");
  const openOnly = document.querySelector("#openOnly");
  if (search) search.value = state.query;
  if (location) location.value = state.filters.region;
  if (openOnly) openOnly.checked = state.filters.openOnly;
  document.querySelectorAll("#priceFilter button").forEach((button) => button.classList.toggle("is-active", button.dataset.price.toLowerCase() === state.filters.priceTier));
  document.querySelectorAll("#ratingFilter button").forEach((button) => button.classList.toggle("is-active", Number(button.dataset.rating) === Number(state.filters.rating)));
}

function renderCategoryPage(category) {
  state.category = category;
  const meta = categoryMeta[category] || categoryMeta.eat;
  const results = getFiltered(category);
  const provinces = service.optionsFor("province", category);
  const regions = service.optionsFor("region", category);
  const hero = results[0] || service.filterExperiences({ category })[0] || experiences[0];
  dom.main.innerHTML = `
    <section class="platform-page category-page">
      <div class="category-hero glass-panel" style="--image: url('${hero.image}')">
        <nav class="breadcrumbs"><a href="/" data-route="/">Home</a><span>${meta.title}</span></nav>
        <div>
          <span class="eyebrow">${results.length} curated places</span>
          <h1>${meta.title}</h1>
          <p>${meta.description}</p>
        </div>
        <label class="page-search">${icon("icon-search")}<input type="search" data-page-search value="${escapeHtml(state.query)}" placeholder="Search ${meta.title.toLowerCase()} experiences..." /></label>
      </div>

      ${renderLiveStats(category, "category-live-stats")}
      ${renderFilterBar({ category, provinces, regions })}

      <div class="results-header">
        <div><h2>${results.length ? `${results.length} Southern Luxe finds` : "No matching experiences"}</h2><p>${state.query ? `Filtered by "${escapeHtml(state.query)}"` : "Handpicked by local editors for service, setting, and sense of place."}</p></div>
        <div class="view-switch"><button class="is-active">Grid</button><button>List</button></div>
      </div>

      <section class="experience-grid">
        ${renderExperienceGridWithAds(results)}
      </section>
      ${renderSponsorSuite("category")}
    </section>
    ${renderFooter()}
  `;
}

function renderFilterBar({ category, provinces, regions }) {
  const meta = categoryMeta[category] || categoryMeta.eat;
  return `
    <aside class="platform-filter glass-panel" aria-label="${meta.title} filters">
      <div class="filter-row">
        <label>Province<select data-filter="province"><option value="">All provinces</option>${provinces.map((province) => `<option value="${escapeHtml(province)}" ${state.filters.province === province ? "selected" : ""}>${escapeHtml(province)}</option>`).join("")}</select></label>
        <label>Region<select data-filter="region"><option value="">All regions</option>${regions.map((region) => `<option value="${escapeHtml(region)}" ${state.filters.region === region ? "selected" : ""}>${escapeHtml(region)}</option>`).join("")}</select></label>
        <label>Price<select data-filter="priceTier"><option value="all">Any price</option>${["$", "$$", "$$$", "$$$$"].map((price) => `<option value="${price}" ${state.filters.priceTier === price ? "selected" : ""}>${price}</option>`).join("")}</select></label>
        <label>Rating<select data-filter="rating"><option value="0">Any rating</option><option value="4">4.0+</option><option value="4.5">4.5+</option><option value="4.8">4.8+</option></select></label>
        <label class="open-filter"><span>Open now</span><input type="checkbox" data-filter="openOnly" ${state.filters.openOnly ? "checked" : ""} /></label>
        <button class="primary-wide" data-clear-platform-filters>Clear all</button>
      </div>
      <div class="feature-filter">
        <button data-feature="" class="${!state.filters.feature ? "is-active" : ""}">All</button>
        ${meta.filters.map((feature) => `<button data-feature="${escapeHtml(feature)}" class="${state.filters.feature === feature ? "is-active" : ""}">${escapeHtml(feature)}</button>`).join("")}
      </div>
    </aside>
  `;
}

function renderEmptyState(category) {
  return `
    <div class="empty-state platform-empty">
      <h3>No ${titleCase(category).toLowerCase()} matches yet.</h3>
      <p>Clear filters or broaden your search to continue exploring Southern Luxe recommendations.</p>
      <button class="primary-wide" data-clear-platform-filters>Clear filters</button>
    </div>
  `;
}

function renderDetailPage(slug) {
  const experience = service.bySlug(slug);
  if (!experience) {
    dom.main.innerHTML = `<section class="platform-page"><div class="empty-state"><h1>Experience not found</h1><p>This Southern Luxe guide may have moved.</p><a class="primary-link" href="/" data-route="/">Return to Explore</a></div></section>${renderFooter()}`;
    return;
  }
  const related = service.relatedTo(experience, 4);
  const locationQuery = encodeURIComponent(experience.address || `${experience.location}, ${experience.province}, South Africa`);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${locationQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${locationQuery}&output=embed`;
  const telHref = experience.phone.replace(/[^\d+]/g, "");
  dom.main.innerHTML = `
    <article class="platform-page detail-page">
      <nav class="breadcrumbs"><a href="/" data-route="/">Home</a><a href="/${experience.category}" data-route="/${experience.category}">${categoryMeta[experience.category].title}</a><span>${escapeHtml(experience.name)}</span></nav>
      <section class="detail-hero glass-panel">
        <div class="detail-image" style="--image: url('${experience.image}')"></div>
        <div class="detail-thumbs">${experience.gallery.map((image) => `<span style="--image: url('${image}')"></span>`).join("")}</div>
        <div class="detail-title">
          <span class="eyebrow">${escapeHtml(experience.subcategory)} &middot; ${escapeHtml(categoryMeta[experience.category].title)}</span>
          <h1>${escapeHtml(experience.name)}</h1>
          <p>${escapeHtml(experience.location)} &middot; ${escapeHtml(experience.province)}</p>
          <div class="detail-status-row">${renderStatusPill(experience, "is-detail")}<span class="rating detail-rating">${experience.rating.toFixed(1)}</span></div>
          ${renderPills([...experience.badges, experience.priceTier].slice(0, 5))}
          <div class="detail-actions">${renderSaveButton(experience, "detail-save")}<button class="platform-outline" data-share="${experience.slug}">Share</button></div>
        </div>
      </section>

      <section class="detail-grid">
        <div class="detail-main">
          <div class="glass-panel detail-card"><h2>About</h2><p>${escapeHtml(experience.longDescription)}</p><ul>${experience.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
          <div class="glass-panel detail-card"><h2>Experience Details</h2>${renderPills(experience.features.concat(experience.badges))}<dl><dt>Status</dt><dd>${renderStatusPill(experience)}</dd><dt>Region</dt><dd>${escapeHtml(experience.region)}</dd><dt>Best for</dt><dd>${escapeHtml(experience.features.slice(0, 3).join(", "))}</dd><dt>Hours</dt><dd>${formatOpeningHours(experience)}</dd></dl></div>
          <div class="glass-panel detail-card"><h2>Reviews</h2>${experience.reviews.map((review) => `<blockquote><div class="review-card-header"><strong>${escapeHtml(review.author)}</strong><span class="review-score">${renderRollInText(`${review.score}/10`, "roll-in-text review-score-value")}</span></div><p>${escapeHtml(review.text)}</p></blockquote>`).join("")}</div>
          <div class="glass-panel detail-card"><h2>FAQs</h2>${experience.faqs.map((faq) => `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`).join("")}</div>
        </div>
        <aside class="detail-side">
          <div class="glass-panel score-card"><div class="score-card-head"><span class="score-value">${renderRollInText((experience.rating * 2).toFixed(1), "roll-in-text")}</span><div><strong>Southern Luxe Score</strong><p>${experience.reviewCount.toLocaleString()} review signals prepared for live integration.</p></div></div>${renderScoreBars(experience)}</div>
          <div class="glass-panel location-card"><h2>Location</h2><p>${escapeHtml(experience.address)}</p><div class="map-embed"><iframe title="${escapeHtml(experience.name)} map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapEmbedUrl}"></iframe><a href="${mapUrl}" target="_blank" rel="noreferrer">Open map</a></div><div class="location-actions"><a class="primary-link" href="${experience.website}" target="_blank" rel="noreferrer">Plan with concierge</a><a class="contact-link" href="tel:${telHref}">${escapeHtml(experience.phone)}</a></div></div>
          ${renderSponsorSlot(sponsorSlots[2], "detail-sponsor-slot")}
        </aside>
      </section>

      <section class="related-section"><div class="section-heading"><div><h2>Related Experiences</h2><p>More Southern Luxe recommendations near this mood.</p></div></div><div class="experience-grid">${related.map((item) => renderExperienceCard(item)).join("")}</div></section>
    </article>
    ${renderFooter()}
  `;
}

function renderSavedPage() {
  const savedItems = experiences.filter((item) => state.saved.has(item.id));
  const selected = state.filters.feature || "all";
  const visible = selected === "all" ? savedItems : savedItems.filter((item) => item.category === selected);
  const counts = categories.slice(1).map((category) => [category, savedItems.filter((item) => item.category === category).length]);
  const starterPicks = experiences.filter((item) => !state.saved.has(item.id)).slice(0, 3);
  dom.main.innerHTML = `
    <section class="platform-page saved-page">
      <div class="category-hero saved-hero glass-panel" style="--image: url('${(savedItems[0] || experiences[0]).image}')">
        <nav class="breadcrumbs"><a href="/" data-route="/">Home</a><span>Saved Collections</span></nav>
        <div><span class="eyebrow">${savedItems.length} saved experiences</span><h1>Saved Collections</h1><p>Your handpicked Southern Luxe experiences, kept locally on this device for now.</p></div>
      </div>
      ${renderLiveStats("all", "saved-live-stats")}
      <div class="feature-filter saved-tabs"><button data-saved-category="all" class="${selected === "all" ? "is-active" : ""}">All ${savedItems.length}</button>${counts.map(([category, count]) => `<button data-saved-category="${category}" class="${selected === category ? "is-active" : ""}">${categoryMeta[category].title} ${count}</button>`).join("")}</div>
      <section class="experience-grid">${visible.length ? visible.map((item) => renderExperienceCard(item)).join("") : `<div class="empty-state platform-empty"><h3>No saved experiences yet.</h3><p>Save restaurants, lodges, wine estates, and wellness escapes to build your personal concierge board.</p><a class="primary-link" href="/" data-route="/">Return to Explore</a></div>`}</section>
      ${savedItems.length < 3 ? `<section class="related-section saved-recommendations"><div class="section-heading"><div><h2>Concierge Starters</h2><p>A few polished picks to begin your Southern Luxe collection.</p></div></div><div class="experience-grid">${starterPicks.map((item) => renderExperienceCard(item)).join("")}</div></section>` : ""}
    </section>
    ${renderFooter()}
  `;
}

function savedItems() {
  return experiences.filter((item) => state.saved.has(item.id));
}

function renderAuthPage(mode = "login") {
  const isRegister = mode === "register";
  const user = auth?.currentUser?.();
  if (user) {
    dom.main.innerHTML = `
      <section class="platform-page auth-page">
        <div class="auth-card glass-panel">
          <span class="eyebrow">Signed in</span>
          <h1>Welcome back, ${escapeHtml(user.name)}.</h1>
          <p>Your Southern Luxe profile is ready.</p>
          <div class="auth-actions"><a class="primary-link" href="/profile" data-route="/profile">Open profile</a><button type="button" data-auth-logout>Log out</button></div>
        </div>
      </section>
      ${renderFooter()}
    `;
    return;
  }

  dom.main.innerHTML = `
    <section class="platform-page auth-page">
      <div class="auth-card glass-panel">
        <nav class="breadcrumbs"><a href="/" data-route="/">Home</a><span>${isRegister ? "Register" : "Login"}</span></nav>
        <span class="eyebrow">Southern Luxe profile</span>
        <h1>${isRegister ? "Create your concierge profile" : "Sign in to Southern Luxe"}</h1>
        <p>${isRegister ? "Start a private local profile for saved places, collections, preferences, and future trip planning." : "Access your saved collections, profile dashboard, and private concierge preferences."}</p>
        <form class="auth-form" id="${isRegister ? "registerForm" : "loginForm"}">
          ${isRegister ? `<label>Name<input name="name" autocomplete="name" required placeholder="Your name" /></label>` : ""}
          <label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}" required minlength="8" placeholder="Minimum 8 characters" /></label>
          <button class="primary-wide liquid-metal" type="submit">${isRegister ? "Create profile" : "Sign in"}</button>
          <p class="auth-note">Demo auth stores a salted password hash locally for testing only. Production auth should move to Supabase Auth or another secure provider.</p>
          <output id="authMessage" role="status" aria-live="polite"></output>
        </form>
        <div class="auth-switch">
          ${isRegister ? `Already have a profile? <a href="/login" data-route="/login">Sign in</a>` : `New to Southern Luxe? <a href="/register" data-route="/register">Create profile</a>`}
        </div>
      </div>
    </section>
    ${renderFooter()}
  `;
}

function renderProfileGate() {
  return `
    <section class="platform-page profile-page">
      <div class="profile-gate glass-panel">
        <span class="eyebrow">Private concierge profile</span>
        <h1>Sign in to curate Southern Luxe around you.</h1>
        <p>Create a local demo profile to test saved experiences, collections, preferences, and future membership features.</p>
        <div class="auth-actions">
          <a class="primary-link" href="/login" data-route="/login">Sign in</a>
          <a class="secondary-link" href="/register" data-route="/register">Create profile</a>
        </div>
      </div>
    </section>
    ${renderFooter()}
  `;
}

function profileCounts(userSaved) {
  return {
    saved: userSaved.length,
    visited: Number(window.localStorage.getItem("southern-luxe-visited-count") || 0),
    trips: auth?.getCollections?.().filter((collection) => collection.itemIds?.length).length || 0,
  };
}

function renderProfileTabs(active) {
  const tabs = ["overview", "saved", "collections", "trips", "preferences", "account"];
  return `<nav class="profile-tabs" aria-label="Profile sections">${tabs.map((tab) => `<button type="button" data-profile-tab="${tab}" class="${active === tab ? "is-active" : ""}" aria-current="${active === tab ? "page" : "false"}">${titleCase(tab)}</button>`).join("")}</nav>`;
}

function renderProfileOverview(user, userSaved) {
  const preferred = user.preferences?.categories || [];
  const suggestions = experiences.filter((item) => !state.saved.has(item.id) && (preferred.includes(item.category) || item.rating >= 4.8)).slice(0, 3);
  return `
    <section class="profile-dashboard">
      <article class="profile-panel glass-panel">
        <span class="eyebrow">Overview</span>
        <h2>Your private concierge board</h2>
        <p>${userSaved.length ? `You have ${userSaved.length} saved Southern Luxe experiences ready for planning.` : "Start saving experiences to build a private concierge board."}</p>
        <div class="profile-metric-row">
          <div><span>${renderRollInText(String(userSaved.length), "roll-in-text stat-number")}</span><small>Saved</small></div>
          <div><span>${renderRollInText(String(auth?.getCollections?.().length || 0), "roll-in-text stat-number")}</span><small>Collections</small></div>
          <div><span>${renderRollInText(String(preferred.length), "roll-in-text stat-number")}</span><small>Preferences</small></div>
        </div>
      </article>
      <article class="profile-panel glass-panel concierge-card">
        <span class="eyebrow">Concierge prompt</span>
        <h2>Plan a high-value South African stay.</h2>
        <p>Use collections to group Cape Town weekends, wine country routes, safari wishlists, and wellness escapes.</p>
        <a class="primary-link" href="/saved" data-route="/saved">Open saved board</a>
      </article>
      <section class="profile-wide">
        <div class="section-heading"><div><h2>Suggested for you</h2><p>Based on your profile preferences and Southern Luxe quality signals.</p></div></div>
        <div class="experience-grid">${suggestions.map((item) => renderExperienceCard(item)).join("")}</div>
      </section>
    </section>
  `;
}

function renderProfileSaved(userSaved) {
  const groups = categories.slice(1).map((category) => [category, userSaved.filter((item) => item.category === category)]).filter(([, items]) => items.length);
  return `
    <section class="profile-stack">
      ${groups.length ? groups.map(([category, items]) => `
        <div class="profile-saved-group">
          <div class="section-heading"><div><h2>${categoryMeta[category].title}</h2><p>${items.length} saved ${items.length === 1 ? "experience" : "experiences"}.</p></div></div>
          <div class="experience-grid">${items.map((item) => renderExperienceCard(item)).join("")}</div>
        </div>
      `).join("") : `<div class="empty-state platform-empty"><h3>No saved experiences yet.</h3><p>Save places from any category and they will appear here automatically.</p><a class="primary-link" href="/" data-route="/">Explore places</a></div>`}
    </section>
  `;
}

function renderProfileCollections(userSaved) {
  const collections = auth?.getCollections?.() || [];
  return `
    <section class="profile-stack">
      <form class="collection-create glass-panel" id="collectionForm">
        <div><span class="eyebrow">Collections</span><h2>Create a collection</h2><p>Keep local planning boards ready for future database-backed itineraries.</p></div>
        <label>Collection name<input name="collectionName" placeholder="Romantic Escapes" required /></label>
        <button class="primary-link" type="submit">Create</button>
      </form>
      <div class="collection-grid">
        ${collections.map((collection) => {
          const items = (collection.itemIds || []).map((id) => experiences.find((item) => item.id === id)).filter(Boolean);
          return `
            <article class="collection-panel glass-panel">
              <span class="eyebrow">${items.length} places</span>
              <h3>${escapeHtml(collection.name)}</h3>
              <div class="collection-items">${items.length ? items.map((item) => `<button type="button" data-collection-toggle="${collection.id}" data-collection-item="${item.id}">${escapeHtml(item.name)} <span>Remove</span></button>`).join("") : `<p>No places added yet.</p>`}</div>
              ${userSaved.length ? `<form class="collection-add" data-collection-add="${collection.id}"><select name="itemId" aria-label="Add saved place">${userSaved.map((item) => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join("")}</select><button type="submit">Add saved place</button></form>` : ""}
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderProfileTrips() {
  return `
    <section class="profile-dashboard">
      <article class="profile-panel glass-panel">
        <span class="eyebrow">Trips</span>
        <h2>Itinerary planning is staged for the next release.</h2>
        <p>Your collections already provide the planning foundation. The production version can add dates, routes, concierge notes, and booking states.</p>
        <a class="primary-link" href="/profile?tab=collections" data-route="/profile?tab=collections">Build collection</a>
      </article>
      ${renderSponsorSlot(sponsorSlots.find((slot) => slot.placement === "profile.sidebar") || sponsorSlots[0], "profile-sponsor-slot")}
    </section>
  `;
}

function renderProfilePreferences(user) {
  const preferences = user.preferences || {};
  const categorySet = new Set(preferences.categories || []);
  const styleSet = new Set(preferences.styles || []);
  return `
    <form class="profile-preferences glass-panel" id="preferencesForm">
      <span class="eyebrow">Preferences</span>
      <h2>Shape your Southern Luxe recommendations</h2>
      <div class="preference-grid">
        <fieldset><legend>Preferred categories</legend>${categories.slice(1).map((category) => `<label><input type="checkbox" name="categories" value="${category}" ${categorySet.has(category) ? "checked" : ""} /> ${categoryMeta[category].title}</label>`).join("")}</fieldset>
        <fieldset><legend>Luxury style</legend>${["Fine Dining", "Safari", "Coastal", "Wine", "Wellness", "Culture"].map((style) => `<label><input type="checkbox" name="styles" value="${style}" ${styleSet.has(style) ? "checked" : ""} /> ${style}</label>`).join("")}</fieldset>
        <label>Budget preference<select name="budget"><option value="$$$" ${preferences.budget === "$$$" ? "selected" : ""}>Premium</option><option value="$$$$" ${preferences.budget === "$$$$" ? "selected" : ""}>Ultra luxury</option></select></label>
      </div>
      <button class="primary-wide liquid-metal" type="submit">Save preferences</button>
      <output id="profileMessage" role="status" aria-live="polite"></output>
    </form>
  `;
}

function renderProfileAccount(user) {
  return `
    <section class="profile-dashboard">
      <form class="profile-panel glass-panel" id="profileForm">
        <span class="eyebrow">Account</span>
        <h2>Profile details</h2>
        <label>Name<input name="name" value="${escapeHtml(user.name)}" required /></label>
        <label>Email<input name="email" type="email" value="${escapeHtml(user.email)}" disabled /></label>
        <label>Location<input name="location" value="${escapeHtml(user.location || "South Africa")}" /></label>
        <button class="primary-link" type="submit">Save profile</button>
        <output id="profileMessage" role="status" aria-live="polite"></output>
      </form>
      <article class="profile-panel glass-panel">
        <span class="eyebrow">Demo auth</span>
        <h2>Production-ready direction</h2>
        <p>This local session is for testing. Production should move auth, saved collections, preferences, and ad tracking to Supabase with row-level security.</p>
        <div class="auth-actions"><button type="button" data-auth-logout>Log out</button><button type="button" disabled>Delete account soon</button></div>
      </article>
    </section>
  `;
}

function renderProfilePage() {
  const user = auth?.currentUser?.();
  if (!user) {
    dom.main.innerHTML = renderProfileGate();
    return;
  }
  state.profileTab = state.route.tab || state.profileTab || "overview";
  const userSaved = savedItems();
  const counts = profileCounts(userSaved);
  const active = ["overview", "saved", "collections", "trips", "preferences", "account"].includes(state.profileTab) ? state.profileTab : "overview";
  const body = {
    overview: renderProfileOverview(user, userSaved),
    saved: renderProfileSaved(userSaved),
    collections: renderProfileCollections(userSaved),
    trips: renderProfileTrips(),
    preferences: renderProfilePreferences(user),
    account: renderProfileAccount(user),
  }[active];

  dom.main.innerHTML = `
    <section class="platform-page profile-page">
      <div class="profile-hero glass-panel" style="--image: url('${(userSaved[0] || experiences[0]).image}')">
        <nav class="breadcrumbs"><a href="/" data-route="/">Home</a><span>Profile</span></nav>
        <div class="profile-identity">
          <span class="profile-avatar">${escapeHtml(user.initials)}</span>
          <div><span class="eyebrow">${escapeHtml(user.role)}</span><h1>${escapeHtml(user.name)}</h1><p>${escapeHtml(user.location || "South Africa")} · Private Southern Luxe profile</p></div>
          <a class="primary-link" href="/profile?tab=account" data-route="/profile?tab=account">Edit profile</a>
        </div>
        <div class="profile-stats">
          <div><strong>${renderRollInText(String(counts.saved), "roll-in-text stat-number")}</strong><span>Saved</span></div>
          <div><strong>${renderRollInText(String(counts.visited), "roll-in-text stat-number")}</strong><span>Visited</span></div>
          <div><strong>${renderRollInText(String(counts.trips), "roll-in-text stat-number")}</strong><span>Planned</span></div>
        </div>
      </div>
      ${renderProfileTabs(active)}
      ${body}
    </section>
    ${renderFooter()}
  `;
}

function renderRoute(options = {}) {
  const previous = state.route;
  state.route = parseRoute();
  if (state.route.query !== undefined) state.query = state.route.query;
  if (state.route.name !== previous.name || state.route.category !== previous.category) {
    resetFilters({ feature: state.route.name === "saved" ? state.filters.feature : "" });
    state.carouselIndex = 0;
  }

  if (state.route.name === "home") renderHome();
  if (state.route.name === "category") renderCategoryPage(state.route.category);
  if (state.route.name === "detail") renderDetailPage(state.route.slug);
  if (state.route.name === "saved") renderSavedPage();
  if (state.route.name === "profile") renderProfilePage();
  if (state.route.name === "auth") renderAuthPage(state.route.mode);

  updateNavigation();
  revealAnimatedItems();
  document.documentElement.scrollLeft = 0;
  document.body.scrollLeft = 0;
  if (!options.preserveScroll) window.scrollTo({ top: 0, left: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function revealAnimatedItems() {
  const targets = document.querySelectorAll(".collection-card, .place-card, .experience-card, .glass-panel");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );
  targets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index * 35, 260)}ms`;
    observer.observe(target);
  });
}

function moveCarousel(direction) {
  const total = showcaseListings().length;
  state.carouselDirection = direction;
  state.carouselIndex = ((state.carouselIndex + direction) % total + total) % total;
  renderHomeShowcase();
}

function setFilterSheet(open) {
  document.body.classList.toggle("filters-open", open);
  document.querySelector("#filterToggle")?.setAttribute("aria-expanded", String(open));
}

function openCommandPalette() {
  dom.commandPalette.classList.add("is-open");
  dom.commandPalette.setAttribute("aria-hidden", "false");
  dom.commandInput.focus();
}

function closeCommandPalette() {
  dom.commandPalette.classList.remove("is-open");
  dom.commandPalette.setAttribute("aria-hidden", "true");
  dom.commandInput.value = "";
}

document.addEventListener("click", (event) => {
  const route = event.target.closest("[data-route]");
  const categoryTrigger = event.target.closest("[data-category]");
  const save = event.target.closest("[data-save-id]");
  const carouselButton = event.target.closest("[data-carousel]");
  const carouselDot = event.target.closest("[data-carousel-dot]");
  const slide = event.target.closest("[data-slide]");
  const filterToggle = event.target.closest("#filterToggle");
  const filterPanel = event.target.closest("#filterPanel");
  const filterApply = event.target.closest("#resultsButton");
  const filterClose = event.target.closest("#closeFilters");
  const clearFilters = event.target.closest("#clearFilters, [data-clear-platform-filters]");
  const feature = event.target.closest("[data-feature]");
  const savedCategory = event.target.closest("[data-saved-category]");
  const profileTab = event.target.closest("[data-profile-tab]");
  const logout = event.target.closest("[data-auth-logout]");
  const collectionToggle = event.target.closest("[data-collection-toggle]");
  const adClick = event.target.closest("[data-ad-click]");

  if (route) {
    event.preventDefault();
    const trackedAd = event.target.closest("[data-ad-click]");
    if (trackedAd) recordAdEvent(trackedAd.dataset.adClick, "click");
    navigate(route.dataset.route || route.getAttribute("href"));
    return;
  }

  if (categoryTrigger && !event.target.closest(".hover-expand-card")) {
    const category = slugFromCategoryName(categoryTrigger.dataset.category);
    if (categoryTrigger.closest(".floating-dock") || categoryTrigger.classList.contains("nav-link")) {
      event.preventDefault();
      navigate(routeForCategory(category));
      return;
    }
  }

  if (save) {
    event.preventDefault();
    event.stopPropagation();
    saveToggle(save.dataset.saveId);
    return;
  }

  if (carouselButton) {
    moveCarousel(carouselButton.dataset.carousel === "next" ? 1 : -1);
    return;
  }

  if (carouselDot) {
    state.carouselDirection = Number(carouselDot.dataset.carouselDot) >= state.carouselIndex ? 1 : -1;
    state.carouselIndex = Number(carouselDot.dataset.carouselDot);
    renderHomeShowcase();
    return;
  }

  if (slide && !slide.classList.contains("is-active")) {
    state.carouselDirection = Number(slide.dataset.slide) >= state.carouselIndex ? 1 : -1;
    state.carouselIndex = Number(slide.dataset.slide);
    renderHomeShowcase();
    return;
  }

  if (filterToggle) {
    setFilterSheet(!document.body.classList.contains("filters-open"));
    return;
  }

  if (filterApply || filterClose) {
    setFilterSheet(false);
    return;
  }

  if (document.body.classList.contains("filters-open") && !filterPanel) {
    setFilterSheet(false);
    return;
  }

  if (clearFilters) {
    state.query = "";
    dom.searchInput.value = "";
    resetFilters();
    setFilterSheet(false);
    renderRoute({ preserveScroll: true });
    return;
  }

  if (feature) {
    state.filters.feature = feature.dataset.feature || "";
    renderRoute({ preserveScroll: true });
    return;
  }

  if (savedCategory) {
    state.filters.feature = savedCategory.dataset.savedCategory;
    renderSavedPage();
    return;
  }

  if (profileTab) {
    const tab = profileTab.dataset.profileTab;
    navigate(`/profile?tab=${encodeURIComponent(tab)}`);
    return;
  }

  if (logout) {
    auth?.logout?.();
    showToast("Signed out of Southern Luxe");
    navigate("/login");
    return;
  }

  if (collectionToggle) {
    auth?.toggleCollectionItem?.(collectionToggle.dataset.collectionToggle, collectionToggle.dataset.collectionItem);
    renderProfilePage();
    return;
  }

  if (event.target.closest("[data-share]")) {
    showToast("Share link copied in demo mode");
  }

  if (adClick) {
    recordAdEvent(adClick.dataset.adClick, "click");
  }
});

document.addEventListener("input", (event) => {
  if (event.target === dom.searchInput || event.target.matches("[data-page-search]")) {
    state.query = event.target.value;
    if (event.target !== dom.searchInput) dom.searchInput.value = event.target.value;
    if (state.route.name === "detail") navigate(`/search?q=${encodeURIComponent(state.query)}`);
    else renderRoute({ preserveScroll: true });
  }

  if (event.target.id === "locationInput") {
    state.filters.region = event.target.value;
    renderHomeShowcase();
  }
});

document.addEventListener("submit", async (event) => {
  const loginForm = event.target.closest("#loginForm");
  const registerForm = event.target.closest("#registerForm");
  const collectionForm = event.target.closest("#collectionForm");
  const collectionAdd = event.target.closest("[data-collection-add]");
  const preferencesForm = event.target.closest("#preferencesForm");
  const profileForm = event.target.closest("#profileForm");

  if (loginForm || registerForm) {
    event.preventDefault();
    const form = loginForm || registerForm;
    const message = form.querySelector("#authMessage");
    const data = Object.fromEntries(new FormData(form));
    try {
      if (registerForm) await auth.register(data);
      else await auth.login(data);
      showToast(registerForm ? "Southern Luxe profile created" : "Signed in to Southern Luxe");
      navigate("/profile");
    } catch (error) {
      if (message) message.textContent = error.message;
    }
    return;
  }

  if (collectionForm) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(collectionForm));
    try {
      auth.createCollection(data.collectionName);
      showToast("Collection created");
      renderProfilePage();
    } catch (error) {
      showToast(error.message);
    }
    return;
  }

  if (collectionAdd) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(collectionAdd));
    auth.toggleCollectionItem(collectionAdd.dataset.collectionAdd, data.itemId);
    showToast("Collection updated");
    renderProfilePage();
    return;
  }

  if (preferencesForm) {
    event.preventDefault();
    const formData = new FormData(preferencesForm);
    auth.updatePreferences({
      categories: formData.getAll("categories"),
      styles: formData.getAll("styles"),
      budget: formData.get("budget"),
    });
    showToast("Preferences saved");
    renderProfilePage();
    return;
  }

  if (profileForm) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(profileForm));
    auth.updateProfile({ name: data.name, location: data.location });
    showToast("Profile updated");
    renderProfilePage();
  }
});

document.addEventListener("change", (event) => {
  const filter = event.target.dataset.filter;
  if (filter) {
    state.filters[filter] = filter === "openOnly" ? event.target.checked : event.target.value;
    renderRoute({ preserveScroll: true });
  }

  if (event.target.closest(".check-list")) {
    document.querySelectorAll(".check-list input").forEach((item) => {
      if (item !== event.target) item.checked = false;
    });
    state.filters.region = event.target.checked ? event.target.value : "";
    renderHomeShowcase();
  }

  if (event.target.id === "openOnly") {
    state.filters.openOnly = event.target.checked;
    renderHomeShowcase();
  }
});

document.addEventListener("click", (event) => {
  const price = event.target.closest("#priceFilter button");
  const rating = event.target.closest("#ratingFilter button");
  if (price) {
    state.filters.priceTier = price.dataset.price.toLowerCase();
    renderRoute({ preserveScroll: true });
  }
  if (rating) {
    state.filters.rating = Number(rating.dataset.rating);
    renderRoute({ preserveScroll: true });
  }
});

document.addEventListener("pointerover", (event) => {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const slide = event.target.closest("[data-slide]");
  if (!slide || slide.classList.contains("is-active") || slide.contains(event.relatedTarget)) return;
  state.carouselDirection = Number(slide.dataset.slide) >= state.carouselIndex ? 1 : -1;
  state.carouselIndex = Number(slide.dataset.slide);
  renderHomeShowcase();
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
  if ((event.key === "Enter" || event.key === " ") && event.target.closest("[data-slide]")) {
    event.preventDefault();
    const slide = event.target.closest("[data-slide]");
    state.carouselIndex = Number(slide.dataset.slide);
    renderHomeShowcase();
  }
});

dom.themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  setThemeButton();
  showToast(`${document.body.classList.contains("dark") ? "Night" : "Sunset"} mode active`);
});

dom.savePageButton.addEventListener("click", () => navigate("/saved"));
dom.profileButton.addEventListener("click", () => navigate(auth?.currentUser?.() ? "/profile" : "/login"));
dom.dockSearch.addEventListener("click", openCommandPalette);
dom.commandPalette.addEventListener("click", (event) => {
  if (event.target === dom.commandPalette) closeCommandPalette();
});
dom.commandInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  dom.searchInput.value = event.target.value;
  renderRoute({ preserveScroll: true });
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    const command = button.dataset.command;
    const category = slugFromCategoryName(command);
    closeCommandPalette();
    if (category !== "all") navigate(routeForCategory(category));
    else {
      state.query = command;
      navigate(`/search?q=${encodeURIComponent(command)}`);
    }
  });
});

dom.brandToggle.addEventListener("mouseenter", () => setNavExpanded(true));
dom.topbar.addEventListener("mouseleave", () => {
  if (dom.topbar.dataset.locked !== "true") setNavExpanded(false);
});
dom.brandToggle.addEventListener("click", (event) => {
  event.preventDefault();
  navigate("/");
  setNavExpanded(true, { locked: true });
});
dom.introEnter.addEventListener("click", enterSite);
dom.introScreen.addEventListener("click", enterSite);
window.addEventListener("popstate", renderRoute);
window.addEventListener("load", () => window.setTimeout(() => document.body.classList.remove("is-loading"), 450));
window.addEventListener("resize", () => {
  if (!window.matchMedia("(max-width: 920px)").matches) setFilterSheet(false);
});

setThemeButton();
setNavExpanded(true, { locked: true });
renderRoute();
