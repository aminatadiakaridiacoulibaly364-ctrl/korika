// Admin : renvoyer la facture d'une commande par e-mail.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { envoyerFacture } from '@/lib/mail';

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { id, email } = await req.json();
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
  const settings = await prisma.settings.findUnique({ where: { id: 'main' } });
  const dest = email || (order as any).email;
  if (!dest) return NextResponse.json({ error: "Le client n'a pas laissé d'adresse e-mail : entrez-la pour l'envoi." }, { status: 400 });
  try {
    const ok = await envoyerFacture(order, settings, dest);
    if (!ok) return NextResponse.json({ error: "L'envoi d'e-mails n'est pas encore configuré sur le site." }, { status: 501 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "L'envoi a échoué (vérifiez la configuration e-mail)." }, { status: 502 });
  }
}
