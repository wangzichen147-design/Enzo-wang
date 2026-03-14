import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User } from './types';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import TryOn from './pages/TryOn';
import CustomTryOn from './pages/CustomTryOn';
import Profile from './pages/Profile';
import { LogIn, User as UserIcon, ShoppingBag, Sparkles, LogOut, Upload } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as User);
        } else {
          const newUser: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            username: firebaseUser.displayName || '',
            avatar: firebaseUser.photoURL || '',
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          setUser(newUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="animate-pulse flex flex-col items-center">
          <Sparkles className="w-12 h-12 text-emerald-600 mb-4" />
          <p className="text-stone-500 font-medium">Loading AI Fitting Room...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="bg-emerald-600 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">VIRTUAL<span className="text-emerald-600">TRY</span></span>
              </Link>

              <div className="flex items-center gap-6">
                <Link to="/" className="text-sm font-medium hover:text-emerald-600 transition-colors">Shop</Link>
                <Link to="/custom-tryon" className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors">
                  <Upload className="w-4 h-4" />
                  Custom Try-On
                </Link>
                {user ? (
                  <div className="flex items-center gap-4">
                    <Link to="/profile" className="flex items-center gap-2 text-sm font-medium hover:text-emerald-600 transition-colors">
                      <img src={user.avatar} alt="" className="w-8 h-8 rounded-full border border-stone-200" />
                      <span className="hidden sm:inline">{user.username}</span>
                    </Link>
                    <button onClick={handleLogout} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                      <LogOut className="w-5 h-5 text-stone-500" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={handleLogin}
                    className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-stone-800 transition-all shadow-sm"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetail user={user} />} />
            <Route path="/tryon/:productId" element={<TryOn user={user} />} />
            <Route path="/custom-tryon" element={<CustomTryOn user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
          </Routes>
        </main>

        <footer className="bg-white border-t border-stone-200 py-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-stone-400 text-sm">© 2026 AI Virtual Try-On. Powered by Gemini AI.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}
