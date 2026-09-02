const root = document.documentElement;
const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav]");

function syncHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 16);
}

function setMenu(open) {
  if (!menuToggle || !navigation) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector(".sr-only").textContent = open ? "Close navigation" : "Open navigation";
  navigation.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
}

window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

menuToggle?.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const flavorData = {
  guava: {
    number: "01",
    name: "Pink Guava",
    title: "Pink<br>Guava",
    subtitle: "Tropical · silky · bright",
    description: "Pink guava lands first with lush tropical fruit, then lively bubbles keep the finish bright and clean.",
    longDescription: "Juicy and aromatic without getting heavy. Pour it over ice, pair it with something spicy, or drink it straight from the can while the condensation does its thing.",
    pairing: "Poke, tacos, and long afternoons.",
    image: "site-assets/can-guava-vertical.png",
    scene: "site-assets/can-guava-new.png",
    accent: "#c8d334",
  },
  watermelon: {
    number: "02",
    name: "Watermelon",
    title: "Watermelon",
    subtitle: "Juicy · crisp · cooling",
    description: "Ripe watermelon flavor meets a cool, clean sparkle. Juicy at the start and remarkably easy on the finish.",
    longDescription: "Fresh and straight to the point. This is the can for hot sidewalks, coolers packed to the lid, and any afternoon that could use a clean reset.",
    pairing: "Spicy noodles, grilled food, and beach days.",
    image: "site-assets/can-watermelon-vertical.png",
    scene: "site-assets/can-watermelon-new.png",
    accent: "#176139",
  },
  peach: {
    number: "03",
    name: "Peach",
    title: "Peach",
    subtitle: "Velvety · sunny · clean",
    description: "Soft, sun-ripe peach opens the sip before a sharp sparkle keeps everything light and bright.",
    longDescription: "Round fruit flavor without the syrupy finish. It is smooth enough for brunch, crisp enough for the cooler, and excellent over a very full glass of ice.",
    pairing: "Brunch, salty snacks, and golden hour.",
    image: "site-assets/can-peach-vertical.png",
    scene: "site-assets/can-peach-new.png",
    accent: "#ed526b",
  },
  pineapple: {
    number: "04",
    name: "Pineapple",
    title: "Pineapple",
    subtitle: "Golden · zesty · lively",
    description: "Golden pineapple rides a lively sparkle with a zesty edge and a bright, clean finish.",
    longDescription: "Tropical, punchy, and built to stay refreshing. Crack one with lunch, add lime for an easy mocktail, or keep it simple and drink it very cold.",
    pairing: "Tacos, grilled fish, and a squeeze of lime.",
    image: "site-assets/can-pineapple-vertical.png",
    scene: "site-assets/can-pineapple-new.png",
    accent: "#efa02d",
  },
};

function setMeta(selector, attribute, value) {
  const element = document.querySelector(selector);
  if (element) element.setAttribute(attribute, value);
}

function hydrateProductPage() {
  if (!root.hasAttribute("data-product-page")) return;

  const requestedFlavor = new URLSearchParams(window.location.search).get("flavor") || "guava";
  const flavorKey = Object.hasOwn(flavorData, requestedFlavor) ? requestedFlavor : "guava";
  const flavor = flavorData[flavorKey];
  const productImage = document.querySelector("#product-img");
  const productScene = document.querySelector("#product-scene");

  root.style.setProperty("--flavor-accent", flavor.accent);
  document.querySelector("#product-title").innerHTML = flavor.title;
  document.querySelector("#product-title").classList.toggle("is-long", flavorKey === "watermelon");
  document.querySelector("#product-subtitle").textContent = flavor.subtitle;
  document.querySelector("#product-desc").textContent = flavor.description;
  document.querySelector("#product-long-desc").textContent = flavor.longDescription;
  document.querySelector("#product-pairing").textContent = flavor.pairing;
  document.querySelector("#product-eyebrow").textContent = `Flavor no. ${flavor.number}`;
  document.querySelector("[data-product-count]").textContent = `Flavor ${flavor.number} / 04`;
  document.querySelector("#selected-flavor").value = flavorKey;

  productImage.src = flavor.image;
  productImage.alt = `A chilled Wikiwiki ${flavor.name} can.`;
  productScene.src = flavor.scene;
  productScene.alt = `Wikiwiki ${flavor.name} can with fresh fruit and ice.`;

  document.title = `${flavor.name} Sparkling Juice | Wikiwiki`;
  setMeta('meta[name="description"]', "content", `${flavor.name} Wikiwiki sparkling juice. Real fruit flavor, bright bubbles, and a clean finish.`);
  setMeta('meta[property="og:title"]', "content", `${flavor.name} Sparkling Juice | Wikiwiki`);
  setMeta('meta[property="og:description"]', "content", flavor.description);
  setMeta('meta[property="og:image"]', "content", `https://wikiwikijuice.com/${flavor.scene}`);
  setMeta('meta[name="twitter:title"]', "content", `${flavor.name} Sparkling Juice | Wikiwiki`);
  setMeta('meta[name="twitter:description"]', "content", flavor.description);
  setMeta('meta[name="twitter:image"]', "content", `https://wikiwikijuice.com/${flavor.scene}`);

  document.querySelectorAll(".flavor-link").forEach((link) => {
    const isCurrent = link.getAttribute("href").endsWith(`=${flavorKey}`);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

hydrateProductPage();

document.querySelectorAll("[data-signup]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = form.querySelector("[data-form-message]");
    const submit = form.querySelector('button[type="submit"]');
    const email = new FormData(form).get("email");

    if (!email) return;
    submit.disabled = true;
    message.textContent = "Thanks — this preview is ready to connect to your email platform.";
    form.reset();
    submit.disabled = false;
  });
});

const revealItems = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!("IntersectionObserver" in window) || prefersReducedMotion) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}
