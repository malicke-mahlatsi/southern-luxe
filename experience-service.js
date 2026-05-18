(function () {
  const storageKey = "southern-luxe-saved-experiences";
  const data = window.SL_EXPERIENCES || [];
  const meta = window.SL_CATEGORY_META || {};

  function getSavedIds() {
    try {
      return new Set(JSON.parse(window.localStorage.getItem(storageKey) || "[]"));
    } catch {
      return new Set();
    }
  }

  function saveSavedIds(saved) {
    window.localStorage.setItem(storageKey, JSON.stringify([...saved]));
  }

  function textIndex(experience) {
    return [
      experience.name,
      experience.category,
      experience.subcategory,
      experience.location,
      experience.province,
      experience.region,
      experience.shortDescription,
      experience.longDescription,
      ...experience.badges,
      ...experience.features,
      ...experience.highlights,
    ]
      .join(" ")
      .toLowerCase();
  }

  function filterExperiences(filters = {}) {
    const query = (filters.query || "").trim().toLowerCase();
    return data.filter((experience) => {
      const matchesCategory = !filters.category || filters.category === "all" || experience.category === filters.category;
      const matchesQuery = !query || textIndex(experience).includes(query);
      const matchesProvince = !filters.province || experience.province === filters.province;
      const matchesRegion = !filters.region || experience.region === filters.region || experience.location.includes(filters.region);
      const matchesPrice = !filters.priceTier || filters.priceTier === "all" || experience.priceTier === filters.priceTier;
      const matchesRating = !filters.rating || experience.rating >= Number(filters.rating);
      const matchesOpen = !filters.openOnly || experience.openingStatus === "open" || experience.openingStatus === "Open";
      const matchesFeature = !filters.feature || experience.features.includes(filters.feature) || experience.badges.includes(filters.feature);
      return matchesCategory && matchesQuery && matchesProvince && matchesRegion && matchesPrice && matchesRating && matchesOpen && matchesFeature;
    });
  }

  function bySlug(slug) {
    return data.find((experience) => experience.slug === slug);
  }

  function relatedTo(experience, limit = 4) {
    return data
      .filter((item) => item.id !== experience.id && (item.category === experience.category || item.region === experience.region))
      .slice(0, limit);
  }

  function optionsFor(field, category) {
    return [...new Set(filterExperiences({ category }).map((item) => item[field]).filter(Boolean))].sort();
  }

  window.SouthernLuxeService = {
    all: data,
    meta,
    storageKey,
    getSavedIds,
    saveSavedIds,
    filterExperiences,
    bySlug,
    relatedTo,
    optionsFor,
  };
})();
