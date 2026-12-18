import { HomeClient } from "@/components/HomeClient";
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = pageMetadata({
  title: { absolute: "Secret Santa Generator — Free Virtual Gift Exchange" },
  description:
    "Create a free Secret Santa room, share a 6-letter code, and swap anonymous wishlists. Up to 10 players, no signup, live reveal.",
  path: "/",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Secret Santa",
      alternateName: "Secret Santa Generator",
      url: `${SITE_URL}/`,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "Secret Santa",
      alternateName: "Secret Santa Generator",
      url: `${SITE_URL}/`,
      description:
        "A free Secret Santa gift exchange with anonymous wishlists. Create a room, share a 6-letter code, and reveal who gifted what to whom.",
      applicationCategory: "GameApplication",
      applicationSubCategory: "Gift exchange",
      operatingSystem: "Any",
      browserRequirements:
        "Requires JavaScript. Works in current Chrome, Safari, Firefox, and Edge.",
      inLanguage: "en",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Rooms for up to 10 players",
        "Anonymous wishlists",
        "Live reveal of who gifted what to whom",
        "No account, email, or app required",
      ],
      screenshot: `${SITE_URL}/opengraph-image`,
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient />
    </>
  );
}
