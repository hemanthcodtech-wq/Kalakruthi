import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ShieldCheck, Heart, Package } from 'lucide-react';
import logo from '../assets/logo.png';
import loginEditorialImg from '../assets/login-editorial.jpg';
import { useUIStore } from '../stores/uiStore';

export function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/account';
  const addToast = useUIStore((s) => s.addToast);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');
      localStorage.setItem('kalakruti-customer-token', data.token);
      localStorage.setItem('kalakruti-customer-user', JSON.stringify(data.customer));
      addToast('Signed in to your Kalakruti account.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      addToast(err.message || 'Sign in failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In | Kalakruti</title>
      </Helmet>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[82vh]">
        {/* Left Editorial Fashion Panel */}
        <div className="hidden lg:block lg:col-span-6 relative overflow-hidden bg-[#241A17]">
          <img
            src={loginEditorialImg}
            alt="Kalakruti"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241A17]/85 via-[#241A17]/20 to-transparent" />
          <div className="absolute bottom-12 left-12 right-12 text-[#FFFBF4] space-y-3 border-l-2 border-[#C5A46D] pl-6">
            <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              THE HOUSE OF KALAKRUTI
            </p>
            <h2 className="font-luxury text-4xl xl:text-5xl leading-tight">
              Tradition, Reimagined.
            </h2>
            <p className="text-sm text-[#FFFBF4]/80 max-w-md">
              Sign in to access your saved wishlist, track your orders, and enjoy a seamless shopping experience.
            </p>
          </div>
        </div>

        {/* Right Luxury Form Panel */}
        <div className="lg:col-span-6 flex items-center justify-center p-6 md:p-14 bg-[#FFFBF4] textile-bg">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md border border-[#C5A46D]/40 bg-[#FFFBF4] p-8 md:p-10 space-y-7 shadow-sm"
          >
            <div className="text-center space-y-2">
              <img src={logo} alt="Kalakruti" className="h-10 w-auto mx-auto mb-3 object-contain" />
              <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                WELCOME BACK
              </p>
              <h1 className="font-luxury text-4xl text-[#241A17]">Sign In</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-ui text-[10px] uppercase tracking-[0.16em] text-[#241A17]/70 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                />
              </div>

              <div>
                <label className="block font-ui text-[10px] uppercase tracking-[0.16em] text-[#241A17]/70 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 pr-11 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-3 text-[#241A17]/50 hover:text-[#641C34]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-[#241A17]/75 cursor-pointer">
                  <input type="checkbox" className="accent-[#641C34]" />
                  <span>Keep me signed in</span>
                </label>
                <Link to="/contact" className="text-[#641C34] hover:underline underline-offset-4">
                  Need help?
                </Link>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors mt-2"
              >
                Sign In
              </button>
            </form>

            {/* Member Highlights */}
            <div className="pt-5 border-t border-[#EDE3D5] grid grid-cols-3 gap-2 text-center">
              <div className="space-y-1">
                <Package className="w-4 h-4 text-[#641C34] mx-auto" />
                <p className="font-ui text-[10px] text-[#241A17]/70">Order Tracking</p>
              </div>
              <div className="space-y-1">
                <Heart className="w-4 h-4 text-[#641C34] mx-auto" />
                <p className="font-ui text-[10px] text-[#241A17]/70">Saved Wishlist</p>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#641C34] mx-auto" />
                <p className="font-ui text-[10px] text-[#241A17]/70">Fast Checkout</p>
              </div>
            </div>

            <p className="text-xs text-center text-[#241A17]/70">
              New to Kalakruti?{' '}
              <Link to="/register" className="text-[#641C34] font-medium underline underline-offset-4">
                Create an account
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}

export function Register() {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);
  const [step, setStep] = useState('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      addToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send OTP');
      addToast('Verification OTP sent to your email.');
      setStep('otp');
    } catch (err) {
      addToast(err.message || 'Unable to send OTP.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid OTP');
      localStorage.setItem('kalakruti-customer-token', data.token);
      localStorage.setItem('kalakruti-customer-user', JSON.stringify(data.customer));
      addToast('Account verified and created. Welcome to Kalakruti.');
      navigate('/account');
    } catch (err) {
      addToast(err.message || 'OTP verification failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Account | Kalakruti</title>
      </Helmet>
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[82vh]">
        <div className="hidden lg:block lg:col-span-6 relative overflow-hidden bg-[#241A17]">
          <img
            src={loginEditorialImg}
            alt="Kalakruti"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241A17]/85 via-[#241A17]/20 to-transparent" />
          <div className="absolute bottom-12 left-12 right-12 text-[#FFFBF4] space-y-3 border-l-2 border-[#C5A46D] pl-6">
            <p className="font-ui text-[11px] uppercase tracking-[0.24em] text-[#C5A46D]">
              THE HOUSE OF KALAKRUTI
            </p>
            <h2 className="font-luxury text-4xl xl:text-5xl leading-tight">
              Rooted in Culture. Styled for Today.
            </h2>
            <p className="text-sm text-[#FFFBF4]/80 max-w-md">
              Create your Kalakruti account to save your favourite pieces, track orders, and enjoy faster checkout.
            </p>
          </div>
        </div>
        <div className="lg:col-span-6 flex items-center justify-center p-6 md:p-14 bg-[#FFFBF4] textile-bg">
          <form
            onSubmit={step === 'details' ? handleSendOtp : handleVerifyOtp}
            className="w-full max-w-md border border-[#C5A46D]/40 bg-[#FFFBF4] p-8 md:p-10 space-y-6 shadow-sm"
          >
            <div className="text-center space-y-2">
              <img src={logo} alt="Kalakruti" className="h-10 w-auto mx-auto mb-3 object-contain" />
              <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                JOIN KALAKRUTI
              </p>
              <h1 className="font-luxury text-4xl">
                {step === 'details' ? 'Create Account' : 'Verify Email OTP'}
              </h1>
            </div>

            {step === 'details' ? (
              <div className="space-y-4">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile Number"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                />
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    className="w-full px-4 py-3 pr-11 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password"
                    className="absolute right-3 top-3 text-[#241A17]/50 hover:text-[#641C34]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-center text-[#241A17]/70">
                  Enter the 6-digit OTP sent to <strong>{email}</strong>
                </p>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-center tracking-[0.35em] text-base focus:outline-none focus:border-[#641C34]"
                />
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="text-xs text-[#641C34] underline underline-offset-4 block mx-auto"
                >
                  Change email
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : step === 'details'
                ? 'Send Verification OTP'
                : 'Verify & Create Account'}
            </button>
            <p className="text-xs text-center text-[#241A17]/70">
              Already have an account?{' '}
              <Link to="/login" className="text-[#641C34] underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
