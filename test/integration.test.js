import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import {
  CHEAP_PERIOD_TRIGGER,
  NEGATIVE_PRICE_TRIGGER,
  refresh,
  resetState,
} from '../src/devices/dynamicContract.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { PRICE_OVERVIEW_WIDGET, WIDGETS } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ margin: 0, fees: 0, vat: 0, cheap_threshold: 0.1 });
const NOW = Date.UTC(2026, 0, 1, 10, 30);
const HOUR = Date.UTC(2026, 0, 1, 10);

// Spot per hour from 09:00: 200, 50 (cheap), -20 (negative), 150 EUR/MWh.
const spots = [200, 50, -20, 150];
const fakeFetch =
  (values = spots) =>
  async () => ({
    ok: true,
    json: async () => ({
      unix_seconds: values.map((_, i) => (HOUR + (i - 1) * 3600_000) / 1000),
      price: values,
    }),
  });

beforeEach(() => resetState());

test('Gladys accepts the discovery payload and every feature has its columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of devices[0].features) {
    for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[column], undefined, `${feature.name}: ${column}`);
    }
  }
});

test('refresh publishes the states and fires events on transitions only', async () => {
  const gladys = createFakeGladys();
  // 10:30 -> price 0.05: cheap, but the first read only records the situation.
  let summary = await refresh(gladys, config, { fetchImpl: fakeFetch(), now: NOW });
  assert.equal(summary.price, 0.05);
  assert.equal(summary.cheap, true);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  assert.ok(gladys.fake.states.length >= 3);

  // Same slot again: nothing new.
  await refresh(gladys, config, { fetchImpl: fakeFetch(), now: NOW + 60_000 });
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a drop under the threshold fires cheap_period_started, a negative price too', async () => {
  const gladys = createFakeGladys();
  const values = [200, 200, -20, 150]; // 09h: 200, 10h: 200, 11h: -20
  await refresh(gladys, config, { fetchImpl: fakeFetch(values), now: NOW });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await refresh(gladys, config, { fetchImpl: fakeFetch(values), now: HOUR + 3600_000 + 60_000 });
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [CHEAP_PERIOD_TRIGGER, NEGATIVE_PRICE_TRIGGER]);
});

test('a failing refresh serves the cache, but throws without one', async () => {
  const gladys = createFakeGladys();
  const failing = async () => {
    throw new Error('offline');
  };
  await assert.rejects(refresh(gladys, config, { fetchImpl: failing, now: NOW }), /offline/);
  await refresh(gladys, config, { fetchImpl: fakeFetch(), now: NOW });
  const summary = await refresh(gladys, config, { fetchImpl: failing, force: true, now: NOW });
  assert.equal(summary.price, 0.05);
});

test('the refresh_prices scene action returns its declared outputs', async () => {
  const gladys = createFakeGladys();
  const realFetch = globalThis.fetch;
  globalThis.fetch = fakeFetch();
  const realNow = Date.now;
  Date.now = () => NOW;
  try {
    const out = await SCENE_ACTIONS.refresh_prices(gladys, { fields: {}, config });
    assert.deepEqual(out, { price: 0.05, cheap: true });
  } finally {
    globalThis.fetch = realFetch;
    Date.now = realNow;
  }
});

test('the price_overview widget content is valid', async () => {
  const gladys = createFakeGladys();
  await refresh(gladys, config, { fetchImpl: fakeFetch(), now: NOW });
  const content = await WIDGETS[PRICE_OVERVIEW_WIDGET].get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });
  assert.deepEqual(validateWidgetContent(content), []);
});
