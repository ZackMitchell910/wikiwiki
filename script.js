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

window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(signupForm);
  const email = String(formData.get("email") || "").trim();

  if (!email) {
    formMessage.textContent = "Add an email to join the launch list.";
    return;
  }

  formMessage.textContent = "You are on the list. Keep a can cold.";
  signupForm.reset();
});
