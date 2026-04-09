import { useState, useRef, Suspense, useMemo, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useAIRecommend } from '../../hooks/useAI';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import ProgressBar from '../../components/ui/ProgressBar';
import ImageUpload from '../../components/ui/ImageUpload';
import { mockModels } from '../../data/mockData';
import api from '../../lib/axios';
import type { AIRecommendation } from '../../types/ai.types';

// ─── 3D Components ─────────────────────────

const suppressLegacyExtensionWarning = (loader: { register: (fn: () => { name: string }) => void }) => {
  loader.register(() => ({ name: 'KHR_materials_pbrSpecularGlossiness' }));
};
mockModels.forEach((m) => useGLTF.preload(m.file, false, false, suppressLegacyExtensionWarning as never));

function GLTFModel({ url, color }: { url: string; color: string }) {
  const { scene } = useGLTF(url, false, false, suppressLegacyExtensionWarning as never);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  useEffect(() => {
    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => { const mat = m as THREE.MeshStandardMaterial; if (mat.color) mat.color.set(color); });
      }
    });
  }, [cloned, color]);
  return <primitive object={cloned} />;
}

function RemoteGLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} />;
}

type SurfaceType = 'flat' | 'cylinder' | 'cube' | 'sphere';

function ImageSurface({ imageUrl, surface }: { imageUrl: string; surface: SurfaceType }) {
  const texture = useTexture(imageUrl);
  useEffect(() => { texture.colorSpace = THREE.SRGBColorSpace; }, [texture]);
  const geometry = useMemo(() => {
    switch (surface) {
      case 'cylinder': return new THREE.CylinderGeometry(1.2, 1.2, 2, 64, 1, true);
      case 'cube': return new THREE.BoxGeometry(2, 2, 2);
      case 'sphere': return new THREE.SphereGeometry(1.4, 64, 64);
      default: {
        const img = texture.image as HTMLImageElement;
        const aspect = img ? img.width / img.height : 1;
        return new THREE.PlaneGeometry(2.5 * aspect, 2.5);
      }
    }
  }, [surface, texture]);
  return (
    <mesh geometry={geometry} rotation={surface === 'cylinder' ? [0, Math.PI, 0] : [0, 0, 0]}>
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.4} metalness={0.1} />
    </mesh>
  );
}

function LoadingFallback() {
  return <mesh><boxGeometry args={[0.01, 0.01, 0.01]} /><meshStandardMaterial transparent opacity={0} /></mesh>;
}

const COLORS = ['#ffffff', '#ff4444', '#4488ff', '#44ff44', '#ffaa00', '#ff44ff', '#44ffff', '#888888'];
const SURFACES: { value: SurfaceType; label: string }[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'cylinder', label: 'Cylinder' },
  { value: 'cube', label: 'Cube' },
  { value: 'sphere', label: 'Sphere' },
];

// ─── Category config ─────────────────────────

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

// ─── Main Section ─────────────────────────

type ViewMode = 'recommendations' | '3d-viewer';
type ThreeDMode = 'models' | 'image' | 'generate';
type GenStatus = 'idle' | 'uploading' | 'generating' | 'done' | 'error';

