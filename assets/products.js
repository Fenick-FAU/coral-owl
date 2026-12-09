// The catalog. Every product is fictional. item_id values follow GA4's ecommerce item format.
window.PRODUCTS = [
  { id: "COS-101", name: "Night Owl Mug", category: "Drinkware", price: 14, color: "#1F7A70", shape: "mug",
    blurb: "A 12 oz ceramic mug for late study sessions. Dishwasher safe." },
  { id: "COS-102", name: "Sunrise Tumbler", category: "Drinkware", price: 24, color: "#D9822B", shape: "tumbler",
    blurb: "A 20 oz insulated tumbler that keeps coffee hot through a three-hour class." },
  { id: "COS-201", name: "Canvas Tote", category: "Bags", price: 18, color: "#3D5A80", shape: "tote",
    blurb: "A heavy cotton tote with an inside pocket for your laptop charger." },
  { id: "COS-202", name: "Laptop Sleeve", category: "Bags", price: 32, color: "#14213D", shape: "sleeve",
    blurb: "A padded sleeve for laptops up to 14 inches, with a zip pocket." },
  { id: "COS-301", name: "Classic Cap", category: "Apparel", price: 22, color: "#7A3E65", shape: "cap",
    blurb: "An adjustable cotton cap with an embroidered owl." },
  { id: "COS-302", name: "Campus Hoodie", category: "Apparel", price: 48, color: "#2E6E4E", shape: "hoodie",
    blurb: "A midweight fleece hoodie. Sizes S to XXL." },
  { id: "COS-401", name: "Grid Notebook", category: "Desk", price: 9, color: "#B5452F", shape: "notebook",
    blurb: "A 120-page dot-grid notebook for sketching dashboards." },
  { id: "COS-402", name: "Sticker Pack", category: "Desk", price: 6, color: "#5B5EA6", shape: "stickers",
    blurb: "Six weatherproof vinyl stickers: owls, charts and one very proud pie chart." }
];

// Simple drawings so the store needs no image files.
window.productArt = function (p, size) {
  var c = p.color, s = size || 200, body;
  switch (p.shape) {
    case "mug": body = '<rect x="55" y="60" width="70" height="85" rx="8" fill="' + c + '"/><path d="M125 80 h14 a16 16 0 0 1 0 40 h-14" fill="none" stroke="' + c + '" stroke-width="10"/>'; break;
    case "tumbler": body = '<path d="M65 50 h70 l-8 105 h-54 z" fill="' + c + '"/><rect x="60" y="40" width="80" height="14" rx="4" fill="#3D4A5C"/>'; break;
    case "tote": body = '<path d="M75 75 q25 -45 50 0" fill="none" stroke="' + c + '" stroke-width="8"/><rect x="50" y="75" width="100" height="85" rx="6" fill="' + c + '"/>'; break;
    case "sleeve": body = '<rect x="40" y="60" width="120" height="85" rx="12" fill="' + c + '"/><rect x="40" y="70" width="120" height="6" fill="#F7F6F2" opacity=".5"/>'; break;
    case "cap": body = '<path d="M55 120 a45 45 0 0 1 90 0 z" fill="' + c + '"/><path d="M135 118 h40 a6 6 0 0 1 0 10 h-40 z" fill="' + c + '"/>'; break;
    case "hoodie": body = '<path d="M70 55 l30 -12 l30 12 l35 30 l-15 18 l-15 -10 v72 h-70 v-72 l-15 10 l-15 -18 z" fill="' + c + '"/><path d="M85 55 q15 25 30 0" fill="none" stroke="#F7F6F2" stroke-width="5"/>'; break;
    case "notebook": body = '<rect x="60" y="45" width="85" height="110" rx="6" fill="' + c + '"/><rect x="60" y="45" width="12" height="110" fill="#14213D" opacity=".35"/>'; break;
    default: body = '<circle cx="75" cy="80" r="26" fill="' + c + '"/><rect x="100" y="60" width="50" height="50" rx="10" fill="#D9822B"/><path d="M80 120 l25 40 h-50 z" fill="#1F7A70"/>';
  }
  return '<svg viewBox="0 0 200 200" width="' + s + '" height="' + s + '" role="img" aria-label="' + p.name + '"><rect width="200" height="200" rx="18" fill="#EFEBE3"/>' + body + '</svg>';
};
