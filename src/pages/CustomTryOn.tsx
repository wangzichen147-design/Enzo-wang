import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { User } from '../types';
import { generateTryOn } from '../services/gemini';
import { compressBase64Image } from '../utils/image';
import { Upload, Sparkles, RefreshCw, Download, ChevronLeft, AlertCircle, Shirt } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CustomTryOn({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const [personPhoto, setPersonPhoto] = useState<string | null>(null);
  const [clothingPhoto, setClothingPhoto] = useState<string | null>(null);
  const [resultPhoto, setResultPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const personInputRef = useRef<HTMLInputElement>(null);
  const clothingInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string | null) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleTryOn = async () => {
    if (!personPhoto || !clothingPhoto) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateTryOn(personPhoto, clothingPhoto, "Custom Uploaded Item");
      setResultPhoto(result);

      if (user) {
        // Compress images before saving to Firestore to stay under 1MB limit
        const [compressedPerson, compressedClothing, compressedOutput] = await Promise.all([
          compressBase64Image(personPhoto, 0.3),
          compressBase64Image(clothingPhoto, 0.3),
          compressBase64Image(result, 0.4)
        ]);

        await addDoc(collection(db, 'tryon_records'), {
          userId: user.uid,
          productId: 'custom_upload',
          inputPhoto: compressedPerson,
          productImage: compressedClothing,
          outputPhoto: compressedOutput,
          createdAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error(err);
      setError("AI generation failed. Please ensure both photos are clear.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h1 className="text-3xl font-bold">Custom AI Try-On</h1>
          <p className="text-stone-500">Upload both photos to see the magic</p>
        </div>
        <div className="w-20" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step 1: Person Photo */}
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2 text-stone-700">
            <span className="w-6 h-6 bg-stone-900 text-white rounded-full flex items-center justify-center text-xs">1</span>
            Your Photo
          </h3>
          <div className="aspect-[3/4] rounded-3xl bg-white border-2 border-dashed border-stone-200 flex flex-col items-center justify-center relative overflow-hidden group">
            {personPhoto ? (
              <>
                <img src={personPhoto} alt="Person" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setPersonPhoto(null)}
                  className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-md hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="text-center p-6 space-y-4">
                <Upload className="w-8 h-8 text-stone-300 mx-auto" />
                <button 
                  onClick={() => personInputRef.current?.click()}
                  className="text-sm font-bold text-emerald-600 hover:underline"
                >
                  Upload Person Photo
                </button>
                <input type="file" ref={personInputRef} onChange={(e) => handleFileChange(e, setPersonPhoto)} className="hidden" accept="image/*" />
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Clothing Photo */}
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2 text-stone-700">
            <span className="w-6 h-6 bg-stone-900 text-white rounded-full flex items-center justify-center text-xs">2</span>
            Clothing Photo
          </h3>
          <div className="aspect-[3/4] rounded-3xl bg-white border-2 border-dashed border-stone-200 flex flex-col items-center justify-center relative overflow-hidden group">
            {clothingPhoto ? (
              <>
                <img src={clothingPhoto} alt="Clothing" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setClothingPhoto(null)}
                  className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-md hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="text-center p-6 space-y-4">
                <Shirt className="w-8 h-8 text-stone-300 mx-auto" />
                <button 
                  onClick={() => clothingInputRef.current?.click()}
                  className="text-sm font-bold text-emerald-600 hover:underline"
                >
                  Upload Clothing Photo
                </button>
                <input type="file" ref={clothingInputRef} onChange={(e) => handleFileChange(e, setClothingPhoto)} className="hidden" accept="image/*" />
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Result */}
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2 text-stone-700">
            <span className="w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xs">3</span>
            Result
          </h3>
          <div className="aspect-[3/4] rounded-3xl bg-stone-100 border border-stone-200 flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {resultPhoto ? (
                <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-full">
                  <img src={resultPhoto} alt="Result" className="w-full h-full object-cover" />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                    <button className="bg-white/90 backdrop-blur-md text-stone-900 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-white flex items-center gap-2">
                      <Download className="w-4 h-4" /> Download
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center p-8 text-stone-400 space-y-4">
                  <Sparkles className="w-8 h-8 mx-auto opacity-20" />
                  <p className="text-sm font-medium">Ready for generation</p>
                </div>
              )}
            </AnimatePresence>

            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <p className="font-bold text-emerald-800 text-sm">AI is working...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 pt-8">
        <button 
          disabled={!personPhoto || !clothingPhoto || loading}
          onClick={handleTryOn}
          className={`px-12 py-4 rounded-2xl font-bold text-xl flex items-center gap-3 transition-all shadow-xl ${
            !personPhoto || !clothingPhoto || loading 
              ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
              : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-200'
          }`}
        >
          {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
          {loading ? 'Generating...' : 'Start Virtual Try-On'}
        </button>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-800 text-sm max-w-md">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
