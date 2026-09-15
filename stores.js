// Add only owner-confirmed stockists to confirmed. Preview points are approximate
// city centers, not real 7-Eleven addresses, and never offer driving directions.
// Confirmed format: { id, name, address, city, zip, lat, lng }.
window.WIKIWIKI_STORES = {
  confirmed: [],
  preview: [
    { id: "preview-slc", city: "Salt Lake City", lat: 40.7608, lng: -111.8910 },
    { id: "preview-south-salt-lake", city: "South Salt Lake", lat: 40.7188, lng: -111.8883 },
    { id: "preview-murray", city: "Murray", lat: 40.6669, lng: -111.8879 },
    { id: "preview-midvale", city: "Midvale", lat: 40.6111, lng: -111.8999 },
    { id: "preview-sandy", city: "Sandy", lat: 40.5649, lng: -111.8389 },
    { id: "preview-draper", city: "Draper", lat: 40.5247, lng: -111.8638 },
    { id: "preview-bluffdale", city: "Bluffdale", lat: 40.4897, lng: -111.9388 },
    { id: "preview-lehi", city: "Lehi", lat: 40.3916, lng: -111.8508 },
  ],
};