export default function CosplayStudioSection() {
  const user = useAuthStore((s) => s.user);
  const { result, history, loading, recommend, loadHistory } = useAIRecommend(user?._id);

  // Input state
  const [input, setInput] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('recommendations');
  const [showHistory, setShowHistory] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // 3D viewer state
  const [threeDMode, setThreeDMode] = useState<ThreeDMode>('models');
  const [selectedModel, setSelectedModel] = useState(mockModels[0]);
  const [color, setColor] = useState('#ffffff');
  const [surface, setSurface] = useState<SurfaceType>('flat');
  const [isCanvasLoading, setIsCanvasLoading] = useState(true);

  // 3D generation state
  const [genFile, setGenFile] = useState<File | null>(null);
  const [genPreview, setGenPreview] = useState<string | null>(null);
  const [genStatus, setGenStatus] = useState<GenStatus>('idle');
  const [genProgress, setGenProgress] = useState(0);
  const [genModelUrl, setGenModelUrl] = useState<string | null>(null);
  const [genError, setGenError] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── AI Recommend ─────────

  const handleRecommend = async () => {
    if (!input.trim() || !user) return;
    await recommend({ input_text: input, input_image_url: referenceImage || undefined });
    setViewMode('recommendations');
    setFilterCategory('all');
  };

  const handleLoadHistory = async () => {
    await loadHistory();
    setShowHistory(!showHistory);
  };

  // ─── 3D handlers ─────────

  const handleImageUploadFor3D = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 10 * 1024 * 1024) return;
    const url = URL.createObjectURL(file);
    setReferenceImage(url);
    setThreeDMode('image');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (threeDMode === 'generate') {
      setGenFile(file);
      setGenPreview(URL.createObjectURL(file));
      return;
    }
    setReferenceImage(URL.createObjectURL(file));
    setThreeDMode('image');
  }, [threeDMode]);

  const handleGenFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGenFile(file);
    if (genPreview) URL.revokeObjectURL(genPreview);
    setGenPreview(URL.createObjectURL(file));
    setGenStatus('idle');
    setGenModelUrl(null);
    setGenError('');
  }, [genPreview]);

  const startGeneration = useCallback(async () => {
    if (!genFile) return;
    setGenStatus('uploading');
    setGenProgress(0);
    setGenError('');
    try {
      const formData = new FormData();
      formData.append('file', genFile);
      const res = await api.post('/assets/generate-3d', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const taskId = res.data.data.task_id;
      setGenStatus('generating');
      setGenProgress(5);
      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await api.get(`/assets/generate-3d/${taskId}`);
          const task = statusRes.data.data;
          setGenProgress(task.progress || 0);
          if (task.status === 'SUCCEEDED') {
            if (pollRef.current) clearInterval(pollRef.current);
            setGenModelUrl(task.model_urls?.glb || null);
            setGenStatus('done');
            setGenProgress(100);
          } else if (task.status === 'FAILED' || task.status === 'EXPIRED') {
            if (pollRef.current) clearInterval(pollRef.current);
            setGenStatus('error');
            setGenError('3D generation failed. Try a different image.');
          }
        } catch {
          if (pollRef.current) clearInterval(pollRef.current);
          setGenStatus('error');
          setGenError('Failed to check generation status.');
        }
      }, 5000);
    } catch {
      setGenStatus('error');
      setGenError('Failed to start 3D generation. Check your Meshy API key.');
    }
  }, [genFile]);

  const resetGeneration = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (genPreview) URL.revokeObjectURL(genPreview);
    setGenFile(null);
    setGenPreview(null);
    setGenStatus('idle');
    setGenProgress(0);
    setGenModelUrl(null);
    setGenError('');
  }, [genPreview]);

  useEffect(() => { return () => { if (pollRef.current) clearInterval(pollRef.current); }; }, []);

  // Detail modal state
  const [selectedRec, setSelectedRec] = useState<AIRecommendation | null>(null);

  // Filter recommendations
  const filteredRecs = result?.output.filter(
    (r) => filterCategory === 'all' || r.category === filterCategory
  ) || [];

  const categories = result ? ['all', ...Array.from(new Set(result.output.map((r) => r.category)))] : ['all'];

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">AI-Powered</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">Cosplay Studio</h1>
          <p className="text-white/50 text-sm">Describe your cosplay idea, get AI material recommendations, and preview in 3D</p>
        </div>

        {/* ─── Input Area ─── */}
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-5 mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <Textarea
                label="Describe Your Cosplay"
                placeholder="e.g. I want to cosplay as Levi Ackerman from Attack on Titan — the Survey Corps uniform with the green cloak, 3D Maneuver Gear, and dual blades..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[140px]"
              />
              {/* Quick prompts */}
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  'Levi Ackerman — Attack on Titan Survey Corps uniform with green cloak & 3D Maneuver Gear',
                  'Genshin Impact Raiden Shogun — full armor, electro effects, polearm prop',
                  'Naruto Akatsuki cloak with Itachi accessories and Sharingan contacts',
                  'Sailor Moon — sailor fuku, tiara, boots, and crescent moon wand',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="px-3 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/[0.12] transition-all text-[11px] text-white/40 hover:text-white/70 text-left"
                  >
                    {prompt.length > 50 ? prompt.slice(0, 50) + '...' : prompt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                <Button onClick={handleRecommend} loading={loading} disabled={!input.trim()}>
                  Get AI Recommendations
                </Button>
                <Button variant="ghost" onClick={handleLoadHistory}>
                  {showHistory ? 'Hide History' : 'History'}
                </Button>
              </div>
            </div>
            <div>
              <ImageUpload
                label="Reference Image (optional)"
                value={referenceImage}
                onChange={setReferenceImage}
              />
            </div>
          </div>
        </div>

        {/* ─── History ─── */}
        {showHistory && history.length > 0 && (
          <div className="mb-6">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Previous Queries</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => setInput(h.input_text)}
                  className="flex-shrink-0 px-4 py-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all text-left max-w-[240px]"
                >
                  <p className="text-sm text-white/70 truncate">{h.input_text}</p>
                  <p className="font-mono text-[10px] text-white/30 mt-0.5">{h.output.length} results</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ─── View Mode Tabs ─── */}
        {result && (
          <>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setViewMode('recommendations')}
                className={`px-5 py-2 rounded-lg border text-sm font-display font-bold transition-all duration-300 ${
                  viewMode === 'recommendations'
                    ? 'border-white bg-white/[0.06] text-white'
                    : 'border-white/[0.06] text-white/50 hover:border-white/[0.12] hover:text-white'
                }`}
              >
                AI Recommendations ({result.output.length})
              </button>
              <button
                onClick={() => setViewMode('3d-viewer')}
                className={`px-5 py-2 rounded-lg border text-sm font-display font-bold transition-all duration-300 ${
                  viewMode === '3d-viewer'
                    ? 'border-white bg-white/[0.06] text-white'
                    : 'border-white/[0.06] text-white/50 hover:border-white/[0.12] hover:text-white'
                }`}
              >
                3D Preview
              </button>
            </div>

            {/* ─── AI Recommendations ─── */}
            {viewMode === 'recommendations' && (
              <div>
                {/* Category filter */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-4 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider transition-all ${
                        filterCategory === cat
                          ? 'border-white bg-white text-black'
                          : 'border-white/[0.08] text-white/50 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRecs.map((rec, i) => (
                    <RecommendationCard key={i} rec={rec} index={i} onClick={() => setSelectedRec(rec)} />
                  ))}
                </div>

                {/* Detail Modal */}
                {selectedRec && (
                  <RecommendationDetail rec={selectedRec} onClose={() => setSelectedRec(null)} />
                )}
              </div>
            )}
          </>
        )}

        {/* ─── 3D Viewer ─── */}
        {(viewMode === '3d-viewer' || !result) && viewMode !== 'recommendations' && null}
        {viewMode === '3d-viewer' && (
          <div>
            {/* 3D Sub-tabs */}
            <div className="flex gap-2 mb-4">
              {(['models', 'image', 'generate'] as ThreeDMode[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setThreeDMode(tab)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider transition-all ${
                    threeDMode === tab
                      ? 'border-white bg-white text-black'
                      : 'border-white/[0.08] text-white/50 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {tab === 'models' ? 'Models' : tab === 'image' ? 'Image Preview' : 'Generate 3D'}
                </button>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
              {/* Canvas */}
              <div
                className="rounded-lg border border-white/[0.06] bg-white/[0.02] relative overflow-hidden h-[300px] sm:h-[400px] lg:h-[550px] flex-1"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                {/* Floating info */}
                <div className="absolute top-4 left-4 z-10 pointer-events-none">
                  <div className="bg-black/60 backdrop-blur-sm border border-white/[0.08] rounded-lg px-4 py-2">
                    {threeDMode === 'models' ? (
                      <>
                        <p className="font-display font-bold text-sm">{selectedModel.name}</p>
                        <p className="font-mono text-[10px] text-white/50">{selectedModel.polyCount} polys</p>
                      </>
                    ) : threeDMode === 'image' && referenceImage ? (
                      <p className="font-display font-bold text-sm">{surface} projection</p>
                    ) : threeDMode === 'generate' && genStatus === 'done' ? (
                      <p className="font-display font-bold text-sm">Generated Model</p>
                    ) : (
                      <p className="font-display font-bold text-sm text-white/50">
                        {threeDMode === 'generate' ? 'Upload image to generate' : 'Upload an image'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-sm border border-white/[0.06] rounded-full px-4 py-1.5">
                    <p className="font-mono text-[10px] text-white/40">Drag to rotate · Scroll to zoom</p>
                  </div>
                </div>

                {isCanvasLoading && (
                  <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <Spinner size="lg" />
                  </div>
                )}

                {/* Image mode — upload prompt */}
                {threeDMode === 'image' && !referenceImage && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <label className="cursor-pointer group">
                      <input type="file" accept="image/*" onChange={handleImageUploadFor3D} className="hidden" />
                      <div className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-white/[0.12] group-hover:border-white/30 transition-colors">
                        <svg className="w-12 h-12 text-white/30 group-hover:text-white/50 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
                        </svg>
                        <p className="font-display font-bold text-white/60">Drop image or click to upload</p>
                        <p className="font-mono text-[10px] text-white/30">JPEG, PNG, WebP</p>
                      </div>
                    </label>
                  </div>
                )}

                {/* Generate mode — upload prompt */}
                {threeDMode === 'generate' && genStatus === 'idle' && !genFile && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <label className="cursor-pointer group">
                      <input type="file" accept="image/*" onChange={handleGenFileSelect} className="hidden" />
                      <div className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-white/[0.12] group-hover:border-white/30 transition-colors">
                        <svg className="w-12 h-12 text-white/30 group-hover:text-white/50 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                          <path d="M12 22V12M3.3 7L12 12l8.7-5" />
                        </svg>
                        <p className="font-display font-bold text-white/60">Upload image to generate 3D</p>
                        <p className="font-mono text-[10px] text-white/30">Powered by Meshy AI · 1-3 min</p>
                      </div>
                    </label>
                  </div>
                )}

                {/* Generate mode — progress overlay */}
                {threeDMode === 'generate' && (genStatus === 'uploading' || genStatus === 'generating') && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="text-center p-6 max-w-xs">
                      <Spinner size="lg" />
                      <p className="font-display font-bold mt-4">{genStatus === 'uploading' ? 'Uploading...' : 'Generating 3D Model...'}</p>
                      <p className="font-mono text-[10px] text-white/50 mt-1">{genStatus === 'generating' ? `${genProgress}% complete` : 'Sending to Meshy AI'}</p>
                      <div className="mt-3"><ProgressBar value={genProgress} /></div>
                    </div>
                  </div>
                )}

                {threeDMode === 'generate' && genFile && genStatus === 'idle' && genPreview && (
                  <div className="absolute inset-0 z-[15] flex items-center justify-center">
                    <img src={genPreview} alt="Preview" className="max-h-full max-w-full object-contain opacity-40" />
                  </div>
                )}

                {threeDMode === 'generate' && genStatus === 'error' && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <div className="text-center p-6">
                      <p className="font-display font-bold text-red-400">{genError}</p>
                      <Button variant="outline" size="sm" onClick={resetGeneration} className="mt-3">Try Again</Button>
                    </div>
                  </div>
                )}

                <Canvas
                  camera={{ position: [3, 2, 5], fov: 50 }}
                  dpr={[1, 2]}
                  gl={{ powerPreference: 'high-performance', antialias: true }}
                  onCreated={() => setIsCanvasLoading(false)}
                >
                  <Suspense fallback={<LoadingFallback />}>
                    {threeDMode === 'models' ? (
                      <Stage key={selectedModel.id} environment="city" intensity={0.6}>
                        <GLTFModel url={selectedModel.file} color={color} />
                      </Stage>
                    ) : threeDMode === 'image' && referenceImage ? (
                      <>
                        <ambientLight intensity={0.8} />
                        <directionalLight position={[5, 5, 5]} intensity={0.6} />
                        <ImageSurface imageUrl={referenceImage} surface={surface} />
                      </>
                    ) : threeDMode === 'generate' && genStatus === 'done' && genModelUrl ? (
                      <Stage environment="city" intensity={0.6}>
                        <RemoteGLTFModel url={genModelUrl} />
                      </Stage>
                    ) : null}
                  </Suspense>
                  <OrbitControls autoRotate={threeDMode === 'models' || (threeDMode === 'generate' && genStatus === 'done')} autoRotateSpeed={1} enableZoom enablePan={false} />
                </Canvas>
              </div>

              {/* Right Panel */}
              <div className="lg:w-64 flex-shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 flex flex-col gap-5">
                {threeDMode === 'models' && (
                  <>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Model</p>
                      <div className="flex flex-col gap-2">
                        {mockModels.map((model) => (
                          <button
                            key={model.id}
                            onClick={() => setSelectedModel(model)}
                            className={`px-4 py-2.5 rounded-lg border text-sm text-left transition-all duration-300 ${
                              selectedModel.id === model.id
                                ? 'border-white bg-white/[0.06] text-white'
                                : 'border-white/[0.06] text-white/50 hover:border-white/[0.12] hover:bg-white/[0.04] hover:text-white'
                            }`}
                          >
                            <span className="font-display font-bold">{model.name}</span>
                            <span className="block font-mono text-[10px] text-white/30 mt-0.5">{model.polyCount} · {model.size}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="h-px bg-white/[0.06]" />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Color</p>
                      <div className="grid grid-cols-5 gap-2">
                        {COLORS.map((c) => (
                          <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full border-2 transition-all duration-200 cursor-pointer ${color === c ? 'border-white scale-110' : 'border-white/[0.06] hover:border-white/30'}`} style={{ backgroundColor: c }} />
                        ))}
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded-full border border-white/[0.06] cursor-pointer bg-transparent" />
                        <span className="font-mono text-[10px] text-white/30">Custom</span>
                      </div>
                    </div>
                  </>
                )}

                {threeDMode === 'image' && (
                  <>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Image</p>
                      <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-display font-medium transition-all duration-200 bg-transparent text-white border border-white hover:bg-white hover:text-black rounded-lg">
                        <input type="file" accept="image/*" onChange={handleImageUploadFor3D} className="hidden" />
                        {referenceImage ? 'Change Image' : 'Upload Image'}
                      </label>
                      {referenceImage && (
                        <Button variant="ghost" size="sm" onClick={() => setReferenceImage('')} className="w-full mt-2">Clear</Button>
                      )}
                    </div>
                    {referenceImage && (
                      <>
                        <div className="h-px bg-white/[0.06]" />
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Surface</p>
                          <div className="flex flex-col gap-2">
                            {SURFACES.map((s) => (
                              <button key={s.value} onClick={() => setSurface(s.value)} className={`px-4 py-2.5 rounded-lg border text-sm font-display font-bold text-left transition-all duration-300 ${surface === s.value ? 'border-white bg-white/[0.06] text-white' : 'border-white/[0.06] text-white/50 hover:border-white/[0.12] hover:text-white'}`}>
                                {s.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}

                {threeDMode === 'generate' && (
                  <>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Source Image</p>
                      <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-display font-medium transition-all duration-200 bg-transparent text-white border border-white hover:bg-white hover:text-black rounded-lg">
                        <input type="file" accept="image/*" onChange={handleGenFileSelect} className="hidden" />
                        {genFile ? 'Change Image' : 'Select Image'}
                      </label>
                    </div>
                    {genFile && (
                      <>
                        <div className="h-px bg-white/[0.06]" />
                        <div className="flex items-center gap-3">
                          {genPreview && <img src={genPreview} alt="Source" className="w-14 h-14 rounded object-cover border border-white/[0.08]" />}
                          <div className="min-w-0">
                            <p className="font-mono text-xs text-white/70 truncate">{genFile.name}</p>
                            <p className="font-mono text-[10px] text-white/40">
                              {genStatus === 'idle' && 'Ready'}
                              {genStatus === 'uploading' && 'Uploading...'}
                              {genStatus === 'generating' && `${genProgress}%`}
                              {genStatus === 'done' && 'Complete'}
                              {genStatus === 'error' && 'Failed'}
                            </p>
                          </div>
                        </div>
                        {genStatus === 'idle' && <Button variant="solid" size="sm" onClick={startGeneration} className="w-full">Generate 3D</Button>}
                        {(genStatus === 'generating' || genStatus === 'uploading') && <ProgressBar value={genProgress} />}
                        {(genStatus === 'done' || genStatus === 'error') && <Button variant="ghost" size="sm" onClick={resetGeneration} className="w-full">Reset</Button>}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Show 3D viewer even without AI results */}
        {!result && (
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-5 text-center">
            <svg className="w-16 h-16 mx-auto text-white/20 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
              <path d="M12 22V12M3.3 7L12 12l8.7-5" />
            </svg>
            <p className="font-display font-bold text-white/60 mb-1">Describe your cosplay above</p>
            <p className="text-sm text-white/30">Get AI-powered material recommendations and explore in 3D</p>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}

// ─── Recommendation Card ─────────────────────────

const CATEGORY_LABEL: Record<string, string> = {
  material: 'Material',
  tool: 'Tool',
  technique: 'Technique',
};

function RecommendationCard({ rec, index, onClick }: { rec: AIRecommendation; index: number; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300 cursor-pointer group p-5 flex flex-col"
    >
      {/* Top row: number + category */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-black text-white/10 group-hover:text-white/20 transition-colors">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border border-white/[0.08] text-white/50">
            {CATEGORY_LABEL[rec.category] || rec.category}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: rec.score >= 8 ? '#fff' : rec.score >= 5 ? '#a1a1aa' : '#52525b' }} />
          <span className="font-mono text-xs font-bold text-white/60">{rec.score}/10</span>
        </div>
      </div>

      {/* Name */}
      <h3 className="font-display font-bold text-[15px] leading-snug mb-2 group-hover:text-white transition-colors">{rec.name}</h3>

      {/* Explanation */}
      <p className="text-xs text-white/40 leading-relaxed line-clamp-2 mb-4">{rec.explanation}</p>

      {/* Steps preview — show first 2 */}
      {rec.steps && rec.steps.length > 0 && (
        <div className="mb-4 space-y-1.5">
          {rec.steps.slice(0, 2).map((step, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="font-mono text-[10px] text-white/20 mt-0.5 flex-shrink-0">{i + 1}.</span>
              <span className="text-[11px] text-white/35 leading-relaxed line-clamp-1">{step}</span>
            </div>
          ))}
          {rec.steps.length > 2 && (
            <span className="font-mono text-[10px] text-white/20 pl-5">+{rec.steps.length - 2} more steps</span>
          )}
        </div>
      )}

      {/* Footer: meta + arrow */}
      <div className="mt-auto pt-3 border-t border-white/[0.04] flex items-center justify-between">
        <div className="flex items-center gap-2">
          {rec.difficulty && (
            <span className={`font-mono text-[9px] uppercase tracking-wider ${
              rec.difficulty === 'beginner' ? 'text-white/40' :
              rec.difficulty === 'intermediate' ? 'text-white/50' :
              'text-white/60'
            }`}>
              {DIFFICULTY_LABEL[rec.difficulty]}
            </span>
          )}
          {rec.difficulty && rec.estimated_cost && <span className="text-white/10">·</span>}
          {rec.estimated_cost && (
            <span className="font-mono text-[9px] text-white/30">{rec.estimated_cost}</span>
          )}
        </div>
        <svg className="w-4 h-4 text-white/15 group-hover:text-white/40 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

// ─── Detail Modal ─────────────────────────

function RecommendationDetail({ rec, onClose }: { rec: AIRecommendation; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-white/[0.08] bg-bg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.12] transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border border-white/[0.08] text-white/50">
              {CATEGORY_LABEL[rec.category] || rec.category}
            </span>
            <span className="font-mono text-[10px] text-white/30">Rank #{rec.rank}</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight mb-2">{rec.name}</h2>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 mb-6 text-white/40">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs">Score:</span>
              <span className="font-mono text-sm font-bold text-white/80">{rec.score}/10</span>
            </div>
            {rec.difficulty && (
              <>
                <span className="text-white/10">·</span>
                <span className="font-mono text-xs">{DIFFICULTY_LABEL[rec.difficulty]}</span>
              </>
            )}
            {rec.estimated_cost && (
              <>
                <span className="text-white/10">·</span>
                <span className="font-mono text-xs">{rec.estimated_cost}</span>
              </>
            )}
          </div>

          {/* Score bar */}
          <div className="w-full h-1 bg-white/[0.06] rounded-full mb-8 overflow-hidden">
            <div
              className="h-full rounded-full bg-white/60 transition-all duration-700"
              style={{ width: `${(rec.score / 10) * 100}%` }}
            />
          </div>

          {/* Explanation */}
          <div className="mb-8">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-3">Overview</h3>
            <p className="text-sm text-white/70 leading-relaxed">{rec.explanation}</p>
          </div>

          {/* Step by step guide */}
          {rec.steps && rec.steps.length > 0 && (
            <div className="mb-8">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-4">Step-by-Step Guide</h3>
              <div className="space-y-0">
                {rec.steps.map((step, i) => (
                  <div key={i} className="flex gap-4 group/step">
                    {/* Step number + line */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className="w-7 h-7 rounded-full border border-white/[0.12] bg-white/[0.04] flex items-center justify-center">
                        <span className="font-mono text-[11px] font-bold text-white/50">{i + 1}</span>
                      </div>
                      {i < rec.steps!.length - 1 && (
                        <div className="w-px flex-1 bg-white/[0.06] my-1" />
                      )}
                    </div>
                    {/* Step content */}
                    <div className="pb-5 pt-1">
                      <p className="text-sm text-white/60 leading-relaxed">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pro tip */}
          {rec.pro_tip && (
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-4">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-2">Pro Tip</h3>
              <p className="text-sm text-white/60 leading-relaxed">{rec.pro_tip}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
