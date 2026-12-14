# Budget Energie

Dynamischer Stromvertrag: der aktuelle kWh-Preis, der nächste Zeitraum und günstige Phasen für Ihre Szenen.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Budget Energie** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Die Day-Ahead-Spotpreise stammen vom öffentlichen Dienst Energy-Charts: ohne Konto und ohne API-Schlüssel. Geben Sie Ihre Vertragsbedingungen ein:

- **Marktgebiet**: Belgien, Frankreich, Niederlande oder Deutschland / Luxemburg.
- **Marge des Anbieters**, **Gebühren und Steuern** (EUR/kWh, ohne MwSt.) und **MwSt.**-Satz: Der Preis ist `(Spot + Marge + Gebühren) x (1 + MwSt.)`.
- **Schwelle für günstigen Preis** (EUR/kWh, inkl. MwSt.): Darunter gilt der Preis als „günstig“.

Mit **Preisdienst testen** prüfen Sie die Verbindung. Die Preise werden aus dem öffentlichen Marktpreis berechnet: Vergleichen Sie sie mit Ihrer Rechnung. Es sind Schätzungen, kein offizieller Tarif eines Anbieters.

## Nutzung

Fügen Sie das Gerät **Budget Energie - dynamic contract** über den Entdeckungs-Tab hinzu. Es liest die Preise jede Minute und veröffentlicht den kWh-Preis, den Preis des nächsten Zeitraums und einen binären Zustand „günstiger Preis“, jeweils mit Verlauf.

## Szenen und Dashboards

- Auslöser **Beginn einer günstigen Phase**: Der Preis fällt unter Ihre Schwelle (Variable `price`).
- Auslöser **Beginn eines negativen Preises**: Der Preis wird negativ (Variable `price`).
- Aktion **Preise aktualisieren**: liest die Preise neu; Ausgaben `price` und `cheap`.
- Widget **Energiepreis**: aktueller Preis, günstigste und teuerste Zeiten der nächsten 24 Stunden.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-budget-energie/issues).
