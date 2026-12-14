# Budget Energie

Dynamic energy contract: the price per kWh you pay right now, the next slot, and cheap periods for your scenes.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Budget Energie** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The day-ahead spot prices come from the public Energy-Charts service: no account and no API key. Enter your contract terms:

- **Market zone**: Belgium, France, Netherlands or Germany / Luxembourg.
- **Supplier margin** and **fees and taxes** (EUR/kWh, VAT excluded) and the **VAT** rate: the price is `(spot + margin + fees) x (1 + VAT)`.
- **Cheap price threshold** (EUR/kWh, VAT included): under it, the price is "cheap".

Use **Test the price service** to check the connection. Prices are computed from the public market price: check them against your supplier's invoice. The values are an estimate, not an official tariff of any supplier.

## Usage

Add the **Budget Energie - dynamic contract** device from the discovery tab. It reads the prices every minute and publishes: the price per kWh, the next slot's price and a binary "cheap price" state, all with history.

## Scenes and dashboards

- Trigger **Cheap price period starts**: the price drops under your threshold (variable `price`).
- Trigger **Negative price starts**: the price becomes negative (variable `price`).
- Action **Refresh the prices**: reads the prices again; outputs `price` and `cheap`.
- Widget **Energy price**: current price, cheapest and dearest slots of the next 24 hours.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-budget-energie/issues).
