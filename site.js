const destinations = [
  {
    name: "Kathmandu",
    description: "Historic pagoda architecture in Kathmandu, Nepal",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Historic_Pagoda_Style_Architecture_in_Kathmandu_Durbar_Square-IMG_4069.jpg/1920px-Historic_Pagoda_Style_Architecture_in_Kathmandu_Durbar_Square-IMG_4069.jpg",
    photographer: "Bijay Chaurasia",
    source: "https://commons.wikimedia.org/wiki/File:Historic_Pagoda_Style_Architecture_in_Kathmandu_Durbar_Square-IMG_4069.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    name: "Pokhara",
    description: "Phewa Lake in Pokhara, Nepal",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Phewa_Lake_of_Pokhara_city.jpg/1920px-Phewa_Lake_of_Pokhara_city.jpg",
    photographer: "Iamavinashk",
    source: "https://commons.wikimedia.org/wiki/File:Phewa_Lake_of_Pokhara_city.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    name: "Bhaktapur",
    description: "Bhaktapur Durbar Square in Nepal",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Bhaktapur_Durbar_Square_4.jpg/1920px-Bhaktapur_Durbar_Square_4.jpg",
    photographer: "Janak Bhatta",
    source: "https://commons.wikimedia.org/wiki/File:Bhaktapur_Durbar_Square_4.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    name: "Mount Everest",
    description: "Mount Everest in the Nepal Himalayas",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Everest%2C_Himalayas.jpg/1920px-Everest%2C_Himalayas.jpg",
    photographer: "Vyacheslav Argenberg",
    source: "https://commons.wikimedia.org/wiki/File:Everest,_Himalayas.jpg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    name: "Chitwan",
    description: "An elephant at Chitwan National Park, Nepal",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Chitwan_national_Park.jpg/1920px-Chitwan_national_Park.jpg",
    photographer: "Sanjaya Adhikari",
    source: "https://commons.wikimedia.org/wiki/File:Chitwan_national_Park.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
];

const SEARCH_DESTINATION_FAVORITES_KEY = "searched-destination-favorites";

async function requestApiJson(path, options = {}) {
  let response;
  try {
    response = await fetch(path, { credentials: "same-origin", ...options });
  } catch (error) {
    console.error(`Could not reach ${path}.`, error);
    throw new Error("Could not reach the app server. Make sure it is running and try again.");
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error(`The server returned an unreadable response for ${path}.`, error);
    throw new Error("The server returned an unreadable response. Please try again.");
  }

  if (!response.ok) {
    throw new Error(result?.error || `The request failed with status ${response.status}.`);
  }
  return result;
}

function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function formatDestinationName(value) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase()
    .replace(/(^|[\s-])\p{L}/gu, (letter) => letter.toLocaleUpperCase());
}

function renderAssistantSources(container, sources) {
  const links = [];
  const uniqueUrls = new Set();

  (Array.isArray(sources) ? sources : []).forEach((source) => {
    if (typeof source?.url !== "string") return;
    let url;
    try {
      url = new URL(source.url);
    } catch {
      return;
    }
    if (url.protocol !== "https:" || uniqueUrls.has(url.href)) return;
    uniqueUrls.add(url.href);

    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = typeof source.title === "string" && source.title.trim()
      ? source.title.trim()
      : url.hostname;
    item.append(link);
    links.push(item);
  });

  container.replaceChildren(...links);
  container.hidden = links.length === 0;
  return links.length;
}

async function requestTravelAssistant(payload, signal) {
  let response;
  try {
    response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not connect to the travel assistant. Check that the Node server is running.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The travel assistant returned an unreadable response. Check that the Node server is running.");
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("The travel assistant returned an invalid response. Please try again.");
  }
  if (!response.ok) {
    throw new Error(result.error || "The travel assistant could not complete that request. Please try again.");
  }
  if (
    payload.mode === "destination" &&
    typeof result.summary !== "string"
  ) {
    throw new Error("Destination search returned an invalid response. Please try again.");
  }
  if (payload.mode === "chat" && (typeof result.reply !== "string" || !result.reply.trim())) {
    throw new Error("The travel assistant did not return an answer. Please try again.");
  }
  return result;
}

