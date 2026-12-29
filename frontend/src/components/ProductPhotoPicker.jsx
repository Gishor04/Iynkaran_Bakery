import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Upload, X, RefreshCw, Image as ImageIcon } from 'lucide-react';

const MAX_IMAGE_SIZE = 720;
const JPEG_QUALITY = 0.82;

function canvasToDataUrl(width, height, drawFn) {
  const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(width, height));
  const outW = Math.max(1, Math.round(width * scale));
  const outH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(drawFn(), 0, 0, outW, outH);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

function readImageFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, WEBP).'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const dataUrl = canvasToDataUrl(img.naturalWidth, img.naturalHeight, () => img);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image.'));
    };
    img.src = objectUrl;
  });
}

export default function ProductPhotoPicker({ value, onChange, presets = [] }) {
  const fileInputRef = useRef(null);
  const mobileCamInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [photoError, setPhotoError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('environment');

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode) => {
      setCameraError('');
      stopCameraStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera is not supported here. Use "Take with Phone/File" below.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        if (err?.name === 'NotAllowedError') {
          setCameraError('Camera permission denied. Allow camera access or upload a photo file.');
        } else {
          setCameraError('Could not open camera. Check webcam connection or upload a photo file.');
        }
      }
    },
    [stopCameraStream]
  );

  useEffect(() => {
    if (cameraOpen) {
      startCamera(facingMode);
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [cameraOpen, facingMode, startCamera, stopCameraStream]);

  const handleCloseCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError('');
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera is still loading. Please try again.');
      return;
    }
    try {
      const dataUrl = canvasToDataUrl(video.videoWidth, video.videoHeight, () => video);
      onChange(dataUrl);
      setPhotoError('');
      handleCloseCamera();
    } catch {
      setCameraError('Could not capture photo from camera.');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    setProcessing(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setPhotoError(err.message || 'Could not process photo.');
    } finally {
      setProcessing(false);
    }
  };

  const previewSrc = value || '/images/products/buns.jpg';
  const isDataUrl = typeof value === 'string' && value.startsWith('data:image/');

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
        Product Photo
      </label>

      <div
        style={{
          display: 'flex',
          gap: '14px',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          padding: '12px',
          borderRadius: '12px',
          backgroundColor: 'var(--linen-light)',
          border: '1px solid var(--border)',
        }}
      >
        {/* Preview Thumbnail */}
        <div
          style={{
            width: '108px',
            height: '88px',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid var(--border)',
            backgroundColor: '#FFFFFF',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={previewSrc}
            alt="Product preview"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>

        {/* Upload / Camera / Preset Controls */}
        <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <input
              ref={mobileCamInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <button
              type="button"
              className="btn-secondary"
              disabled={processing}
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              {processing ? 'Processing...' : 'Upload Photo'}
            </button>

            <button
              type="button"
              className="btn-burgundy"
              disabled={processing}
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
              onClick={() => setCameraOpen(true)}
            >
              <Camera size={15} />
              Take Photo (Camera)
            </button>

            {isDataUrl && (
              <span className="badge badge-success" style={{ fontSize: '0.73rem' }}>
                <ImageIcon size={12} /> Custom photo ready
              </span>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '8px',
            }}
          >
            <select
              className="input-field"
              style={{ padding: '7px 10px', fontSize: '0.84rem' }}
              value={presets.some((p) => p.path === value) ? value : ''}
              onChange={(e) => e.target.value && onChange(e.target.value)}
            >
              <option value="">Or pick preset photo...</option>
              {presets.map((p) => (
                <option key={`${p.label}-${p.path}`} value={p.path}>
                  {p.label}
                </option>
              ))}
            </select>

            <input
              className="input-field"
              style={{ padding: '7px 10px', fontSize: '0.84rem' }}
              value={isDataUrl ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={isDataUrl ? 'Custom photo selected (paste URL to replace)' : 'Or paste image URL / path'}
            />
          </div>

          {photoError && (
            <div style={{ fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 600 }}>
              {photoError}
            </div>
          )}
        </div>
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(9, 21, 46, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 140,
            padding: '16px',
          }}
          onClick={handleCloseCamera}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '500px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: 'var(--linen-light)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--burgundy)' }}>
                <Camera size={18} />
                <span>Take Product Photo</span>
              </div>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '5px 8px' }}
                onClick={handleCloseCamera}
                aria-label="Close camera"
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#09152E',
                position: 'relative',
                aspectRatio: '4 / 3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: cameraError ? 'none' : 'block',
                }}
              />
              {cameraError && (
                <div
                  style={{
                    color: '#FFFFFF',
                    padding: '20px',
                    textAlign: 'center',
                    fontSize: '0.88rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div>{cameraError}</div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      handleCloseCamera();
                      mobileCamInputRef.current?.click();
                    }}
                  >
                    <Upload size={15} />
                    Take with Phone / Choose File
                  </button>
                </div>
              )}
            </div>

            <div
              style={{
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
              >
                <RefreshCw size={15} />
                Switch Camera
              </button>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-ghost" onClick={handleCloseCamera}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={Boolean(cameraError)}
                  onClick={handleCapturePhoto}
                >
                  <Camera size={15} />
                  Capture Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
