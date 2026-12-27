/**
 * SUPABASE EDGE FUNCTION — create-checkout
 *
 * Reçoit le panier depuis checkout.html et renvoie l'URL d'une session
 * Stripe Checkout. Les prix viennent UNIQUEMENT de _shared/catalog.ts.
 *
 * Déploiement : voir supabase/STRIPE_SETUP.md
 * Secrets requis : STRIPE_SECRET_KEY, SITE_URL
 * (SUPABASE_URL et SUPABASE_ANON_KEY sont fournis automatiquement par Supabase)
 */

import Stripe from 'npm:stripe@17';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { CATALOG, MAX_LINES, MAX_QTY_PER_LINE, SHIPPING_COUNTRIES } from '../_shared/catalog.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  httpClient: Stripe.createFetchHttpClient(),
});

// ex: https://tigrenoir-jpg.github.io/nyama-website (sans / final)
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/+$/, '');
const ALLOWED_ORIGIN = SITE_URL ? new URL(SITE_URL).origin : '';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
// Clé publique : variable fournie par Supabase, sinon celle envoyée par le site (en-tête apikey).
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function cors(origin: string | null): Record<string, string> {
  // On ne répond qu'au site NYAMA (et à localhost pour les tests).
  const ok = origin && (origin === ALLOWED_ORIGIN || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return {
    'Access-Control-Allow-Origin': ok ? origin! : ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Vary': 'Origin',
  };
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  });
}

type CartItem = { id: string; qty: number; size: string | null };

/** Valide le panier envoyé par le navigateur. Le prix envoyé (s'il y en a un) est ignoré. */
function parseCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new HttpError(400, 'Panier vide.');
  if (raw.length > MAX_LINES) throw new HttpError(400, 'Panier trop volumineux.');

  return raw.map((it: any) => {
    const id = String(it?.id ?? '');
    const product = CATALOG[id];
    if (!product) throw new HttpError(400, 'Produit inconnu dans le panier.');

    const qty = Number(it?.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      throw new HttpError(400, 'Quantité invalide.');
    }

    const size = it?.size == null || it.size === '' ? null : String(it.size);
    if (product.sizes) {
      if (!size || !product.sizes.includes(size)) throw new HttpError(400, `Taille invalide pour ${product.name}.`);
    } else if (size !== null) {
      throw new HttpError(400, `${product.name} n'existe qu'en taille unique.`);
    }

    return { id, qty, size };
  });
}

/** Renvoie l'id du membre connecté (JWT Supabase valide), sinon null (achat invité). */
async function getUserId(req: Request): Promise<string | null> {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const key = SUPABASE_ANON_KEY || req.headers.get('apikey') || '';
  const sb = createClient(SUPABASE_URL, key, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  });
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405, origin);

  try {
    if (!SITE_URL) throw new Error('Secret SITE_URL manquant');

    const body = await req.json().catch(() => { throw new HttpError(400, 'Requête invalide.'); });
    const items = parseCart(body?.cartItems);
    const customer = body?.customer ?? {};

    const email = clean(customer.email, 254);
    const customerName = `${clean(customer.prenom, 60)} ${clean(customer.nom, 60)}`.trim();
    const userId = await getUserId(req);

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      line_items: items.map(({ id, qty, size }) => {
        const product = CATALOG[id];
        return {
          quantity: qty,
          price_data: {
            currency: 'eur',
            unit_amount: product.amount,
            product_data: {
              name: size ? `${product.name} — Taille ${size}` : product.name,
              metadata: { product_id: id, size: size ?? '' },
            },
          },
        };
      }),
      // Pré-remplit l'email si valide ; sinon Stripe le demandera.
      customer_email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
      shipping_address_collection: { allowed_countries: [...SHIPPING_COUNTRIES] },
      phone_number_collection: { enabled: true },
      // Défini ici côté serveur à partir du JWT vérifié : le webhook peut lui faire confiance.
      client_reference_id: userId ?? undefined,
      metadata: { customer_name: customerName },
      success_url: `${SITE_URL}/checkout.html?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout.html?cancelled=true`,
    });

    return json({ url: session.url }, 200, origin);
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status, origin);
    // Détail technique uniquement dans les logs Supabase, jamais renvoyé au visiteur.
    console.error('create-checkout:', err);
    return json({ error: 'Le paiement est momentanément indisponible. Réessayez plus tard.' }, 500, origin);
  }
});
