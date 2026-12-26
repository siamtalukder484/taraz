"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";

export const MAX_IMAGE_MB = 5;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

// Returns an error message for files the server would refuse, or "".
export const checkImageFiles = (files: File[]) => {
  const wrongType = files.find((f) => !TYPES.includes(f.type));
  if (wrongType) return `${wrongType.name}: use JPG, PNG, WebP or AVIF`;
  const tooBig = files.find((f) => f.size > MAX_IMAGE_MB * 1024 * 1024);
  if (tooBig) return `${tooBig.name} is larger than ${MAX_IMAGE_MB} MB`;
  return "";
};

// Object URLs for previews of files not uploaded yet, freed when no longer shown.
export function useFilePreviews(files: File[]) {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  return urls;
}

export function Thumb({ src, alt, size = 40, local }: { src: string; alt: string; size?: number; local?: boolean }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized={local}
      className="shrink-0 rounded-md border border-line bg-background object-cover"
      style={{ width: size, height: size }}
    />
  );
}

export function ImagePlaceholder({ size = 40 }: { size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-md border border-dashed border-line text-[10px] text-muted"
      style={{ width: size, height: size }}
    >
      No img
    </div>
  );
}

export function FileButton({
  label,
  multiple,
  disabled,
  onFiles,
}: {
  label: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center rounded-md border border-line px-3 py-2 text-sm font-medium hover:bg-background ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      {label}
      <input
        type="file"
        accept={TYPES.join(",")}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = ""; // allow choosing the same file again
        }}
      />
    </label>
  );
}
