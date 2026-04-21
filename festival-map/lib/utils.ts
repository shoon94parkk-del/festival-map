import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNullableText(value: string | null | undefined, fallback = "-") {
  return value?.trim() ? value : fallback;
}

export function createExternalLink(href: string | null | undefined) {
  if (!href) {
    return null;
  }

  return href.startsWith("http://") || href.startsWith("https://")
    ? href
    : `https://${href}`;
}
