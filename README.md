# Cagnotte remboursement

Petit site pour suivre le remboursement de 2 000 € à mes parents, avec un widget iPhone.

- **Site** : `index.html` (GitHub Pages) — j'ajoute mes revenus, la barre se met à jour.
- **Données** : `data.json` — c'est la cagnotte. Le site la modifie via l'API GitHub (un commit par versement).
- **Widget iOS** : `widget/cagnotte.js` (app gratuite [Scriptable](https://apps.apple.com/app/scriptable/id1405459188)) — lit `data.json`.

## Utiliser le site

1. Ouvrir `https://tibocreteur.github.io/cagnotte-parents/`.
2. Sans jeton, le site est en **lecture seule**. Pour ajouter des revenus : ⚙ → coller un jeton GitHub.
3. Créer le jeton sur <https://github.com/settings/personal-access-tokens/new> :
   *Fine-grained*, dépôt **cagnotte-parents uniquement**, permission **Contents : Read and write**.
   Il reste stocké sur l'appareil (localStorage), jamais dans le dépôt.

## Widget iPhone

1. Installer **Scriptable** depuis l'App Store.
2. Dans Scriptable : **+** → coller le contenu de `widget/cagnotte.js` → nommer « Cagnotte ».
3. Écran d'accueil : appui long → **+** → Scriptable → choisir la taille → *Modifier le widget* → Script : **Cagnotte**.
   Marche aussi sur l'écran verrouillé (cercle / rectangle / ligne).
4. Toucher le widget ouvre le site.

Le widget se rafraîchit environ toutes les 30 min (iOS décide du moment exact) ; GitHub met jusqu'à ~5 min à propager un nouveau versement.

> Le dépôt est public : le montant et l'historique sont lisibles par quiconque a le lien.
