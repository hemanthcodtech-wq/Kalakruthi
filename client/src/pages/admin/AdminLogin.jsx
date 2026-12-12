import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Loader2 } from 'lucide-react';
import logo from '../../assets/logo.png';
import { useAdminStore } from '../../stores/adminStore';

export default function AdminLogin() {
  const { isAuthenticated, login } = useAdminStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 450));
      await login(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Login | Kalakruti</title>
      </Helmet>

      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white border border-[#E9E4DF] rounded-2xl shadow-sm p-8 md:p-10 space-y-6"
        >
          <div className="text-center space-y-2">
            <img src={logo} alt="Kalakruti" className="h-12 w-auto mx-auto object-contain mb-3" />
            <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#B8956A]">
              KALAKRUTI MANAGEMENT PORTAL
            </p>
            <h1 className="font-luxury text-3xl text-[#211A16]">Welcome Back</h1>
            <p className="text-xs text-[#81766B]">
              Sign in to manage orders, products, categories, revenue, and banners.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs text-[#DC2626]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-ui text-xs text-[#211A16] mb-1.5">
                Email or Username
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kalakruti.shop"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm focus:outline-none focus:border-[#493326]"
              />
            </div>

            <div>
              <label className="block font-ui text-xs text-[#211A16] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#E9E4DF] text-sm focus:outline-none focus:border-[#493326]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password"
                  className="absolute right-3 top-2.5 text-[#81766B] hover:text-[#211A16]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#81766B] cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#493326]"
              />
              <span>Remember this session</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-[0.16em] hover:bg-[#241B17] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Signing In...
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" /> Sign In
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
}
