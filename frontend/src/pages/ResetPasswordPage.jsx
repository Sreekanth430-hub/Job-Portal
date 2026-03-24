import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';

const getTokensFromHash = () => {
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;

  if (!hash) {
    return { accessToken: '', refreshToken: '' };
  }

  const params = new URLSearchParams(hash);

  return {
    accessToken: params.get('access_token') || '',
    refreshToken: params.get('refresh_token') || ''
  };
};

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [form, setForm] = useState({
    password: '',
    confirmPassword: ''
  });

  const [tokens, setTokens] = useState({ accessToken: '', refreshToken: '' });

  useEffect(() => {
    setTokens(getTokensFromHash());
  }, []);

  const hasValidTokens = useMemo(() => Boolean(tokens.accessToken && tokens.refreshToken), [tokens]);

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!hasValidTokens) {
      setError('Invalid or expired reset link. Please request a new one.');
      return;
    }

    setLoading(true);
    setError('');
    setInfo('');

    try {
      const data = await resetPassword({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        password: form.password,
        confirmPassword: form.confirmPassword
      });
      setInfo(data.message || 'Password updated. You can log in now.');
      window.history.replaceState(null, '', window.location.pathname);
    } catch (resetPasswordError) {
      setError(getErrorMessage(resetPasswordError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="panel auth-card" onSubmit={onSubmit}>
        <h1>Reset password</h1>
        <p className="muted">Choose a new secure password for your account.</p>

        {!hasValidTokens && (
          <p className="error-text">This reset link is not valid. Please request a new password reset email.</p>
        )}

        <label>
          New Password
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          />
        </label>

        <label>
          Confirm Password
          <input
            type="password"
            required
            minLength={8}
            value={form.confirmPassword}
            onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
          />
        </label>

        {error && <p className="error-text">{error}</p>}
        {info && <p className="success-text">{info}</p>}

        <button className="btn btn-primary" type="submit" disabled={loading || !hasValidTokens}>
          {loading ? 'Updating password...' : 'Update password'}
        </button>

        <p className="muted">
          Back to <Link to="/login">login</Link>
        </p>
      </form>
    </section>
  );
}
