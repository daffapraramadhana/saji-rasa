import { menuPhotos } from '#saji-platform';
import { safe, json, admin, HttpError } from '@/lib/server';

function photoFormat(bytes: Uint8Array) {
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return ['png', 'image/png'];
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ['jpg', 'image/jpeg'];
  const decoder = new TextDecoder();
  if (decoder.decode(bytes.slice(0, 4)) === 'RIFF' && decoder.decode(bytes.slice(8, 12)) === 'WEBP') return ['webp', 'image/webp'];
  throw new HttpError(400, 'Gunakan foto JPG, PNG, atau WebP.');
}

export async function POST(request: Request) {
  return safe(async () => {
    await admin(request);
    const storage = menuPhotos();
    if (!storage) throw new HttpError(503, 'Penyimpanan foto belum tersedia.');
    if (Number(request.headers.get('content-length')) > 5300000) throw new HttpError(413, 'Ukuran foto maksimal 5 MB.');
    const file = (await request.formData()).get('file');
    if (!file || typeof file === 'string') throw new HttpError(400, 'Pilih foto terlebih dahulu.');
    if (file.size > 5000000) throw new HttpError(413, 'Ukuran foto maksimal 5 MB.');

    const buffer = await file.arrayBuffer();
    const [extension, contentType] = photoFormat(new Uint8Array(buffer));
    const key = `${crypto.randomUUID()}.${extension}`;
    await storage.put(key, buffer, contentType);
    return json({ url: `/api/media/${key}` }, 201);
  });
}
