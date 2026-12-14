// Device type: DYNAMIC CONTRACT. One device carrying the price per kWh paid
// right now, the next slot's price and a "cheap" binary, refreshed by polling.

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchSpotPrices, summarize } from '../pricing.js';

const DEVICE_TYPE = 'dynamic-contract';
const logger = createLogger({ name: DEVICE_TYPE });

// The id of the contract on our side: there is one per integration, never
// change it (Gladys keys the history and the scenes on it).
const PLATFORM_DEVICE_ID = 'main';

export const CHEAP_PERIOD_TRIGGER = 'cheap_period_started';
export const NEGATIVE_PRICE_TRIGGER = 'negative_price_started';

const FEATURE = { PRICE: 'price', NEXT_PRICE: 'next-price', CHEAP: 'cheap' };

// Spot prices are published once a day: re-reading them hourly is plenty.
const CACHE_MS = 3600_000;

// Module state: the last fetched slots and the last published summary.
const state = {
  slots: [],
  fetchedAt: 0,
  zone: null,
  summary: null,
  wasCheap: null,
  wasNegative: null,
};

/** Forget everything (tests). */
export function resetState() {
  Object.assign(state, { slots: [], fetchedAt: 0, zone: null, summary: null });
  state.wasCheap = null;
  state.wasNegative = null;
}

export function lastSummary() {
  return state.summary;
}

/**
 * Read the prices (from the cache unless `force` or stale), publish the
 * states and fire the scene events on a transition.
 * Resolves the summary, or null when no current price is known.
 */
export async function refresh(gladys, config, { force = false, fetchImpl, now = Date.now() } = {}) {
  const stale = now - state.fetchedAt > CACHE_MS || state.zone !== config.zone;
  if (force || stale || state.slots.length === 0) {
    try {
      state.slots = await fetchSpotPrices(config, { fetchImpl, now });
      state.fetchedAt = now;
      state.zone = config.zone;
    } catch (err) {
      // Keep serving the cached slots while they still cover `now`.
      if (state.slots.length === 0 || state.zone !== config.zone) {
        throw err;
      }
      logger.warn(`Spot price refresh failed, using the cache: ${err.message}`);
    }
  }
  const summary = summarize(state.slots, config, now);
  state.summary = summary;
  if (!summary) {
    return null;
  }
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const states = [
    { device_feature_external_id: ids.feature(FEATURE.PRICE), state: summary.price },
    { device_feature_external_id: ids.feature(FEATURE.CHEAP), state: summary.cheap ? 1 : 0 },
  ];
  if (summary.next !== null) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.NEXT_PRICE),
      state: summary.next,
    });
  }
  await gladys.publishStates(states);

  // One event per TRANSITION (never one per poll); the first read after a
  // start only records the situation.
  const data = { device: ids.device, price: summary.price };
  if (state.wasCheap === false && summary.cheap) {
    await gladys.publishSceneEvent(CHEAP_PERIOD_TRIGGER, data);
  }
  if (state.wasNegative === false && summary.negative) {
    await gladys.publishSceneEvent(NEGATIVE_PRICE_TRIGGER, data);
  }
  state.wasCheap = summary.cheap;
  state.wasNegative = summary.negative;
  return summary;
}

export const dynamicContract = {
  key: DEVICE_TYPE,
  sceneTriggers: [CHEAP_PERIOD_TRIGGER, NEGATIVE_PRICE_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const price = (name, key) => ({
      name,
      external_id: ids.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
      type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
      unit: DEVICE_FEATURE_UNITS.EURO,
      min: -10,
      max: 10,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    return {
      name: 'Budget Energie - dynamic contract',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        price('Price per kWh', FEATURE.PRICE),
        price('Next slot price per kWh', FEATURE.NEXT_PRICE),
        {
          name: 'Cheap price',
          external_id: ids.feature(FEATURE.CHEAP),
          category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
          type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  actions: {
    async test_prices(gladys, { config }) {
      const summary = await refresh(gladys, config, { force: true });
      if (!summary) {
        throw new Error('No current price in the answer of the spot price service.');
      }
      return {
        en: `Spot price service OK: ${summary.price} EUR/kWh right now.`,
        fr: `Service de prix OK : ${summary.price} EUR/kWh actuellement.`,
        de: `Preisdienst OK: derzeit ${summary.price} EUR/kWh.`,
        es: `Servicio de precios OK: ${summary.price} EUR/kWh ahora.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await refresh(gladys, config);
  },
};
