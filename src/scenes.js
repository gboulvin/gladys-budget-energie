// Scene actions, keyed like the manifest `scene_actions`.
// Triggers need no handler here: the device fires them (see
// src/devices/dynamicContract.js).

import { refresh } from './devices/dynamicContract.js';

export const SCENE_ACTIONS = {
  // Force a re-read of the spot prices and resolve the current situation.
  async refresh_prices(gladys, { config }) {
    const summary = await refresh(gladys, config, { force: true });
    if (!summary) {
      throw new Error('No current price available');
    }
    return { price: summary.price, cheap: summary.cheap };
  },
};
