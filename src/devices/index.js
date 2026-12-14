// Device registry: one file per device type, same shape (key, sceneTriggers,
// deviceExternalId, buildDevice, onPoll, actions).

import { dynamicContract } from './dynamicContract.js';

export const DEVICE_BLUEPRINTS = [dynamicContract];

// Every scene trigger key the devices fire: each must be declared in the
// manifest `scene_triggers`, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}
