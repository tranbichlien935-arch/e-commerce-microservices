import React, { useState } from 'react';
import { ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import axios from 'axios';

const Auth = ({ onLoginSuccess, onBack }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        // Giả lập login thành công cho demo
        setTimeout(() => {
          onLoginSuccess({ userName: formData.username, role: 'USER' });
          setLoading(false);
        }, 1500);
      } else {
        // Giả lập register thành công
        setTimeout(() => {
          setIsLogin(true);
          setLoading(false);
          alert('Registration successful! Please login.');
        }, 1500);
      }
    } catch (err) {
      alert('Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 font-sans">
      <button 
        onClick={onBack}
        className="fixed top-12 left-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] hover:opacity-50 transition-all"
      >
        <ArrowLeft size={14}/> Back to Store
      </button>

      <div className="w-full max-w-sm space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-light tracking-[5px] uppercase">VELVET</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[2px]">
            {isLogin ? 'Welcome Back' : 'Create an Account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="FIRST NAME" 
                className="w-full border-b border-gray-100 py-3 text-[11px] outline-none focus:border-black transition-all uppercase"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
              <input 
                type="text" 
                placeholder="LAST NAME" 
                className="w-full border-b border-gray-100 py-3 text-[11px] outline-none focus:border-black transition-all uppercase"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
          )}
          
          <input 
            type="text" 
            placeholder="USERNAME" 
            className="w-full border-b border-gray-100 py-3 text-[11px] outline-none focus:border-black transition-all uppercase"
            required
            value={formData.username}
            onChange={(e) => setFormData({...formData, username: e.target.value})}
          />
          
          {!isLogin && (
            <input 
              type="email" 
              placeholder="EMAIL ADDRESS" 
              className="w-full border-b border-gray-100 py-3 text-[11px] outline-none focus:border-black transition-all uppercase"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          )}

          <input 
            type="password" 
            placeholder="PASSWORD" 
            className="w-full border-b border-gray-100 py-3 text-[11px] outline-none focus:border-black transition-all"
            required
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[3px] hover:opacity-80 transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={14}/> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400 hover:text-black transition-all"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>

      <div className="fixed bottom-12 text-[9px] text-gray-300 uppercase tracking-[2px]">
        &copy; 2026 VELVET LONDON
      </div>
    </div>
  );
};

export default Auth;
