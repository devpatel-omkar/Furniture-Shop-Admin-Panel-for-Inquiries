
import React, { useState } from 'react';
import { useDB } from '../services/db';
import { Hammer, Lock, User, Mail } from 'lucide-react';

const Login = () => {
  const { login } = useDB();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-metallic-800 via-black to-black relative overflow-hidden">
      
      {/* Ambient Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md p-8">
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="w-32 h-32 rounded-xl bg-gradient-to-br from-metallic-800 to-black border border-gold-500/50 shadow-[0_0_30px_rgba(230,167,21,0.2)] mb-6 flex items-center justify-center overflow-hidden p-2">
             <img src="https://i.imgur.com/1wJ5M5r.jpeg" alt="Omkar Logo" className="w-full h-full object-cover rounded-lg" onError={(e) => e.currentTarget.style.display = 'none'} />
             <Hammer size={48} className="text-gold-500 absolute -z-10" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-500 to-gold-200 mb-2">
            OMKAR
          </h1>
          <p className="text-gold-600 tracking-[0.3em] text-sm uppercase font-medium">PVC & Wooden Furniture</p>
        </div>

        <div className="bg-metallic-900/60 backdrop-blur-xl border border-gold-500/20 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-medium text-gold-100 mb-6 text-center">Admin Access</h2>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-gold-600" size={20} />
              <input
                type="email"
                placeholder="admin@omkar.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black/50 border border-gold-900 rounded-lg py-3 pl-12 pr-4 text-gold-100 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all outline-none placeholder-gray-600"
              />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-gold-600" size={20} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-black/50 border border-gold-900 rounded-lg py-3 pl-12 pr-4 text-gold-100 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all outline-none placeholder-gray-600"
              />
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 text-black font-bold py-3.5 rounded-lg hover:shadow-[0_0_20px_rgba(230,167,21,0.4)] transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Authenticating...' : 'Login to Dashboard'}
            </button>
          </form>
        </div>
        
        <p className="text-center text-gray-600 text-xs mt-8">
          &copy; 2024 Omkar Furniture Systems. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
