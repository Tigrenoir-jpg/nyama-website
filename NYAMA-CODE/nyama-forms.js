// nyama-forms.js — Formulaire de contact + newsletter
// À charger APRÈS auth.js (utilise le client Supabase `_sb`).
//
// 1. Chaque message / inscription est ENREGISTRÉ dans Supabase
//    (tables contact_messages et newsletter_subscribers — voir supabase/sql/03_formulaires.sql).
//    → Supabase Dashboard → Table editor pour les lire / exporter.
// 2. EmailJS (FACULTATIF) envoie en plus une notification par email.
//    Laisser les valeurs vides pour le désactiver.
(function () {
  // ── EMAILJS (facultatif) — emailjs.com ──────────────────────
  // Public Key : Account → API Keys (clé publique, normal qu'elle soit visible)
  // Template contact — variables : {{objet}} {{prenom}} {{nom}} {{from_email}} {{message}}
  // Template newsletter — variable : {{subscriber_email}}
  // Sécurité : dans EmailJS → Account → Security, n'autoriser que le domaine du site.
  const EMAILJS = {
    publicKey:          '',   // ex: 'aBcDeFgHiJkLmNoP'
    serviceId:          '',   // ex: 'service_nyama'
    contactTemplate:    '',   // ex: 'template_contact'
    newsletterTemplate: '',   // ex: 'template_newsletter' (laisser vide = pas d'email par inscription)
  };

  // Adresse proposée au visiteur si l'envoi échoue.
  const CONTACT_EMAIL = 'contact@nyama.fr';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let emailjsReady = null;
  function loadEmailJS() {
    if (!emailjsReady) {
      emailjsReady = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
        s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.publicKey }); resolve(window.emailjs); };
        s.onerror = () => { emailjsReady = null; reject(new Error('EmailJS indisponible')); };
        document.head.appendChild(s);
      });
    }
    return emailjsReady;
  }

  // Envoie la notification si EmailJS est configuré. Renvoie true si envoyée.
  async function notify(templateKey, params) {
    if (!EMAILJS.publicKey || !EMAILJS.serviceId || !EMAILJS[templateKey]) return false;
    try {
      const ejs = await loadEmailJS();
      await ejs.send(EMAILJS.serviceId, EMAILJS[templateKey], params);
      return true;
    } catch (err) {
      console.warn('EmailJS:', err);
      return false;
    }
  }

  async function save(table, row) {
    try {
      if (typeof _sb === 'undefined') throw new Error('Supabase non chargé');
      const { error } = await _sb.from(table).insert(row);
      // 23505 = déjà présent (ex : email déjà inscrit) → ce n'est pas un échec.
      if (error && error.code !== '23505') throw error;
      return true;
    } catch (err) {
      console.warn(table + ':', err);
      return false;
    }
  }

  // Lève une erreur si le message n'a pu être ni enregistré ni envoyé.
  async function sendContact({ objet, prenom, nom, email, message }) {
    const row = {
      objet:   String(objet).slice(0, 100),
      prenom:  String(prenom).slice(0, 100),
      nom:     String(nom || '').slice(0, 100),
      email:   String(email).toLowerCase().slice(0, 254),
      message: String(message).slice(0, 5000),
    };
    const [saved, mailed] = await Promise.all([
      save('contact_messages', row),
      notify('contactTemplate', { ...row, from_email: row.email }),
    ]);
    if (!saved && !mailed) throw new Error('send_failed');
  }

  // Lève une erreur si l'inscription n'a pu être ni enregistrée ni envoyée.
  async function subscribe(email) {
    const clean = String(email).trim().toLowerCase().slice(0, 254);
    if (!EMAIL_RE.test(clean)) throw new Error('invalid_email');
    const [saved, mailed] = await Promise.all([
      save('newsletter_subscribers', { email: clean, source: location.pathname.split('/').pop() || 'index.html' }),
      notify('newsletterTemplate', { subscriber_email: clean }),
    ]);
    if (!saved && !mailed) throw new Error('send_failed');
  }

  window.NyamaForms = { sendContact, subscribe, CONTACT_EMAIL, EMAIL_RE };
})();
