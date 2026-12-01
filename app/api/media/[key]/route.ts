import { menuPhotos } from '#saji-platform';

const contentTypes = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(key)) return new Response('Not found', { status: 404 });
  const file = await menuPhotos()?.get(key);
  if (!file) return new Response('Not found', { status: 404 });

  const extension = key.slice(key.lastIndexOf('.') + 1) as keyof typeof contentTypes;
  return new Response(file, { headers: {
    'Content-Type': contentTypes[extension],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  } });
}
