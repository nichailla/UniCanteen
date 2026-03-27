// ============================================================
//  University Canteen Delivery – Supabase shared client
//  Import this before any other <script> on every page:
//  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//  <script src="supabase.js"></script>
// ============================================================

const { createClient } = supabase;

window.sb = createClient(
  'https://kxvyrajhbhbacskinnzx.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4dnlyYWpoYmhiYWNza2lubnp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NDAxMzQsImV4cCI6MjA4OTIxNjEzNH0.M726LjJnaRml8BhAl9uau8054epCU2s9JV90HKPHeM8'
);

// ── Helpers ─────────────────────────────────────────────────

/** Returns the current session's user, or null */
async function getUser() {
  const { data: { session } } = await sb.auth.getSession();
  return session ? session.user : null;
}

/** Fetches the profile row for the current user */
async function getProfile() {
  const user = await getUser();
  if (!user) return null;
  const { data } = await sb.from('profiles').select('*').eq('id', user.id).single();
  return data;
}

/**
 * Auth guard for BUYER pages.
 * Call at the top of any protected page's <script>.
 * Redirects to login.html if not logged in.
 */
async function requireAuth() {
  const user = await getUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  return user;
}

/**
 * Auth guard for ADMIN pages.
 * Redirects to login.html if not logged in or not an admin.
 */
async function requireAdmin() {
  const user = await getUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  const profile = await getProfile();
  if (!profile || profile.role !== 'admin') {
    alert('Access denied. Admin only.');
    window.location.href = 'login.html';
    return null;
  }
  return { user, profile };
}

/**
 * Auth guard for SELLER pages.
 * Redirects to login.html if not logged in or not a seller/admin.
 */
async function requireSeller() {
  const user = await getUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  const profile = await getProfile();
  if (!profile || (profile.role !== 'seller' && profile.role !== 'admin')) {
    alert('Access denied. Seller account required.');
    window.location.href = 'login.html';
    return null;
  }
  return { user, profile };
}

/** Sign out and redirect */
async function logout(redirectTo = 'login.html') {
  await sb.auth.signOut();
  window.location.href = redirectTo;
}

// Expose helpers globally
window.getUser = getUser;
window.getProfile = getProfile;
window.requireAuth = requireAuth;
window.requireAdmin = requireAdmin;
window.requireSeller = requireSeller;
window.logout = logout;