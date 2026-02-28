import React, { useState, useRef } from 'react';
import { Upload, Wand2, Image as ImageIcon, Loader2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { editImage } from './services/gemini';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setMimeType(file.type);
        setResultImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (!image || !prompt) return;

    setIsProcessing(true);
    setError(null);
    try {
      const response = await editImage(image, mimeType, prompt);
      setResultImage(response.imageUrl);
    } catch (err) {
      console.error(err);
      setError('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const fillSamplePrompt = () => {
    setPrompt("Eliminar completamente al niño que lleva la camiseta blanca en el centro. La niña que se asoma detrás de él, llevando el gorro azul oscuro/negro, debe ser revelada por completo, de pie en el lugar donde estaba el niño. Ella debe estar de cuerpo entero o hasta la cintura, con su expresión sonriente original ahora completamente visible. Su ropa y la posición de sus brazos y cuerpo deben completarse lógicamente. El fondo que estaba oculto detrás del niño debe reconstruirse de manera fotorrealista, respetando la textura y la iluminación de la imagen original. Mantén a todas las demás personas y objetos sin cambios.");
  };

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-[#1a1a1a] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Wand2 className="text-white w-5 h-5" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Gemini Image Editor</h1>
          </div>
          <div className="text-xs font-mono text-black/40 uppercase tracking-widest">
            Powered by Gemini 2.5 Flash Image
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-black/5 space-y-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-black/50 mb-3 block">
                  1. Upload Image
                </label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`
                    relative group cursor-pointer border-2 border-dashed rounded-xl p-8 transition-all
                    ${image ? 'border-emerald-500/50 bg-emerald-50/30' : 'border-black/10 hover:border-emerald-500/50 hover:bg-emerald-50/30'}
                  `}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="flex flex-col items-center text-center gap-3">
                    {image ? (
                      <>
                        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="text-emerald-600 w-6 h-6" />
                        </div>
                        <span className="text-sm font-medium text-emerald-700">Image Uploaded</span>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 bg-black/5 rounded-full flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                          <Upload className="text-black/40 group-hover:text-emerald-600 w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Click to upload or drag and drop</p>
                          <p className="text-xs text-black/40 mt-1">PNG, JPG or WEBP (max 10MB)</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-semibold uppercase tracking-wider text-black/50 block">
                    2. Describe Changes
                  </label>
                  <button 
                    onClick={fillSamplePrompt}
                    className="text-[10px] font-bold uppercase tracking-tighter bg-black/5 hover:bg-black/10 px-2 py-1 rounded transition-colors"
                  >
                    Use Sample Prompt
                  </button>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., 'Remove the person in the center and reveal the girl behind them...'"
                  className="w-full h-32 bg-black/5 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none placeholder:text-black/30"
                />
              </div>

              <button
                onClick={handleProcess}
                disabled={!image || !prompt || isProcessing}
                className={`
                  w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all
                  ${!image || !prompt || isProcessing 
                    ? 'bg-black/5 text-black/20 cursor-not-allowed' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 active:scale-[0.98]'}
                `}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    <span>Generate Edit</span>
                  </>
                )}
              </button>

              {error && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 text-red-600">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </section>

            <section className="bg-black/5 rounded-2xl p-6 border border-black/5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-black/50 mb-3">Tips</h3>
              <ul className="text-xs space-y-2 text-black/60 list-disc pl-4">
                <li>Be specific about which objects to remove or add.</li>
                <li>Describe the desired lighting and style (e.g., "match the original grain").</li>
                <li>Mention background reconstruction if removing large objects.</li>
              </ul>
            </section>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl p-4 md:p-8 shadow-sm border border-black/5 min-h-[600px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold tracking-tight">Preview</h2>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-black/5 rounded-full">
                    <div className="w-2 h-2 bg-black/20 rounded-full" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Canvas</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center">
                {!image ? (
                  <div className="flex flex-col items-center text-center gap-4 py-20">
                    <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center">
                      <ImageIcon className="text-black/10 w-10 h-10" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-black/40">No image selected</p>
                      <p className="text-sm text-black/30">Upload an image to start editing</p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-black/40 ml-1">Original</span>
                        <div className="aspect-square rounded-2xl overflow-hidden bg-black/5 border border-black/5 shadow-inner">
                          <img 
                            src={image} 
                            alt="Original" 
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-black/40 ml-1">Result</span>
                        <div className="aspect-square rounded-2xl overflow-hidden bg-black/5 border border-black/5 shadow-inner relative">
                          <AnimatePresence mode="wait">
                            {isProcessing ? (
                              <motion.div 
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm z-10"
                              >
                                <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mb-4" />
                                <p className="text-sm font-medium text-emerald-800">Gemini is working...</p>
                                <p className="text-xs text-emerald-600/60 mt-1 italic">Reconstructing background</p>
                              </motion.div>
                            ) : resultImage ? (
                              <motion.img 
                                key="result"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                src={resultImage} 
                                alt="Result" 
                                className="w-full h-full object-contain"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-black/20">
                                <ImageIcon className="w-12 h-12" />
                              </div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>

                    {resultImage && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-center"
                      >
                        <a 
                          href={resultImage} 
                          download="gemini-edit.png"
                          className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-black/80 transition-colors"
                        >
                          Download Result
                          <ArrowRight className="w-4 h-4" />
                        </a>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
