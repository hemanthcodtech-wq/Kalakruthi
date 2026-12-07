import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ShieldCheck, Heart, Package } from 'lucide-react';
import logo from '../assets/logo.png';
import loginEditorialImg from '../assets/login-editorial.jpg';
import { useUIStore } from '../stores/uiStore';

export function Login() {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Signed in to your Kalakruti account.');
    navigate('/account');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Account created. Welcome to Kalakruti.');
    navigate('/account');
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
            onSubmit={handleSubmit}
            className="w-full max-w-md border border-[#C5A46D]/40 bg-[#FFFBF4] p-8 md:p-10 space-y-6 shadow-sm"
          >
            <div className="text-center space-y-2">
              <img src={logo} alt="Kalakruti" className="h-10 w-auto mx-auto mb-3 object-contain" />
              <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                JOIN KALAKRUTI
              </p>
              <h1 className="font-luxury text-4xl">Create Account</h1>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
              />
              <input
                type="email"
                required
                placeholder="Email address"
                className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
              />
              <input
                type="password"
                required
                placeholder="Password"
                className="w-full px-4 py-3 border border-[#C5A46D]/45 bg-transparent text-sm focus:outline-none focus:border-[#641C34]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-[#641C34] text-[#FFFBF4] font-ui text-xs uppercase tracking-[0.18em] hover:bg-[#481323] transition-colors"
            >
              Create Account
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
