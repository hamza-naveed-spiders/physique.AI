import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Camera,
  Upload,
  Trash2,
  RefreshCw,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
  Info,
} from 'lucide-react';

const POSES = [
  {
    key: 'front_double_biceps',
    name: '1. Front Double Biceps',
    muscles: 'Biceps, Front/Side Delts, Chest, Upper Abs, Quads',
    stance: 'Stand facing the camera with feet slightly wider than shoulder width and toes angled slightly out.',
    arms: 'Raise both arms to shoulder height, bend elbows at 90°, clench fists and flex biceps toward your ears.',
    legs: 'Slightly bend one knee forward or plant both feet firmly to engage quadriceps.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M36 32 L64 32 L58 65 L42 65 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
        <path d="M36 35 L20 35 L18 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M64 35 L80 35 L82 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 65 L38 110 M56 65 L62 110" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'back_double_biceps',
    name: '2. Back Double Biceps',
    muscles: 'Lats, Traps, Rhomboids, Rear Delts, Biceps, Hamstrings, Calves',
    stance: 'Face away from the camera, keep your torso tall and slightly lean back toward the lens.',
    arms: 'Raise arms to shoulder height with elbows bent 90° and fists clenched; pull shoulder blades back slightly.',
    legs: 'Step one foot slightly back on the ball of your foot to flex the calf and hamstring.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.5" />
        <path d="M34 32 L66 32 L56 66 L44 66 Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
        <path d="M34 35 L18 35 L16 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M66 35 L82 35 L84 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M45 66 L39 110 M55 66 L64 106" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'side_chest',
    name: '3. Side Chest Pose',
    muscles: 'Chest Thickness, Front Delt, Biceps, Side Leg',
    stance: 'Stand sideways to the camera; turn your upper torso slightly toward the lens so chest is visible.',
    arms: 'Bend the front arm 90° across your abdomen and press it against your chest; grip the wrist with the far hand.',
    legs: 'Bend the near knee and press it into the far leg while pushing up onto your front toes.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="48" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M40 32 C58 32 62 46 56 66 L40 66 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
        <path d="M46 36 L44 52 L60 52" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 66 L42 110 M52 66 L58 90 L52 110" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'side_triceps',
    name: '4. Side Triceps Pose',
    muscles: 'Triceps (Lateral & Long Head), Shoulders, Side Chest, Legs',
    stance: 'Stand sideways to the camera with your dominant arm facing the lens.',
    arms: 'Extend your near arm straight down behind your hip and clasp your fingers with your other hand behind your back.',
    legs: 'Place the near foot slightly forward, pressing your calves and hamstrings together.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M40 32 L58 32 L55 66 L42 66 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
        <path d="M44 36 L38 64 L52 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 66 L40 110 M52 66 L58 110" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'front_relaxed',
    name: '5. Front Relaxed Pose',
    muscles: 'Overall Symmetry, Chest, Shoulders, Waist, Arms, Quads',
    stance: 'Stand tall facing the camera with feet shoulder-width apart and posture upright.',
    arms: 'Hold arms slightly away from your torso with hands relaxed by your sides so lats and delts are visible.',
    legs: 'Keep knees straight (not locked), lightly engaging quads and keeping abs braced.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M35 32 L65 32 L57 66 L43 66 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
        <path d="M35 34 L25 66 M65 34 L75 66" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M45 66 L41 110 M55 66 L59 110" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'back_relaxed',
    name: '6. Back Relaxed Pose',
    muscles: 'Lat Width, Traps, Rear Delts, Lower Back, Calves',
    stance: 'Face directly away from the camera with feet hip-to-shoulder width apart.',
    arms: 'Let arms hang naturally just outside your torso, spreading your lats lightly without shrugging.',
    legs: 'Stand evenly on both feet with calves slightly flexed.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.5" />
        <path d="M33 32 L67 32 L56 66 L44 66 Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
        <path d="M33 34 L24 66 M67 34 L76 66" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M45 66 L42 110 M55 66 L58 110" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'front_thigh',
    name: '7. Front Thigh (Abs & Thighs)',
    muscles: 'Quadriceps, Hip Flexors, Abdominals, Calves',
    stance: 'Face the camera in good overhead lighting so leg and abdominal definition are clear.',
    arms: 'Place hands behind your head (elbows out) or on your hips to reveal your midsection and chest.',
    legs: 'Step one foot slightly forward, flex your quads firmly, and exhale lightly to show abdominal tone.',
    silhouette: (
      <svg viewBox="0 0 100 120" className="w-16 h-20 text-red-500/80">
        <circle cx="50" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M38 32 L62 32 L56 66 L44 66 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
        <path d="M38 34 L24 22 L42 16 M62 34 L76 22 L58 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M45 66 L39 110 M55 66 L63 110" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

const BodyScanPage = () => {
  const navigate = useNavigate();
  const [uploadedMap, setUploadedMap] = useState({});
  const [uploadingPose, setUploadingPose] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [loadingPending, setLoadingPending] = useState(true);

  useEffect(() => {
    fetchPendingScan();
  }, []);

  const fetchPendingScan = async () => {
    try {
      const res = await api.get('/body-scan/pending');
      const images = res.data?.images || [];
      const map = {};
      images.forEach((img) => {
        map[img.pose_type] = img;
      });
      setUploadedMap(map);
    } catch {
      // No pending scan yet
    } finally {
      setLoadingPending(false);
    }
  };

  const handleFileUpload = async (poseKey, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, WebP)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be smaller than 10MB');
      return;
    }

    const formData = new FormData();
    formData.append('pose_type', poseKey);
    formData.append('file', file);

    setUploadingPose(poseKey);
    try {
      const res = await api.post('/body-scan/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedMap((prev) => ({
        ...prev,
        [poseKey]: res.data.image,
      }));
      toast.success('Pose photo uploaded!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    } finally {
      setUploadingPose(null);
    }
  };

  const handleDeleteImage = async (poseKey, imageId) => {
    try {
      await api.delete(`/body-scan/image/${imageId}`);
      setUploadedMap((prev) => {
        const next = { ...prev };
        delete next[poseKey];
        return next;
      });
      toast.success('Photo removed');
    } catch {
      toast.error('Failed to remove photo');
    }
  };

  const handleStartScan = async () => {
    const count = Object.keys(uploadedMap).length;
    if (count < 1) {
      toast.error('Please upload at least 1 pose image (4–7 recommended for best accuracy)');
      return;
    }

    setScanning(true);
    try {
      const res = await api.post('/body-scan/start');
      toast.success(
        res.data.is_demo_mode
          ? 'Scan complete (Demo Mode - configure Gemini API key for live Vision AI)'
          : 'AI Body Scan completed!'
      );
      navigate('/analysis', { state: { scanId: res.data.id } });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'AI Body Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const uploadedCount = Object.keys(uploadedMap).length;
  const progressPct = Math.round((uploadedCount / POSES.length) * 100);

  return (
    <div className="space-y-6">
      {/* Scanning Fullscreen Modal */}
      {scanning && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-red-500/40 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
            <div className="relative w-24 h-24 mx-auto mb-5 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-red-600/30 animate-ping" />
              <div className="w-20 h-20 rounded-full bg-red-600/20 border border-red-500 flex items-center justify-center">
                <ScanLine className="w-10 h-10 text-red-500 animate-pulse" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Analyzing Your Physique...</h2>
            <p className="text-sm text-gray-400">
              Examining all {uploadedCount} uploaded poses for visual muscle development, symmetry,
              and training priorities.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
            <Camera className="w-4 h-4" />
            7-Pose Bodybuilding Scan
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">AI Body Scan</h1>
          <p className="text-sm text-gray-400 mt-1">
            Upload up to 7 standard poses in consistent lighting for an honest visual muscle
            assessment.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-3 min-w-[200px]">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-gray-400">Poses Uploaded</span>
              <span className="text-white font-bold">
                {uploadedCount} / {POSES.length}
              </span>
            </div>
            <div className="h-2 bg-[#262626] rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            onClick={handleStartScan}
            disabled={uploadedCount === 0 || scanning}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all ${
              uploadedCount >= 4
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 animate-pulse'
                : uploadedCount > 0
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#262626] text-gray-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Start AI Body Scan
          </button>
        </div>
      </div>

      {/* Guidelines Notice */}
      <div className="bg-red-600/5 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-gray-300">
        <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">For best visual accuracy:</span> Stand 6–8 feet
          from the camera under even overhead lighting. Upload all 7 poses (or at least 4) so the
          model can compare front, side, back, and lower-body development. Visual photos cannot
          directly measure muscle strength or body fat percentage.
        </div>
      </div>

      {/* Pose Grid */}
      {loadingPending ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 bg-[#171717] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {POSES.map((pose) => {
            const uploaded = uploadedMap[pose.key];
            const isUploading = uploadingPose === pose.key;
            const imgUrl = uploaded ? `/${uploaded.image_path.replace(/^\/+/, '')}` : null;

            return (
              <div
                key={pose.key}
                className={`bg-[#171717] border rounded-2xl overflow-hidden flex flex-col transition-all ${
                  uploaded ? 'border-green-500/40' : 'border-[#262626] hover:border-red-500/30'
                }`}
              >
                {/* Card Header */}
                <div className="p-4 border-b border-[#262626] flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{pose.name}</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">{pose.muscles}</p>
                  </div>
                  {uploaded ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-400 bg-green-500/10 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 bg-[#262626] px-2.5 py-1 rounded-full">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Pending
                    </span>
                  )}
                </div>

                {/* Preview or Reference Guide */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  {uploaded ? (
                    <div className="relative rounded-xl overflow-hidden bg-[#0A0A0A] border border-[#262626] h-56 flex items-center justify-center">
                      <img
                        src={imgUrl}
                        alt={pose.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="bg-[#0A0A0A] border border-dashed border-[#333333] rounded-xl p-4 flex items-center gap-4">
                      <div className="bg-[#171717] border border-[#262626] rounded-xl p-2 flex-shrink-0">
                        {pose.silhouette}
                      </div>
                      <div className="text-xs space-y-1.5 text-gray-400">
                        <p>
                          <span className="text-white font-medium">Stance:</span> {pose.stance}
                        </p>
                        <p>
                          <span className="text-white font-medium">Arms:</span> {pose.arms}
                        </p>
                        <p>
                          <span className="text-white font-medium">Legs:</span> {pose.legs}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(pose.key, file);
                          e.target.value = '';
                        }}
                      />
                      <div
                        className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold transition-all ${
                          uploaded
                            ? 'bg-[#262626] hover:bg-[#333333] text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white'
                        }`}
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Uploading...
                          </>
                        ) : uploaded ? (
                          <>
                            <RefreshCw className="w-4 h-4" />
                            Retake / Replace
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            Upload Pose Photo
                          </>
                        )}
                      </div>
                    </label>

                    {uploaded && (
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(pose.key, uploaded.id)}
                        className="p-2.5 bg-[#262626] hover:bg-red-600/20 hover:text-red-500 text-gray-400 rounded-lg transition-colors"
                        title="Delete image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BodyScanPage;
