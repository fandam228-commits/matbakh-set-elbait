// WhatsApp button stays hidden until NEXT_PUBLIC_WHATSAPP_NUMBER is set in Vercel (international format, digits only).
import { MessageCircle } from "lucide-react";

export function WhatsAppLink({ className = "" }: { className?: string }) {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ||
        "inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-[#25D366] text-white font-display font-bold text-sm hover:brightness-95 transition"
      }
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span>كلمينا على واتساب</span>
    </a>
  );
}
