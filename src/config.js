// Integration configuration: defaults (mirroring the manifest `default`
// values) and normalization, so the rest of the code never sees `undefined`.

export const ZONES = ['BE', 'FR', 'NL', 'DE-LU'];

export const DEFAULT_CONFIG = {
  zone: 'BE',
  // Supplier margin added to the spot price, in EUR/kWh, VAT excluded.
  margin: 0.015,
  // Network fees, levies and taxes, in EUR/kWh, VAT excluded.
  fees: 0.12,
  vat: 21,
  // The price (VAT included, EUR/kWh) under which the "cheap" state is on.
  cheap_threshold: 0.2,
};

const num = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Merge the user config with the defaults, forcing the types (a form can
 * send strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    zone: ZONES.includes(raw.zone) ? raw.zone : DEFAULT_CONFIG.zone,
    margin: num(raw.margin, DEFAULT_CONFIG.margin),
    fees: num(raw.fees, DEFAULT_CONFIG.fees),
    vat: num(raw.vat, DEFAULT_CONFIG.vat),
    cheap_threshold: num(raw.cheap_threshold, DEFAULT_CONFIG.cheap_threshold),
  };
}
