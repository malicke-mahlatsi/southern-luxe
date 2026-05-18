(function () {
  const imageBank = {
    eat: [
      "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=88",
    ],
    stay: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=88",
    ],
    visit: [
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1400&q=88",
    ],
    safari: [
      "https://images.unsplash.com/photo-1549366021-9f761d040a94?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1535941339077-2dd1c7963098?auto=format&fit=crop&w=1400&q=88",
    ],
    wine: [
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?auto=format&fit=crop&w=1400&q=88",
    ],
    wellness: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=1400&q=88",
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1400&q=88",
    ],
  };

  const categoryMeta = {
    eat: {
      title: "Eat",
      icon: "icon-utensils",
      description:
        "Exceptional restaurants, coastal dining, chef-led kitchens, rooftop tables, and destination dining across South Africa.",
      filters: ["Fine Dining", "Rooftop", "Waterfront", "Tasting Menu", "Wine Pairing", "Coastal Dining"],
    },
    stay: {
      title: "Stay",
      icon: "icon-bed",
      description:
        "Boutique hotels, private villas, luxury resorts, safari lodges, and coastal escapes curated for refined travellers.",
      filters: ["Boutique Hotel", "Private Villa", "Spa", "Ocean View", "Safari Lodge", "Family Friendly"],
    },
    visit: {
      title: "Visit",
      icon: "icon-mountain",
      description:
        "Landmarks, cultural icons, coastal routes, mountain views, museums, beaches, and unforgettable South African experiences.",
      filters: ["Outdoor", "Culture", "Beach", "Nature", "Family Friendly", "Free Entry"],
    },
    safari: {
      title: "Safari",
      icon: "icon-binoculars",
      description:
        "Luxury lodges, private reserves, Big Five encounters, conservation-led experiences, and wilderness escapes.",
      filters: ["Big Five", "Private Reserve", "Conservation", "All-Inclusive", "Luxury Lodge", "Family Safari"],
    },
    wine: {
      title: "Wine",
      icon: "icon-wine",
      description:
        "Vineyard estates, tasting rooms, cellar experiences, wine-paired dining, and scenic country escapes.",
      filters: ["Tasting Room", "Restaurant", "Cellar Tour", "Picnic", "Mountain Views", "Vineyard Stay"],
    },
    wellness: {
      title: "Wellness",
      icon: "icon-spa",
      description:
        "Luxury spas, wellness retreats, coastal sanctuaries, mountain escapes, and restorative experiences.",
      filters: ["Spa", "Retreat", "Yoga", "Detox", "Massage", "Coastal"],
    },
  };

  const seeds = [
    ["FYN Restaurant", "eat", "Fine Dining", "Cape Town City Centre", "Western Cape", "Cape Town", "$$$$", 4.8, 428, ["SA Select", "Tasting Menu", "Award Winning"], ["Tasting Menu", "Wine Pairing", "Fine Dining"], "Award-winning dining shaped by local ingredients and Japanese precision."],
    ["La Colombe", "eat", "Destination Dining", "Constantia", "Western Cape", "Cape Town", "$$$$", 4.9, 612, ["SA Select", "Wine Pairing", "Fine Dining"], ["Tasting Menu", "Garden Setting", "Wine Pairing"], "A polished vineyard dining room known for theatrical service and seasonal menus."],
    ["Wolfgat", "eat", "Coastal Dining", "Paternoster", "Western Cape", "West Coast", "$$$", 4.7, 305, ["Coastal", "Tasting Menu", "Local Produce"], ["Coastal Dining", "Foraged", "Wine Pairing"], "A tiny coastal room celebrating strandveld flavours and slow West Coast rhythm."],
    ["Marble", "eat", "Rooftop Dining", "Rosebank, Johannesburg", "Gauteng", "Johannesburg", "$$$", 4.6, 744, ["Rooftop", "Grill", "City Views"], ["Rooftop", "Fire Cooking", "Cocktails"], "Open-flame dining with skyline views and a confident Johannesburg pulse."],
    ["The Test Kitchen Fledgelings", "eat", "Chef-Led Kitchen", "Woodstock, Cape Town", "Western Cape", "Cape Town", "$$$", 4.6, 286, ["Chef-Led", "Social Impact", "Creative"], ["Tasting Menu", "Chef Counter", "Local Produce"], "A creative kitchen pairing polished plates with an uplifting training model."],
    ["Chefs Warehouse Beau Constantia", "eat", "Wine Estate Dining", "Constantia", "Western Cape", "Cape Town", "$$$", 4.8, 531, ["Wine Pairing", "Mountain Views", "SA Select"], ["Wine Pairing", "Mountain Views", "Fine Dining"], "Tapas-style fine dining on the slopes above Constantia valley."],
    ["Salsify at the Roundhouse", "eat", "Heritage Dining", "Camps Bay, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.7, 399, ["Ocean View", "Heritage", "Fine Dining"], ["Ocean View", "Tasting Menu", "Wine Pairing"], "Elegant Atlantic-facing dining inside one of Cape Town's grand old houses."],
    ["The Pot Luck Club", "eat", "City Dining", "Woodstock, Cape Town", "Western Cape", "Cape Town", "$$$", 4.7, 682, ["Rooftop", "Small Plates", "City Views"], ["Rooftop", "Cocktails", "Fine Dining"], "A lively elevated room with small plates, city views, and generous energy."],

    ["The Silo Hotel", "stay", "Luxury Hotel", "V&A Waterfront, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.9, 534, ["SA Select", "Design Hotel", "Ocean View"], ["Spa", "Rooftop", "Art Collection"], "A sculptural Cape Town icon with framed harbour views and museum-level design."],
    ["La Residence", "stay", "Boutique Hotel", "Franschhoek", "Western Cape", "Franschhoek", "$$$$", 4.9, 421, ["SA Select", "Vineyard Views", "Spa"], ["Spa", "Vineyard Stay", "Private Pool"], "An opulent wine country retreat surrounded by gardens, mountains, and calm."],
    ["Ellerman House", "stay", "Private Hotel", "Bantry Bay, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.9, 318, ["Private", "Art Collection", "Ocean View"], ["Spa", "Ocean View", "Private Villa"], "A discreet cliffside address with art, cellar depth, and Atlantic air."],
    ["Babylonstoren Farm Hotel", "stay", "Farm Hotel", "Franschhoek", "Western Cape", "Franschhoek", "$$$$", 4.8, 650, ["Garden Estate", "Wine", "Wellness"], ["Spa", "Vineyard Stay", "Farm Dining"], "A refined working farm with whitewashed cottages, gardens, wine, and spa rituals."],
    ["Singita Lebombo", "stay", "Safari Lodge", "Kruger National Park", "Mpumalanga", "Kruger", "$$$$", 4.9, 287, ["Safari Lodge", "Big Five", "All-Inclusive"], ["Safari Lodge", "Private Deck", "Conservation"], "A contemporary wilderness lodge suspended above the N'wanetsi River."],
    ["Londolozi Founders Camp", "stay", "Safari Lodge", "Sabi Sand", "Mpumalanga", "Sabi Sand", "$$$$", 4.9, 476, ["SA Select", "Big Five", "Conservation"], ["Safari Lodge", "Family Friendly", "All-Inclusive"], "Iconic safari hospitality with world-class guides and deep conservation roots."],
    ["One&Only Cape Town", "stay", "Urban Resort", "V&A Waterfront, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.7, 712, ["Spa", "Waterfront", "Family Friendly"], ["Spa", "Ocean View", "Fine Dining"], "A polished resort-style base between Table Mountain and the working harbour."],
    ["Birkenhead House", "stay", "Coastal Hotel", "Hermanus", "Western Cape", "Hermanus", "$$$$", 4.8, 244, ["Coastal", "Whale Watching", "SA Select"], ["Ocean View", "Spa", "Coastal Escape"], "A cliff-edge coastal hideaway overlooking Walker Bay and seasonal whales."],

    ["Table Mountain", "visit", "Natural Landmark", "City Bowl, Cape Town", "Western Cape", "Cape Town", "$$", 4.8, 9850, ["Icon", "Outdoor", "Viewpoint"], ["Cableway", "Hiking", "Nature"], "South Africa's most recognisable natural landmark and a cinematic city viewpoint."],
    ["Robben Island", "visit", "Cultural Site", "Table Bay, Cape Town", "Western Cape", "Cape Town", "$$", 4.7, 6420, ["Culture", "History", "UNESCO"], ["Culture", "Guided Tour", "Ferry"], "A deeply important heritage experience led by stories of resilience and history."],
    ["Kirstenbosch", "visit", "Botanical Garden", "Newlands, Cape Town", "Western Cape", "Cape Town", "$", 4.8, 7210, ["Nature", "Family Friendly", "Outdoor"], ["Gardens", "Mountain Views", "Picnic"], "A world-class botanical garden flowing into the eastern slopes of Table Mountain."],
    ["Cape Point", "visit", "Nature Reserve", "Cape Peninsula", "Western Cape", "Cape Town", "$$", 4.7, 5810, ["Nature", "Coastal", "Outdoor"], ["Hiking", "Ocean View", "Wildlife"], "A dramatic reserve of cliffs, beaches, fynbos, and ocean weather."],
    ["Boulders Beach", "visit", "Beach", "Simon's Town", "Western Cape", "Cape Town", "$", 4.6, 5390, ["Beach", "Wildlife", "Family Friendly"], ["Beach", "Penguins", "Family Friendly"], "A protected beach where granite boulders frame a famous penguin colony."],
    ["Apartheid Museum", "visit", "Museum", "Johannesburg", "Gauteng", "Johannesburg", "$$", 4.7, 4980, ["Culture", "History", "Museum"], ["Culture", "Guided Tour", "Indoor"], "A powerful museum tracing South Africa's journey through apartheid and democracy."],
    ["uShaka Marine World", "visit", "Marine Attraction", "Durban", "KwaZulu-Natal", "Durban", "$$", 4.5, 6120, ["Family Friendly", "Ocean", "Entertainment"], ["Family Friendly", "Aquarium", "Beach"], "A Durban beachfront attraction with marine life, water fun, and coastal energy."],
    ["Tsitsikamma National Park", "visit", "National Park", "Garden Route", "Eastern Cape", "Garden Route", "$$", 4.8, 3880, ["Nature", "Adventure", "Coastal"], ["Hiking", "Kayaking", "Forest"], "A Garden Route icon where forest, cliffs, suspension bridges, and ocean meet."],

    ["Londolozi Founders Camp", "safari", "Safari Lodge", "Sabi Sand", "Mpumalanga", "Sabi Sand", "$$$$", 4.9, 476, ["SA Select", "Big Five", "Conservation"], ["Big Five", "Private Reserve", "All-Inclusive"], "An intimate Sabi Sand camp known for leopard sightings and exceptional guiding."],
    ["Singita Sabi Sand", "safari", "Private Reserve", "Sabi Sand", "Mpumalanga", "Sabi Sand", "$$$$", 4.9, 362, ["Ultra Luxury", "Big Five", "Conservation"], ["Big Five", "Private Reserve", "Wine Cellar"], "A benchmark private reserve experience with world-class design and conservation."],
    ["Royal Malewane", "safari", "Luxury Lodge", "Greater Kruger", "Limpopo", "Kruger", "$$$$", 4.9, 335, ["SA Select", "Big Five", "Spa"], ["Big Five", "Spa", "Private Guide"], "Grand safari style, elite guiding, and a serious spa in the Greater Kruger."],
    ["&Beyond Ngala", "safari", "Private Game Reserve", "Greater Kruger", "Mpumalanga", "Kruger", "$$$$", 4.8, 312, ["Private Reserve", "Big Five", "Family Safari"], ["Big Five", "Family Friendly", "Conservation"], "A classic private reserve experience bordering Kruger National Park."],
    ["Sabi Sabi Earth Lodge", "safari", "Design Lodge", "Sabi Sand", "Mpumalanga", "Sabi Sand", "$$$$", 4.9, 291, ["Design Lodge", "Big Five", "SA Select"], ["Big Five", "Private Reserve", "Spa"], "A sculptural earth-toned lodge that feels grown from the Sabi Sand itself."],
    ["Madikwe Safari Lodge", "safari", "Family Safari", "Madikwe", "North West", "Madikwe", "$$$$", 4.8, 274, ["Malaria-Free", "Family Safari", "Big Five"], ["Big Five", "Family Friendly", "Private Reserve"], "A polished malaria-free safari option with thoughtful family programming."],
    ["Tswalu Kalahari", "safari", "Conservation Reserve", "Kalahari", "Northern Cape", "Kalahari", "$$$$", 4.9, 188, ["Conservation", "Private Reserve", "Remote"], ["Conservation", "Private Guide", "Desert"], "A vast private Kalahari reserve built around conservation and rare wildlife."],
    ["MalaMala Camp", "safari", "Game Reserve", "Sabi Sand", "Mpumalanga", "Sabi Sand", "$$$$", 4.8, 301, ["Big Five", "Private Reserve", "Photographic"], ["Big Five", "Private Reserve", "River Views"], "A legendary photographic safari address with prime Sand River frontage."],

    ["Delaire Graff Estate", "wine", "Wine Estate", "Stellenbosch", "Western Cape", "Stellenbosch", "$$$$", 4.8, 572, ["SA Select", "Art", "Mountain Views"], ["Tasting Room", "Restaurant", "Mountain Views"], "Wine, art, gardens, dining, and Helshoogte mountain drama in one polished estate."],
    ["Babylonstoren", "wine", "Farm Estate", "Franschhoek", "Western Cape", "Franschhoek", "$$$", 4.8, 834, ["Garden Estate", "Cellar Tour", "Picnic"], ["Tasting Room", "Cellar Tour", "Restaurant"], "A working Cape farm with gardens, cellar experiences, food, and graceful design."],
    ["Tokara", "wine", "Wine Estate", "Stellenbosch", "Western Cape", "Stellenbosch", "$$$", 4.7, 496, ["Restaurant", "Views", "Olive Oil"], ["Tasting Room", "Restaurant", "Mountain Views"], "Contemporary wine tasting and dining above the Stellenbosch valley."],
    ["Boschendal", "wine", "Heritage Estate", "Franschhoek", "Western Cape", "Franschhoek", "$$$", 4.7, 741, ["Picnic", "Heritage", "Family Friendly"], ["Picnic", "Cellar Tour", "Restaurant"], "A historic estate loved for picnics, gardens, cellar doors, and country weekends."],
    ["Spier", "wine", "Wine Farm", "Stellenbosch", "Western Cape", "Stellenbosch", "$$", 4.6, 688, ["Family Friendly", "Art", "Sustainable"], ["Tasting Room", "Picnic", "Family Friendly"], "A generous Stellenbosch estate with art, sustainability, food, and open lawns."],
    ["Vergelegen", "wine", "Heritage Estate", "Somerset West", "Western Cape", "Helderberg", "$$$", 4.8, 518, ["Heritage", "Gardens", "Cellar Tour"], ["Cellar Tour", "Gardens", "Restaurant"], "Historic Cape grandeur with serious gardens, wine, and mountain-backed lawns."],
    ["Klein Constantia", "wine", "Wine Estate", "Constantia", "Western Cape", "Cape Town", "$$$", 4.7, 326, ["Vin de Constance", "Historic", "Tasting Room"], ["Tasting Room", "Mountain Views", "Cellar Tour"], "A legendary Constantia estate famed for one of the Cape's most historic wines."],
    ["Creation Wines", "wine", "Wine Estate", "Hemel-en-Aarde", "Western Cape", "Hermanus", "$$$", 4.8, 452, ["Wine Pairing", "Mountain Views", "Culinary"], ["Tasting Room", "Restaurant", "Mountain Views"], "A Hemel-en-Aarde favourite for elegant pairings and cool-climate wines."],

    ["Ellerman House Spa", "wellness", "Private Spa", "Bantry Bay, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.7, 184, ["Private", "Ocean View", "Spa"], ["Spa", "Massage", "Hotel Wellness"], "A quiet wellness sanctuary wrapped in art, ocean light, and privacy."],
    ["Twelve Apostles Spa", "wellness", "Coastal Spa", "Camps Bay, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.7, 352, ["Coastal", "Spa", "Mountain"], ["Spa", "Massage", "Coastal"], "A coastal spa set between mountain and Atlantic, built for slow recovery."],
    ["Babylonstoren Garden Spa", "wellness", "Garden Spa", "Franschhoek", "Western Cape", "Franschhoek", "$$$", 4.8, 290, ["Garden", "Retreat", "Thermal"], ["Spa", "Detox", "Garden"], "A garden-led wellness experience with water rituals and farm calm."],
    ["One&Only Spa", "wellness", "Urban Resort Spa", "V&A Waterfront, Cape Town", "Western Cape", "Cape Town", "$$$$", 4.6, 262, ["Hotel Wellness", "Island Spa", "Luxury"], ["Spa", "Massage", "Hotel Wellness"], "An island-style city spa with polished treatment rooms and waterfront ease."],
    ["Bushmans Kloof Wellness", "wellness", "Wilderness Retreat", "Cederberg", "Western Cape", "Cederberg", "$$$$", 4.9, 176, ["Retreat", "Nature", "Rock Art"], ["Retreat", "Massage", "Mountain"], "A remote Cederberg retreat for stillness, nature, heritage, and restorative rituals."],
    ["Brookdale Health Hydro", "wellness", "Health Hydro", "KwaZulu-Natal Midlands", "KwaZulu-Natal", "Midlands", "$$$", 4.5, 215, ["Detox", "Retreat", "Hydro"], ["Detox", "Retreat", "Massage"], "A structured wellness hydro focused on reset, movement, and recovery."],
    ["The Oyster Box Spa", "wellness", "Hotel Spa", "Umhlanga, Durban", "KwaZulu-Natal", "Durban", "$$$$", 4.7, 329, ["Coastal", "Hotel Wellness", "Spa"], ["Spa", "Massage", "Coastal"], "A gracious coastal spa inside one of South Africa's great seaside hotels."],
    ["Sante Wellness Retreat", "wellness", "Wellness Retreat", "Paarl", "Western Cape", "Cape Winelands", "$$$$", 4.8, 238, ["Retreat", "Detox", "Vineyard"], ["Retreat", "Yoga", "Detox"], "A Cape Winelands retreat designed around sleep, movement, nutrition, and calm."],
  ];

  const slugify = (value) =>
    value
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const openingStatusFor = (index) => {
    if (index % 17 === 0) return "seasonal";
    if (index % 11 === 0) return "appointment";
    if (index % 13 === 0) return "closed";
    return "open";
  };

  const scoreBreakdownFor = (category, rating, index) => {
    const base = Math.min(99, Math.round(rating * 19.2));
    const shift = (amount) => Math.max(78, Math.min(99, base + amount - (index % 3)));
    const common = {
      service: shift(1),
      setting: shift(4),
      design: shift(0),
      value: shift(-5),
    };

    if (category === "eat") return { ...common, food: shift(3) };
    if (category === "safari") return { ...common, conservation: shift(4), experience: shift(2) };
    if (category === "wellness") return { ...common, wellness: shift(4), experience: shift(1) };
    return { ...common, experience: shift(2) };
  };

  const experiences = seeds.map((item, index) => {
    const [name, category, subcategory, location, province, region, priceTier, rating, reviewCount, badges, features, shortDescription] = item;
    const image = imageBank[category][index % imageBank[category].length];
    return {
      id: `${category}-${slugify(name)}`,
      slug: `${slugify(name)}-${category}`,
      name,
      category,
      subcategory,
      location,
      province,
      region,
      shortDescription,
      longDescription: `${shortDescription} Southern Luxe editors selected this experience for its sense of place, service rhythm, design quality, and value for travellers who want South Africa at its most considered.`,
      image,
      gallery: [image, imageBank[category][(index + 1) % imageBank[category].length], imageBank[category][(index + 2) % imageBank[category].length]],
      rating,
      reviewCount,
      priceTier,
      badges,
      features,
      highlights: [
        `${subcategory} experience in ${region}`,
        `${badges[0]} standard`,
        `${features[0]} with polished service`,
        "Curated by Southern Luxe editors",
      ],
      openingStatus: openingStatusFor(index),
      openingHours: [
        { day: "Monday to Thursday", open: "10:00", close: "18:00" },
        { day: "Friday to Saturday", open: "10:00", close: "21:00" },
        { day: "Sunday", open: "10:00", close: "16:00" },
      ],
      timezone: "Africa/Johannesburg",
      scoreBreakdown: scoreBreakdownFor(category, rating, index),
      coordinates: { lat: -33.9249 + (index % 7) * 0.18, lng: 18.4241 + (index % 5) * 0.24 },
      website: "https://southernluxe.example/concierge",
      phone: "+27 21 000 0000",
      address: `${location}, ${province}, South Africa`,
      faqs: [
        { question: "Is booking recommended?", answer: "Yes. Southern Luxe recommends booking ahead, especially for weekends and peak travel periods." },
        { question: "Is this suitable for first-time visitors?", answer: "Yes. The experience is accessible, polished, and a strong introduction to the region." },
        { question: "Can Southern Luxe help plan around it?", answer: "Yes. The service layer is prepared for future concierge and live availability integrations." },
      ],
      reviews: [
        { author: "Southern Luxe Editor", score: Math.round(rating * 2), text: "A confident, polished experience with a clear sense of place." },
        { author: "Verified Traveller", score: Math.max(8, Math.round(rating * 2) - 1), text: "Beautifully handled from arrival to departure, with thoughtful details throughout." },
      ],
    };
  });

  window.SL_CATEGORY_META = categoryMeta;
  window.SL_EXPERIENCES = experiences;
})();
