// ── SUPABASE CONFIG ────────────────────────────────────────
// Depuis supabase.com → ton projet → Settings → API
// SUPABASE_URL  : format https://xxxxxxxxxx.supabase.co
// SUPABASE_ANON : JWT commençant par eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
const SUPABASE_URL  = 'https://gobzneqijexhjmkhmchx.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvYnpuZXFpamV4aGpta2htY2h4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNjQ5MTAsImV4cCI6MjA5Mzg0MDkxMH0.qE3yL50Wn6y3V8dzez8Sc6LQJwy2J9MkalDKXqkbFhQ';

const _sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

// ── HELPERS ────────────────────────────────────────────────

async function getSession() {
  const { data } = await _sb.auth.getSession();
  return data.session;
}

async function getUser() {
  const { data } = await _sb.auth.getUser();
  return data.user;
}

// Redirige vers login si pas connecté
async function requireAuth() {
  const session = await getSession();
  if (!session) {
    const from = encodeURIComponent(window.location.pathname.split('/').pop());
    window.location.replace('login.html?from=' + from);
    return null;
  }
  return session;
}

async function signOut() {
  await _sb.auth.signOut();
  window.location.href = 'login.html';
}

// Injecte l'état auth dans chaque élément .nav-auth de la page
async function initNavAuth() {
  const session = await getSession();
  document.querySelectorAll('.nav-auth').forEach(el => {
    if (session) {
      const label = session.user.email.split('@')[0];
      el.innerHTML =
        `<a href="compte.html" class="nav-user-link">${label}</a>` +
        `<button class="nav-signout-btn" onclick="signOut()">Quitter</button>`;
    } else {
      el.innerHTML = `<a href="login.html" class="nav-login-link">Connexion</a>`;
    }
  });
  if (session) trackDailyLogin(session.user.id).catch(() => {});
}

// Enregistre une connexion si la dernière date de +24h
async function trackDailyLogin(userId) {
  const { data: last } = await _sb
    .from('daily_logins')
    .select('logged_at')
    .eq('user_id', userId)
    .order('logged_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const now = Date.now();
  const lastTime = last ? new Date(last.logged_at).getTime() : 0;
  if (now - lastTime >= 24 * 60 * 60 * 1000) {
    await _sb.from('daily_logins').insert({ user_id: userId });
  }
}
