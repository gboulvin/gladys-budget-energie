# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- First version of the Budget Energie integration, created from the Gladys JavaScript template.
- Dynamic contract device: price per kWh now and next slot, "cheap price" state, from public Energy-Charts spot prices and the contract terms of the configuration.
- Scene triggers `cheap_period_started` and `negative_price_started`, scene action `refresh_prices`, dashboard widget `price_overview`.
- Manifest texts in English, French, German and Spanish; documentation in the four languages.

### Removed

- The template demo devices, the Open-Meteo example, its scene entries and widget.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-budget-energie/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-budget-energie/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-budget-energie/releases/tag/v1.1.0
