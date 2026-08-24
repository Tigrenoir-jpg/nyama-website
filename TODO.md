# TODO — Site NYAMA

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
- [ ] **Sauvegarder les commandes en Supabase** (table `orders` existe, jamais remplie)
- [ ] Ajouter section livraison / retours / FAQ dans la boutique

## Phase 3 — Intégrations à compléter 🔴
- [ ] **EmailJS** : configurer les credentials dans `contact.html` (et `index.html` pour newsletter)
- [ ] **Système de rangs** : brancher `nyama_ranks.js` dans `compte.html` (fetch données Supabase)
- [ ] **Historique commandes** : afficher les commandes dans `compte.html` (fetch table `orders`)
- [ ] **Vidéos** : remplacer les placeholders dans `presence.html` par des iframes YouTube/Vimeo

## Phase 4 — UI/UX + marque
- [ ] Ajouter sections dans `index.html` : Collection vedette + CTA fort
- [ ] Harmoniser micro-interactions (hover/reveal) sur toutes les pages

## Phase 5 — Performance & SEO
- [ ] Optimiser images (WebP/AVIF + `sizes` attribute sur les `<img>`)
- [ ] Vérifier meta SEO + OG sur toutes les pages (présence.html, capsule.html, univers.html ✓ faits)
- [ ] Ajouter `schema.org Product` sur `product.html`

## Phase 6 — Accessibilité
- [ ] Remplacer `cursor: crosshair` global (`style.css` ligne 24) par curseur normal
- [ ] Ajouter `:focus-visible` sur liens/boutons
- [ ] Gérer `prefers-reduced-motion` pour animations reveal

---

## Backlog (nice to have)
- [ ] Créer une vraie interface pour le picker d'images (`picker.html` existe mais non documenté)
- [ ] Page 404 custom
- [ ] Sitemap.xml pour SEO