const heroImages = document.querySelector("#hero-images");
const imageLayers = Array.from(document.querySelectorAll(".hero-image"));
const destinationName = document.querySelector("#destination-name");
const photoAuthor = document.querySelector("#photo-author");
const photoLicense = document.querySelector("#photo-license");
const slideCount = document.querySelector("#slide-count");
const slideStatus = document.querySelector("#slide-status");
const profileLink = document.querySelector("#profile-link");
const profileMenu = document.querySelector("#profile-menu");
const profileName = document.querySelector("#profile-name");
const profileEmail = document.querySelector("#profile-email");
const logoutButton = document.querySelector("#logout-button");
const logoutStatus = document.querySelector("#logout-status");
const flightBookingToggle = document.querySelector("#flight-booking-toggle");
const flightSearchPanel = document.querySelector("#flight-search-panel");
const flightSearchForm = document.querySelector("#flight-search-form");
const flightOrigin = document.querySelector("#flight-origin");
const flightDestination = document.querySelector("#flight-destination");
const flightOriginOptions = document.querySelector("#flight-origin-options");
const flightDestinationOptions = document.querySelector("#flight-destination-options");
const flightTypeButtons = Array.from(document.querySelectorAll("[data-flight-type]"));
const flightDeparture = document.querySelector("#flight-departure");
const flightReturn = document.querySelector("#flight-return");
const flightPassengers = document.querySelector("#flight-passengers");
const flightSearchStatus = document.querySelector("#flight-search-status");
const flightInquiry = document.querySelector("#flight-inquiry");
const flightInquiryPassengers = document.querySelector("#flight-inquiry-passengers");
const flightInquiryStatus = document.querySelector("#flight-inquiry-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const airportDatasetUrls = {
  domestic: "data/nepal-airports.json?v=2",
  international: "data/world-airports.json",
};
const airportDatasetCache = new Map();
const airportById = new Map();
const selectedAirports = new Map();
const flightAirportFields = [
  { input: flightOrigin, list: flightOriginOptions, matches: [], activeIndex: -1 },
  { input: flightDestination, list: flightDestinationOptions, matches: [], activeIndex: -1 },
];
let currentAirports = [];
let activeFlightType = "";

let activeLayerIndex = 0;
let currentIndex = 0;
let loadRequest = 0;
let autoplayTimer;

function showDestination(index) {
  const destination = destinations[index];
  const request = ++loadRequest;
  const preload = new Image();

  preload.onload = () => {
    if (request !== loadRequest) return;

    const nextLayerIndex = 1 - activeLayerIndex;
    imageLayers[nextLayerIndex].style.backgroundImage = `url("${destination.image}")`;
    imageLayers[nextLayerIndex].classList.add("is-active");
    imageLayers[activeLayerIndex].classList.remove("is-active");
    heroImages.setAttribute("aria-label", destination.description);
    destinationName.textContent = destination.name;
    photoAuthor.textContent = destination.photographer;
    photoAuthor.href = destination.source;
    photoLicense.textContent = destination.license;
    photoLicense.href = destination.licenseUrl;
    slideCount.textContent = `${index + 1} / ${destinations.length}`;
    slideStatus.textContent = "";
    activeLayerIndex = nextLayerIndex;
    currentIndex = index;
  };

  preload.onerror = () => {
    if (request === loadRequest) {
      slideStatus.textContent = `Unable to load ${destination.name}. Try another destination.`;
    }
  };

  preload.src = destination.image;
}

function startAutoplay() {
  window.clearInterval(autoplayTimer);
  if (reducedMotion.matches || document.hidden) return;

  autoplayTimer = window.setInterval(() => {
    showDestination((currentIndex + 1) % destinations.length);
  }, 7000);
}

