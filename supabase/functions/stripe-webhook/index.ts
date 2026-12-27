/**
 * SUPABASE EDGE FUNCTION — stripe-webhook
 *
 * Appelée par Stripe (pas par le site) quand un paiement aboutit.
 * Vérifie la signature Stripe puis enregistre la commande dans public.orders
 * avec la clé service_role (seule autorisée à écrire dans cette table).
 *
 * Déployer SANS vérification JWT (Stripe n'envoie pas de token Supabase) :
 *   supabase functions deploy stripe-webhook --no-verify-jwt
 * La sécurité repose sur la signature Stripe (STRIPE_WEBHOOK_SECRET).
 *
 * Secrets requis : STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
 * (SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement)
 */

import Stripe from 'npm:stripe@17';
import { createClient } from 'npm:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  httpClient: Stripe.createFetchHttpClient(),
});
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';

const admin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false } },
);

async function saveOrder(session: Stripe.Checkout.Session) {
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ['data.price.product'],
  });

  const items = lineItems.data.map((li) => {
    const product = li.price?.product as Stripe.Product | undefined;
    return {
      product_id: product?.metadata?.product_id ?? null,
      size: product?.metadata?.size || null,
      name: li.description,
      qty: li.quantity,
      unit_amount: (li.price?.unit_amount ?? 0) / 100,
      line_total: li.amount_total / 100,
    };
  });

  // Selon la version d'API Stripe, l'adresse est à l'un de ces deux endroits.
  const s = session as any;
  const shipping = s.collected_information?.shipping_details ?? s.shipping_details ?? null;

  const { error } = await admin.from('orders').upsert(
    {
      stripe_session_id: session.id,
      user_id: session.client_reference_id || null,
      email: session.customer_details?.email ?? session.customer_email ?? null,
      customer_name: session.customer_details?.name ?? session.metadata?.customer_name ?? null,
      phone: session.customer_details?.phone ?? null,
      total: (session.amount_total ?? 0) / 100,
      currency: session.currency ?? 'eur',
      items,
      shipping,
      status: 'paid',
    },
    // Stripe peut envoyer le même événement plusieurs fois : une seule commande par session.
    { onConflict: 'stripe_session_id', ignoreDuplicates: true },
  );
  if (error) throw error;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const signature = req.headers.get('Stripe-Signature');
  if (!signature || !WEBHOOK_SECRET) return new Response('Signature manquante', { status: 400 });

  // Le corps BRUT est nécessaire pour vérifier la signature.
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, WEBHOOK_SECRET, undefined, cryptoProvider);
  } catch (err) {
    console.warn('Signature Stripe invalide:', err instanceof Error ? err.message : err);
    return new Response('Signature invalide', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session;
        // "completed" peut arriver avant l'encaissement (virement…) : on attend "paid".
        if (session.payment_status === 'paid') await saveOrder(session);
        break;
      }
      default:
        // Autres événements ignorés.
        break;
    }
  } catch (err) {
    // 500 → Stripe réessaiera automatiquement plus tard.
    console.error('stripe-webhook:', err);
    return new Response('Erreur serveur', { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
