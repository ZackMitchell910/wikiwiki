// Use a Square "Sell an item" payment link for each flavor, with the correct
// pack size, price, taxes, stock, and fulfillment configured in Square.
// Empty URLs keep online ordering inactive. Never place API secrets here.
window.WIKIWIKI_CHECKOUT = {
  guava: { url: "", label: "Order Pink Guava", details: "" },
  watermelon: { url: "", label: "Order Watermelon", details: "" },
  peach: { url: "", label: "Order Peach", details: "" },
  pineapple: { url: "", label: "Order Pineapple", details: "" },
};
