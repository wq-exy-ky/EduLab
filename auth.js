
async function getCurrentUser() {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    if (error || !user) return null;

    const { data: profile, error: profileError } = await supabaseClient
        .from('profiles').select('role').eq('id', user.id).single();

    if (profileError) throw profileError;
    return { id: user.id, email: user.email, role: profile.role };
}

async function logout() {
    const { error } = await supabaseClient.auth.signOut();
    if (error) console.error('Eroare la deconectare:', error);
    window.location.href = 'login.html';
}

async function requireAdmin() {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'admin') {
            window.location.href = 'login.html?next=admin';
            return null;
        }
        return user;
    } catch (error) {
        console.error(error);
        window.location.href = 'login.html';
        return null;
    }
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const message = document.getElementById('authMessage');
        const button = loginForm.querySelector('button[type="submit"]');
        message.textContent = '';
        button.disabled = true;
        button.textContent = 'Se verifică...';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

        if (error) {
            message.textContent = 'Nu am putut autentifica acest cont. Verifică emailul, parola și confirmarea emailului.';
            button.disabled = false;
            button.textContent = 'Autentificare';
            return;
        }

        try {
            const user = await getCurrentUser();
            const next = new URLSearchParams(window.location.search).get('next');
            window.location.href = user.role === 'admin' || next === 'admin' && user.role === 'admin'
                ? 'admin.html' : '../index.html';
        } catch (err) {
            console.error(err);
            message.textContent = 'Contul a fost autentificat, dar profilul nu a putut fi citit. Verifică tabelul profiles.';
            button.disabled = false;
            button.textContent = 'Autentificare';
        }
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const message = document.getElementById('registerMessage');
        const button = registerForm.querySelector('button[type="submit"]');
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;

        if (password.length < 8) {
            message.textContent = 'Alege o parolă de cel puțin 8 caractere.';
            return;
        }

        button.disabled = true;
        button.textContent = 'Se creează contul...';
        const { data, error } = await supabaseClient.auth.signUp({ email, password });

        if (error) {
            message.textContent = error.message;
        } else if (data.session) {
            message.textContent = 'Cont creat! Te poți autentifica.';
            registerForm.reset();
        } else {
            message.textContent = 'Cont creat. Verifică emailul și confirmă adresa, apoi autentifică-te.';
            registerForm.reset();
        }
        button.disabled = false;
        button.textContent = 'Creează cont de elev';
    });
}

const logoutButton = document.getElementById('logoutBtn');
if (logoutButton) logoutButton.addEventListener('click', logout);
