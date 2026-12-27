# Mettre en route le paiement Stripe — NYAMA

Durée : ~30 min. Tout se fait d'abord en **mode test** (aucun vrai paiement).

## Comment ça marche

```
checkout.html ──(IDs + tailles + quantités)──▶ create-checkout  ──▶ Stripe Checkout (page de paiement Stripe)
                                                (fixe les prix)            │
                                                                           ▼ paiement réussi
compte.html ◀── table orders ◀── stripe-webhook ◀──(événement signé)── Stripe
```

- Les prix facturés viennent de `supabase/functions/_shared/catalog.ts`, jamais du navigateur.
- Une commande n'est enregistrée **que** par le webhook, après confirmation signée de Stripe.
- Les clés secrètes ne sont **jamais** dans le code : uniquement dans les secrets Supabase.

---

## 1. Compte Stripe

1. Créer un compte sur stripe.com et rester en **mode test** (interrupteur en haut du dashboard).
2. Developers → API keys → copier la **Secret key** (`sk_test_...`). Ne la colle nulle part ailleurs que dans Supabase (étape 4).
3. Settings → Customer emails → activer **Successful payments** (le client reçoit son reçu par email).

## 2. Supabase CLI

Dans le Terminal :

```bash
brew install supabase/tap/supabase
supabase login
cd ~/Nyama-code
supabase init          # répondre "N" aux questions VS Code / Deno ; ne touche pas aux fonctions existantes
supabase link --project-ref lrnogxztrztotelfcveo
```

## 3. Base de données

Supabase Dashboard → SQL Editor → exécuter, dans l'ordre (New query → coller → **Run**) :

1. `NYAMA-CODE/supabase_setup.sql`
2. `supabase/sql/02_commandes_stripe.sql` (ferme aussi l'ancienne faille sur `orders`)
3. `supabase/sql/03_formulaires.sql`
4. `supabase/sql/04_droits_api.sql` (droits d'accès de l'API, indispensables sur un projet récent)

✅ Déjà fait sur le projet `lrnogxztrztotelfcveo` (27/12/2026).

## 4. Secrets (première partie)

Supabase Dashboard → Edge Functions → **Secrets** → ajouter :

| Nom | Valeur |
|---|---|
| `STRIPE_SECRET_KEY` | ta clé `sk_test_...` |
| `SITE_URL` | `https://tigrenoir-jpg.github.io/nyama-website` |

> Passer par le dashboard évite que la clé reste dans l'historique du Terminal.

## 5. Déployer les deux fonctions

```bash
cd ~/Nyama-code
supabase functions deploy create-checkout --no-verify-jwt
supabase functions deploy stripe-webhook --no-verify-jwt
```

`--no-verify-jwt` est **obligatoire** pour les deux :
- **stripe-webhook** : Stripe n'a pas de compte Supabase ; sa sécurité repose sur la signature Stripe (étape 6).
- **create-checkout** : le site utilise une clé `sb_publishable_…`, qui n'est pas un JWT. La fonction vérifie
  elle-même le jeton du membre connecté, et n'accepte de toute façon que des produits du catalogue.

## 6. Webhook Stripe

1. Stripe → Developers → Webhooks → **Add endpoint**
2. URL : `https://lrnogxztrztotelfcveo.supabase.co/functions/v1/stripe-webhook`
3. Événements : `checkout.session.completed` et `checkout.session.async_payment_succeeded`
4. Créer, puis copier le **Signing secret** (`whsec_...`)
5. Supabase → Edge Functions → Secrets → ajouter `STRIPE_WEBHOOK_SECRET` = `whsec_...`

## 7. Activer le bouton sur le site

Dans `NYAMA-CODE/checkout.html`, remplacer :

```js
const STRIPE_ENABLED = false;
```
par `true`, puis commit + push.

## 8. Tester

1. Ajouter des pièces au panier → Commander → remplir → **Payer par carte bancaire**
2. Carte de test : `4242 4242 4242 4242`, date future, CVC `123`
3. Vérifier :
   - retour sur checkout.html avec « Commande confirmée » et panier vidé
   - Supabase → Table editor → `orders` : une nouvelle ligne
   - Stripe → Webhooks → l'événement est en **200**
   - connecté avec un compte ? La commande apparaît dans `compte.html`
4. Annuler un paiement sur la page Stripe → retour avec « Paiement annulé », panier conservé.

En cas de souci : Supabase → Edge Functions → *nom de la fonction* → **Logs**.

## 9. Passer en réel (quand tout marche)

1. Stripe : activer le compte (infos entreprise, IBAN), passer en **mode live**.
2. Remplacer `STRIPE_SECRET_KEY` par la clé `sk_live_...`
3. Créer un **nouveau** webhook en mode live (même URL, mêmes événements) et remplacer `STRIPE_WEBHOOK_SECRET` par son nouveau `whsec_...`
4. Faire un vrai achat de faible montant pour vérifier, puis le rembourser.

---

## ⚠️ Changer un prix

Deux fichiers à modifier, **toujours ensemble** :
1. `NYAMA-CODE/products.js` (affichage sur le site)
2. `supabase/functions/_shared/catalog.ts` (montant facturé, en centimes)

Puis redéployer : `supabase functions deploy create-checkout --no-verify-jwt`
