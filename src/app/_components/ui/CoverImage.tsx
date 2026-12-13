"use client";
import { useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import { isImageLocation } from "@/app/_lib/url";

type Props = {
  src: string;
  alt: string;
  className?: string;
  preload?: boolean;
};

const CoverImage: React.FC<Props> = (props) => {
  const { src, alt, className, preload = false } = props;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!isImageLocation(src) || failedSrc === src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={!alt || undefined}
        className={cn(
          "flex aspect-video w-full items-center justify-center bg-wash text-2xl text-line-strong",
          className,
        )}
      >
        <FontAwesomeIcon icon={faImage} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1200}
      height={675}
      unoptimized
      preload={preload}
      onError={() => setFailedSrc(src)}
      className={cn(
        "aspect-video h-auto w-full bg-wash object-cover",
        className,
      )}
    />
  );
};

export default CoverImage;
