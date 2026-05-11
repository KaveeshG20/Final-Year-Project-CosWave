import { useState, useRef, Suspense, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import { mockModels } from '../../data/mockData';
import api from '../../lib/axios';
import { useAuthStore } from '../../store/authStore';

// ─── GLB Model Viewer ────────────────────────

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
        mats.forEach((m) => {
          const mat = m as THREE.MeshStandardMaterial;
          if (mat.color) mat.color.set(color);
        });
      }
    });
  }, [cloned, color]);

  return <primitive object={cloned} />;
}

// ─── Remote GLB model (generated via Meshy) ────────────────────────

function RemoteGLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} />;
}

// ─── Image on 3D Surface ────────────────────────

type SurfaceType = 'flat' | 'cylinder' | 'cube' | 'sphere';

function ImageSurface({ imageUrl, surface }: { imageUrl: string; surface: SurfaceType }) {
  const texture = useTexture(imageUrl);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  const geometry = useMemo(() => {
    switch (surface) {
      case 'cylinder':
        return new THREE.CylinderGeometry(1.2, 1.2, 2, 64, 1, true);
      case 'cube':
        return new THREE.BoxGeometry(2, 2, 2);
      case 'sphere':
        return new THREE.SphereGeometry(1.4, 64, 64);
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

// ─── Shared ────────────────────────

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.01, 0.01, 0.01]} />
      <meshStandardMaterial transparent opacity={0} />
    </mesh>
  );
}

const COLORS = ['#ffffff', '#ff4444', '#4488ff', '#44ff44', '#ffaa00', '#ff44ff', '#44ffff', '#888888'];
const SURFACES: { value: SurfaceType; label: string }[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'cylinder', label: 'Cylinder' },
  { value: 'cube', label: 'Cube' },
  { value: 'sphere', label: 'Sphere' },
];

type TabMode = 'models' | 'image' | 'generate';
type GenStatus = 'idle' | 'uploading' | 'generating' | 'done' | 'error';
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';
type SavedModel = {
  _id: string;
  url: string;
  display_name: string;
  meshy_task_id: string | null;
  created_at: string;
};

