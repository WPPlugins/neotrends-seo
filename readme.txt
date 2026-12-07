=== NeoTrends SEO ===
Contributors: karacocukk
Tags: seo, schema, google discover, webp, sitemap
Requires at least: 6.2
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Lightweight SEO suite: Gutenberg SEO & AI/GEO analyzer, Discover Dual-Title, Schema JSON-LD, FAQ accordion, XML sitemaps, internal links & WebP.

== Description ==

**NeoTrends SEO** is a fast, lightweight, privacy-first WordPress SEO plugin built natively for the Gutenberg Block Editor. It delivers the essential on-page SEO, structured data, Google Discover, AI Search (GEO), internal linking, sitemap, and local WebP optimization tools without bloating your website or sending data to third-party servers.

### Key Features

* **Real-Time Gutenberg SEO & Readability Analyzer:** Live 0–100 SEO score gauge with actionable checks for focus keyword placement, keyword density, heading distribution, image alt attributes, slug optimization, internal/external links, and Flesch-Kincaid readability.
* **AI Search (GEO) & Google Discover Readiness Tab:** Checks structured data richness (tables, lists, concrete numerical data/benchmarks), FAQ coverage, and featured image dimensions (`1200px+`) required for Google Discover large cards.
* **Dual-Title Support (SEO Title vs. Discover / Social Title):** Keep a concise 50–60 character title in `<title>` for Google Search while serving a separate high-CTR headline in `og:title` and `twitter:title` for Google Discover and social feeds. Includes live **Google SERP** and **Discover Card** previews.
* **Automatic Schema.org JSON-LD Markup:** Outputs clean `BlogPosting`, `BreadcrumbList`, `FAQPage`, `HowTo`, and optional `SoftwareApplication` structured data, plus automatic external source `citation` extraction for stronger E-E-A-T signals.
* **FAQ Schema + Visible HTML Accordion Sync:** Manage People Also Ask (PAA) questions right in the Gutenberg sidebar, auto-extract Q&A pairs from your post content with one click, and optionally render an accessible, zero-JavaScript `<details><summary>` FAQ accordion at the bottom of your article so your structured data stays compliant with Google guidelines.
* **Smart Internal Link Suggester & One-Click Block Injector:** Automatically discovers related published posts based on focus keywords, tags, and title phrases, shows the matched sentence context, and injects links directly into Gutenberg paragraph blocks with one click.
* **XML & Google News Sitemaps:** Generates clean `/neotrends-sitemap.xml`, posts, pages, and 48-hour Google News sitemaps with featured image tags and automatic `noindex` filtering.
* **100% Local WebP Image Optimizer:** Bulk-convert existing JPEG/PNG images in your Media Library and auto-convert new uploads to WebP using your server's local PHP GD library—zero external APIs, zero monthly limits.
* **Privacy-First & Zero External Tracking:** All analysis, schema generation, internal link matching, and WebP conversion happen locally on your WordPress server. No telemetry, no external tracking, and no unsolicited third-party connections.

### Source Code & Build Information

The unminified React/JSX source files for the Gutenberg sidebar are included in the `/src` directory of this plugin. To rebuild the compiled `/build` assets locally:

1. Run `npm install`
2. Run `npm run build` (powered by `@wordpress/scripts`)

== Installation ==

1. Upload the `neotrends-seo` folder to the `/wp-content/plugins/` directory, or install it directly through the WordPress **Plugins > Add New** screen.
2. Activate the plugin through the **Plugins** menu in WordPress.
3. Open any post or page in the Gutenberg Block Editor and click the **NeoTrends SEO** icon in the top-right toolbar.
4. Visit **NeoTrends SEO** in your WordPress admin menu to view your site-wide SEO overview or optimize images in **WebP Optimizer**.

== Frequently Asked Questions ==

= Does NeoTrends SEO send my content or visitor data to any external servers? =

No. Everything—content analysis, FAQ extraction, internal link suggestions, Schema.org generation, XML sitemaps, and WebP image conversion—runs 100% locally inside your WordPress installation.

= Does the WebP Optimizer require an external API key or paid account? =

No. It uses your server's built-in PHP GD library (`imagewebp`) to convert JPEG and PNG images locally with no file limits or API keys.

= Will the FAQ HTML accordion duplicate questions I already wrote in my post? =

No. Before appending the `<details><summary>` accordion at the end of a post, NeoTrends SEO checks whether each question already appears in the post body and only renders items that are not yet visible on the page.

= Where is the XML sitemap located? =

Once activated, your sitemap index is available at `https://yoursite.com/neotrends-sitemap.xml` (along with post, page, and news child sitemaps). If you see a 404, simply visit **Settings > Permalinks** and click **Save Changes** to refresh rewrite rules.

== Screenshots ==

1. NeoTrends SEO overview dashboard showing published posts and their SEO metadata status.
2. Local WebP Image Optimizer showing converted images and storage savings.
3. Automatic keyword linking settings for affiliate URLs.
4. Link-in-Bio builder and automatic legal notice settings.

== Changelog ==

= 1.0.0 =
* Initial public release on WordPress.org.
* Real-time Gutenberg SEO, Readability, Google Discover, and AI/GEO analyzer.
* Dual-Title (`og:title` / `twitter:title`) and live 1200px+ featured image validator.
* Clean Schema.org JSON-LD (`BlogPosting`, `BreadcrumbList`, `FAQPage`, `HowTo`, optional `SoftwareApplication`, and automatic `citation`).
* Visible `<details><summary>` FAQ HTML accordion synchronization and one-click Q&A extractor.
* Smart Internal Link suggester with one-click Gutenberg block link injector.
* XML Sitemap and Google News Sitemap generator.
* 100% local PHP GD WebP image converter for bulk and automatic new uploads.

== Upgrade Notice ==

= 1.0.0 =
Initial public release of NeoTrends SEO.
