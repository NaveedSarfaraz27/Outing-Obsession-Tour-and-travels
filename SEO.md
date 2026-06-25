# Outing Obsession Search Engine Optimization (SEO) Strategy

This document details the search integration, metadata specs, and crawling directives configured for the **Outing Obsession Tour and Travels** website.

---

## 1. Organic Crawling Directives

### Sitemap File (`/sitemap.xml`)
The sitemap directs Googlebot to locate our full page listing. On deployment, construct `/public/sitemap.xml` with:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://outingobsession.com/</loc>
    <lastmod>2026-06-23</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://outingobsession.com/#/about</loc>
    <lastmod>2026-06-23</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://outingobsession.com/#/packages</loc>
    <lastmod>2026-06-23</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://outingobsession.com/#/contact</loc>
    <lastmod>2026-06-23</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://outingobsession.com/#/terms</loc>
    <lastmod>2026-06-23</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>
```

### Robots Directive (`/robots.txt`)
Blocks administrators' sensitive pages from being crawled. On deployment, construct `/public/robots.txt` with:

```txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /api/

Sitemap: https://outingobsession.com/sitemap.xml
```

---

## 2. Meta Tags Strategy

### Main Pages Header Tags

| Path | Browser Title | Meta Description | Primary Keywords |
| :--- | :--- | :--- | :--- |
| `/` | Outing Obsession | Authorized Srinagar tour operator offering custom Kashmir houseboats, Ladakh road tours & family packages. | Kashmir tours, out obses travels, Ladakh road trip, Srinagar travel agency |
| `/about` | About Us | Born in Srinagar, Outing Obsession is J&K authorized boutique travel house specializing in custom Himalayan family expeditions. | Tariq Bhat, Ladakh route coordinator, local Srinagar transport, J&K travel guides |
| `/packages` | Explore Travels | Pre-crafted J&K travel itineraries customizable for budget, luxury or mid-tier requirements. Direct Srinagar rates. | Pahalgam tour, Gulmarg honeymoon package, Vaishno Devi pilgrimage, Leh pass tour |
| `/contact` | Contact Srinagar | Get free, quick tour consultations directly from our central office clock tower, Lal Chowk Srinagar. | book Kashmir tour, Srinagar contact numbers, Tariq Ahmad Bhat phone |

---

## 3. Rich Schema Structured Data (JSON-LD)

Place this schema script directly inside the `<head>` tag of **PackageDetail.tsx** or main site template to render a rich snippet directly in Google Search carousel:

```json
{
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "name": "Outing Obsession Tour and Travels",
  "image": "https://outingobsession.com/uploads/office_cover.jpg",
  "@id": "https://outingobsession.com/#agency",
  "url": "https://outingobsession.com",
  "telephone": "+9195412XXXXX",
  "priceRange": "$$",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Lal Chowk, Mubarak Mansion near Clock Tower",
    "addressLocality": "Srinagar",
    "addressRegion": "Jammu & Kashmir",
    "postalCode": "190001",
    "addressCountry": "IN"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 34.0837,
    "longitude": 74.8065
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ],
    "opens": "09:30",
    "closes": "20:30"
  },
  "sameAs": [
    "https://www.facebook.com/outingobsession",
    "https://www.instagram.com/outingobsession"
  ]
}
```

### Individual Tour Package Schema Example (e.g. 6-Day Magical Kashmir)
```json
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "6-Day Magical Kashmir Honeymoon Special",
  "image": [
    "https://outingobsession.com/uploads/magical_kashmir.jpg"
  ],
  "description": "Premium romantic escape spanning Srinagar houseboats, Gondola rides in Gulmarg, and the stunning valleys of Pahalgam.",
  "sku": "OOL-KMR-001",
  "brand": {
    "@type": "Brand",
    "name": "Outing Obsession"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://outingobsession.com/#/packages/magical-kashmir-honeymoon-special",
    "priceCurrency": "INR",
    "price": "18500",
    "priceValidUntil": "2027-12-31",
    "itemCondition": "https://schema.org/NewCondition",
    "availability": "https://schema.org/InStock",
    "seller": {
      "@type": "Organization",
      "name": "Outing Obsession Tour and Travels"
    }
  }
}
```

---

## 4. Semantic Content Hierarchy Checklist

1. **Title Lengths:** Keep all browser page `<title>` parameters under **60 characters** to prevent trailing ellipsis truncation in mobile search results.
2. **Metadata Descriptions:** Constrain lengths to between **145 and 160 characters**. This space acts as your pitch text in result cards.
3. **Typography Scaling:** Always reserve `<h1>` tags for primary hero titles and ensure there is only *one* `<h1>` per view. Use `<h2>` or `<h3>` for package titles, trust indicators, and review names.
4. **Altitude / Travel Safety Warnings:** Adding detailed destination guides regarding high altitude acclimatization inside Ladakh and local taxi transport differences creates positive Google E-E-A-T scores (Experience, Expertise, Authoritativeness, Trustworthiness).
