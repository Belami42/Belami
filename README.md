<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1XrJco5Zp4E8iInRL-5Dk9Hs6h7gMnx4D

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Simulateur de commandes électriques

Le dossier [`simulateur-commandes/`](simulateur-commandes/index.html) contient une page autonome (aucune installation) : ouvrez `simulateur-commandes/index.html` dans un navigateur.

Schémas conformes aux fiches Bac Pro MSPC 12 à 15 : contacts NO/NF, démarrage direct, commande deux postes, deux sens de marche (disjoncteur moteur Q1), démarrage étoile-triangle (KM1 étoile, KM2 ligne avec bloc temporisé, KM3 triangle). Puissance 400 V (à gauche), transformateur T1 400 V / 24 V protégé par Q2 et Q3 (au centre) et commande (à droite) réunis sur un même schéma animé, pupitre, relais thermique, courbe de courant, multimètre et mode dépannage (panne cachée à localiser).

### Fiches composants au survol

Survolez un symbole (ou touchez-le sur tablette) pour voir une illustration du composant, son rôle et son état. Pour afficher vos propres photos à la place des dessins, placez-les dans `simulateur-commandes/photos/` avec ces noms : `contacteur.jpg`, `bouton.jpg`, `voyant.jpg`, `fusible.jpg`, `sectionneur.jpg`, `thermique.jpg`, `tempo.jpg`, `moteur.jpg`, `transfo.jpg`, `disjoncteur.jpg`, `disjmoteur.jpg`, `urgence.jpg`.

### Ohmmètre : contrôles de continuité

Le bouton **Ohmmètre** permet de mesurer des résistances, uniquement hors tension (Q1 ouvert) : la mesure est refusée sous tension et l'ohmmètre est retiré si l'on referme Q1. Un clic maintient un bouton enfoncé ; un clic sur une bobine enfonce le contacteur à la main. La carte « Contrôles de continuité » liste les mesures à faire pour le schéma (bobines, contacts NO/NF au repos et actionnés, F1 95-96, primaire de T1, moteur) et les coche ; une valeur anormale est signalée « élément suspect », ce qui sert aussi en mode dépannage.

### Dossier élève

[`simulateur-commandes/dossier.html`](simulateur-commandes/dossier.html) (lien en haut du simulateur) : TD de 9 pages A4 à compléter pendant les activités (symboles, contacts NO/NF, démarrage direct, deux sens, couplages, étoile-triangle, atelier et dépannage, auto-évaluation). Réponses enregistrées dans le navigateur, bouton « Vérifier » par activité, import des exercices validés de l'atelier, impression ou PDF à conserver. Version Word (élève et corrigé professeur) dans [`simulateur-commandes/documents/`](simulateur-commandes/documents).

### Atelier et quiz

- **Atelier** : l'élève construit le circuit de commande branche par branche (contacts en série et en parallèle, bobine ou voyant, branches dérivées), choisit la partie puissance et simule aussitôt. Onze exercices progressifs, du voyant commandé par un bouton à l'étoile-triangle, sont vérifiés automatiquement (indice, solution, travail conservé dans le navigateur).
- **Quiz** : composants (fiche 12), repérage des bornes, réseau et couplages (fiche 13), démarrages (fiches 14 et 15).
