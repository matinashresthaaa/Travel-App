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
const flightType = document.querySelector("#flight-type");
const flightSearchForm = document.querySelector("#flight-search-form");
const flightOrigin = document.querySelector("#flight-origin");
const flightDestination = document.querySelector("#flight-destination");
const flightOriginLabel = document.querySelector("#flight-origin-label");
const flightDestinationLabel = document.querySelector("#flight-destination-label");
const flightDeparture = document.querySelector("#flight-departure");
const flightReturn = document.querySelector("#flight-return");
const flightPassengers = document.querySelector("#flight-passengers");
const flightSearchStatus = document.querySelector("#flight-search-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const nepalAirports = [
  { code: "KTM", name: "Kathmandu - Tribhuvan International" },
  { code: "PKR", name: "Pokhara - Pokhara International" },
  { code: "BWA", name: "Bhairahawa - Gautam Buddha International" },
  { code: "BIR", name: "Biratnagar" },
  { code: "KEP", name: "Nepalgunj" },
  { code: "BHR", name: "Bharatpur" },
  { code: "JKR", name: "Janakpur" },
  { code: "BDP", name: "Bhadrapur - Chandragadhi" },
  { code: "DHI", name: "Dhangadhi" },
  { code: "SIF", name: "Simara" },
  { code: "TMI", name: "Tumlingtar" },
  { code: "LUA", name: "Lukla - Tenzing-Hillary" },
  { code: "JMO", name: "Jomsom" },
  { code: "RHP", name: "Ramechhap - Manthali" },
];

