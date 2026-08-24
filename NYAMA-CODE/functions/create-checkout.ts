/**
 * SUPABASE EDGE FUNCTION — Stripe Checkout Session
 *
 * DÉPLOIEMENT :
 * 1. Installez Supabase CLI : npm install -g supabase
 * 2. Liez votre projet    : supabase link --project-ref VOTRE_PROJECT_REF
 * 3. Déployez la fonction : supabase functions deploy create-checkout
 * 4. Ajoutez les secrets  :
 *    supabase secrets set STRIPE_SECRET_KEY=sk_live_xxxxx
 *    supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_xxxxx  (optionnel)
 *    supabase secrets set SITE_URL=https://votre-domaine.com
 *
 * DANS checkout.html, renseignez :
 *    const STRIPE_CHECKOUT_ENDPOINT = 'https://VOTRE_PROJECT_REF.supabase.co/functions/v1/create-checkout';
 */

import Stripe from 'https://esm.sh/stripe@14?target=deno';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2024-04-10',
  httpClient: Stripe.createFetchHttpClient(),
});

const SITE_URL = Deno.env.get('SITE_URL') ?? 'http://localhost:3000';

// Catalogue de prix (à synchroniser avec checkout.html)
// Idéalement, créez des Price IDs dans le dashboard Stripe et mappez ici.
const PRICE_MAP: Record<string, number> = {
  'ordures-kimono':  24500, // centimes
  'ordures-jean':    18500,
  'ordures-chemise': 15500,
  'ordures-robe':    21500,
  'ordures-cargo':   19500,
  'ordures-totbag':   6500,
  'timbre-congo':     3500,
  'timbre-guinee':    3500,
  'timbre-tunisie':   3500,
  'timbre-togo':      3500,
};

const NAME_MAP: Record<string, string> = {
  'ordures-kimono':  'Le Kimono "Tyémantyé"',
  'ordures-jean':    'Le Jean ORdures',
  'ordures-chemise': 'La Chemise ORdures',
  'ordures-robe':    'La Robe ORdures',
  'ordures-cargo':   'Le Cargo ORdures',
  'ordures-totbag':  'Le Totbag ORdures',
  'timbre-congo':    'Tee-shirt Timbre Congo',
  'timbre-guinee':   'Tee-shirt Timbre Guinée',
  'timbre-tunisie':  'Tee-shirt Timbre Tunisie',
  'timbre-togo':     'Tee-shirt Timbre Togo',
};

Deno.serve(async (req: Request) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin':  '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const body = await req.json();
    const { cartItems, customer } = body as {
      cartItems: { id: string; size: string | null; qty: number; price: number }[];
      customer: { prenom: string; nom: string; email: string; address: string; city: string; zip: string; country: string };
    };

    if (!cartItems?.length) {
      return new Response(JSON.stringify({ error: 'Panier vide' }), { status: 400 });
    }

    // Construire les line_items Stripe
    const line_items = cartItems.map((item) => {
      const unitAmount = PRICE_MAP[item.id] ?? Math.round(item.price * 100);
      const name = NAME_MAP[item.id] ?? item.id;
      const displayName = item.size ? `${name} — Taille ${item.size}` : name;

      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: displayName,
            metadata: { product_id: item.id, size: item.size ?? 'unique' },
          },
          unit_amount: unitAmount,
        },
        quantity: item.qty,
      };
    });

    // Créer la session Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      customer_email: customer.email,
      shipping_address_collection: { allowed_countries: ['FR', 'BE', 'CH', 'MA', 'SN', 'GN', 'CI'] },
      metadata: {
        customer_name: `${customer.prenom} ${customer.nom}`,
        customer_email: customer.email,
      },
      success_url: `${SITE_URL}/checkout.html?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${SITE_URL}/checkout.html?cancelled=true`,
      locale: 'fr',
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inconnue';
    console.error('Stripe checkout error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }
});
