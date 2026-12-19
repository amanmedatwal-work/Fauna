import { getState, setState } from '../store.js';
import { api } from '../api.js';
import { showToast } from '../components/toast.js';

export async function render(container, ctx) {
  const mode =
    ctx.path === '/signup'
      ? 'signup'
      : ctx.path === '/otp'
      ? 'otp'
      : ctx.path === '/forgot-password'
      ? 'forgot'
      : 'login';

  container.innerHTML = `
    <div class="page-top-pad section">
      <div class="container" style="max-width:480px;">
        <div class="card-box" style="padding:36px;">
          <span class="micro-label muted">FAUNA MEMBER</span>
          <h1 class="display-md" style="margin:8px 0 18px;">
            ${mode === 'signup' ? 'Create Account' : mode === 'otp' ? 'OTP Verification' : mode === 'forgot' ? 'Reset Password' : 'Sign In'}
          </h1>

          ${
            mode === 'login'
              ? `<form id="auth-login-form">
                  <div class="field"><label>Email</label><input class="input" type="email" name="email" value="aarav@fauna.in" required /></div>
                  <div class="field"><label>Password</label><input class="input" type="password" name="password" value="fauna2026" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Sign In</button>
                  <div style="display:flex;justify-content:space-between;margin-top:14px;font-size:12px;">
                    <a href="/otp" style="text-decoration:underline;">Sign in with Phone OTP</a>
                    <a href="/forgot-password" style="text-decoration:underline;">Forgot Password?</a>
                  </div>
                  <div style="margin-top:16px;font-size:13px;text-align:center;">
                    New patron? <a href="/signup" style="text-decoration:underline;font-weight:600;">Create an account</a>
                  </div>
                </form>`
              : mode === 'signup'
              ? `<form id="auth-signup-form">
                  <div class="field"><label>Full Name</label><input class="input" name="name" required /></div>
                  <div class="field"><label>Email</label><input class="input" type="email" name="email" required /></div>
                  <div class="field"><label>10-Digit Mobile</label><input class="input" name="phone" maxlength="10" pattern="\\d{10}" required /></div>
                  <div class="field"><label>Password</label><input class="input" type="password" minlength="6" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Create Account</button>
                  <div style="margin-top:14px;text-align:center;font-size:13px;">Already a member? <a href="/login" style="text-decoration:underline;">Sign In</a></div>
                </form>`
              : mode === 'otp'
              ? `<form id="auth-otp-form">
                  <div class="field"><label>10-Digit Mobile</label><input class="input" id="otp-phone" maxlength="10" value="9876543210" required /></div>
                  <div class="field" id="otp-code-wrap" hidden><label>4-Digit OTP</label><input class="input" id="otp-code" maxlength="4" /></div>
                  <button type="submit" class="btn btn-black" id="otp-btn" style="width:100%;">Send OTP</button>
                </form>`
              : `<form id="auth-forgot-form">
                  <div class="field"><label>Registered Email</label><input class="input" type="email" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Send Reset Instructions</button>
                </form>`
          }
        </div>
      </div>
    </div>
  `;

  container.querySelector('#auth-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get('email').trim();
    const user = getState().users.find((u) => u.email === email) || getState().users[0];
    setState({ user });
    showToast(`Welcome back, ${user.name}`, 'success');
    ctx.navigate('/account');
  });

  container.querySelector('#auth-signup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newUser = {
      id: `usr-${Date.now()}`,
      name: fd.get('name').trim(),
      email: fd.get('email').trim(),
      phone: fd.get('phone').trim(),
      refusals: 0,
      ordersCount: 0,
      addresses: [],
      savedUpi: '',
    };
    setState({ user: newUser, users: [newUser, ...getState().users] });
    showToast('Atelier account created!', 'success');
    ctx.navigate('/account');
  });

  let generatedOtp = null;
  container.querySelector('#auth-otp-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phone = container.querySelector('#otp-phone').value.trim();
    if (!generatedOtp) {
      const res = await api.sendOtp(phone);
      if (!res.ok) return showToast(res.message, 'error');
      generatedOtp = res.otp;
      showToast(res.message, 'success', 6000);
      container.querySelector('#otp-code-wrap').hidden = false;
      container.querySelector('#otp-btn').textContent = 'Verify OTP & Sign In';
    } else {
      if (container.querySelector('#otp-code').value.trim() !== generatedOtp) {
        return showToast('Invalid OTP.', 'error');
      }
      const user = getState().users.find((u) => u.phone === phone) || { ...getState().users[0], phone };
      setState({ user });
      showToast('OTP Verified. Signed in!', 'success');
      ctx.navigate('/account');
    }
  });

  container.querySelector('#auth-forgot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    api.pushNotification('Password Reset Sent', 'Check your in-site inbox for your reset link.', 'INFO');
    showToast('Reset instructions sent to your inbox.', 'success');
    ctx.navigate('/login');
  });
}
