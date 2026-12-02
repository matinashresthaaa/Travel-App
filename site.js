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
          label: passengerNumber === 1 ? "Email (required)" : "Email (optional)",
          type: "email",
          required: passengerNumber === 1,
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

  function normalizeAirportSearch(value) {
    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function closeAirportSuggestions(field) {
    field.list.hidden = true;
    field.input.setAttribute("aria-expanded", "false");
    field.input.removeAttribute("aria-activedescendant");
    field.activeIndex = -1;
  }

  function renderAirportSuggestions(field) {
    const queryTokens = normalizeAirportSearch(field.input.value).split(/\s+/).filter(Boolean);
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
        searchText: normalizeAirportSearch(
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

function setupProfile() {
  const storedSession = localStorage.getItem("account-portal-session");
  if (!storedSession) return;

  let session;
  try {
    session = JSON.parse(storedSession);
  } catch (error) {
    console.error("Could not read the saved profile session.", error);
    profileLink.title = "Saved profile could not be read. Log in again.";
    return;
  }

  if (
    !session ||
    typeof session.name !== "string" ||
    !session.name.trim() ||
    typeof session.email !== "string" ||
    !session.email.trim()
  ) {
    console.error("The saved profile session is missing a valid name or email.");
    profileLink.title = "Saved profile is incomplete. Log in again.";
    return;
  }

  profileName.textContent = session.name;
  profileEmail.textContent = session.email;
  profileLink.href = "#profile-menu";
  profileLink.setAttribute("aria-haspopup", "true");
  profileLink.setAttribute("aria-controls", "profile-menu");
  profileLink.setAttribute("aria-expanded", "false");

  logoutButton.addEventListener("click", () => {
    try {
      localStorage.removeItem("account-portal-session");
    } catch (error) {
      console.error("Could not clear the saved profile session.", error);
      logoutStatus.textContent = "Could not log out. Please try again.";
      logoutStatus.hidden = false;
      return;
    }

    window.location.reload();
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
setupProfile();
document.addEventListener("visibilitychange", startAutoplay);
startAutoplay();
