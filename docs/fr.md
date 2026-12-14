# Budget Energie

Contrat d'énergie dynamique : le prix du kWh payé en ce moment, le créneau suivant et les périodes bon marché pour vos scènes.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Budget Energie** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Les prix spot du lendemain viennent du service public Energy-Charts : ni compte ni clé d'API. Saisissez les conditions de votre contrat :

- **Zone de marché** : Belgique, France, Pays-Bas ou Allemagne / Luxembourg.
- **Marge du fournisseur**, **frais et taxes** (EUR/kWh, hors TVA) et taux de **TVA** : le prix vaut `(spot + marge + frais) x (1 + TVA)`.
- **Seuil de prix bas** (EUR/kWh, TVA comprise) : en dessous, le prix est « bas ».

Utilisez **Tester le service de prix** pour vérifier la connexion. Les prix sont calculés depuis le prix public du marché : comparez-les à votre facture. Ce sont des estimations, pas un tarif officiel d'un fournisseur.

## Utilisation

Ajoutez l'appareil **Budget Energie - dynamic contract** depuis l'onglet de découverte. Il lit les prix chaque minute et publie le prix du kWh, le prix du créneau suivant et un état binaire « prix bas », tous avec historique.

## Scènes et tableaux de bord

- Déclencheur **Début d'une période à prix bas** : le prix passe sous votre seuil (variable `price`).
- Déclencheur **Début d'un prix négatif** : le prix devient négatif (variable `price`).
- Action **Rafraîchir les prix** : relit les prix ; sorties `price` et `cheap`.
- Widget **Prix de l'énergie** : prix actuel, créneaux les moins et plus chers des 24 prochaines heures.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-budget-energie/issues).
