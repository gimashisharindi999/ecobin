import {
  ArrowRight,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Phone,
  Recycle,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { loginAccount, registerAccount } from '../../services/api.js';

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

const WORK_STATUS_OPTIONS = [
  'Employed (Full-time)',
  'Self-Employed / Business',
  'University Student',
  'School Student',
  'Municipal / Green Volunteer',
  'Freelancer / Remote',
  'Other',
];

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sign In fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [livesIn, setLivesIn] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [workStatus, setWorkStatus] = useState(WORK_STATUS_OPTIONS[0]);
  const [workplace, setWorkplace] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAccount({ identifier, password: loginPassword });
      onAuthenticated(res.profile, 'Welcome back to EcoBin!');
    } catch (err) {
      setError(err.message || 'Sign in failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError('');
    setLoading(true);
    try {
      const res = await loginAccount({
        identifier: 'kavindu.perera@ecobin.lk',
        password: 'ecobin123',
      });
      onAuthenticated(res.profile, 'Signed in as Kavindu Perera (Demo)');
    } catch (err) {
      setError(err.message || 'Demo login unavailable.');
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
        workStatus,
        workplace,
        password,
      });
      onAuthenticated(
        res.profile,
        `Account created! Welcome to EcoBin, ${res.profile.name.split(' ')[0]} (+50 Eco Points).`
      );
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        {/* Brand Showcase Panel */}
        <section className="auth-hero">
          <div className="auth-hero-top">
            <div className="auth-logo-mark">
              <Leaf size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>
                EcoBin Sri Lanka
              </div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>
                Smart Waste & Circular Recycling Network
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28 }}>
            <h1 className="auth-hero-title">
              Cleaner Cities, Smarter Recycling Across Sri Lanka.
            </h1>
            <p className="auth-hero-subtitle">
              Sign in or register your profile to locate real-time smart bins, scan QR codes on disposal, report blocked drains, and earn green rewards.
            </p>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <MapPin size={17} />
              <span>Live Colombo, Padukka, Kandy & Galle smart bin map</span>
            </div>
            <div className="auth-feature-item">
              <Recycle size={17} />
              <span>Track plastic, paper, glass, metal & e-waste recycling</span>
            </div>
            <div className="auth-feature-item">
              <ShieldCheck size={17} />
              <span>Verified personal impact & +50 Eco Points on sign up</span>
            </div>
          </div>
        </section>

        {/* Auth Form Card */}
        <section className="auth-card">
          {/* Mode Tabs */}
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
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
            <form onSubmit={handleLoginSubmit} className="auth-form">
              <div>
                <h2 style={{ margin: 0, fontSize: 20, color: '#0f1f17' }}>
                  Welcome back
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#72857a' }}>
                  Log in with your email address or Sri Lankan contact number.
                </p>
              </div>

              <div className="form-field">
                <label htmlFor="login-identifier">Email or Contact Number</label>
                <div className="input-with-icon">
                  <Mail size={16} color="#72857a" />
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="kavindu.perera@ecobin.lk or +94 77..."
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Password</label>
                <div className="input-with-icon">
                  <Lock size={16} color="#72857a" />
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
                    className="eye-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '13px 16px' }}
              >
                {loading ? 'Signing In…' : 'Sign In to EcoBin'}
                <ArrowRight size={16} />
              </button>

              <div className="auth-divider">
                <span>or</span>
              </div>

              <button
                type="button"
                className="btn btn-outline"
                disabled={loading}
                onClick={handleDemoLogin}
                style={{ width: '100%' }}
              >
                Quick Demo Sign In (Kavindu Perera)
              </button>

              <p style={{ margin: '4px 0 0', textAlign: 'center', fontSize: 13, color: '#4b5e53' }}>
                Don&apos;t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#167d45',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="auth-form">
              <div>
                <h2 style={{ margin: 0, fontSize: 20, color: '#0f1f17' }}>
                  Create your EcoBin account
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#72857a' }}>
                  Register your details to personalize nearby bins and earn rewards.
                </p>
              </div>

              <div className="form-field">
                <label htmlFor="reg-name">Full Name</label>
                <div className="input-with-icon">
                  <User size={16} color="#72857a" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nethmi Jayawardena"
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-email">Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={16} color="#72857a" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@email.lk"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reg-phone">Contact Number</label>
                  <div className="input-with-icon">
                    <Phone size={16} color="#72857a" />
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

              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-lives">Lives In (City / Area)</label>
                  <div className="input-with-icon">
                    <MapPin size={16} color="#72857a" />
                    <input
                      id="reg-lives"
                      type="text"
                      required
                      value={livesIn}
                      onChange={(e) => setLivesIn(e.target.value)}
                      placeholder="e.g. Padukka / Nugegoda"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reg-district">District</label>
                  <select
                    id="reg-district"
                    className="select-input"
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

              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-work-status">Work Status</label>
                  <div className="input-with-icon">
                    <Briefcase size={16} color="#72857a" />
                    <select
                      id="reg-work-status"
                      value={workStatus}
                      onChange={(e) => setWorkStatus(e.target.value)}
                      style={{
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        width: '100%',
                        fontSize: 13.5,
                      }}
                    >
                      {WORK_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reg-workplace">Workplace / Campus</label>
                  <div className="input-with-icon">
                    <Building2 size={16} color="#72857a" />
                    <input
                      id="reg-workplace"
                      type="text"
                      value={workplace}
                      onChange={(e) => setWorkplace(e.target.value)}
                      placeholder="e.g. SLTC Campus (optional)"
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="reg-pass">Password</label>
                  <div className="input-with-icon">
                    <Lock size={16} color="#72857a" />
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reg-confirm">Confirm Password</label>
                  <div className="input-with-icon">
                    <Lock size={16} color="#72857a" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '13px 16px' }}
              >
                <UserPlus size={17} />
                {loading ? 'Creating Account…' : 'Create Account & Start'}
              </button>

              <p style={{ margin: '2px 0 0', textAlign: 'center', fontSize: 13, color: '#4b5e53' }}>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#167d45',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Sign In
                </button>
              </p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
