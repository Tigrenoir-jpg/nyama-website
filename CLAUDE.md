# Projet NYAMA — Contexte automatique

## La marque
NYAMA = "déchet" en mandingue. Paradoxe fondateur : transformer ce que le monde a rejeté (denim de friperie, textiles usés) en pièces d'art numérotées. Fondée à Paris, produite à Conakry (Color Club).

**Valeurs :** Sobriété · Fierté · Héritage  
**Cible :** Enfants de la diaspora africaine, entre Paris et Conakry, fiers de leur double culture.  
**Philosophie :** Daminé (commencement) · Tyémantyé (équilibre) · Laban (transmission)

## Règle absolue — texte éditorial
Ne jamais réécrire, remplacer ou "améliorer" les textes de marque (descriptions de pièces, manifeste, citations, noms) sans demande explicite de l'utilisateur. L'utilisateur écrit la voix de la marque lui-même.

- Si une nouvelle page est créée → utiliser des `[TEXTE À PERSONNALISER]` pour tout contenu narratif
- Si une page existante est modifiée → ne toucher qu'à ce qui est explicitement demandé
- Structure / CSS / logique = libre · Voix de la marque = uniquement sur demande

## Référence technique complète
Lire `NYAMA-CODE/CLAUDE.md` avant toute modification de code. Ce fichier contient :
- Architecture complète des fichiers
- Système de design (couleurs, polices)
- Ordre des 4 liens de navigation (obligatoire sur toutes les pages)
- Ordre des scripts à inclure
- Comment fonctionne le panier (window.NyamaCart)
- IDs produits
- Pièges connus
- État des intégrations externes (Stripe, EmailJS, Supabase...)

## État du projet
- `TODO.md` à la racine contient les tâches en cours
- Pages existantes : index, boutique, product, presence, capsule, univers, book, contact, login, compte, checkout
- Paiement non configuré (Stripe/PayPal placeholders dans checkout.html)
- EmailJS non configuré (contact.html, index.html)
