import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

export default function Login() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    setBusy(true);
    try {
      const result = await loginWithGoogle();
      const isNewUser =
        result?._tokenResponse?.isNewUser ??
        result?.additionalUserInfo?.isNewUser;
      toast.success(
        isNewUser ? 'Welcome to Cookbook' : 'Welcome back',
        isNewUser ? 'Your account is ready.' : 'You are signed in.'
      );
      navigate('/');
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // user cancelled — don't show a toast
      } else {
        toast.error('Could not sign in', err.message.replace('Firebase: ', ''));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-hero" aria-hidden="true">
        <div className="auth-hero-content">
          <div className="display">{'Cook.\nShare.\nSavor.'}</div>
          <p>Your recipe journey starts here — discover, create, and share meals with a community of home cooks.</p>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-form">
          <Logo />

          <div className="auth-heading">
            <h1>Step into the kitchen</h1>
            <div className="auth-sub">One click — sign in or create your account with Google.</div>
          </div>

          <button type="button" className="btn google full" onClick={handleGoogle} disabled={busy}>
            <Icon name="google" size={20} strokeWidth={0} />
            {busy ? 'Connecting…' : 'Continue with Google'}
          </button>

          <p className="muted" style={{ fontSize: '0.8125rem', textAlign: 'center', lineHeight: 1.55 }}>
            By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.
            <br />
            New accounts are created automatically on first sign-in.
          </p>
        </div>
      </section>
    </div>
  );
}
