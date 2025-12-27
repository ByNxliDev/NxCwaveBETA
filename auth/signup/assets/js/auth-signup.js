const supabaseClient = window.supabaseClient;

const form = document.getElementById('signupForm');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');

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

  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage('The password must be at least 6 characters long', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Registering...';

  try {
    const { data: authData, error: authError } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { username }
      }
    });

    if (authError) throw authError;

    if (authData.user && authData.user.identities && authData.user.identities.length === 0) {
      showMessage('This email is already registered', 'error');
      return;
    }

    if (authData.user) {
      showMessage('Registration successful! Redirecting to login...', 'success');
      form.reset();
      
      setTimeout(() => {
        window.location.href = '../login/';
      }, 2000);
    }
  } catch (err) {
    console.error('Registration error:', err);

    let msg = 'Error registering user';

    if (err.message?.includes('already registered') || err.message?.includes('User already registered')) {
      msg = 'This email is already registered';
    } else if (err.message?.includes('Invalid email')) {
      msg = 'Invalid email';
    } else if (err.message) {
      msg = err.message;
    }

    showMessage(msg, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign Up';
  }
});

supabaseClient.auth.getSession().then(({ data }) => {
  if (data.session) {
    window.location.href = '/';
  }
});