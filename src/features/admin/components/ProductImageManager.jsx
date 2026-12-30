import { useRef, useState } from 'react';
import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  deleteProductImage,
  setPrimaryProductImage,
  uploadProductImage,
} from '@/features/admin/catalogService';
import { validateImageFile } from '@/features/admin/catalogUtils';

export function ProductImageManager({ product, onImagesChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [busyImageId, setBusyImageId] = useState('');
  const [error, setError] = useState('');

  const images = product?.images ?? [];

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !product?.id) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setUploading(true);
    try {
      await uploadProductImage(product.id, file, {
        altText: product.name,
        isPrimary: images.length === 0,
      });
      await onImagesChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (imageId) => {
    setError('');
    setBusyImageId(imageId);
    try {
      await setPrimaryProductImage(product.id, imageId);
      await onImagesChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to set primary image.');
    } finally {
      setBusyImageId('');
    }
  };

  const handleDelete = async (image) => {
    setError('');
    setBusyImageId(image.id);
    try {
      await deleteProductImage(image);
      await onImagesChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete image.');
    } finally {
      setBusyImageId('');
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Product Images</h3>
          <p className="text-xs text-slate-500">JPEG, PNG, or WebP up to 5 MB each.</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelected}
          className="hidden"
          aria-label="Upload product image"
        />
        <Button
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          {uploading ? 'Uploading...' : 'Upload Image'}
        </Button>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {images.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-xs text-slate-500">
          No images uploaded yet. Upload your first photo to display it in the store.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image) => (
            <div
              key={image.id}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <img
                src={image.public_url}
                alt={image.alt_text || product.name}
                className="aspect-square w-full object-cover"
              />
              {image.is_primary ? (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  Primary
                </span>
              ) : null}
              <div className="flex items-center justify-between gap-1 border-t border-slate-100 p-1.5">
                <button
                  type="button"
                  disabled={image.is_primary || busyImageId === image.id}
                  onClick={() => handleSetPrimary(image.id)}
                  className="rounded px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:text-slate-400"
                >
                  {image.is_primary ? 'Main' : 'Set Main'}
                </button>
                <button
                  type="button"
                  disabled={busyImageId === image.id}
                  onClick={() => handleDelete(image)}
                  aria-label="Delete image"
                  className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
