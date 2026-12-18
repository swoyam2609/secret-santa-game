import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wishlist-santa.vercel.app";
export const SITE_NAME = "Secret Santa";

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: Metadata["title"];
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const url = new URL(path, SITE_URL).toString();
  return {
    title,
    description,
    ...(noindex
      ? { robots: { index: false, follow: true, noarchive: true } }
      : { alternates: { canonical: path } }),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      title: typeof title === "string" ? title : undefined,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: typeof title === "string" ? title : undefined,
      description,
    },
  };
}
