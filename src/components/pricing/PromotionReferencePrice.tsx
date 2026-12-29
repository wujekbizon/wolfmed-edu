export default function PromotionReferencePrice({ price }: { price: string }) {
  return (
    <p className="mt-1 text-sm leading-snug text-slate-300">
      Najniższa cena z 30 dni przed obniżką: <span className="font-semibold text-slate-100">{price}</span>
    </p>
  )
}
