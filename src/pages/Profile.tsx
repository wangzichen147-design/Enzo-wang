import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { User, TryOnRecord } from '../types';
import { History, Trash2, Clock, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile({ user }: { user: User | null }) {
  const [records, setRecords] = useState<TryOnRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchRecords = async () => {
      const q = query(
        collection(db, 'tryon_records'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      setRecords(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TryOnRecord)));
      setLoading(false);
    };
    fetchRecords();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this record?")) return;
    await deleteDoc(doc(db, 'tryon_records', id));
    setRecords(records.filter(r => r.id !== id));
  };

  if (!user) return null;

  return (
    <div className="space-y-12">
      <header className="flex flex-col md:flex-row items-center gap-8 p-8 bg-white rounded-3xl border border-stone-200 shadow-sm">
        <img src={user.avatar} alt="" className="w-32 h-32 rounded-full border-4 border-emerald-50 shadow-inner" />
        <div className="text-center md:text-left space-y-2">
          <h1 className="text-4xl font-bold">{user.username}</h1>
          <p className="text-stone-500 font-medium">{user.email}</p>
          <div className="flex gap-4 pt-2">
            <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
              <span className="text-emerald-800 font-bold">{records.length}</span>
              <span className="text-emerald-600 text-sm ml-2">Try-Ons</span>
            </div>
          </div>
        </div>
      </header>

      <section className="space-y-8">
        <div className="flex items-center gap-2">
          <History className="w-6 h-6 text-emerald-600" />
          <h2 className="text-2xl font-bold">Try-On History</h2>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center text-stone-400">Loading history...</div>
        ) : records.length === 0 ? (
          <div className="h-64 bg-white rounded-3xl border border-dashed border-stone-200 flex flex-col items-center justify-center text-stone-400 space-y-4">
            <Clock className="w-12 h-12 opacity-20" />
            <p className="font-medium">No try-on history yet. Start exploring!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {records.map((record, idx) => (
              <motion.div 
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden group shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[3/4] relative">
                  <img src={record.outputPhoto} alt="Result" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button 
                      onClick={() => handleDelete(record.id)}
                      className="p-3 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button className="p-3 bg-white text-stone-900 rounded-full hover:bg-stone-100 transition-colors">
                      <ExternalLink className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex justify-between items-center">
                  <div className="text-xs text-stone-400 font-medium">
                    {new Date(record.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex -space-x-2">
                    <img src={record.inputPhoto} alt="" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                    <img src={record.productImage} alt="" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
