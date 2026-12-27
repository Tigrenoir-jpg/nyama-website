/**
 * Catalogue côté serveur — SOURCE DE VÉRITÉ pour les montants facturés.
 *
 * ⚠️ À garder synchronisé avec NYAMA-CODE/products.js (noms + prix).
 * Le navigateur n'envoie que des IDs, tailles et quantités : le prix
 * n'est JAMAIS lu depuis la requête, pour qu'il ne puisse pas être falsifié.
 *
 * amount : prix unitaire en centimes d'euro
 * sizes  : tailles acceptées, ou null pour une pièce à taille unique
 */

const ORDURES_SIZES = ['XS', 'S', 'M', 'L', 'XL'];   // product.html
const TIMBRE_SIZES  = ['S', 'M', 'L', 'XL', 'XXL'];  // boutique.html

export type CatalogEntry = { name: string; amount: number; sizes: string[] | null };

export const CATALOG: Record<string, CatalogEntry> = {
  'ordures-kimono':  { name: 'Le Kimono "Tyémantyé"',    amount: 24500, sizes: ORDURES_SIZES },
  'ordures-jean':    { name: 'Le Jean ORdures',          amount: 18500, sizes: ORDURES_SIZES },
  'ordures-chemise': { name: 'La Chemise ORdures',       amount: 15500, sizes: ORDURES_SIZES },
  'ordures-robe':    { name: 'La Robe ORdures',          amount: 21500, sizes: ORDURES_SIZES },
  'ordures-cargo':   { name: 'Le Cargo ORdures',         amount: 19500, sizes: ORDURES_SIZES },
  'ordures-totbag':  { name: 'Le Totbag ORdures',        amount:  6500, sizes: null },
  'timbre-congo':    { name: 'Tee-shirt Timbre Congo',   amount:  3500, sizes: TIMBRE_SIZES },
  'timbre-guinee':   { name: 'Tee-shirt Timbre Guinée',  amount:  3500, sizes: TIMBRE_SIZES },
  'timbre-tunisie':  { name: 'Tee-shirt Timbre Tunisie', amount:  3500, sizes: TIMBRE_SIZES },
  'timbre-togo':     { name: 'Tee-shirt Timbre Togo',    amount:  3500, sizes: TIMBRE_SIZES },
};

/** Quantité max par ligne (pièces numérotées, éditions limitées). */
export const MAX_QTY_PER_LINE = 10;
/** Nombre max de lignes différentes dans un panier. */
export const MAX_LINES = 30;

/** Pays de livraison proposés dans Stripe Checkout. */
export const SHIPPING_COUNTRIES = ['FR', 'BE', 'CH', 'MA', 'SN', 'GN', 'CI'] as const;