function setupDestinationFeatures() {
  const destinationSection = document.querySelector("#destinations");
  const searchForm = document.querySelector("#destination-search-form");
  const searchInput = document.querySelector("#destination-search");
  const featureStatus = document.querySelector("#destination-feature-status");
  const favoriteSection = document.querySelector("#favorite-destinations");
  const favoriteGrid = document.querySelector("#favorite-destinations-grid");
  const emptyState = document.querySelector("#favorite-empty-state");
  const favoriteToggle = document.querySelector("#toggle-favorites");
  const favoriteLabel = document.querySelector("#favorite-view-label");
  const favoriteCount = document.querySelector("#favorite-count");
  const aiDestinationResult = document.querySelector("#ai-destination-result");
  const aiDestinationHeading = document.querySelector("#ai-destination-heading");
  const aiDestinationResultsGrid = document.querySelector("#ai-destination-results-grid");
  const inquiryDialog = document.querySelector("#destination-inquiry-dialog");
  const inquiryForm = document.querySelector("#destination-inquiry-form");
  const inquiryDestination = document.querySelector("#destination-inquiry-destination");
  const inquiryNameInput = document.querySelector("#destination-inquiry-name");
  const inquiryPhoneInput = document.querySelector("#destination-inquiry-phone");
  const inquiryEmailInput = document.querySelector("#destination-inquiry-email");
  const inquiryStatus = document.querySelector("#destination-inquiry-status");
  const inquiryCloseButton = document.querySelector("#destination-inquiry-close");
  const inquiryCancelButton = document.querySelector("#destination-inquiry-cancel");
  const destinationGroups = Array.from(destinationSection.querySelectorAll(".destination-group"));
  const destinationCards = Array.from(destinationSection.querySelectorAll(".destination-group .destination-card"));
  const cardsById = new Map();
  const searchedDestinationsById = new Map();
  let destinationSearchController;

  function createDestinationSearchCard(summary, photo, name) {
    const card = document.createElement("article");
    card.className = "destination-card ai-destination-card";

    let imageUrl;
    let photoSourceUrl;
    try {
      imageUrl = new URL(photo?.url);
    } catch {
      imageUrl = undefined;
    }
    try {
      photoSourceUrl = new URL(photo?.sourceUrl);
    } catch {
      photoSourceUrl = undefined;
    }

    const hasCommonsPhoto =
      imageUrl?.protocol === "https:" &&
      imageUrl.hostname.endsWith(".wikimedia.org") &&
      photoSourceUrl?.protocol === "https:" &&
      photoSourceUrl.hostname === "commons.wikimedia.org";
    if (hasCommonsPhoto) {
      const image = document.createElement("img");
      image.src = imageUrl.href;
      image.alt = `View of ${name}`;
      image.loading = "lazy";
      card.append(image);
    } else {
      const art = document.createElement("div");
      art.className = "ai-destination-art";
      art.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = "TRAVEL SEARCH";
      art.append(label);
      card.append(art);
    }

    const copy = document.createElement("div");
    copy.className = "destination-card-copy";

    const category = document.createElement("p");
    category.className = "destination-country";
    category.textContent = `${name} · Travel guide`;

    const heading = document.createElement("h4");
    heading.textContent = name;

    const snippet = document.createElement("p");
    snippet.className = "ai-destination-snippet";
    snippet.textContent = summary;

    copy.append(category, heading, snippet);
    if (hasCommonsPhoto) {
      const photoCredit = document.createElement("p");
      photoCredit.className = "destination-credit";
      const artistLink = document.createElement("a");
      artistLink.href = photoSourceUrl.href;
      artistLink.target = "_blank";
      artistLink.rel = "noopener noreferrer";
      artistLink.textContent = typeof photo.artist === "string" && photo.artist.trim()
        ? photo.artist.trim()
        : "Wikimedia Commons contributor";
      photoCredit.append("Photo by ", artistLink);

      if (typeof photo.license === "string" && photo.license.trim()) {
        photoCredit.append(" · ");
        let licenseUrl;
        try {
          licenseUrl = new URL(photo.licenseUrl);
        } catch {
          licenseUrl = undefined;
        }
        if (licenseUrl?.protocol === "https:") {
          const licenseLink = document.createElement("a");
          licenseLink.href = licenseUrl.href;
          licenseLink.target = "_blank";
          licenseLink.rel = "noopener noreferrer";
          licenseLink.textContent = photo.license.trim();
          photoCredit.append(licenseLink);
        } else {
          photoCredit.append(document.createTextNode(photo.license.trim()));
        }
      }
      copy.append(photoCredit);
    }

    card.append(copy);
    return card;
  }

  function addFavoriteButton(card, id, name) {
    const favoriteButton = document.createElement("button");
    favoriteButton.className = "destination-favorite";
    favoriteButton.type = "button";
    favoriteButton.dataset.destinationId = id;
    favoriteButton.setAttribute("aria-pressed", "false");
    favoriteButton.setAttribute("aria-label", `Add ${name} to favorites`);
    favoriteButton.title = `Add ${name} to favorites`;

    const icon = document.createElement("span");
    icon.className = "favorite-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "♡";
    favoriteButton.append(icon);
    card.append(favoriteButton);
  }

  function saveInquiry(destinationName, contactInfo = {}) {
    return requestApiJson("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...contactInfo, destination: destinationName }),
    });
  }

  function addInquiryButton(card, name) {
    const inquiryButton = document.createElement("button");
    inquiryButton.className = "destination-inquiry";
    inquiryButton.type = "button";
    inquiryButton.textContent = "Inquiry";
    inquiryButton.setAttribute("aria-label", `Inquire about ${name}`);
    card.append(inquiryButton);
  }

  function searchedDestinationId(name) {
    return `search-${normalizeSearchText(name).replace(/\s+/g, "-")}`;
  }

  function destinationId(card) {
    return normalizeSearchText(card.querySelector("h4").textContent).replace(/\s+/g, "-");
  }

  destinationCards.forEach((card) => {
    const id = destinationId(card);
    card.dataset.destinationId = id;
    cardsById.set(id, card);
    const name = card.querySelector("h4").textContent.trim();
    addFavoriteButton(card, id, name);
    addInquiryButton(card, name);
  });

  function restoreSearchedFavorites() {
    try {
      const saved = localStorage.getItem(SEARCH_DESTINATION_FAVORITES_KEY);
      if (!saved) return;
      const searchedDestinations = JSON.parse(saved);
      if (!Array.isArray(searchedDestinations)) {
        throw new TypeError("Saved searched destinations must be an array.");
      }

      searchedDestinations.forEach((destination) => {
        if (
          !destination ||
          typeof destination.name !== "string" ||
          typeof destination.summary !== "string"
        ) {
          throw new TypeError("A saved searched destination is invalid.");
        }
        const name = formatDestinationName(destination.name);
        const id = searchedDestinationId(name);
        const card = createDestinationSearchCard(
          destination.summary,
          destination.photo,
          name,
        );
        card.dataset.destinationId = id;
        cardsById.set(id, card);
        searchedDestinationsById.set(id, {
          name,
          summary: destination.summary,
          photo: destination.photo || null,
        });
        addFavoriteButton(card, id, name);
        addInquiryButton(card, name);
      });
    } catch (error) {
      console.error("Could not restore searched destination favorites.", error);
      featureStatus.textContent = "Saved searched destinations could not be loaded from this browser.";
    }
  }

  restoreSearchedFavorites();

  function readFavorites() {
    try {
      const savedFavorites = localStorage.getItem("favorite-destinations");
      if (!savedFavorites) return new Set();

      const parsed = JSON.parse(savedFavorites);
      if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) {
        throw new TypeError("Saved favorites must be an array of destination IDs.");
      }
      return new Set(parsed.filter((id) => cardsById.has(id)));
    } catch (error) {
      console.error("Could not read saved favorite destinations.", error);
      featureStatus.textContent = "Saved favorites could not be loaded from this browser.";
      return new Set();
    }
  }

  let favorites = readFavorites();

  function updateFavoriteButtons() {
    destinationSection.querySelectorAll(".destination-favorite").forEach((button) => {
      const id = button.dataset.destinationId;
      const name = cardsById.get(id)?.querySelector("h4").textContent.trim();
      const isFavorite = favorites.has(id);
      const label = `${isFavorite ? "Remove" : "Add"} ${name} ${isFavorite ? "from" : "to"} favorites`;
      button.setAttribute("aria-pressed", String(isFavorite));
      button.setAttribute("aria-label", label);
      button.title = label;
      button.querySelector(".favorite-icon").textContent = isFavorite ? "♥" : "♡";
    });

    favoriteCount.textContent = String(favorites.size);
  }

  function renderFavorites() {
    const favoriteCards = Array.from(favorites, (id) => cardsById.get(id))
      .filter(Boolean)
      .map((card) => card.cloneNode(true));
    favoriteGrid.replaceChildren(...favoriteCards);
    emptyState.hidden = favoriteCards.length > 0;
    updateFavoriteButtons();
  }

  function saveFavorites() {
    try {
      localStorage.setItem("favorite-destinations", JSON.stringify(Array.from(favorites)));
      localStorage.setItem(
        SEARCH_DESTINATION_FAVORITES_KEY,
        JSON.stringify(Array.from(favorites, (id) => searchedDestinationsById.get(id)).filter(Boolean)),
      );
      return true;
    } catch (error) {
      console.error("Could not save favorite destinations.", error);
      featureStatus.textContent = "Favorites could not be saved in this browser.";
      return false;
    }
  }

  function getSearchableText(card) {
    const description = Array.from(
      card.querySelectorAll(".destination-card-copy > p:not(.destination-country):not(.destination-credit)"),
      (paragraph) => paragraph.textContent,
    );
    return normalizeSearchText([
      card.querySelector("h4").textContent,
      card.querySelector(".destination-country").textContent,
      card.querySelector("img").alt,
      ...description,
    ].join(" "));
  }

  function searchDestinations(query) {
    const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
    let matchCount = 0;

    destinationGroups.forEach((group) => {
      let groupMatchCount = 0;
      group.querySelectorAll(".destination-card").forEach((card) => {
        const matches = tokens.every((token) => getSearchableText(card).includes(token));
        card.hidden = !matches;
        if (matches) groupMatchCount += 1;
      });

      group.hidden = groupMatchCount === 0;
      matchCount += groupMatchCount;
    });

    featureStatus.textContent = tokens.length === 0
      ? `Showing all ${matchCount} destinations.`
      : matchCount > 0
        ? `Showing ${matchCount} ${matchCount === 1 ? "destination" : "destinations"} matching "${query.trim()}".`
        : `No destinations found for "${query.trim()}". Try another search.`;
    return matchCount;
  }

  searchInput.addEventListener("input", () => {
    if (searchInput.value.trim()) return;

    destinationSearchController?.abort();
    destinationSearchController = undefined;
    searchDestinations("");
    aiDestinationResult.hidden = true;
    aiDestinationResultsGrid.replaceChildren();
    favoriteSection.hidden = true;
    favoriteToggle.setAttribute("aria-expanded", "false");
    favoriteLabel.textContent = "View favorite destinations";
    featureStatus.textContent = "";
  });

  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();
    destinationSearchController?.abort();
    aiDestinationResult.hidden = true;
    aiDestinationResultsGrid.replaceChildren();
    const matchCount = searchDestinations(query);
    if (matchCount > 0 || !normalizeSearchText(query)) return;

    const controller = new AbortController();
    destinationSearchController = controller;
    featureStatus.textContent = `No listed destination matches "${query}". Searching current travel information…`;
    try {
      const result = await requestTravelAssistant({ mode: "destination", message: query }, controller.signal);
      if (destinationSearchController !== controller) return;
      if (!result.summary.trim()) {
        featureStatus.textContent = `Tavily found no destination overview for "${query}". Try a more specific place name.`;
        return;
      }
      const name = formatDestinationName(query);
      const id = searchedDestinationId(name);
      const searchedDestination = {
        name,
        summary: result.summary,
        photo: result.photo,
      };
      const card = createDestinationSearchCard(
        searchedDestination.summary,
        searchedDestination.photo,
        name,
      );
      card.dataset.destinationId = id;
      cardsById.set(id, card);
      searchedDestinationsById.set(id, searchedDestination);
      addFavoriteButton(card, id, name);
      addInquiryButton(card, name);
      aiDestinationHeading.textContent = `Destination guide for ${name}`;
      aiDestinationResultsGrid.replaceChildren(card);
      aiDestinationResult.hidden = false;
      updateFavoriteButtons();
      featureStatus.textContent = `No listed destination matched "${query}". A travel guide is ready below. Verify important details with official sources.`;
    } catch (error) {
      if (error.name === "AbortError") return;
      featureStatus.textContent = error.message || "Destination search failed. Please try again.";
    } finally {
      if (destinationSearchController === controller) destinationSearchController = undefined;
    }
  });

  favoriteToggle.addEventListener("click", () => {
    const isOpening = favoriteSection.hidden;
    favoriteSection.hidden = !isOpening;
    favoriteToggle.setAttribute("aria-expanded", String(isOpening));
    favoriteLabel.textContent = isOpening ? "Hide favorite destinations" : "View favorite destinations";
    if (isOpening) {
      renderFavorites();
      featureStatus.textContent = favorites.size === 0
        ? "You have no favorite destinations yet."
        : `Showing ${favorites.size} favorite ${favorites.size === 1 ? "destination" : "destinations"}.`;
    }
  });

  destinationSection.addEventListener("click", async (event) => {
    const inquiryButton = event.target.closest(".destination-inquiry");
    if (inquiryButton) {
      const name = inquiryButton.closest(".destination-card")?.querySelector("h4")?.textContent.trim();
      if (!name) {
        console.error("Could not open an inquiry because the destination name is missing.");
        return;
      }
      inquiryButton.disabled = true;
      try {
        const { user } = await requestApiJson("/api/accounts/session", { method: "GET" });
        if (user) {
          const result = await saveInquiry(name);
          featureStatus.textContent = result.message;
          return;
        }

        inquiryForm.reset();
        inquiryStatus.hidden = true;
        inquiryStatus.textContent = "";
        inquiryDestination.textContent = name;
        inquiryDialog.showModal();
        inquiryNameInput.focus();
      } catch (error) {
        featureStatus.textContent = error.message || "Could not save your inquiry. Please try again.";
      } finally {
        inquiryButton.disabled = false;
      }
      return;
    }

    const button = event.target.closest(".destination-favorite");
    if (!button) return;

    const { destinationId: id } = button.dataset;
    const name = cardsById.get(id)?.querySelector("h4").textContent.trim();
    if (!name) return;

    const wasFavorite = favorites.has(id);
    if (wasFavorite) favorites.delete(id);
    else favorites.add(id);

    const saved = saveFavorites();
    if (!saved) {
      if (wasFavorite) favorites.add(id);
      else favorites.delete(id);
      renderFavorites();
      return;
    }
    renderFavorites();
    featureStatus.textContent = wasFavorite
      ? `${name} removed from favorites.`
      : `${name} added to favorites.`;
  });

  inquiryCloseButton.addEventListener("click", () => inquiryDialog.close());
  inquiryCancelButton.addEventListener("click", () => inquiryDialog.close());
  inquiryDialog.addEventListener("click", (event) => {
    if (event.target === inquiryDialog) inquiryDialog.close();
  });
  inquiryDialog.addEventListener("close", () => {
    inquiryForm.reset();
    inquiryDestination.textContent = "";
    inquiryStatus.hidden = true;
    inquiryStatus.textContent = "";
  });
  inquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const destinationName = inquiryDestination.textContent.trim();
    const submitButton = inquiryForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    inquiryStatus.textContent = "Saving your inquiry...";
    inquiryStatus.hidden = false;
    try {
      const result = await saveInquiry(destinationName, {
        name: inquiryNameInput.value.trim(),
        phone: inquiryPhoneInput.value.trim(),
        email: inquiryEmailInput.value.trim(),
      });
      inquiryDialog.close();
      featureStatus.textContent = result.message;
    } catch (error) {
      inquiryStatus.textContent = error.message || "Could not save your inquiry. Please try again.";
    } finally {
      submitButton.disabled = false;
    }
  });

  renderFavorites();
}