function apiOrigin() {
  return (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
}
function localUrl(path: string) {
  return `${apiOrigin()}${path}`;
}

export default function ThreeDViewerSection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [mode, setMode] = useState<TabMode>('models');

  // Model viewer state
  const [selectedModel, setSelectedModel] = useState(mockModels[0]);
  const [color, setColor] = useState('#ffffff');

  // Image preview state
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState('');
  const [surface, setSurface] = useState<SurfaceType>('flat');

  // 3D generation state
  const [genFile, setGenFile] = useState<File | null>(null);
  const [genPreview, setGenPreview] = useState<string | null>(null);
  const [genStatus, setGenStatus] = useState<GenStatus>('idle');
  const [genProgress, setGenProgress] = useState(0);
  const [genModelUrl, setGenModelUrl] = useState<string | null>(null);
  const [genError, setGenError] = useState('');
  const [savedModels, setSavedModels] = useState<SavedModel[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState('');
  const [genTaskId, setGenTaskId] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // ─── Image upload handlers ─────────

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setImageName(file.name);
    setMode('image');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (mode === 'generate') {
      setGenFile(file);
      setGenPreview(URL.createObjectURL(file));
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setImageName(file.name);
    setMode('image');
  }, [mode]);

  const clearImage = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setImageName('');
  }, [imageUrl]);

  // ─── 3D Generation handlers ─────────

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

  const loadSavedModels = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedModels([]);
      return;
    }
    setSavedLoading(true);
    try {
      // Backfill any GLBs that exist on disk but lack a DB row (e.g. saved
      // before earlier FK fixes). Idempotent and cheap; ignore failures.
      try {
        await api.post('/assets/sync-models');
      } catch {
        // ignore — we'll still render whatever the list endpoint returns
      }
      const res = await api.get('/assets/my-generated-models');
      setSavedModels(res.data?.data || []);
    } catch {
      setSavedModels([]);
    } finally {
      setSavedLoading(false);
    }
  }, [isAuthenticated]);

  const loadSavedModel = useCallback((m: SavedModel) => {
    if (pollRef.current) clearInterval(pollRef.current);
    setGenError('');
    setGenProgress(100);
    setGenStatus('done');
    setGenModelUrl(localUrl(m.url));
  }, []);

  const startGeneration = useCallback(async () => {
    if (!genFile) return;
    if (pollRef.current) clearInterval(pollRef.current);
    setGenStatus('uploading');
    setGenProgress(0);
    setGenError('');

    try {
      const formData = new FormData();
      formData.append('file', genFile);

      const res = await api.post('/assets/generate-3d', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const taskId = res.data.data.task_id;
      setGenTaskId(taskId);
      setGenStatus('generating');
      setGenProgress(5);

      const tick = async () => {
        try {
          const statusRes = await api.get(`/assets/generate-3d/${taskId}`);
          const task = statusRes.data.data;

          setGenProgress(task.progress || 0);

          if (task.status === 'SUCCEEDED') {
            if (pollRef.current) clearInterval(pollRef.current);
            const meshyUrl: string | null = task.model_urls?.glb || null;
            const apiBase = (api.defaults.baseURL || '').replace(/\/$/, '');
            const proxied = meshyUrl
              ? `${apiBase}/assets/proxy-model?url=${encodeURIComponent(meshyUrl)}`
              : null;
            setGenModelUrl(proxied);
            setGenStatus('done');
            setGenProgress(100);

            // Persist locally so the model survives Meshy URL expiry / refresh
            setSaveStatus('saving');
            setSaveError('');
            try {
              const saveRes = await api.post('/assets/save-model', {
                task_id: taskId,
                name: genFile?.name || '',
              });
              const savedUrl: string | undefined = saveRes.data?.data?.url;
              if (savedUrl) setGenModelUrl(localUrl(savedUrl));
              setSaveStatus('saved');
              loadSavedModels();
            } catch (err) {
              setSaveStatus('error');
              setSaveError(err instanceof Error ? err.message : 'Save failed');
            }
          } else if (task.status === 'FAILED' || task.status === 'CANCELED') {
            if (pollRef.current) clearInterval(pollRef.current);
            setGenStatus('error');
            setGenError(task.error || `3D generation ${task.status.toLowerCase()}. Try a different image.`);
          }
        } catch (err) {
          if (pollRef.current) clearInterval(pollRef.current);
          setGenStatus('error');
          setGenError(err instanceof Error ? err.message : 'Failed to check generation status.');
        }
      };

      void tick();
      pollRef.current = setInterval(tick, 3000);
    } catch (err) {
      setGenStatus('error');
      setGenError(err instanceof Error ? err.message : 'Failed to start 3D generation.');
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
    setSaveStatus('idle');
    setSaveError('');
    setGenTaskId(null);
  }, [genPreview]);

  const retrySave = useCallback(async () => {
    if (!genTaskId) return;
    setSaveStatus('saving');
    setSaveError('');
    try {
      const saveRes = await api.post('/assets/save-model', {
        task_id: genTaskId,
        name: genFile?.name || '',
      });
      const savedUrl: string | undefined = saveRes.data?.data?.url;
      if (savedUrl) setGenModelUrl(localUrl(savedUrl));
      setSaveStatus('saved');
      loadSavedModels();
    } catch (err) {
      setSaveStatus('error');
      setSaveError(err instanceof Error ? err.message : 'Save failed');
    }
  }, [genTaskId, genFile, loadSavedModels]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Load saved generated models when the user enters the Generate tab
  useEffect(() => {
    if (mode === 'generate') {
      loadSavedModels();
    }
  }, [mode, loadSavedModels]);

  return (
    <SectionWrapper>
      <div className="max-w-6xl mx-auto py-8 space-y-6">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 p-6 sm:p-8">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-cyan-500/10 via-transparent to-violet-500/10" />
          <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-3">Interactive</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">3D lab</h1>
              <p className="text-white/55 text-sm mt-2 max-w-xl">
                Browse models, map a reference onto surfaces, or generate a GLB from a photo (Meshy).
              </p>
            </div>
            <Link
              to="/studio"
              className="shrink-0 font-mono text-xs uppercase tracking-wider text-white/80 bg-white/10 hover:bg-white/15 px-4 py-2.5 rounded-lg transition-colors"
            >
              ← AI studio
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['models', 'image', 'generate'] as TabMode[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setMode(tab)}
              className={`px-4 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider transition-all duration-300 ${
                mode === tab
                  ? 'border-white bg-white text-black'
                  : 'border-white/10 text-white/45 hover:border-white/25 hover:text-white'
              }`}
            >
              {tab === 'models' ? 'Models' : tab === 'image' ? 'Image' : 'Generate'}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
        <div
          className="rounded-xl border border-white/10 bg-white/4 relative overflow-hidden h-[300px] sm:h-[400px] lg:h-[520px] flex-1"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          {/* Floating Info */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <div className="bg-black/60 backdrop-blur-sm border border-white/[0.08] rounded-lg px-4 py-2">
              {mode === 'models' ? (
                <>
                  <p className="font-display font-bold text-sm">{selectedModel.name}</p>
                  <p className="font-mono text-[10px] text-white/50">{selectedModel.polyCount} polys</p>
                </>
              ) : mode === 'image' && imageUrl ? (
                <>
                  <p className="font-display font-bold text-sm">{imageName}</p>
                  <p className="font-mono text-[10px] text-white/50">{surface} projection</p>
                </>
              ) : mode === 'generate' && genStatus === 'done' ? (
                <>
                  <p className="font-display font-bold text-sm">Generated Model</p>
                  <p className="font-mono text-[10px] text-white/50">AI-generated 3D</p>
                </>
              ) : (
                <p className="font-display font-bold text-sm text-white/50">
                  {mode === 'generate' ? 'Upload image to generate' : 'No image loaded'}
                </p>
              )}
            </div>
          </div>

          {/* Controls Hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <div className="bg-black/40 backdrop-blur-sm border border-white/[0.06] rounded-full px-4 py-1.5">
              <p className="font-mono text-[10px] text-white/40">Drag to rotate · Scroll to zoom</p>
            </div>
          </div>

          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <Spinner size="lg" />
            </div>
          )}

          {/* Upload Prompt - image mode */}
          {mode === 'image' && !imageUrl && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <label className="cursor-pointer group">
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <div className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-white/[0.12] group-hover:border-white/30 transition-colors">
                  <svg className="w-12 h-12 text-white/30 group-hover:text-white/50 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
                  </svg>
                  <p className="font-display font-bold text-white/60 group-hover:text-white/80 transition-colors">Drop image or click to upload</p>
                  <p className="font-mono text-[10px] text-white/30">JPEG, PNG, WebP · Max 10MB</p>
                </div>
              </label>
            </div>
          )}

          {/* Generate mode - upload prompt or progress overlay */}
          {mode === 'generate' && genStatus === 'idle' && !genFile && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <label className="cursor-pointer group">
                <input type="file" accept="image/*" onChange={handleGenFileSelect} className="hidden" />
                <div className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-white/[0.12] group-hover:border-white/30 transition-colors">
                  <svg className="w-12 h-12 text-white/30 group-hover:text-white/50 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                    <path d="M12 22V12M3.3 7L12 12l8.7-5" />
                  </svg>
                  <p className="font-display font-bold text-white/60 group-hover:text-white/80 transition-colors">Upload image to generate 3D model</p>
                  <p className="font-mono text-[10px] text-white/30">Powered by Meshy AI · Takes 1-3 min</p>
                </div>
              </label>
            </div>
          )}

          {/* Generate mode - generating overlay */}
          {mode === 'generate' && (genStatus === 'uploading' || genStatus === 'generating') && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm">
              <div className="text-center p-6 max-w-xs">
                <Spinner size="lg" />
                <p className="font-display font-bold mt-4">
                  {genStatus === 'uploading' ? 'Uploading...' : 'Generating 3D Model...'}
                </p>
                <p className="font-mono text-[10px] text-white/50 mt-1">
                  {genStatus === 'generating' ? `${genProgress}% complete` : 'Sending to Meshy AI'}
                </p>
                <div className="mt-3">
                  <ProgressBar value={genProgress} />
                </div>
              </div>
            </div>
          )}

          {/* Generate mode - preview image before generation */}
          {mode === 'generate' && genFile && genStatus === 'idle' && genPreview && (
            <div className="absolute inset-0 z-15 flex items-center justify-center">
              <img src={genPreview} alt="Preview" className="max-h-full max-w-full object-contain opacity-40" />
            </div>
          )}

          {/* Generate mode - error */}
          {mode === 'generate' && genStatus === 'error' && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <div className="text-center p-6">
                <p className="font-display font-bold text-red-400">{genError}</p>
                <Button variant="outline" size="sm" onClick={resetGeneration} className="mt-3">
                  Try Again
                </Button>
              </div>
            </div>
          )}

          <Canvas
            camera={{ position: [3, 2, 5], fov: 50 }}
            dpr={[1, 2]}
            gl={{ powerPreference: 'high-performance', antialias: true }}
            onCreated={() => setIsLoading(false)}
          >
            <Suspense fallback={<LoadingFallback />}>
              {mode === 'models' ? (
                <Stage key={selectedModel.id} environment="city" intensity={0.6}>
                  <GLTFModel url={selectedModel.file} color={color} />
                </Stage>
              ) : mode === 'image' && imageUrl ? (
                <>
                  <ambientLight intensity={0.8} />
                  <directionalLight position={[5, 5, 5]} intensity={0.6} />
                  <ImageSurface imageUrl={imageUrl} surface={surface} />
                </>
              ) : mode === 'generate' && genStatus === 'done' && genModelUrl ? (
                <Stage environment="city" intensity={0.6}>
                  <RemoteGLTFModel url={genModelUrl} />
                </Stage>
              ) : null}
            </Suspense>
            <OrbitControls autoRotate={mode === 'models' || (mode === 'generate' && genStatus === 'done')} autoRotateSpeed={1} enableZoom enablePan={false} />
          </Canvas>
        </div>

        {/* ─── Right Side Panel ─── */}
        <div className="lg:w-64 shrink-0 rounded-xl border border-white/10 bg-white/4 p-4 flex flex-col gap-5">
          {mode === 'models' && (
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
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-all duration-200 cursor-pointer ${
                        color === c ? 'border-white scale-110' : 'border-white/[0.06] hover:border-white/30'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded-full border border-white/[0.06] cursor-pointer bg-transparent" />
                  <span className="font-mono text-[10px] text-white/30">Custom</span>
                </div>
              </div>
            </>
          )}

          {mode === 'image' && (
            <>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Image</p>
                <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-display font-medium tracking-wide transition-all duration-200 bg-transparent text-white border border-white hover:bg-white hover:text-black rounded-lg">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  {imageUrl ? 'Change Image' : 'Upload Image'}
                </label>
                {imageUrl && (
                  <Button variant="ghost" size="sm" onClick={clearImage} className="w-full mt-2">Clear</Button>
                )}
              </div>
              {imageUrl && (
                <>
                  <div className="h-px bg-white/[0.06]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Surface</p>
                    <div className="flex flex-col gap-2">
                      {SURFACES.map((s) => (
                        <button
                          key={s.value}
                          onClick={() => setSurface(s.value)}
                          className={`px-4 py-2.5 rounded-lg border text-sm font-display font-bold text-left transition-all duration-300 ${
                            surface === s.value
                              ? 'border-white bg-white/[0.06] text-white'
                              : 'border-white/[0.06] text-white/50 hover:border-white/[0.12] hover:text-white'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {mode === 'generate' && (
            <>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Source Image</p>
                <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-display font-medium tracking-wide transition-all duration-200 bg-transparent text-white border border-white hover:bg-white hover:text-black rounded-lg">
                  <input type="file" accept="image/*" onChange={handleGenFileSelect} className="hidden" />
                  {genFile ? 'Change Image' : 'Select Image'}
                </label>
              </div>

              {genFile && (
                <>
                  <div className="h-px bg-white/[0.06]" />
                  <div className="flex items-center gap-3">
                    {genPreview && (
                      <img src={genPreview} alt="Source" className="w-14 h-14 rounded object-cover border border-white/[0.08]" />
                    )}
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

                  {genStatus === 'idle' && (
                    isAuthenticated ? (
                      <Button variant="solid" size="sm" onClick={startGeneration} className="w-full">
                        Generate 3D
                      </Button>
                    ) : (
                      <p className="font-mono text-[10px] text-white/45 text-center leading-relaxed">
                        <Link to="/login" className="text-white/80 underline-offset-2 hover:underline">Sign in</Link>
                        {' '}to generate.
                      </p>
                    )
                  )}
                  {(genStatus === 'generating' || genStatus === 'uploading') && (
                    <ProgressBar value={genProgress} />
                  )}
                  {(genStatus === 'done' || genStatus === 'error') && (
                    <Button variant="ghost" size="sm" onClick={resetGeneration} className="w-full">Reset</Button>
                  )}

                  {genStatus === 'done' && saveStatus !== 'idle' && (
                    <div className="flex flex-col gap-2">
                      <div
                        className={`font-mono text-[10px] flex items-center gap-2 ${
                          saveStatus === 'saved' ? 'text-emerald-400/80'
                          : saveStatus === 'error' ? 'text-red-400/90'
                          : 'text-white/45'
                        }`}
                      >
                        {saveStatus === 'saving' && <><Spinner size="sm" /> Saving to library…</>}
                        {saveStatus === 'saved' && <>✓ Saved to your library</>}
                        {saveStatus === 'error' && <>✕ {saveError || 'Save failed'}</>}
                      </div>
                      {saveStatus === 'error' && genTaskId && (
                        <Button variant="outline" size="sm" onClick={retrySave} className="w-full">
                          Retry save
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="h-px bg-white/[0.06]" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">Saved models</p>
                  <button
                    type="button"
                    onClick={loadSavedModels}
                    className="font-mono text-[10px] uppercase tracking-wider text-white/30 hover:text-white/60 transition-colors"
                    aria-label="Refresh saved models"
                  >
                    {savedLoading ? '…' : '↻'}
                  </button>
                </div>
                {!isAuthenticated ? (
                  <p className="font-mono text-[10px] text-white/40 leading-relaxed">
                    <Link to="/login" className="text-white/80 underline-offset-2 hover:underline">Sign in</Link>
                    {' '}to view and save your generated models.
                  </p>
                ) : savedModels.length === 0 ? (
                  <p className="font-mono text-[10px] text-white/30">
                    {savedLoading ? 'Loading…' : 'None yet. Generated models save here automatically.'}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                    {savedModels.map((m) => {
                      const active = genModelUrl === localUrl(m.url);
                      return (
                        <button
                          key={m._id}
                          type="button"
                          onClick={() => loadSavedModel(m)}
                          className={`px-3 py-2 rounded-lg border text-left text-xs transition-all duration-200 ${
                            active
                              ? 'border-white bg-white/[0.06] text-white'
                              : 'border-white/[0.06] text-white/55 hover:border-white/[0.12] hover:bg-white/[0.04] hover:text-white'
                          }`}
                        >
                          <p className="font-display font-bold truncate">{m.display_name}</p>
                          <p className="font-mono text-[10px] text-white/35 mt-0.5">
                            {new Date(m.created_at).toLocaleString()}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
