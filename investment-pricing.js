const floralPricing = {
  currency: "CAD",
  categories: [
    { name: "Personal flowers", items: [
      ["Bridal bouquet", 200], ["Bridesmaid bouquet", 80], ["Boutonnière", 25],
      ["Corsage", 35], ["Flower crown or posy", 65], ["Flower petals", 40],
    ] },
    { name: "Ceremony flowers", items: [
      ["Altar & pedestal arrangements", 300, true], ["Aisle markers", 35, true],
      ["Ground florals & meadow arrangements", 200, true],
    ] },
    { name: "Reception & table flowers", items: [
      ["Bud vase", 25, true], ["Small centrepiece", 85, true], ["Medium centrepiece", 135, true],
      ["Large centrepiece", 185, true], ["Tall centrepiece", 300, true],
    ] },
    { name: "Statement florals", items: [
      ["Bar arrangements", 175, true], ["Large floral urns", 450, true], ["Sweetheart table florals", 500, true],
      ["Welcome sign florals", 65, true], ["Cake florals", 35],
    ] },
    { name: "Bespoke installations", kind: "bespoke", items: [
      ["Arch, arbour & chuppah florals", 850, true], ["Hanging floral installations", 800, true],
      ["Large-scale meadow installations", 450, true], ["Custom floral features", null, true],
    ] },
    { name: "Rentals & décor", kind: "rental", items: [
      ["Vases & floral vessels", null, true], ["Candles & candleholders", null, true],
      ["Pedestals & plinths", null, true], ["Arches & structures", null, true], ["Additional décor elements", null, true],
    ] },
  ],
  setup: { minimum: 150, rate: .20 },
  takedown: { minimum: 100, rate: .10 },
  regions: [
    { id: "caledon", label: "Caledon & surrounding areas", examples: "Bolton, King, Nobleton", single: 75, returning: 125 },
    { id: "gta", label: "Greater Toronto Area", examples: "Vaughan, Brampton, Mississauga, Richmond Hill, Markham", single: 125, returning: 200 },
    { id: "toronto", label: "Toronto outside downtown", examples: "North York, Etobicoke, Scarborough", single: 150, returning: 225 },
    { id: "downtown", label: "Downtown Toronto", examples: "Downtown venues", single: 175, returning: 275 },
    { id: "extended", label: "Extended service areas", examples: "Hamilton, Burlington, Barrie, Durham Region", single: 225, returning: 350 },
    { id: "destination", label: "Destination celebrations", examples: "Niagara, Muskoka, Prince Edward County, other destinations", single: null, returning: null },
  ],
};

const dollars = new Intl.NumberFormat("en-CA", {
  style: "currency", currency: floralPricing.currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const arrangementPrice = (price, kind) => price === null
  ? (kind === "rental" ? "Individually priced" : "Individually quoted")
  : "Starting at " + dollars.format(price);

const arrangements = floralPricing.categories.flatMap(({ name, kind, items }) =>
  items.map(([label, price, collectionRequired = false]) => ({
    label, price, collectionRequired, kind: kind || "floral", category: name,
  })),
);

function calculateFloralEstimate(quantities, regionId) {
  const selected = arrangements.map(item => ({ ...item, quantity: Number(quantities[item.label]) }))
    .filter(item => Number.isSafeInteger(item.quantity) && item.quantity > 0);
  const standard = selected.filter(item => item.kind === "floral")
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
  const bespoke = selected.filter(item => item.kind === "bespoke" && item.price !== null)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
  const floral = standard + bespoke;
  const collection = selected.some(item => item.collectionRequired);
  const region = floralPricing.regions.find(item => item.id === regionId);
  const fee = rule => Math.max(rule.minimum, Math.round(floral * rule.rate * 100) / 100);
  const setup = selected.length ? fee(floralPricing.setup) : 0;
  const takedown = collection ? fee(floralPricing.takedown) : 0;
  const transportation = selected.length ? (region?.[collection ? "returning" : "single"] ?? null) : null;
  return {
    selected, standard, bespoke, floral, collection, setup, takedown, transportation,
    total: floral ? floral + setup + takedown + (transportation ?? 0) : null,
    unpriced: selected.filter(item => item.price === null),
    reviewInstallation: selected.some(item => item.kind === "bespoke"),
  };
}
