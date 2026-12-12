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

Schémas : contacts NO/NF, démarrage direct, commande deux postes, inverseur de sens de marche, démarrage étoile-triangle. Puissance (à gauche), transformateur de commande T1 (au centre) et commande (à droite) réunis sur un même schéma animé, pupitre, relais thermique, courbe de courant, multimètre et mode dépannage (panne cachée à localiser).

### Fiches composants au survol

Survolez un symbole (ou touchez-le sur tablette) pour voir une illustration du composant, son rôle et son état. Pour afficher vos propres photos à la place des dessins, placez-les dans `simulateur-commandes/photos/` avec ces noms : `contacteur.jpg`, `bouton.jpg`, `voyant.jpg`, `fusible.jpg`, `sectionneur.jpg`, `thermique.jpg`, `tempo.jpg`, `moteur.jpg`.
