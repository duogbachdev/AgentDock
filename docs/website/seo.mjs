const home = "https://agentdock.duogbach.tech/";
const pages = { en: home, vi: home + "vi/" };
export const shareFile = (lang) => "agentdock-" + lang + "-v1.png";

export const robots = "User-agent: *\nAllow: /\n\nSitemap: " + home + "sitemap.xml\n";
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(pages)
  .map((url) => "  <url><loc>" + url + "</loc></url>")
  .join("\n")}
</urlset>
`;

function escape(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function metadata(t, lang, { version, repo, installer, release, shots }) {
  const canonical = pages[lang];
  const image = home + "assets/" + shareFile(lang);
  const title = escape(t.title),
    description = escape(t.meta);
  const alt = escape("AgentDock — " + t.share + " Codex & Claude Code · Windows x64");
  const website = home + "#website",
    app = home + "#app";
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": website,
        name: "AgentDock",
        url: home,
        inLanguage: Object.keys(pages),
      },
      {
        "@type": "WebPage",
        "@id": canonical + "#page",
        url: canonical,
        name: t.title,
        description: t.meta,
        inLanguage: lang,
        isPartOf: { "@id": website },
        mainEntity: { "@id": app },
        image,
      },
      {
        "@type": "SoftwareApplication",
        "@id": app,
        name: "AgentDock",
        url: home,
        sameAs: repo,
        description: t.meta,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Windows x64",
        softwareVersion: version,
        downloadUrl: installer,
        license: repo + "/blob/main/LICENSE",
        image,
        screenshot: shots.map((file) => home + "assets/" + file),
        featureList: t.cards.map((card) => card[1]),
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: release },
      },
    ],
  };
  return `<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${canonical}">
${Object.entries({ ...pages, "x-default": home })
  .map(([locale, url]) => `<link rel="alternate" hreflang="${locale}" href="${url}">`)
  .join("\n")}
<meta property="og:type" content="website">
<meta property="og:site_name" content="AgentDock">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang === "vi" ? "vi_VN" : "en_US"}">
<meta property="og:locale:alternate" content="${lang === "vi" ? "en_US" : "vi_VN"}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:secure_url" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">
<script type="application/ld+json">${JSON.stringify(structured).replaceAll("<", "\\u003c")}</script>`;
}
