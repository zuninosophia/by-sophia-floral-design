function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function priceList(items, format) {
  const list = element("dl", "");
  for (const [label, amount] of items) {
    const row = element("div", "");
    row.append(element("dt", label), element("dd", format(amount)));
    list.append(row);
  }
  return list;
}

const priceGuide = document.querySelector("#pricing-categories");
for (const [index, category] of floralPricing.categories.entries()) {
  const details = element("details", "");
  details.open = index === 0;
  details.append(element("summary", category.name), priceList(category.items,
    amount => arrangementPrice(amount, category.kind)));
  priceGuide.append(details);
}

const serviceFeesList = document.querySelector("#service-fees");
const transportMinimum = Math.min(...floralPricing.regions.map(region => region.single).filter(Number.isFinite));

for (const [label, amount, description] of [
  ["On-site setup & styling", floralPricing.setup.minimum,
    "At your venue, we place and style each arrangement, from ceremony flowers to reception tables. We install larger floral designs and make final adjustments so the flowers feel right in the space."],
  ["Takedown & collection", floralPricing.takedown.minimum,
    "When your celebration calls for takedown, we coordinate a collection time with your venue. We dismantle floral installations and collect rented vessels, structures and décor."],
  ["Transportation", transportMinimum,
    "We pack and transport your flowers and any rentals to the venue. Your transportation fee reflects the location, the scale of your event and whether a separate collection trip is needed."],
]) {
  const row = element("div", "");
  const price = element("dd", arrangementPrice(amount));
  price.className = "service-fee-price";
  const detail = element("dd", description);
  detail.className = "service-fee-description";
  row.append(element("dt", label), price, detail);
  serviceFeesList.append(row);
}
