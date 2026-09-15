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

window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const flavorData = {
  guava: {
    number: "01",
    name: "Pink Guava",
    title: "Pink<br>Guava",
    subtitle: "Sweet and tropical",
    description: "Fragrant pink guava with a rounded sweetness and a gentle fizz.",
    longDescription: "New to guava? Expect a mellow tropical flavor. It makes a lovely contrast to a spicy meal.",
    pairing: "Tacos, poke, or spicy food.",
    image: "site-assets/can-guava-vertical.png",
    scene: "site-assets/can-guava-new.png",
    accent: "#c8d334",
  },
  watermelon: {
    number: "02",
    name: "Watermelon",
    title: "Watermelon",
    subtitle: "Light and refreshing",
    description: "Familiar watermelon sweetness with a refreshing, bubbly finish.",
    longDescription: "An easy pick for the barbecue cooler. Open one while the grill warms up and pass another to whoever’s cooking.",
    pairing: "Grilled food, salty snacks, or spicy noodles.",
    image: "site-assets/can-watermelon-vertical.png",
    scene: "site-assets/can-watermelon-new.png",
    accent: "#176139",
  },
  peach: {
    number: "03",
    name: "Peach",
    title: "Peach",
    subtitle: "Soft, sweet peach",
    description: "Soft peach flavor, mellow sweetness, and a little sparkle.",
    longDescription: "Our gentler fruit flavor. Try it with a lazy breakfast or a plate of cheese and crackers.",
    pairing: "Brunch, cheese, or salty snacks.",
    image: "site-assets/can-peach-vertical.png",
    scene: "site-assets/can-peach-new.png",
    accent: "#ed526b",
  },
  pineapple: {
    number: "04",
    name: "Pineapple",
    title: "Pineapple",
    subtitle: "Sweet with a little tartness",
    description: "Sweet pineapple with a tangy edge that comes through in every sip.",
    longDescription: "A good match for smoky, grilled food. Add a squeeze of lime if you like a little extra tartness.",
    pairing: "Grilled fish, tacos, or a squeeze of lime.",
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
  const checkout = window.WIKIWIKI_CHECKOUT?.[flavorKey];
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

  productImage.src = flavor.image;
  productImage.alt = `A chilled Wikiwiki ${flavor.name} can.`;
  productScene.src = flavor.scene;
  productScene.alt = `Wikiwiki ${flavor.name} can with fresh fruit and ice.`;

  // Activate ordering only for a configured, public Square checkout URL.
  if (checkout?.url) {
    try {
      const url = new URL(checkout.url);
      const squareHost = url.hostname === "square.link" || url.hostname === "checkout.square.site";
      if (url.protocol === "https:" && squareHost && !url.username && !url.password) {
        const link = document.querySelector("[data-checkout-link]");
        link.href = url.href;
        link.textContent = checkout.label || `Order ${flavor.name}`;
        document.querySelector("[data-checkout-details]").textContent = checkout.details || "Choose your quantity and complete your order with Square.";
        document.querySelector("[data-online-purchase]").hidden = false;
        document.querySelector("[data-online-status]").hidden = true;
      }
    } catch {
      // A missing or malformed link leaves the in-store option available.
    }
  }

  document.title = `${flavor.name} Sparkling Juice | Wikiwiki`;
  setMeta('meta[name="description"]', "content", `${flavor.name} Wikiwiki sparkling juice. Available at select 7-Eleven stores from Salt Lake City to Lehi, Utah.`);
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
