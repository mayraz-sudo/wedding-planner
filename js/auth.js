/*
 * Auth gate.
 *
 * Local-only mode (js/config.js left empty): this is a no-op — the app
 * shows immediately exactly as it always has, backed by localStorage.
 *
 * Multi-tenant mode (Supabase configured): the app is gated behind a login
 * screen (email + password, via Supabase Auth). Each couple's data is
 * isolated by Postgres Row Level Security (see supabase/schema.sql).
 * There is no self-signup here by design — accounts are created manually
 * in the Supabase dashboard (Authentication > Users > Add user) and the
 * email/password handed to that couple directly.
 */
let supabaseClient = null;

function showAuthScreen(){
  document.getElementById('authScreen').style.display = 'flex';
  document.getElementById('appScreen').style.display = 'none';
}
function showAppScreen(){
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
}

async function startApp(){
  showAppScreen();
  await loadState();
}

async function bootstrapAuth(){
  if(!isSupabaseConfigured()){
    document.getElementById('signOutBtn').style.display = 'none';
    await startApp();
    return;
  }

  supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
  setActiveAdapter(new SupabaseAdapter(supabaseClient));
  document.getElementById('signOutBtn').style.display = 'inline-block';

  const { data } = await supabaseClient.auth.getSession();
  if(data.session){
    await startApp();
  }else{
    showAuthScreen();
  }
}

document.getElementById('login-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const errEl = document.getElementById('auth-error');
  const btn = document.getElementById('loginBtn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'מתחברת...';
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  btn.disabled = false;
  btn.textContent = 'התחברות';
  if(error){
    errEl.textContent = 'אימייל או סיסמה שגויים.';
    return;
  }
  await startApp();
});

document.getElementById('signOutBtn').addEventListener('click', async ()=>{
  if(supabaseClient) await supabaseClient.auth.signOut();
  showAuthScreen();
});

bootstrapAuth();
