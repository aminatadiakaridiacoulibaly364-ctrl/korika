// Liste la photothèque (admin uniquement) : les photos uploadées, la plus récente d'abord.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const medias = await prisma.media.findMany({ orderBy: { createdAt: 'desc' }, take: 200, select: { id: true } });
  return NextResponse.json(medias.map((m) => ({ id: m.id, url: `/api/media/${m.id}` })));
}
