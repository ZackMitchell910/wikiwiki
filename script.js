const root = document.documentElement;
const header = document.querySelector("[data-header]");
const flavorCards = Array.from(document.querySelectorAll(".flavor-card"));
const flavorButtons = Array.from(document.querySelectorAll("[data-flavor]"));
const activeName = document.querySelector("[data-active-name]");
const activeCopy = document.querySelector("[data-active-copy]");
const swatches = Array.from(document.querySelectorAll(".swatch"));
const signupForm = document.querySelector("[data-signup]");
const formMessage = document.querySelector("[data-form-message]");

const swatchMap = {
  "Pink Guava": "guava",
  Watermelon: "watermelon",
  Peach: "peach",
  Pineapple: "pineapple",
};

const interestMessages = {
  launch: "You are on the launch list. We will keep the first drop cold.",
  retail: "Stockist interest received. We will follow up with retail details.",
  events: "Event cooler interest received. We will keep a case in mind.",
};

function setFlavor(button) {
  const flavorName = button.dataset.flavor;
  const flavorCopy = button.dataset.copy;
  const flavorColor = button.dataset.color;

  flavorCards.forEach((card) => {
    card.classList.toggle("is-active", card.contains(button));
  });

  swatches.forEach((swatch) => {
    swatch.classList.toggle("active", swatch.classList.contains(swatchMap[flavorName]));
  });

  activeName.textContent = flavorName;
  activeCopy.textContent = flavorCopy;
  root.style.setProperty("--active", flavorColor);
}

flavorButtons.forEach((button) => {
  button.addEventListener("click", () => setFlavor(button));
});

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}

function scrollToHashTarget() {
  const targetId = window.location.hash.slice(1);

  if (!targetId) {
    return;
  }

  const target = document.getElementById(targetId);

  if (!target) {
    return;
  }

  const headerOffset = header.offsetHeight + 14;
  const targetTop = target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, Math.max(targetTop - headerOffset, 0));
}

window.addEventListener("scroll", syncHeader, { passive: true });
window.addEventListener("load", scrollToHashTarget);
window.addEventListener("hashchange", scrollToHashTarget);
syncHeader();
scrollToHashTarget();

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(signupForm);
  const email = String(formData.get("email") || "").trim();
  const interest = String(formData.get("interest") || "launch");

  if (!email) {
    formMessage.textContent = "Add an email to join the list.";
    return;
  }

  formMessage.textContent = interestMessages[interest] || interestMessages.launch;
  signupForm.reset();
});
