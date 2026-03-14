import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { ShoppingBag, ArrowRight, Upload } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      
      if (items.length === 0) {
        // Seed some initial data if empty
        const seedProducts: Partial<Product>[] = [
          { name: "Classic White Tee", category: "Tops", price: 29, image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80", description: "A timeless essential for every wardrobe.", createdAt: new Date().toISOString() },
          { name: "Denim Jacket", category: "Outerwear", price: 89, image_url: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80", description: "Rugged yet stylish denim for any occasion.", createdAt: new Date().toISOString() },
          { name: "Floral Summer Dress", category: "Dresses", price: 59, image_url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80", description: "Light and airy for those sunny days. A beautiful floral print that transitions perfectly from beach to dinner.", createdAt: new Date().toISOString() },
          { name: "Black Slim Jeans", category: "Bottoms", price: 49, image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", description: "Versatile slim fit jeans in deep black.", createdAt: new Date().toISOString() },
        ];
        // In a real app, we'd add these to Firestore. For now, we'll just show them.
        setProducts(seedProducts as Product[]);
      } else {
        setProducts(items);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <div className="space-y-12">
      <section className="relative h-[500px] rounded-3xl overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1920&q=80" 
          alt="Hero" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center px-12">
          <div className="max-w-xl text-white space-y-6">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl font-bold leading-tight"
            >
              Try Before <br /> You Buy.
            </motion.h1>
            <p className="text-lg text-stone-200">Experience the future of fashion with our AI-powered virtual fitting room.</p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-emerald-600 text-white px-8 py-4 rounded-full font-bold hover:bg-emerald-500 transition-all shadow-lg flex items-center gap-2">
                Explore Collection <ArrowRight className="w-5 h-5" />
              </button>
              <Link to="/custom-tryon" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-full font-bold hover:bg-white/20 transition-all flex items-center gap-2">
                <Upload className="w-5 h-5" /> Custom Try-On
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold">New Arrivals</h2>
            <p className="text-stone-500">Discover the latest trends</p>
          </div>
          <div className="flex gap-2">
            {['All', 'Tops', 'Bottoms', 'Dresses', 'Outerwear'].map(cat => (
              <button key={cat} className="px-4 py-2 rounded-full text-sm font-medium border border-stone-200 hover:border-emerald-600 hover:text-emerald-600 transition-all">
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, idx) => (
            <motion.div 
              key={product.id || idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="group"
            >
              <Link to={`/product/${product.id || idx}`} className="block space-y-4">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone-200 relative">
                  <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4">
                    <button className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors">
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{product.category}</p>
                  <h3 className="font-bold text-lg">{product.name}</h3>
                  <p className="text-stone-500 font-medium">${product.price}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