const internationalAirportGroups = [
  { country: "Australia", airports: [{ code: "SYD", name: "Sydney" }, { code: "MEL", name: "Melbourne" }] },
  { country: "Bangladesh", airports: [{ code: "DAC", name: "Dhaka" }] },
  { country: "Bhutan", airports: [{ code: "PBH", name: "Paro" }] },
  { country: "Cambodia", airports: [{ code: "KTI", name: "Phnom Penh" }] },
  { country: "Canada", airports: [{ code: "YYZ", name: "Toronto" }, { code: "YVR", name: "Vancouver" }] },
  { country: "China", airports: [{ code: "PEK", name: "Beijing" }, { code: "PVG", name: "Shanghai" }] },
  { country: "Egypt", airports: [{ code: "CAI", name: "Cairo" }] },
  { country: "France", airports: [{ code: "CDG", name: "Paris" }] },
  { country: "Germany", airports: [{ code: "FRA", name: "Frankfurt" }] },
  { country: "Greece", airports: [{ code: "ATH", name: "Athens" }] },
  { country: "Hong Kong", airports: [{ code: "HKG", name: "Hong Kong" }] },
  { country: "India", airports: [{ code: "DEL", name: "Delhi" }, { code: "BOM", name: "Mumbai" }, { code: "CCU", name: "Kolkata" }] },
  { country: "Indonesia", airports: [{ code: "DPS", name: "Denpasar - Bali" }, { code: "CGK", name: "Jakarta" }] },
  { country: "Italy", airports: [{ code: "FCO", name: "Rome" }] },
  { country: "Japan", airports: [{ code: "HND", name: "Tokyo" }, { code: "KIX", name: "Osaka" }] },
  { country: "Kenya", airports: [{ code: "NBO", name: "Nairobi" }] },
  { country: "Malaysia", airports: [{ code: "KUL", name: "Kuala Lumpur" }] },
  { country: "Maldives", airports: [{ code: "MLE", name: "Male" }] },
  { country: "Netherlands", airports: [{ code: "AMS", name: "Amsterdam" }] },
  { country: "New Zealand", airports: [{ code: "AKL", name: "Auckland" }] },
  { country: "Pakistan", airports: [{ code: "KHI", name: "Karachi" }] },
  { country: "Philippines", airports: [{ code: "MNL", name: "Manila" }] },
  { country: "Qatar", airports: [{ code: "DOH", name: "Doha" }] },
  { country: "Saudi Arabia", airports: [{ code: "JED", name: "Jeddah" }, { code: "RUH", name: "Riyadh" }] },
  { country: "Singapore", airports: [{ code: "SIN", name: "Singapore" }] },
  { country: "South Korea", airports: [{ code: "ICN", name: "Seoul" }] },
  { country: "Spain", airports: [{ code: "MAD", name: "Madrid" }] },
  { country: "Sri Lanka", airports: [{ code: "CMB", name: "Colombo" }] },
  { country: "Switzerland", airports: [{ code: "ZRH", name: "Zurich" }] },
  { country: "Taiwan", airports: [{ code: "TPE", name: "Taipei" }] },
  { country: "Thailand", airports: [{ code: "BKK", name: "Bangkok" }, { code: "HKT", name: "Phuket" }] },
  { country: "Turkey", airports: [{ code: "IST", name: "Istanbul" }] },
  { country: "United Arab Emirates", airports: [{ code: "DXB", name: "Dubai" }, { code: "AUH", name: "Abu Dhabi" }] },
  { country: "United Kingdom", airports: [{ code: "LHR", name: "London - Heathrow" }] },
  { country: "United States", airports: [{ code: "JFK", name: "New York - JFK" }, { code: "LAX", name: "Los Angeles" }] },
  { country: "Vietnam", airports: [{ code: "SGN", name: "Ho Chi Minh City" }] },
];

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

  function populateAirports(select, groups, placeholder) {
    const placeholderOption = new Option(placeholder, "");
    placeholderOption.disabled = true;
    placeholderOption.selected = true;
    select.replaceChildren(placeholderOption);

    groups.forEach(({ country, airports }) => {
      const optionGroup = document.createElement("optgroup");
      optionGroup.label = country;
      airports.forEach(({ code, name }) => {
        optionGroup.append(new Option(`${name} (${code})`, code));
      });
      select.append(optionGroup);
    });

    select.disabled = false;
  }

  function clearSearchStatus() {
    flightSearchStatus.hidden = true;
    flightSearchStatus.textContent = "";
  }

  flightBookingToggle.addEventListener("click", () => {
    const isOpening = flightBookingToggle.getAttribute("aria-expanded") !== "true";
    flightBookingToggle.setAttribute("aria-expanded", String(isOpening));
    flightSearchPanel.hidden = !isOpening;
    if (isOpening) flightType.focus();
  });

  flightType.addEventListener("change", () => {
    const isDomestic = flightType.value === "domestic";
    const nepalGroup = [{ country: "Nepal", airports: nepalAirports }];
    populateAirports(flightOrigin, nepalGroup, "Choose origin airport");
    populateAirports(
      flightDestination,
      isDomestic ? nepalGroup : internationalAirportGroups,
      isDomestic ? "Choose destination airport" : "Choose destination country and airport",
    );
    flightOriginLabel.textContent = "From airport (Nepal)";
    flightDestinationLabel.textContent = isDomestic ? "To airport (Nepal)" : "To international airport";
    flightOrigin.setCustomValidity("");
    flightDestination.setCustomValidity("");
    flightReturn.setCustomValidity("");
    clearSearchStatus();
  });

  flightOrigin.addEventListener("change", () => {
    flightOrigin.setCustomValidity("");
    flightDestination.setCustomValidity("");
    clearSearchStatus();
  });
  flightDestination.addEventListener("change", () => {
    flightDestination.setCustomValidity("");
    clearSearchStatus();
  });
  flightDeparture.addEventListener("input", () => {
    flightReturn.setCustomValidity("");
    clearSearchStatus();
  });
  flightReturn.addEventListener("input", () => {
    flightReturn.setCustomValidity("");
    clearSearchStatus();
  });
  flightPassengers.addEventListener("input", clearSearchStatus);

  flightSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (flightOrigin.value === flightDestination.value) {
      flightDestination.setCustomValidity("Choose a destination airport different from your starting airport.");
      flightDestination.reportValidity();
      return;
    }

    if (flightReturn.value && flightReturn.value < flightDeparture.value) {
      event.preventDefault();
      flightReturn.setCustomValidity("Return date cannot be before your departure date.");
      flightReturn.reportValidity();
      return;
    }

    const origin = flightOrigin.selectedOptions[0].textContent.trim();
    const destination = flightDestination.selectedOptions[0].textContent.trim();
    const tripType = flightType.value === "domestic" ? "Domestic" : "International";
    const passengerCount = Number(flightPassengers.value);
    const passengerLabel = passengerCount === 1 ? "passenger" : "passengers";
    const returnDetails = flightReturn.value ? ` and returning ${flightReturn.value}` : "";
    flightSearchStatus.textContent = `${tripType} trip selected: ${origin} to ${destination}, departing ${flightDeparture.value}${returnDetails}, for ${passengerCount} ${passengerLabel}. Live flight schedules, fares, and ticket booking are not connected yet.`;
    flightSearchStatus.hidden = false;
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
