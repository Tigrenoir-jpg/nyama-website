# TODO — Site NYAMA

## Phase 0 — Corrections du 21/12/2026 ✅
- [x] Nav desktop : « Notre Présence » ajouté sur checkout et compte
- [x] Nav mobile (`nav.js`) : même ordre que le desktop
- [x] `login.html` en noindex
- [x] `compte.html` lit noms/prix depuis `products.js`

## Phase 1 — Stabilisation / cohérence ✅
- [x] Réparer `index.html` (HTML valide, suppression doublage)
- [x] Corriger le centrage du hero (`style.css`)
- [x] Centraliser le catalogue produits dans `products.js`
- [x] Supprimer le code panier dupliqué dans `boutique.html`
- [x] Réparer `capsule.html` (styles manquants, contenu étoffé, nav complète)
- [x] Réparer `univers.html` (styles manquants, contenu étoffé, liens footer)
- [x] Créer `presence.html` (salons, soirées, vidéos, galerie)
- [x] Ajouter "Notre Présence" dans toutes les navbars

## Phase 2 — E-commerce ⚠️ (partiel)
- [x] Panier localStorage fonctionnel (ajout, quantités, drawer, toast)
- [x] Boutique : grille + filtres + cards homogènes
- [x] Pages produit complètes (story, galerie, lightbox, wishlist, taille)
- [ ] **Configurer Stripe ou PayPal** dans `checkout.html`
- [ ] **Sauvegarder les commandes en Supabase** (table `orders` existe, jamais remplie) — à faire côté serveur (webhook Stripe, clé service_role)
- [ ] **Exécuter dans Supabase** la suppression de la policy `insert commande (service)` sur `orders` (faille : tout le monde pouvait créer des commandes)
- [x] Panier : div `#cart-drawer` ajouté sur product, contact, presence
- [ ] Ajouter section livraison / retours / FAQ dans la boutique

## Phase 3 — Intégrations à compléter 🔴
- [ ] **EmailJS** : configurer les credentials dans `contact.html` (et `index.html` pour newsletter — le script EmailJS n'y est pas encore chargé, les inscrits restent dans le navigateur du visiteur)
- [x] **Système de rangs** : `nyama_ranks.js` branché dans `compte.html`
- [x] **Historique commandes** : affiché dans `compte.html` (s'affichera dès que des commandes existent)
- [ ] **Vidéos** : remplacer les placeholders dans `presence.html` par des iframes YouTube/Vimeo

## Phase 4 — UI/UX + marque
- [ ] Ajouter sections dans `index.html` : Collection vedette + CTA fort
- [ ] Harmoniser micro-interactions (hover/reveal) sur toutes les pages

## Phase 5 — Performance & SEO
- [ ] Optimiser images (WebP/AVIF + `sizes` attribute sur les `<img>`) — `loading="lazy"` ajouté sur book.html
- [ ] Vérifier meta SEO + OG sur toutes les pages (présence.html, capsule.html, univers.html ✓ faits)
- [ ] Ajouter `schema.org Product` sur `product.html`

## Phase 6 — Accessibilité
- [x] Remplacer `cursor: crosshair` global par curseur normal
- [x] Ajouter `:focus-visible` sur liens/boutons
- [x] Gérer `prefers-reduced-motion` pour animations reveal

---

## Backlog (nice to have)
- [ ] Créer une vraie interface pour le picker d'images (`picker.html` existe mais non documenté)
- [ ] Page 404 custom
- [ ] Décider si `landing.html` et le PDF de presse (13 Mo) doivent rester en ligne et exclure `picker.html` (outil admin) du déploiement dans `deploy.yml`
- [ ] Sitemap.xml pour SEO
