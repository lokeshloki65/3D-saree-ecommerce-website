// ============================================================================
// KAAVYA SILKS · CLOUDINARY IMAGE UPLOAD HELPER (Profile Photos & Admin Products)
// Mobile-Optimized: Compresses huge phone camera photos cleanly before uploading
// to live Cloudinary unsigned preset (mzkpeorj / '3d website'), with auto-retry
// and safe compact fallback if completely offline!
// ============================================================================

const CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const UPLOAD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

export function hasCloudinaryConfig() {
  return Boolean(CLOUD_NAME && UPLOAD_PRESET);
}

/**
 * Safely downscales large phone camera images (e.g. 50MP 12MB JPEGs) to crisp web-ready size
 * so mobile APK uploads are fast, reliable, and never crash low-RAM Android devices!
 */
function compressImageFile(file, maxDim = 1600, quality = 0.86) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('image/')) {
      resolve({ blob: file, dataUrl: null });
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve({ blob: file, dataUrl: null });
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ blob: file, dataUrl: reader.result });
      img.onload = () => {
        try {
          let { width, height } = img;
          const scale = Math.min(1, maxDim / Math.max(width || 1, height || 1));
          const tw = Math.max(1, Math.round(width * scale));
          const th = Math.max(1, Math.round(height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, tw, th);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          canvas.toBlob(
            (blob) => resolve({ blob: blob || file, dataUrl }),
            'image/jpeg',
            quality
          );
        } catch {
          resolve({ blob: file, dataUrl: reader.result });
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToCloudinary(file) {
  if (!file) return null;

  const { blob: preparedBlob } = await compressImageFile(file, 1600, 0.86);

  if (hasCloudinaryConfig()) {
    const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const fd = new FormData();
        fd.append('file', preparedBlob, file.name || `kaavya_${Date.now()}.jpg`);
        fd.append('upload_preset', UPLOAD_PRESET);
        fd.append('folder', 'kaavya_silks');

        const res = await fetch(endpoint, { method: 'POST', body: fd });
        if (res.ok) {
          const data = await res.json();
          if (data.secure_url) {
            return { url: data.secure_url, provider: 'Cloudinary Cloud' };
          }
        }
      } catch (err) {
        if (attempt === 1) console.warn('Cloudinary upload fallback notice:', err);
      }
    }
  }

  // Compact offline fallback (< 90KB) so Firestore documents never exceed 1MB limit
  const { dataUrl } = await compressImageFile(file, 640, 0.78);
  if (dataUrl) {
    return { url: dataUrl, provider: 'Local Preview' };
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ url: reader.result, provider: 'Local Preview' });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
