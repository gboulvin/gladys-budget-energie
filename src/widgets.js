// Dashboard widget: the price now, the next slot and the day's extremes.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { dynamicContract, lastSummary, refresh } from './devices/dynamicContract.js';

const logger = createLogger({ name: 'widgets' });

export const PRICE_OVERVIEW_WIDGET = 'price_overview';

const time = (ms, language) =>
  new Date(ms).toLocaleTimeString(language || 'en', { hour: '2-digit', minute: '2-digit' });

const eur = (value) => `${value.toFixed(3)} EUR/kWh`;

export const WIDGETS = {
  [PRICE_OVERVIEW_WIDGET]: {
    async get(gladys, { language, config }) {
      logger.debug(`onWidgetGet <- ${PRICE_OVERVIEW_WIDGET}`);
      let summary = lastSummary();
      if (!summary) {
        try {
          summary = await refresh(gladys, config);
        } catch (err) {
          logger.warn(`Widget: no price available: ${err.message}`);
        }
      }
      if (!summary) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'No price available yet.',
                fr: 'Aucun prix disponible pour le moment.',
                de: 'Noch kein Preis verfügbar.',
                es: 'Aún no hay precio disponible.',
              },
            },
          ],
        };
      }
      const priceDevice = dynamicContract.buildDevice(gladys, config);
      const items = [
        {
          label: { en: 'Price now', fr: 'Prix actuel', de: 'Aktueller Preis', es: 'Precio actual' },
          icon: 'zap',
          value: eur(summary.price),
          color: summary.cheap ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
        },
        {
          label: {
            en: 'Cheapest (24 h)',
            fr: 'Le moins cher (24 h)',
            de: 'Günstigster (24 h)',
            es: 'Más barato (24 h)',
          },
          icon: 'trending-down',
          value: `${eur(summary.cheapest.price)} · ${time(summary.cheapest.start, language)}`,
          color: WIDGET_COLORS.NEUTRAL,
        },
        {
          label: {
            en: 'Dearest (24 h)',
            fr: 'Le plus cher (24 h)',
            de: 'Teuerster (24 h)',
            es: 'Más caro (24 h)',
          },
          icon: 'trending-up',
          value: `${eur(summary.dearest.price)} · ${time(summary.dearest.start, language)}`,
          color: WIDGET_COLORS.NEUTRAL,
        },
      ];
      return {
        // Prices change at each slot (15 min at most).
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: {
              en: 'Price per kWh',
              fr: 'Prix du kWh',
              de: 'Preis pro kWh',
              es: 'Precio por kWh',
            },
            icon: 'zap',
            device_feature: priceDevice.features[0].external_id,
          },
          { type: 'status', items },
        ],
      };
    },
  },
};

/** Ask the core to re-pull the widgets now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
