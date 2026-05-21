(function () {
  const keys = {
    users: "southern-luxe-demo-users",
    session: "southern-luxe-demo-session",
    collections: "southern-luxe-user-collections",
  };

  const defaultPreferences = {
    categories: ["safari", "wine", "stay"],
    provinces: ["Western Cape", "Mpumalanga"],
    budget: "$$$$",
    styles: ["Fine Dining", "Safari", "Coastal", "Wine"],
  };

  function readJson(key, fallback) {
    try {
      return JSON.parse(window.localStorage.getItem(key) || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function uid() {
    return `sl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function initialsFor(name = "", email = "") {
    const words = String(name || email || "SL").trim().split(/\s+/).filter(Boolean);
    return words.slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "SL";
  }

  async function digest(value) {
    const bytes = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt = uid()) {
    return { salt, hash: await digest(`${salt}:${password}`) };
  }

  function users() {
    return readJson(keys.users, []);
  }

  function saveUsers(nextUsers) {
    writeJson(keys.users, nextUsers);
  }

  function publicUser(user) {
    if (!user) return null;
    const { passwordHash, passwordSalt, ...safe } = user;
    return safe;
  }

  function currentUser() {
    const session = readJson(keys.session, null);
    if (!session?.userId) return null;
    return publicUser(users().find((user) => user.id === session.userId));
  }

  async function register({ name, email, password, location = "South Africa" }) {
    const cleanEmail = normalizeEmail(email);
    const cleanName = String(name || "").trim();
    if (!cleanName) throw new Error("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) throw new Error("Please enter a valid email address.");
    if (String(password || "").length < 8) throw new Error("Use at least 8 characters for the demo password.");
    const existing = users();
    if (existing.some((user) => user.email === cleanEmail)) throw new Error("That email already has a Southern Luxe demo profile.");
    const passwordRecord = await hashPassword(password);
    const user = {
      id: uid(),
      name: cleanName,
      email: cleanEmail,
      location,
      role: "Southern Luxe Member",
      initials: initialsFor(cleanName, cleanEmail),
      preferences: defaultPreferences,
      createdAt: new Date().toISOString(),
      passwordHash: passwordRecord.hash,
      passwordSalt: passwordRecord.salt,
    };
    saveUsers([...existing, user]);
    writeJson(keys.session, { userId: user.id, signedInAt: new Date().toISOString() });
    ensureDefaultCollections(user.id);
    return publicUser(user);
  }

  async function login({ email, password }) {
    const cleanEmail = normalizeEmail(email);
    const user = users().find((item) => item.email === cleanEmail);
    if (!user) throw new Error("No Southern Luxe demo profile found for that email.");
    const attempted = await hashPassword(password, user.passwordSalt);
    if (attempted.hash !== user.passwordHash) throw new Error("The password did not match this demo profile.");
    writeJson(keys.session, { userId: user.id, signedInAt: new Date().toISOString() });
    ensureDefaultCollections(user.id);
    return publicUser(user);
  }

  function logout() {
    window.localStorage.removeItem(keys.session);
  }

  function updateProfile(updates) {
    const user = currentUser();
    if (!user) return null;
    const nextUsers = users().map((item) => {
      if (item.id !== user.id) return item;
      const next = { ...item, ...updates };
      next.initials = initialsFor(next.name, next.email);
      return next;
    });
    saveUsers(nextUsers);
    return currentUser();
  }

  function updatePreferences(preferences) {
    const user = currentUser();
    if (!user) return null;
    return updateProfile({ preferences: { ...defaultPreferences, ...user.preferences, ...preferences } });
  }

  function allCollections() {
    return readJson(keys.collections, {});
  }

  function ensureDefaultCollections(userId) {
    const collections = allCollections();
    if (!collections[userId]) {
      collections[userId] = [
        { id: uid(), name: "Cape Town Weekend", itemIds: [], createdAt: new Date().toISOString() },
        { id: uid(), name: "Safari Wishlist", itemIds: [], createdAt: new Date().toISOString() },
        { id: uid(), name: "Wine Country", itemIds: [], createdAt: new Date().toISOString() },
      ];
      writeJson(keys.collections, collections);
    }
    return collections[userId];
  }

  function getCollections() {
    const user = currentUser();
    if (!user) return [];
    return ensureDefaultCollections(user.id);
  }

  function createCollection(name) {
    const user = currentUser();
    if (!user) throw new Error("Sign in to create a collection.");
    const cleanName = String(name || "").trim();
    if (!cleanName) throw new Error("Name the collection first.");
    const collections = allCollections();
    const next = { id: uid(), name: cleanName, itemIds: [], createdAt: new Date().toISOString() };
    collections[user.id] = [...ensureDefaultCollections(user.id), next];
    writeJson(keys.collections, collections);
    return next;
  }

  function toggleCollectionItem(collectionId, itemId) {
    const user = currentUser();
    if (!user) throw new Error("Sign in to update a collection.");
    const collections = allCollections();
    collections[user.id] = ensureDefaultCollections(user.id).map((collection) => {
      if (collection.id !== collectionId) return collection;
      const itemIds = new Set(collection.itemIds || []);
      if (itemIds.has(itemId)) itemIds.delete(itemId);
      else itemIds.add(itemId);
      return { ...collection, itemIds: [...itemIds] };
    });
    writeJson(keys.collections, collections);
    return collections[user.id];
  }

  window.SouthernLuxeAuth = {
    isDemo: true,
    keys,
    currentUser,
    register,
    login,
    logout,
    updateProfile,
    updatePreferences,
    getCollections,
    createCollection,
    toggleCollectionItem,
  };
})();
