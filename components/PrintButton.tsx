'use client';
export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn-or mt-6">Imprimer / Enregistrer en PDF</button>;
}
