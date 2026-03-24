import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [email, setEmail] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      const data = await forgotPassword({ email });
      setInfo(data.message || 'If an account exists, reset instructions have been sent.');
    } catch (forgotPasswordError) {
      setError(getErrorMessage(forgotPasswordError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="panel auth-card" onSubmit={onSubmit}>
        <h1>Forgot password</h1>
        <p className="muted">Enter your account email to receive a reset link.</p>

        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        {error && <p className="error-text">{error}</p>}
        {info && <p className="success-text">{info}</p>}

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Sending link...' : 'Send reset link'}
        </button>

        <p className="muted">
          Remembered your password? <Link to="/login">Back to login</Link>
        </p>
      </form>
    </section>
  );
}
