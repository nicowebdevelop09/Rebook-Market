import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Gestione foto multi-strategia:
 * 1) Comprime ogni immagine lato client via Canvas (max 850px, JPEG ~40-100 KB).
 * 2) Se VITE_USE_FIREBASE_STORAGE=true (piano Blaze), carica su Firebase Storage e restituisce l'URL.
 * 3) Se VITE_CLOUDINARY_CLOUD_NAME e VITE_CLOUDINARY_UPLOAD_PRESET sono impostati, usa Cloudinary (25 GB gratis).
 * 4) Altrimenti (piano Spark gratuito senza Storage), salva il DataURL compresso direttamente su Firestore.
 */

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
const USE_FIREBASE_STORAGE = import.meta.env.VITE_USE_FIREBASE_STORAGE === 'true';

export const isCloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET
);

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Impossibile leggere il file immagine.'));
      }
    };
    reader.onerror = () => reject(new Error('Errore lettura immagine.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Formato immagine non valido.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Compressione immagine fallita.'));
      },
      'image/jpeg',
      quality
    );
  });
}

export async function compressImageBlob(
  file: File,
  maxDimension = 850,
  maxBytes = 140_000
): Promise<Blob> {
  const img = await loadImageFromFile(file);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D non disponibile.');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let quality = 0.76;
  let blob = await canvasToBlob(canvas, quality);

  while (blob.size > maxBytes && quality > 0.4) {
    quality -= 0.12;
    blob = await canvasToBlob(canvas, quality);
  }

  return blob;
}

export async function processListingImage(
  file: File,
  storageContext?: { userId: string; listingId?: string }
): Promise<string> {
  const compressedBlob = await compressImageBlob(file);

  if (USE_FIREBASE_STORAGE && storageContext?.userId) {
    try {
      const folder = storageContext.listingId || `temp_${Date.now()}`;
      const fileRef = ref(
        storage,
        `listings/${storageContext.userId}/${folder}/${Date.now()}_${file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        )}`
      );
      await uploadBytes(fileRef, compressedBlob, { contentType: 'image/jpeg' });
      return await getDownloadURL(fileRef);
    } catch (err) {
      console.warn('Firebase Storage non disponibile, fallback compresso su Firestore:', err);
    }
  }

  if (isCloudinaryConfigured) {
    const formData = new FormData();
    formData.append('file', compressedBlob, file.name.replace(/\.[^.]+$/, '.jpg'));
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'rebook-market/listings');

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );
    if (res.ok) {
      const json = (await res.json()) as { secure_url?: string };
      if (json.secure_url) return json.secure_url;
    }
  }

  return blobToDataUrl(compressedBlob);
}

export function isFirebaseStorageUrl(url: string): boolean {
  return (
    url.startsWith('gs://') ||
    url.includes('firebasestorage.googleapis.com') ||
    url.includes('.firebasestorage.app')
  );
}

export async function deleteListingImagesFromStorage(urls: string[]): Promise<void> {
  const storageUrls = urls.filter(isFirebaseStorageUrl);
  if (storageUrls.length === 0) return;

  await Promise.allSettled(
    storageUrls.map(async (url) => {
      try {
        const fileRef = ref(storage, url);
        await deleteObject(fileRef);
      } catch (err) {
        console.warn('Impossibile rimuovere immagine da Storage:', err);
      }
    })
  );
}
