const supabaseClient = window.supabaseClient;

const form = document.getElementById('loginForm');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const forgotPasswordLink = document.getElementById('forgotPassword');

const showMessage = (text, type) => {
  messageDiv.textContent = text;
  messageDiv.style.display = 'block';
  messageDiv.style.backgroundColor = type === 'error' ? '#f05e5eff' : '#85f585ff';
  messageDiv.style.color = type === 'error' ? '#fff' : '#000';
};

const hideMessage = () => {
  messageDiv.style.display = 'none';
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Logging in...';

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    if (data.session) {
      showMessage('¡Login exitoso! Redirigiendo...', 'success');

      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    }
  } catch (err) {
    console.error(err);

    let msg = 'Error al iniciar sesión';

    if (err.message?.includes('Invalid login credentials')) {
      msg = 'Email o contraseña incorrectos';
    } else if (err.message?.includes('Email not confirmed')) {
      msg = 'Por favor confirma tu email antes de iniciar sesión';
    } else if (err.message) {
      msg = err.message;
    }

    showMessage(msg, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Log In';
  }
});

forgotPasswordLink.addEventListener('click', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();

  if (!email) {
    showMessage('Por favor ingresa tu email primero', 'error');
    return;
  }

  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password/`
    });

    if (error) throw error;

    showMessage(
      'Se ha enviado un email para restablecer tu contraseña',
      'success'
    );
  } catch (err) {
    console.error(err);
    showMessage('Error al enviar email de recuperación', 'error');
  }
});

supabaseClient.auth.getSession().then(({ data }) => {
  if (data.session) {
    window.location.href = '/';
  }
});
