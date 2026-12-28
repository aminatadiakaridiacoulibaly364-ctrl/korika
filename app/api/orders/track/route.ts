// Suivi public : retrouve une commande par son numéro (référence), sans connexion.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get('reference')?.trim();
  if (!reference) return NextResponse.json({ error: 'Numéro de commande manquant.' }, { status: 400 });
  const order = await prisma.order.findUnique({ where: { reference }, include: { items: true } });
  if (!order) return NextResponse.json({ error: 'Aucune commande ne correspond à ce numéro.' }, { status: 404 });
  return NextResponse.json({
    reference: order.reference, status: order.status, createdAt: order.createdAt,
    deliveryMode: order.deliveryMode, total: order.total,
    items: order.items.map(i => ({ name: i.name, size: i.size, color: i.color, quantity: i.quantity, unitPrice: i.unitPrice }))
  });
}
