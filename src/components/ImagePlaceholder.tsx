import React from "react";
import { Camera } from "lucide-react";

interface ImagePlaceholderProps {
  src?: string;
  alt: string;
  caption: string;
  aspectRatio?: "video" | "square" | "portrait" | "wide" | "hero";
  className?: string;
  offer?: string;
}

export default function ImagePlaceholder({
  src,
  alt,
  caption,
  aspectRatio = "video",
  className = "",
  offer
}: ImagePlaceholderProps) {
  // Determine aspect ratio class
  const aspectClasses = {
    video: "aspect-video",
    square: "aspect-square",
    portrait: "aspect-[3/4]",
    wide: "aspect-[21/9]",
    hero: "aspect-[16/6] min-h-[350px] lg:min-h-[500px]"
  };

  const currentAspect = aspectClasses[aspectRatio] || "aspect-video";

  if (src && src.trim() !== "") {
    return (
      <div className={`relative overflow-hidden group ${currentAspect} ${className} bg-surface-gray`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {offer && (
          <div className="absolute top-3 right-3 bg-[#f1191c] text-white text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-sm shadow-md z-10">
            {offer}
          </div>
        )}
      </div>
    );
  }

  // Use elegant placeholder block
  const backgroundTint = aspectRatio === "hero" ? "bg-[#EDEFF2]" : "bg-[#E6F4FA]";

  return (
    <div 
      className={`relative flex flex-col items-center justify-center p-6 text-center overflow-hidden border border-dashed border-primary/20 ${backgroundTint} ${currentAspect} ${className}`}
      title={alt}
    >
      {offer && (
        <div className="absolute top-3 right-3 bg-[#f1191c] text-white text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-sm shadow-md z-10">
          {offer}
        </div>
      )}
      <div className="flex flex-col items-center max-w-sm px-4">
        <Camera className="w-8 h-8 text-primary/40 mb-3" />
        <p className="text-xs font-semibold uppercase tracking-widest text-primary/60 mb-2">Image Placeholder</p>
        <span className="text-sm font-medium text-ink/75 italic leading-relaxed">
          &ldquo;{caption}&rdquo;
        </span>
      </div>
      
      {/* Decorative corners to reflect a "crafted photobloc outline" */}
      <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-primary/20 pointer-events-none"></div>
      <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-primary/20 pointer-events-none"></div>
      <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-primary/20 pointer-events-none"></div>
      <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-primary/20 pointer-events-none"></div>
    </div>
  );
}
