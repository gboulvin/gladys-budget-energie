import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contractPrice, fetchSpotPrices, summarize } from '../src/pricing.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ margin: 0.01, fees: 0.1, vat: 20, cheap_threshold: 0.15 });
const H = 3600_000;
const T0 = Date.UTC(2026, 0, 1, 10);

test('contractPrice adds margin and fees to the spot, then the VAT', () => {
  // (100 EUR/MWh = 0.1 EUR/kWh) + 0.01 + 0.1 = 0.21, x1.2
  assert.equal(contractPrice(100, config), 0.252);
  assert.ok(contractPrice(-300, config) < 0, 'a very negative spot gives a negative price');
});

test('summarize picks the current slot, the next one and the extremes', () => {
  const slots = [0, 1, 2, 3].map((i) => ({ start: T0 + i * H, spot: [50, -200, 300, 80][i] }));
  const s = summarize(slots, config, T0 + H + 5 * 60_000);
  assert.equal(s.price, contractPrice(-200, config));
  assert.equal(s.next, contractPrice(300, config));
  assert.equal(s.cheap, true);
  assert.equal(s.negative, true);
  assert.equal(s.cheapest.start, T0 + H);
  assert.equal(s.dearest.start, T0 + 2 * H);
});

test('summarize returns null when the data does not cover now', () => {
  const slots = [{ start: T0, spot: 50 }];
  assert.equal(summarize(slots, config, T0 - 1), null);
  assert.equal(summarize([...slots, { start: T0 + H, spot: 60 }], config, T0 + 5 * H), null);
});

test('fetchSpotPrices parses the answer and rejects bad ones', async () => {
  const ok = async (url) => {
    assert.match(String(url), /bzn=BE/);
    return {
      ok: true,
      json: async () => ({ unix_seconds: [2, 1, 3], price: [20, 10, null] }),
    };
  };
  const slots = await fetchSpotPrices(config, { fetchImpl: ok, now: T0 });
  assert.deepEqual(slots, [
    { start: 1000, spot: 10 },
    { start: 2000, spot: 20 },
  ]);
  await assert.rejects(
    fetchSpotPrices(config, { fetchImpl: async () => ({ ok: false, status: 500 }) }),
  );
  await assert.rejects(
    fetchSpotPrices(config, { fetchImpl: async () => ({ ok: true, json: async () => ({}) }) }),
  );
});
