import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, User } from '../types';
import { generateTryOn } from '../services/gemini';
import { compressBase64Image } from '../utils/image';
import { Upload, Camera, Sparkles, RefreshCw, Download, ChevronLeft, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TryOn({ user }: { user: User | null }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [resultPhoto, setResultPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) navigate('/');
    
    const fetchProduct = async () => {
      if (productId && productId.length > 5) {
        const docSnap = await getDoc(doc(db, 'products', productId));
        if (docSnap.exists()) setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
      } else {
        const seedProducts = [
          { id: "0", name: "Classic White Tee", category: "Tops", price: 29, image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80", description: "A timeless essential." },
          { id: "1", name: "Denim Jacket", category: "Outerwear", price: 89, image_url: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80", description: "Rugged yet stylish." },
          { id: "2", name: "Floral Summer Dress", category: "Dresses", price: 59, image_url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80", description: "Light and airy." },
          { id: "3", name: "Black Slim Jeans", category: "Bottoms", price: 49, image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", description: "Versatile slim fit." },
        ];
        setProduct(seedProducts[Number(productId)] as Product);
      }
    };
    fetchProduct();
  }, [productId, user, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUserPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleTryOn = async () => {
    if (!userPhoto || !product) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch product image as base64 for Gemini
      const imgRes = await fetch(product.image_url);
      const blob = await imgRes.blob();
      const productBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      const result = await generateTryOn(userPhoto, productBase64, product.name);
      setResultPhoto(result);

      // Compress images before saving to Firestore to stay under 1MB limit
      const [compressedInput, compressedOutput] = await Promise.all([
        compressBase64Image(userPhoto, 0.3),
        compressBase64Image(result, 0.4)
      ]);

      // Save to history
      await addDoc(collection(db, 'tryon_records'), {
        userId: user?.uid,
        productId: product.id || productId,
        inputPhoto: compressedInput,
        productImage: product.image_url,
        outputPhoto: compressedOutput,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
      setError("AI generation failed. Please try again with a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h1 className="text-3xl font-bold">AI Fitting Room</h1>
          <p className="text-stone-500">Trying on: <span className="font-semibold text-stone-900">{product?.name}</span></p>
        </div>
        <div className="w-20" /> {/* Spacer */}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Input */}
        <div className="space-y-6">
          <div className="aspect-[3/4] rounded-3xl bg-white border-2 border-dashed border-stone-200 flex flex-col items-center justify-center relative overflow-hidden group">
            {userPhoto ? (
              <>
                <img src={userPhoto} alt="User" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setUserPhoto(null)}
                  className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-md hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="text-center p-8 space-y-4">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-lg">Upload your photo</p>
                  <p className="text-sm text-stone-500">Best results with a clear, full-body photo on a plain background.</p>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-stone-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-stone-800 transition-all"
                >
                  Select Photo
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            )}
          </div>

          <button 
            disabled={!userPhoto || loading}
            onClick={handleTryOn}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg ${
              !userPhoto || loading 
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-200'
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                AI is dressing you...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Try-On
              </>
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Right: Result */}
        <div className="space-y-6">
          <div className="aspect-[3/4] rounded-3xl bg-stone-100 border border-stone-200 flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {resultPhoto ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full"
                >
                  <img src={resultPhoto} alt="Result" className="w-full h-full object-cover" />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                    <button className="bg-white/90 backdrop-blur-md text-stone-900 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-white flex items-center gap-2">
                      <Download className="w-4 h-4" /> Save
                    </button>
                    <button className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-500 flex items-center gap-2">
                      Buy Now
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center p-8 text-stone-400 space-y-4"
                >
                  <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <p className="font-medium">Your AI result will appear here</p>
                </motion.div>
              )}
            </AnimatePresence>

            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <p className="font-bold text-emerald-800">Analyzing pose & fabric...</p>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-white rounded-3xl border border-stone-200 space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-600" /> Tips for best results
            </h3>
            <ul className="text-sm text-stone-500 space-y-2 list-disc pl-4">
              <li>Stand straight with arms slightly away from your body.</li>
              <li>Wear form-fitting clothes in your photo.</li>
              <li>Ensure good lighting and a simple background.</li>
              <li>The AI works best when your full body is visible.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
