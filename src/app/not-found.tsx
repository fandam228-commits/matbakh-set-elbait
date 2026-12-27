import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-saffron-soft text-clay flex items-center justify-center">
        <UtensilsCrossed className="w-8 h-8" />
      </div>
      <h1 className="font-display font-black text-3xl text-espresso">
        الصفحة دي مش موجودة يا ست الكل
      </h1>
      <p className="text-base text-cocoa leading-relaxed">
        ممكن يكون الرابط اتغيّر أو الوصفة لسه بنجهزها. ارجعي للصفحة الرئيسية أو دوري
        على أي وصفة تانية نفسك فيها.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 h-12 rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors"
        >
          ارجعي للرئيسية
        </Link>
        <Link
          href="/search"
          className="inline-flex items-center justify-center px-6 h-12 rounded-xl bg-cream-card border border-beige text-espresso font-display font-bold text-sm hover:border-clay hover:text-clay transition-colors"
        >
          دوري على وصفة
        </Link>
      </div>
    </div>
  );
}