document.querySelector("#previous-destination").addEventListener("click", () => {
  showDestination((currentIndex - 1 + destinations.length) % destinations.length);
  startAutoplay();
});

document.querySelector("#next-destination").addEventListener("click", () => {
  showDestination((currentIndex + 1) % destinations.length);
  startAutoplay();
});

function setupFlightSearch() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayString = today.toISOString().slice(0, 10);
  flightDeparture.min = todayString;
  flightReturn.min = todayString;

  function clearSearchStatus() {
    flightSearchStatus.hidden = true;
    flightSearchStatus.textContent = "";
    flightInquiryStatus.hidden = true;
    flightInquiryStatus.textContent = "";
  }

  function loadAirports(type) {
    if (!airportDatasetCache.has(type)) {
      const request = fetch(airportDatasetUrls[type]).then((response) => {
        if (!response.ok) {
          throw new Error(`Airport data request failed with status ${response.status}.`);
        }
        return response.json();
      });
      airportDatasetCache.set(type, request);
    }

    return airportDatasetCache.get(type).catch((error) => {
      airportDatasetCache.delete(type);
      throw error;
    });
  }

  function formatAirportLabel(airport) {
    const city = airport.city && airport.city.toLowerCase() !== airport.name.toLowerCase()
      ? `${airport.city}, `
      : "";
    return `${airport.name} (${airport.code}) — ${city}${airport.country}`;
  }

  function renderPassengerFields(count) {
    const fields = document.createDocumentFragment();
    const previousValues = new Map(
      Array.from(flightInquiryPassengers.querySelectorAll("input"), (input) => [input.id, input.value]),
    );

    for (let passengerNumber = 1; passengerNumber <= count; passengerNumber += 1) {
      const fieldset = document.createElement("fieldset");
      fieldset.className = "flight-passenger-card";
      const legend = document.createElement("legend");
      legend.textContent = `Passenger ${passengerNumber}`;
      fieldset.append(legend);

      const passengerFields = document.createElement("div");
      passengerFields.className = "flight-passenger-fields";

      [
        {
          key: "name",
          label: "Full name (required)",
          type: "text",
          required: true,
          autocomplete: passengerNumber === 1 ? "name" : "off",
          maxLength: 100,
        },
        {
          key: "phone",
          label: passengerNumber === 1 ? "Phone number (required)" : "Phone number (optional)",
          type: "tel",
          required: passengerNumber === 1,
          autocomplete: passengerNumber === 1 ? "tel" : "off",
          maxLength: 30,
        },
        {
          key: "email",
          label: "Email (optional)",
          type: "email",
          required: false,
          autocomplete: passengerNumber === 1 ? "email" : "off",
          maxLength: 254,
        },
      ].forEach((field) => {
        const inputId = `flight-passenger-${field.key}-${passengerNumber}`;
        const label = document.createElement("label");
        label.className = "flight-search-field";
        label.htmlFor = inputId;
        label.textContent = field.label;

        const input = document.createElement("input");
        input.id = inputId;
        input.type = field.type;
        input.autocomplete = field.autocomplete;
        input.maxLength = field.maxLength;
        input.required = field.required;
        input.value = previousValues.get(inputId) || "";
        label.append(input);
        passengerFields.append(label);
      });

      fieldset.append(passengerFields);
      fields.append(fieldset);
    }

    flightInquiryPassengers.replaceChildren(fields);
  }

  function updatePassengerFields() {
    clearSearchStatus();
    const count = Number(flightPassengers.value);
    if (
      !flightPassengers.value ||
      !Number.isInteger(count) ||
      count < Number(flightPassengers.min) ||
      count > Number(flightPassengers.max)
    ) {
      flightInquiry.hidden = true;
      flightInquiryPassengers.replaceChildren();
      return;
    }

    if (flightInquiryPassengers.children.length !== count) {
      renderPassengerFields(count);
    }
    flightInquiry.hidden = false;
  }

  function closeAirportSuggestions(field) {
    field.list.hidden = true;
    field.input.setAttribute("aria-expanded", "false");
    field.input.removeAttribute("aria-activedescendant");
    field.activeIndex = -1;
  }

  function renderAirportSuggestions(field) {
    const queryTokens = normalizeSearchText(field.input.value).split(/\s+/).filter(Boolean);
    field.matches = [];
    field.activeIndex = -1;
    field.list.replaceChildren();

    if (queryTokens.join("").length < 2) {
      closeAirportSuggestions(field);
      return;
    }

    field.matches = currentAirports
      .filter((airport) => queryTokens.every((token) => airport.searchText.includes(token)))
      .slice(0, 8);

    if (field.matches.length === 0) {
      const emptyOption = document.createElement("li");
      emptyOption.setAttribute("role", "option");
      emptyOption.setAttribute("aria-disabled", "true");
      emptyOption.textContent = "No airports found. Try a city, country, or code.";
      field.list.append(emptyOption);
    } else {
      field.matches.forEach((airport, index) => {
        const option = document.createElement("li");
        option.id = `${field.input.id}-option-${index}`;
        option.className = "airport-suggestion";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.dataset.airportId = airport.id;

        const name = document.createElement("span");
        name.className = "airport-suggestion-name";
        name.textContent = `${airport.name} (${airport.code})`;
        const location = document.createElement("span");
        location.className = "airport-suggestion-location";
        location.textContent = [airport.city, airport.country].filter(Boolean).join(", ");
        option.append(name, location);
        field.list.append(option);
      });
    }

    field.list.hidden = false;
    field.input.setAttribute("aria-expanded", "true");
  }

  function chooseAirport(field, airport) {
    field.input.value = formatAirportLabel(airport);
    selectedAirports.set(field.input.id, airport);
    field.input.setCustomValidity("");
    closeAirportSuggestions(field);
    clearSearchStatus();
  }

  function setupAirportField(field) {
    field.input.addEventListener("input", () => {
      selectedAirports.delete(field.input.id);
      field.input.setCustomValidity("");
      if (field.input === flightOrigin) flightDestination.setCustomValidity("");
      clearSearchStatus();
      renderAirportSuggestions(field);
    });
    field.input.addEventListener("focus", () => {
      if (field.input.value.trim().length >= 2) renderAirportSuggestions(field);
    });
    field.input.addEventListener("blur", () => closeAirportSuggestions(field));
    field.input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAirportSuggestions(field);
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (field.list.hidden) renderAirportSuggestions(field);
        const options = Array.from(field.list.querySelectorAll('[role="option"]:not([aria-disabled="true"])'));
        if (options.length === 0) return;

        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const currentIndex = field.activeIndex < 0
          ? (direction === 1 ? -1 : 0)
          : field.activeIndex;
        field.activeIndex = (currentIndex + direction + options.length) % options.length;
        options.forEach((option, index) => {
          option.setAttribute("aria-selected", String(index === field.activeIndex));
        });
        field.input.setAttribute("aria-activedescendant", options[field.activeIndex].id);
      } else if (event.key === "Enter" && !field.list.hidden && field.matches.length > 0) {
        event.preventDefault();
        const airport = field.matches[Math.max(field.activeIndex, 0)];
        chooseAirport(field, airport);
      }
    });
    field.list.addEventListener("mousedown", (event) => event.preventDefault());
    field.list.addEventListener("click", (event) => {
      const option = event.target.closest("[data-airport-id]");
      if (!option) return;
      const airport = airportById.get(option.dataset.airportId);
      if (airport) chooseAirport(field, airport);
    });
  }

  async function chooseFlightType(type) {
    activeFlightType = type;
    flightTypeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.flightType === type));
    });
    airportById.clear();
    selectedAirports.clear();
    currentAirports = [];
    flightAirportFields.forEach((field) => {
      field.matches = [];
      field.input.value = "";
      field.input.disabled = true;
      field.input.setCustomValidity("");
      field.input.placeholder = type === "domestic"
        ? "Search Nepal airports"
        : "Search airport, city, country, or code";
      field.list.replaceChildren();
      closeAirportSuggestions(field);
    });
    flightReturn.setCustomValidity("");
    clearSearchStatus();

    try {
      const airports = await loadAirports(type);
      if (activeFlightType !== type) return;

      currentAirports = airports.map((airport) => ({
        ...airport,
        searchText: normalizeSearchText(
          [airport.name, airport.city, airport.country, airport.code, airport.id]
            .filter(Boolean)
            .join(" "),
        ),
      }));
      currentAirports.forEach((airport) => airportById.set(airport.id, airport));
      flightAirportFields.forEach((field) => {
        field.input.disabled = false;
      });
      flightOrigin.focus();
    } catch (error) {
      if (activeFlightType !== type) return;
      console.error("Could not load airport options.", error);
      flightSearchStatus.textContent = "Airport options could not be loaded. Please try selecting the flight type again.";
      flightSearchStatus.hidden = false;
    }
  }

  flightBookingToggle.addEventListener("click", () => {
    const isOpening = flightBookingToggle.getAttribute("aria-expanded") !== "true";
    flightBookingToggle.setAttribute("aria-expanded", String(isOpening));
    flightSearchPanel.hidden = !isOpening;
    if (isOpening) {
      const activeButton = flightTypeButtons.find((button) => button.getAttribute("aria-pressed") === "true");
      (activeButton || flightTypeButtons[0]).focus();
    }
  });

  flightTypeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      chooseFlightType(button.dataset.flightType);
    });
  });

  flightAirportFields.forEach(setupAirportField);
  flightDeparture.addEventListener("input", () => {
    flightReturn.setCustomValidity("");
    clearSearchStatus();
  });
  flightReturn.addEventListener("input", () => {
    flightReturn.setCustomValidity("");
    clearSearchStatus();
  });
  ["focus", "input", "change"].forEach((eventName) => {
    flightPassengers.addEventListener(eventName, updatePassengerFields);
  });

  flightSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!activeFlightType) {
      flightSearchStatus.textContent = "Choose Domestic or International before selecting airports.";
      flightSearchStatus.hidden = false;
      flightTypeButtons[0].focus();
      return;
    }

    const origin = selectedAirports.get(flightOrigin.id);
    if (!origin) {
      flightOrigin.setCustomValidity("Choose an airport from the suggestions.");
      flightOrigin.reportValidity();
      return;
    }

    const destination = selectedAirports.get(flightDestination.id);
    if (!destination) {
      flightDestination.setCustomValidity("Choose an airport from the suggestions.");
      flightDestination.reportValidity();
      return;
    }

    if (origin.id === destination.id) {
      flightDestination.setCustomValidity("Choose a destination airport different from your starting airport.");
      flightDestination.reportValidity();
      return;
    }

    if (flightReturn.value && flightReturn.value < flightDeparture.value) {
      flightReturn.setCustomValidity("Return date cannot be before your departure date.");
      flightReturn.reportValidity();
      return;
    }

    const tripType = activeFlightType === "domestic" ? "Domestic" : "International";
    flightInquiryStatus.textContent = `${tripType} inquiry details are complete for ${formatAirportLabel(origin)} to ${formatAirportLabel(destination)}. This demo does not send or save them.`;
    flightInquiryStatus.hidden = false;
  });

  flightSearchForm.addEventListener("input", () => {
    flightInquiryStatus.hidden = true;
    flightInquiryStatus.textContent = "";
  });
}

