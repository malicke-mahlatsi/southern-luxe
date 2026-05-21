(function () {
  const localSource = {
    id: "southern-luxe-seed",
    name: "Southern Luxe curated seed data",
    type: "seed",
    cost: "included",
    compliance: "owned editorial seed data",
  };

  function toPlaceRecord(experience) {
    return {
      id: experience.id,
      slug: experience.slug,
      name: experience.name,
      category: experience.category,
      subcategory: experience.subcategory,
      province: experience.province,
      city: experience.location,
      region: experience.region,
      address: experience.address,
      coordinates: experience.coordinates || null,
      website: experience.website,
      phone: experience.phone,
      openingStatus: experience.openingStatus,
      openingHours: experience.openingHours,
      rating: experience.rating,
      reviewCount: experience.reviewCount,
      description: experience.longDescription || experience.shortDescription,
      imageUrl: experience.image,
      source: localSource.id,
      sourceUrl: experience.website,
      lastUpdated: "2026-05-21",
      attribution: "Southern Luxe editorial seed data",
    };
  }

  const sourceAdapters = {
    seed: {
      source: localSource,
      async list() {
        return (window.SL_EXPERIENCES || []).map(toPlaceRecord);
      },
    },
    csv: {
      source: { id: "csv-import", name: "Manual CSV import", type: "manual" },
      async list(records = []) {
        return records;
      },
    },
    overpass: {
      source: { id: "openstreetmap-overpass", name: "OpenStreetMap Overpass API", type: "api" },
      buildQuery({ south, west, north, east, tags = ["tourism", "amenity", "leisure"] }) {
        const selectors = tags.map((tag) => `node[${tag}](${south},${west},${north},${east});way[${tag}](${south},${west},${north},${east});relation[${tag}](${south},${west},${north},${east});`).join("");
        return `[out:json][timeout:25];(${selectors});out center tags;`;
      },
    },
    wikidata: {
      source: { id: "wikidata", name: "Wikidata Query Service", type: "api" },
      endpoint: "https://query.wikidata.org/sparql",
    },
  };

  window.SouthernLuxePlaceService = {
    localSource,
    sourceAdapters,
    toPlaceRecord,
    async listLocalPlaces() {
      return sourceAdapters.seed.list();
    },
  };
})();
