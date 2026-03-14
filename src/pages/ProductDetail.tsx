import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, User } from '../types';
import { Sparkles, ShoppingCart, ChevronLeft, Info } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProductDetail({ user }: { user: User | null }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      // For demo purposes, we handle both real IDs and seed indices
      if (id && id.length > 5) {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        }
      } else {
        // Mock data for seed items
        const seedProducts = [
          { id: "0", name: "Classic White Tee", category: "Tops", price: 29, image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80", description: "A timeless essential for every wardrobe. Made from 100% organic cotton for ultimate comfort and breathability." },
          { id: "1", name: "Denim Jacket", category: "Outerwear", price: 89, image_url: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80", description: "Rugged yet stylish denim for any occasion. Features a classic fit with vintage-inspired distressing." },
          { id: "2", name: "Floral Summer Dress", category: "Dresses", price: 59, image_url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80", description: "Light and airy for those sunny days. A beautiful floral print that transitions perfectly from beach to dinner." },
          { id: "3", name: "Black Slim Jeans", category: "Bottoms", price: 49, image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", description: "Versatile slim fit jeans in deep black. High-quality stretch denim that keeps its shape all day long." },
        ];
        setProduct(seedProducts[Number(id)] as Product);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="h-96 flex items-center justify-center">Loading product...</div>;
  if (!product) return <div className="h-96 flex items-center justify-center">Product not found</div>;

  return (
    <div className="space-y-8 pb-20">
      <div className="relative h-[400px] -mx-4 sm:-mx-8 md:-mx-12 mb-12 overflow-hidden">
        <img 
          src={product.image_url} 
          alt="Poster" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white"
          >
            <p className="text-emerald-400 font-bold tracking-widest uppercase text-sm mb-2">Featured Collection</p>
            <h1 className="text-6xl font-bold tracking-tight">{product.name}</h1>
          </motion.div>
        </div>
      </div>

      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors px-4">
        <ChevronLeft className="w-4 h-4" /> Back to Shop
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-[3/4] rounded-3xl overflow-hidden bg-stone-200"
        >
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center space-y-8"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase tracking-widest text-sm">
              <Sparkles className="w-4 h-4" /> AI Ready
            </div>
            <h1 className="text-5xl font-bold tracking-tight">{product.name}</h1>
            <p className="text-3xl font-medium text-stone-600">${product.price}</p>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Info className="w-4 h-4 text-stone-400" /> Description
            </h3>
            <p className="text-stone-600 leading-relaxed">{product.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link 
              to={user ? `/tryon/${product.id}` : '#'}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  alert("Please sign in to use the AI Fitting Room!");
                }
              }}
              className="flex-1 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 text-lg"
            >
              <Sparkles className="w-5 h-5" /> AI Try On
            </Link>
            <button className="flex-1 border-2 border-stone-900 text-stone-900 px-8 py-4 rounded-2xl font-bold hover:bg-stone-900 hover:text-white transition-all flex items-center justify-center gap-2 text-lg">
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <p className="text-sm text-emerald-800 flex items-start gap-2">
              <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Use our AI to see how this item looks on you before buying. Upload a photo and get instant results.</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
