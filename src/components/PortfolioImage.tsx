"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/httpUrl";

export default function PortfolioImage({
  src,
  sizes,
  fallback,
}: {
  src: string | null;
  sizes: string;
  fallback: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const imageSrc = getImageUrl(src);

  if (!imageSrc || failedSrc === imageSrc) return fallback;

  return (
    <Image
      fill
      unoptimized
      src={imageSrc}
      sizes={sizes}
      alt=""
      onError={() => setFailedSrc(imageSrc)}
    />
  );
}
