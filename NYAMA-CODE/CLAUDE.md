# CLAUDE.md — Référence projet NYAMA
> Lire ce fichier en entier avant toute modification du code.

---

## 1. Architecture des fichiers

```
NYAMA-CODE/
├── index.html        — Accueil / landing
├── boutique.html     — Catalogue (ORdures + Timbres)
├── product.html      — Page produit dynamique (?id=kimono|jean|chemise|robe|cargo|totbag)
├── presence.html     — Événements, salons, soirées, vidéos
├── capsule.html      — Chapitre I : Le Courrier du Fouta
├── univers.html      — Manifeste & philosophie NYAMA
├── book.html         — Dossier éditorial complet (L'Univers dans la nav)
├── contact.html      — Formulaire de contact (EmailJS)
├── login.html        — Authentification Supabase
├── compte.html       — Espace utilisateur connecté
├── checkout.html     — Finalisation commande + paiement
├── picker.html       — Interface de remplacement d'images (admin, non linkée)
├── landing.html      — Landing page alternative
│
├── style.css         — Styles globaux NYAMA (variables, navbar, footer, animations)
├── products.js       — Catalogue produits centralisé (SEUL fichier à modifier pour prix/noms)
├── cart.js           — Logique panier complète (localStorage), exposée via window.NyamaCart
├── auth.js           — Authentification Supabase + initNavAuth()
├── nav.js            — Menu hamburger mobile
├── nyama-forms.js    — Contact + newsletter (Supabase + EmailJS facultatif), window.NyamaForms — config EmailJS ICI
├── nyama_ranks.js    — Système de rangs (branché dans compte.html)
│
├── supabase_setup.sql — Schéma BDD (tables: daily_logins, orders, event_attendances)
└── assets/           — Toutes les images (Tezza-*.jpg, IMG_5*.jpg, kim-*.jpg, *hd.png)

supabase/             — À la racine du dépôt (NON publié sur GitHub Pages)
├── STRIPE_SETUP.md   — Guide de mise en route du paiement
├── sql/02_commandes_stripe.sql — Migration table orders pour Stripe
├── sql/03_formulaires.sql      — Tables contact_messages + newsletter_subscribers
├── sql/04_droits_api.sql       — GRANT minimum pour l'API (nouvelle table = ajouter son GRANT ici)
└── functions/
    ├── _shared/catalog.ts     — Prix facturés (centimes) — copie serveur de products.js
    ├── create-checkout/       — Crée la session Stripe Checkout (prix fixés côté serveur)
    └── stripe-webhook/        — Enregistre la commande dans orders (--no-verify-jwt)
```

---

## 2. Système de design

**Palette de couleurs :**
```
--nyama-dark:       #231713   (fond principal / marron sombre)
--nyama-brown-deep: #2D1300   (fond cartes / images)
--nyama-gold:       #C18553   (couleur or / accents / CTAs)
--nyama-beige:      #F5EAD4   (texte principal)
rgba(193,133,83,.X)           (or avec transparence pour bordures/séparateurs)
rgba(245,234,212,.X)          (beige avec transparence pour textes secondaires)
```

**Polices :**
```
'Playfair Display' / Georgia — titres (font-family: var(--font-primary))
'Alata' / sans-serif         — corps, boutons, labels (font-family: var(--font-secondary))
```

**Conventions CSS :**
- Les classes globales (navbar, footer, animations reveal, ripple) sont dans `style.css`
- Les styles spécifiques à une page vont en `<style>` inline dans cette page
- Ne jamais modifier style.css pour du style page-spécifique
- Utiliser les variables CSS (`var(--nyama-gold)` etc.) plutôt que les valeurs brutes

---

## 3. Règles absolues avant toute modification

### Navigation (desktop)
Chaque page doit avoir exactement ces 4 liens dans `.nav-links`, dans cet ordre :
```html
<a href="book.html" class="hover-underline">L'Univers</a>
<a href="presence.html" class="hover-underline">Notre Présence</a>
<a href="contact.html" class="hover-underline">Nous Contacter</a>
<a href="boutique.html" class="hover-underline">Boutique</a>
```
Ajouter `class="active"` sur le lien de la page courante.

### Navigation (mobile)
Gérée dans `nav.js` (tableau `links`, ligne ~22). Modifier nav.js si on ajoute une page.

