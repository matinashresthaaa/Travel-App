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
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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

setupProfile();
document.addEventListener("visibilitychange", startAutoplay);
startAutoplay();
