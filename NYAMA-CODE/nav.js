// nav.js — Menu mobile hamburger pour toutes les pages NYAMA
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    // Créer le bouton hamburger
    const burger = document.createElement('button');
    burger.className = 'nav-burger';
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';
    navbar.appendChild(burger);

    // Créer l'overlay du menu mobile
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu';
    overlay.setAttribute('aria-hidden', 'true');

    // Récupère les liens de navigation de la page courante
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = [
      { href: 'book.html',      label: "L'Univers" },
      { href: 'presence.html',  label: 'Notre Présence' },
      { href: 'contact.html',   label: 'Nous Contacter' },
      { href: 'boutique.html',  label: 'La Boutique' },
      { href: 'capsule.html',   label: 'Le Courrier' },
      { href: 'login.html',     label: 'Connexion' },
    ];

    const navLinks = links
      .map(({ href, label }) => {
        const active = href === currentPage ? ' class="mobile-active"' : '';
        return `<a href="${href}"${active}>${label}</a>`;
      })
      .join('');

    overlay.innerHTML = `
      <button class="mobile-menu-close" aria-label="Fermer le menu">✕</button>
      <nav class="mobile-nav">${navLinks}</nav>
      <div class="mobile-menu-footer">
        <span class="mobile-menu-logo">NYAMA</span>
        <p>Sobriété · Fierté · Héritage</p>
      </div>`;

    document.body.appendChild(overlay);

    function openMenu() {
      burger.classList.add('open');
      burger.setAttribute('aria-expanded', 'true');
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    burger.addEventListener('click', () => {
      burger.classList.contains('open') ? closeMenu() : openMenu();
    });

    overlay.querySelector('.mobile-menu-close').addEventListener('click', closeMenu);
    overlay.querySelectorAll('.mobile-nav a').forEach(a => {
      a.addEventListener('click', closeMenu);
    });

    // Fermer avec Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu();
    });
  });
})();