### Scripts à inclure sur toute page avec panier
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>
<script src="auth.js"></script>
<script src="products.js"></script>   <!-- AVANT cart.js -->
<script src="cart.js"></script>
<script src="nav.js"></script>
```
`products.js` doit être chargé AVANT `cart.js` (cart.js lit `window.__NYAMA_CART_PRODUCTS`).

### Div panier requise
Toute page avec panier doit avoir ce div dans le body :
```html
<div id="cart-drawer" class="hidden" aria-hidden="true"></div>
```

### Formulaires (contact, newsletter)
Charger `nyama-forms.js` APRÈS `auth.js`, puis utiliser `NyamaForms.sendContact({...})` / `NyamaForms.subscribe(email)`.
Ne jamais afficher « envoyé » si la promesse échoue. Ne plus stocker d'emails dans localStorage.

### Appel auth requis
Après les scripts, appeler `initNavAuth()` pour afficher l'état de connexion dans la navbar.

---

## 4. Catalogue produits

**Fichier source unique : `products.js`**
Ne JAMAIS modifier les prix ou noms dans boutique.html, product.html, checkout.html ou compte.html.
Toujours mettre à jour `products.js`.

**Afficher un prix :**
- HTML statique : `<p class="prod-price" data-price-id="ordures-kimono">245,00 €</p>` — `cart.js` remplace le texte par le prix de `products.js` au chargement (le texte en dur n'est qu'un secours sans JS).
- En JS : `NyamaCart.formatPrice('ordures-kimono')` → `"245,00 €"` · `NyamaCart.getPrice(id)` → nombre.
- ⚠️ Seule copie restante : `supabase/functions/_shared/catalog.ts` (prix facturés, côté serveur) — à modifier EN MÊME TEMPS que products.js, puis redéployer `create-checkout` (--no-verify-jwt).

**IDs produits :**
```
ordures-kimono   ordures-jean    ordures-chemise
ordures-robe     ordures-cargo   ordures-totbag
timbre-congo     timbre-guinee   timbre-tunisie   timbre-togo
```

**IDs pour product.html (?id=...) :**
```
kimono  jean  chemise  robe  cargo  totbag
```
(Ces IDs sont différents des IDs panier — c'est voulu, la page produit ne gère que les ORdures.)

---

## 5. Panier — comment ça marche

- Stockage : `localStorage`, clé `nyama_cart`
- Format des clés : `productId` ou `productId|taille` (ex: `timbre-congo|M`)
- API : `window.NyamaCart.addToCart(productId, qty, size)` — utiliser toujours cette API
- Ne JAMAIS écrire directement dans localStorage pour le panier
- Le drawer est rendu par `NyamaCart.renderCartDrawer()`, ne pas en créer un deuxième

---

## 6. Authentification Supabase

- Client initialisé dans `auth.js` (clé ANON visible = normal et sécurisé)
- `initNavAuth()` — injecte le bouton connexion/déconnexion dans `.nav-auth`
- `requireAuth()` — redirige vers login.html si non connecté (à utiliser sur compte.html)
- Tables Supabase disponibles : `daily_logins`, `orders`, `event_attendances`

---

## 7. Pièges connus

| Piège | À faire à la place |
|---|---|
| Définir `window.__NYAMA_CART_PRODUCTS` dans une page HTML | Modifier `products.js` uniquement |
| Écrire du code cart custom dans une page | Utiliser `window.NyamaCart.*` |
| Binder manuellement `.cart-trigger` | `cart.js` le fait au `DOMContentLoaded` |
| Oublier `products.js` avant `cart.js` | Vérifier l'ordre des scripts |
| Ajouter un lien dans la nav d'une seule page | Mettre à jour TOUTES les pages + nav.js |
| Styles de page dans style.css | Mettre en `<style>` inline dans la page |
| Classes CSS sans définition (`.btn-add-cart`, `.story-grid`...) | Toujours définir les classes utilisées |

---

## 8. État des intégrations externes

| Service | Fichier | État |
|---|---|---|
| Supabase Auth | auth.js | ✅ Opérationnel |
| Supabase DB | supabase_setup.sql + supabase/sql/ | ⚠️ orders rempli par le webhook Stripe (migration 02 à exécuter) ; events : admin via Studio |
| Stripe | supabase/functions/ + checkout.html | 🟠 Code prêt, à déployer (voir supabase/STRIPE_SETUP.md, puis `STRIPE_ENABLED = true`) |
| PayPal | checkout.html | 🔴 Non configuré (placeholder) |
| Formulaire contact | contact.html + nyama-forms.js | 🟠 Enregistré dans Supabase `contact_messages` (exécuter sql/03) ; EmailJS facultatif pour la notif email |
| Newsletter | index.html + nyama-forms.js | 🟠 Enregistrée dans Supabase `newsletter_subscribers` (exécuter sql/03) ; EmailJS facultatif |
| Rangs NYAMA | nyama_ranks.js | ✅ Branché dans compte.html |

---

## 9. Assets disponibles

```
Tezza-*.jpg   — Photos éditoriales / soirées (12 fichiers)
IMG_5*.jpg    — Photos produits / événements (~30 fichiers)
kim-*.jpg     — Photos modèle kimono (4 fichiers : kim-assis, kim-fond-brun, kim-fond-jean, kim-volant)
IMG_1254.jpg  — Totbag vue d'ensemble
IMG_2663.jpg  — Totbag détail
courrier_fond.jpg — Fond éditorial
*hd.png       — Visuels Timbres (CONGO_001, GUINEhd, TUNISIEHD, togohd)
```
