import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  return NextResponse.json(await prisma.category.findMany({ include: { _count: { select: { products: true } } } }));
}
export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const b = await req.json();
  const c = await prisma.category.create({ data: { name: b.name, slug: b.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), image: b.image } });
  return NextResponse.json(c);
}
// Modification d'une catégorie : nom et/ou photo.
export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const b = await req.json();
  if (!b.id) return NextResponse.json({ error: 'Catégorie introuvable.' }, { status: 400 });
  const data: { name?: string; image?: string | null } = {};
  if (b.name) data.name = b.name;
  if (b.image !== undefined) data.image = b.image || null;
  try {
    const c = await prisma.category.update({ where: { id: b.id }, data });
    return NextResponse.json(c);
  } catch {
    return NextResponse.json({ error: "Ce nom existe déjà." }, { status: 400 });
  }
}
export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { id } = await req.json();
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count) return NextResponse.json({ error: `Supprimez d'abord les ${count} produits de cette catégorie.` }, { status: 400 });
  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
