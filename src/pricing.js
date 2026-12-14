// Dynamic contract pricing: public day-ahead spot prices (Energy-Charts, no
// account, no key) turned into the price the user pays, from the contract
// parameters of the configuration.

const API_URL = 'https://api.energy-charts.info/price';
const DAY_MS = 24 * 3600 * 1000;

/**
 * Price paid by the user for one kWh, VAT included, from a spot price.
 * @param {number} spotEurPerMwh day-ahead market price
 * @param {{margin: number, fees: number, vat: number}} config
 */
export function contractPrice(spotEurPerMwh, config) {
  const excludingVat = spotEurPerMwh / 1000 + config.margin + config.fees;
  return round(excludingVat * (1 + config.vat / 100));
}

const round = (value) => Math.round(value * 10000) / 10000;

/**
 * Fetch the spot prices from yesterday to the end of tomorrow.
 * Resolves a sorted list of `{ start (ms), spot (EUR/MWh) }`.
 */
export async function fetchSpotPrices(config, { fetchImpl = fetch, now = Date.now() } = {}) {
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  const url = `${API_URL}?bzn=${encodeURIComponent(config.zone)}&start=${day(now - DAY_MS)}&end=${day(now + 2 * DAY_MS)}`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) {
    throw new Error(`Spot price service answered HTTP ${response.status}`);
  }
  const body = await response.json();
  const seconds = body?.unix_seconds;
  const prices = body?.price;
  if (!Array.isArray(seconds) || !Array.isArray(prices) || seconds.length !== prices.length) {
    throw new Error('Unexpected answer from the spot price service');
  }
  return seconds
    .map((s, i) => ({ start: s * 1000, spot: prices[i] }))
    .filter((slot) => typeof slot.spot === 'number' && Number.isFinite(slot.spot))
    .sort((a, b) => a.start - b.start);
}

/**
 * Summarize the slots at `now`: the current price, the next slot, and the
 * cheapest/dearest price of the current day (UTC-independent: the slots of
 * the next 24 hours). Returns null when no slot covers `now`.
 * Slot length is deduced from the data (hourly or quarter-hourly).
 */
export function summarize(slots, config, now = Date.now()) {
  const index = slots.findLastIndex((slot) => slot.start <= now);
  if (index < 0) {
    return null;
  }
  const length = slots[index + 1]
    ? slots[index + 1].start - slots[index].start
    : slots[index].start - (slots[index - 1]?.start ?? slots[index].start - 3600_000);
  if (now >= slots[index].start + length) {
    return null; // data is stale: do not publish an expired price
  }
  const priced = slots.map((slot) => ({ ...slot, price: contractPrice(slot.spot, config) }));
  const current = priced[index];
  const upcoming = priced.filter(
    (slot) => slot.start >= current.start && slot.start < now + DAY_MS,
  );
  const cheapest = upcoming.reduce((a, b) => (b.price < a.price ? b : a));
  const dearest = upcoming.reduce((a, b) => (b.price > a.price ? b : a));
  return {
    price: current.price,
    next: priced[index + 1]?.price ?? null,
    nextStart: priced[index + 1]?.start ?? null,
    cheapest,
    dearest,
    cheap: current.price <= config.cheap_threshold,
    negative: current.price < 0,
  };
}