function setupTravelAssistant() {
  const toggle = document.querySelector("#travel-assistant-toggle");
  const panel = document.querySelector("#travel-assistant-panel");
  const closeButton = document.querySelector("#travel-assistant-close");
  const form = document.querySelector("#travel-assistant-form");
  const input = document.querySelector("#travel-assistant-input");
  const sendButton = document.querySelector("#travel-assistant-send");
  const messages = document.querySelector("#travel-assistant-messages");
  const conversation = [];

  function setOpen(isOpen) {
    panel.hidden = !isOpen;
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) input.focus();
    else toggle.focus();
  }

  function addMessage(role, text, sources = [], pending = false) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message--${role}${pending ? " assistant-message--pending" : ""}`;
    message.textContent = text;
    if (Array.isArray(sources) && sources.length > 0) {
      const sourceList = document.createElement("ul");
      sourceList.className = "assistant-sources";
      renderAssistantSources(sourceList, sources);
      if (!sourceList.hidden) message.append(sourceList);
    }
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => setOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || sendButton.disabled) return;

    const history = conversation.slice(-8);
    addMessage("user", message);
    conversation.push({ role: "user", content: message });
    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;
    const pendingMessage = addMessage("bot", "Thinking…", [], true);

    try {
      const result = await requestTravelAssistant({ mode: "chat", message, history });
      pendingMessage.remove();
      addMessage("bot", result.reply, result.sources);
      conversation.push({ role: "assistant", content: result.reply });
    } catch (error) {
      pendingMessage.remove();
      addMessage("bot", error.message || "I couldn't answer right now. Please try again.");
    } finally {
      input.disabled = false;
      sendButton.disabled = false;
      input.focus();
    }
  });
}

async function setupProfile() {
  let session;
  try {
    ({ user: session } = await requestApiJson("/api/accounts/session", { method: "GET" }));
  } catch (error) {
    console.error("Could not load the account session.", error);
    profileLink.title = error.message || "Could not load your profile. Try again later.";
    return;
  }
  if (!session) return;

  if (
    typeof session.name !== "string" ||
    !session.name.trim() ||
    typeof session.email !== "string" ||
    !session.email.trim()
  ) {
    console.error("The account session is missing a valid name or email.");
    profileLink.title = "Your profile is incomplete. Log in again.";
    return;
  }

  profileName.textContent = session.name;
  profileEmail.textContent = session.email;
  profileLink.href = "#profile-menu";
  profileLink.setAttribute("aria-haspopup", "true");
  profileLink.setAttribute("aria-controls", "profile-menu");
  profileLink.setAttribute("aria-expanded", "false");

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutStatus.hidden = true;
    try {
      await requestApiJson("/api/accounts/logout", { method: "POST" });
      window.location.reload();
    } catch (error) {
      console.error("Could not end the account session.", error);
      logoutStatus.textContent = error.message || "Could not log out. Please try again.";
      logoutStatus.hidden = false;
      logoutButton.disabled = false;
    }
  });

  profileLink.addEventListener("click", (event) => {
    event.preventDefault();
    profileMenu.hidden = !profileMenu.hidden;
    profileLink.setAttribute("aria-expanded", String(!profileMenu.hidden));
  });

  document.addEventListener("click", (event) => {
    if (!profileMenu.contains(event.target) && !profileLink.contains(event.target)) {
      profileMenu.hidden = true;
      profileLink.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !profileMenu.hidden) {
      profileMenu.hidden = true;
      profileLink.setAttribute("aria-expanded", "false");
      profileLink.focus();
    }
  });
}

setupFlightSearch();
setupDestinationFeatures();
setupTravelAssistant();
setupProfile();
document.addEventListener("visibilitychange", startAutoplay);
startAutoplay();
