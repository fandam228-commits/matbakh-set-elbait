"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Play,
  Pause,
  Instagram,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";
import { parseVideoEmbed, site } from "@/lib/data";

interface VideoEmbedPlayerProps {
  title: string;
  embedUrl: string;
  instagramUrl?: string;
  thumbnail: string;
  thumbnailAlt: string;
  duration: string;
  steps?: string[];
}

export function VideoEmbedPlayer({
  title,
  embedUrl,
  instagramUrl,
  thumbnail,
  thumbnailAlt,
  duration,
  steps = [],
}: VideoEmbedPlayerProps) {
  const parsed = parseVideoEmbed(embedUrl, instagramUrl || site.instagramUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const previewSteps =
    steps.length > 0
      ? steps
      : [
          "حضّري كل المقادير قدامك على الرخامة قبل ما تبدئي.",
          "امشي مع الخطوات بالترتيب وهدّي النار وقت التسوية عشان الطعم يطلع مظبوط.",
          `شوفي الفيديو الكامل على إنستجرام ${site.instagramHandle} وألف هنا وشفا!`,
        ];

  useEffect(() => {
    if (!isPlaying || parsed.kind !== "preview") return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % previewSteps.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPlaying, parsed.kind, previewSteps.length]);

  const isRealIframe = parsed.kind === "youtube" || parsed.kind === "instagram";

  if (parsed.kind === "preview") {
    return (
      <div className="bg-cream-card border border-beige rounded-3xl overflow-hidden shadow-[0_14px_34px_-16px_rgba(59,36,22,0.18)]">
        <div className="relative aspect-video w-full bg-espresso/95 overflow-hidden">
          <Image
            src={thumbnail}
            alt={thumbnailAlt}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover brightness-90"
            loading="lazy"
          />
        </div>
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-cream-card border-t border-beige">
          <p className="font-display font-bold text-base sm:text-lg text-espresso">
            {title}
          </p>
          <a
            href={parsed.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-clay text-white font-display font-bold text-sm hover:bg-clay-dark transition-colors shrink-0"
          >
            <Instagram className="w-4 h-4 shrink-0" />
            <span>تابعينا على إنستجرام</span>
            <span dir="ltr" className="text-xs bg-white/15 px-2 py-0.5 rounded-md">
              {site.instagramHandle}
            </span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream-card border border-beige rounded-3xl overflow-hidden shadow-[0_14px_34px_-16px_rgba(59,36,22,0.18)]">
      <div className="relative aspect-video w-full bg-espresso/95 overflow-hidden">
        {isRealIframe && isPlaying ? (
          <iframe
            src={parsed.iframeSrc}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : parsed.kind === "mp4" && isPlaying ? (
          <video
            src={parsed.src}
            controls
            autoPlay
            playsInline
            poster={thumbnail}
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            <Image
              src={thumbnail}
              alt={thumbnailAlt}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              className={`object-cover transition-transform duration-700 ${
                isPlaying ? "scale-105 brightness-75" : "brightness-90"
              }`}
              loading="lazy"
            />

            {!isPlaying ? (
              <div className="absolute inset-0 flex items-center justify-center bg-espresso/20">
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`شغّلي فيديو ${title}`}
                  className="group w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-clay text-white flex items-center justify-center shadow-[0_12px_30px_rgba(59,36,22,0.45)] hover:bg-clay-dark hover:scale-105 transition-all cursor-pointer ring-4 ring-cream/90"
                >
                  <Play className="w-9 h-9 sm:w-10 sm:h-10 fill-current -mr-1" />
                </button>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 bg-gradient-to-t from-espresso/95 via-espresso/50 to-espresso/30 text-cream">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-clay text-white font-display font-bold text-xs">
                    خطوة {stepIdx + 1} من {previewSteps.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPlaying(false)}
                    aria-label="أوقفي العرض"
                    className="px-3 py-1.5 rounded-full bg-cream/20 hover:bg-cream/30 text-cream text-xs font-display font-bold cursor-pointer"
                  >
                    إيقاف
                  </button>
                </div>

                <div className="space-y-4">
                  <p className="font-display font-bold text-base sm:text-xl leading-relaxed text-cream max-w-2xl">
                    {previewSteps[stepIdx]}
                  </p>

                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {previewSteps.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          idx <= stepIdx ? "bg-saffron" : "bg-cream/30"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setStepIdx(
                            (prev) =>
                              (prev - 1 + previewSteps.length) %
                              previewSteps.length
                          )
                        }
                        aria-label="الخطوة السابقة"
                        className="w-10 h-10 rounded-xl bg-cream/20 hover:bg-cream/30 flex items-center justify-center text-cream cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label="إيقاف مؤقت"
                        className="w-10 h-10 rounded-xl bg-clay hover:bg-clay-dark flex items-center justify-center text-white cursor-pointer"
                      >
                        <Pause className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setStepIdx((prev) => (prev + 1) % previewSteps.length)
                        }
                        aria-label="الخطوة التالية"
                        className="w-10 h-10 rounded-xl bg-cream/20 hover:bg-cream/30 flex items-center justify-center text-cream cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setStepIdx(0)}
                        aria-label="إعادة من الأول"
                        className="w-10 h-10 rounded-xl bg-cream/15 hover:bg-cream/25 flex items-center justify-center text-cream cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    <a
                      href={parsed.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-saffron text-espresso font-display font-bold text-xs sm:text-sm hover:brightness-95 transition"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>شوفيه على إنستجرام</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-cream-card border-t border-beige">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-display font-bold text-clay mb-1">
            <span>شوفي الوصفة بالفيديو</span>
            <span aria-hidden="true">•</span>
            <span className="text-cocoa">المدة: {duration}</span>
          </div>
          <p className="font-display font-bold text-base sm:text-lg text-espresso">
            {title}
          </p>
        </div>

        <a
          href={parsed.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl border border-beige bg-cream text-espresso font-display font-bold text-sm hover:border-clay hover:text-clay transition-colors shrink-0"
        >
          <Instagram className="w-4 h-4 text-clay shrink-0" />
          <span dir="ltr">{site.instagramHandle}</span>
          <ExternalLink className="w-3.5 h-3.5 text-cocoa shrink-0" />
        </a>
      </div>
    </div>
  );
}