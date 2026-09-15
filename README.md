# Wikiwiki

Premium static website for Wikiwiki Sparkling Juice Beverage.

## Hosting

The Render static site serves this directory directly:

- Build command: `true`
- Publish directory: `./`

The site entry point is `index.html`. No build is required. Open it directly in a browser for a local preview. Map tiles, Leaflet, and fonts require an internet connection.

## Store locations

`stores.js` contains two lists. The eight `preview` entries are approximate city centers used only for the labeled map preview; they are not real store addresses. They do not offer directions and must not be described as verified stockists.

Add actual stockists to `confirmed` only after verifying that they carry Wikiwiki. Each entry needs a unique `id`, store `name`, street `address`, `city`, `zip`, and numeric `lat`/`lng` coordinates for that address. Once confirmed entries exist, the map uses only those entries and hides the sample pins. Confirmed entries offer Google Maps directions. Search supports city, ZIP code, store name, and address.

The map uses Leaflet and OpenStreetMap tiles with visible attribution. If the map cannot load, the location list and retailer directory remain available.

## Square checkout

Online payments are inactive until Square links are configured. In Square, create a **Sell an item** payment link for each product you will ship. Confirm the pack size, price, inventory, taxes, and shipping settings in Square before activating a link.

Put the public Square URL in the matching flavor's `url` field in `checkout-config.js`. Use `label` for the purchase button and `details` for the pack size and any confirmed pricing or shipping information. The product page then displays its online purchase option alongside the in-store link. No credentials or API keys belong in this public file.

Supported checkout hosts are `square.link` and `checkout.square.site`, over HTTPS. Empty or invalid links leave online ordering inactive. Square owns the checkout, payment processing, and order records; the static site does not process card details or calculate shipping. Test each live link through Square's checkout without placing an order before publishing.
