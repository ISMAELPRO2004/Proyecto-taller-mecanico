/**
 * Reduce una foto antes de subirla. El API acepta hasta 5 MB y una foto de celular
 * suele pesar más. Si algo falla, devuelve el archivo original (el API decidirá).
 */
const UMBRAL_BYTES = 1.5 * 1024 * 1024;
const LADO_MAXIMO = 1920;
const CALIDAD = 0.85;

export async function comprimirImagen(file) {
  if (!file || !file.type?.startsWith('image/') || file.size <= UMBRAL_BYTES) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const ancho = Math.round(bitmap.width * escala);
    const alto = Math.round(bitmap.height * escala);

    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, ancho, alto);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', CALIDAD));
    if (!blob || blob.size >= file.size) return file;

    const nombre = (file.name || 'foto').replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], nombre, { type: 'image/jpeg', lastModified: Date.now() });
  } catch {
    return file;
  }
}
