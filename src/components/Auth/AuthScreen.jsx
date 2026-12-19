import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Recycle,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { loginAccount, registerAccount } from '../../services/api.js';
import ColomboSkylineSvg from './ColomboSkylineSvg.jsx';

const SRI_LANKAN_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Galle',
  'Matara',
  'Kurunegala',
  'Negombo',
  'Ratnapura',
  'Jaffna',
  'Anuradhapura',
  'Other District',
];

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sign In fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Create Account fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [livesIn, setLivesIn] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [frequentTown, setFrequentTown] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setForgotOpen(false);
    setForgotSent(false);
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAccount({ identifier, password: loginPassword });
      onAuthenticated(res.profile, 'Welcome back to EcoBin.');
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerAccount({
        name,
        email,
        contactNumber,
        livesIn,
        district,
        frequentTown,
        password,
      });
      onAuthenticated(
        res.profile,
        `Welcome to EcoBin, ${res.profile.name.split(' ')[0]}.`
      );
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {/* Subtle geometric lighting & architectural curves */}
      <div className="auth-ambient-glow auth-glow-1" aria-hidden="true" />
      <div className="auth-ambient-glow auth-glow-2" aria-hidden="true" />
      <div className="auth-arch-curve" aria-hidden="true" />

      {/* Continuous Sri Lankan Cityscape spanning the full bottom width */}
      <div className="auth-cityscape-layer">
        <ColomboSkylineSvg />
      </div>

      {/* Unified Continuous Two-Column Content (No dividing border or split box) */}
      <div className="auth-container">
        {/* Left Branding Section */}
        <aside className="auth-brand-section">
          <div className="auth-brand-header">
            <div className="auth-brand-mark" aria-hidden="true">
              <Recycle size={20} strokeWidth={1.8} />
            </div>
            <div>
              <div className="auth-brand-title">EcoBin Sri Lanka</div>
              <div className="auth-brand-subtitle">Smart Waste Network</div>
            </div>
          </div>

          <div className="auth-brand-copy">
            <h1 className="auth-hero-heading">
              Cleaner Cities.
              <br />
              Greener Future.
            </h1>
            <p className="auth-hero-desc">
              Find smart bins, recycle waste, and earn rewards.
            </p>
          </div>

          <div className="auth-feature-cards" aria-label="Platform capabilities">
            <div className="auth-feature-card">
              <span className="auth-feature-icon">
                <MapPin size={17} strokeWidth={1.8} />
              </span>
              <span className="auth-feature-label">Smart Bin Map</span>
            </div>
            <div className="auth-feature-card">
              <span className="auth-feature-icon">
                <Recycle size={17} strokeWidth={1.8} />
              </span>
              <span className="auth-feature-label">Smart Recycling</span>
            </div>
            <div className="auth-feature-card">
              <span className="auth-feature-icon">
                <Award size={17} strokeWidth={1.8} />
              </span>
              <span className="auth-feature-label">Eco Rewards</span>
            </div>
          </div>
        </aside>

        {/* Right Floating Frosted Green Glass Authentication Panel */}
        <main className="auth-card-section">
          <div className="auth-glass-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="auth-form" key="login-form">
                <div className="auth-form-header">
                  <h2>Welcome Back</h2>
                  <p>Sign in to continue.</p>
                </div>

                <div className="auth-field">
                  <label htmlFor="login-identifier">Email or Mobile Number</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} strokeWidth={1.8} className="auth-input-icon" />
                    <input
                      id="login-identifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="name@example.lk or +94 77 123 4567"
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <div className="auth-label-row">
                    <label htmlFor="login-password">Password</label>
                    <button
                      type="button"
                      className="auth-text-link"
                      onClick={() => {
                        setForgotOpen((v) => !v);
                        setForgotSent(false);
                      }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="auth-input-wrap">
                    <Lock size={16} strokeWidth={1.8} className="auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {forgotOpen && (
                  <div className="auth-forgot-box">
                    {forgotSent ? (
                      <div className="auth-forgot-confirm">
                        <CheckCircle2 size={15} />
                        <span>
                          If an account matches {identifier || 'that address'}, recovery instructions have been queued.
                        </span>
                      </div>
                    ) : (
                      <div className="auth-forgot-row">
                        <span>Enter your email above and send a reset link.</span>
                        <button
                          type="button"
                          className="auth-forgot-send"
                          onClick={() => setForgotSent(true)}
                        >
                          Send Link
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Signing In…' : 'Sign In'}
                </button>

                <p className="auth-switch-prompt">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => switchMode('register')}
                  >
                    Create Account
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="auth-form" key="register-form">
                <div className="auth-form-header">
                  <h2>Create Account</h2>
                  <p>Join EcoBin for a cleaner tomorrow.</p>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-name">Full Name</label>
                  <div className="auth-input-wrap">
                    <User size={16} strokeWidth={1.8} className="auth-input-icon" />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Kavindu Perera"
                    />
                  </div>
                </div>

                <div className="auth-grid-2">
                  <div className="auth-field">
                    <label htmlFor="reg-email">Email Address</label>
                    <div className="auth-input-wrap">
                      <Mail size={16} strokeWidth={1.8} className="auth-input-icon" />
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.lk"
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-phone">Mobile Number</label>
                    <div className="auth-input-wrap">
                      <Phone size={16} strokeWidth={1.8} className="auth-input-icon" />
                      <input
                        id="reg-phone"
                        type="tel"
                        required
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="+94 77 123 4567"
                      />
                    </div>
                  </div>
                </div>

                <div className="auth-grid-2">
                  <div className="auth-field">
                    <label htmlFor="reg-lives">Home Town / Area</label>
                    <div className="auth-input-wrap">
                      <MapPin size={16} strokeWidth={1.8} className="auth-input-icon" />
                      <input
                        id="reg-lives"
                        type="text"
                        required
                        value={livesIn}
                        onChange={(e) => setLivesIn(e.target.value)}
                        placeholder="e.g. Padukka"
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-district">District</label>
                    <div className="auth-input-wrap">
                      <select
                        id="reg-district"
                        className="auth-select"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                      >
                        {SRI_LANKAN_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-frequent">
                    Frequently Visited Town / Area <span className="auth-optional">(Optional)</span>
                  </label>
                  <div className="auth-input-wrap">
                    <Navigation size={16} strokeWidth={1.8} className="auth-input-icon" />
                    <input
                      id="reg-frequent"
                      type="text"
                      value={frequentTown}
                      onChange={(e) => setFrequentTown(e.target.value)}
                      placeholder="e.g. Nugegoda or Colombo 03"
                    />
                  </div>
                  <span className="auth-field-hint">
                    Discover smart bins near areas where you regularly work, study, or shop.
                  </span>
                </div>

                <div className="auth-grid-2">
                  <div className="auth-field">
                    <label htmlFor="reg-pass">Password</label>
                    <div className="auth-input-wrap">
                      <Lock size={16} strokeWidth={1.8} className="auth-input-icon" />
                      <input
                        id="reg-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-confirm">Confirm Password</label>
                    <div className="auth-input-wrap">
                      <Lock size={16} strokeWidth={1.8} className="auth-input-icon" />
                      <input
                        id="reg-confirm"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Creating Account…' : 'Create Account'}
                </button>

                <p className="auth-switch-prompt">
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => switchMode('login')}
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
