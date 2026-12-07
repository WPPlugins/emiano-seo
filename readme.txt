=== EMIANO SEO ===
Contributors: littycojp
Tags: seo, sitemap, open graph, structured data, breadcrumbs
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Control titles, social sharing, sitemaps, structured data, breadcrumbs, and indexing with one lightweight SEO plugin.

== Description ==

EMIANO SEO is a lightweight SEO plugin for managing how your site's content is presented to search engines and on social networks.

= Features =

* Titles and meta descriptions: set templates for each page type and override them for individual posts and categories. Type `%` to see available template variables. A search result preview and character count guidelines help you review your text.
* Social sharing: output Open Graph and X Card tags. Set a social title, description, and image for each post, with a fallback image when needed.
* XML sitemaps: extend WordPress's built-in sitemaps. Choose which post types and taxonomies to include, exclude posts marked noindex, and use a custom field for lastmod dates.
* Structured data: output JSON-LD for WebSite, the publisher (Organization, Corporation, NewsMediaOrganization, or Person), articles (Article, NewsArticle, or BlogPosting), WebPage, and BreadcrumbList. Author profiles support jobTitle and sameAs.
* Breadcrumbs: add the breadcrumbs block or use the `emiano_seo_breadcrumbs()` function in your theme.
* Canonical URLs: output canonical URLs automatically or set one for an individual post.
* Indexing: set noindex by page type or for individual posts, and nofollow for individual posts.
* Output controls: turn off individual outputs when your theme already provides the same tags.

= Source code =

Human-readable JavaScript source is included in `assets/js/` and `blocks/breadcrumbs/index.js`. These files are loaded directly by WordPress; no separate JSX or TypeScript source, compilation, minification, or build step is required.

== Installation ==

1. In your WordPress dashboard, open Plugins > Add New Plugin, search for EMIANO SEO, and click Install Now. Alternatively, use Upload Plugin to upload the plugin ZIP file.
2. Activate the plugin.
3. Open Settings > EMIANO SEO to configure it. If the EMIANO menu is available, open EMIANO > SEO instead.

== Frequently Asked Questions ==

= Does this plugin connect to external services? =

No. The plugin does not communicate with external services.

= My theme also outputs SEO tags. What should I do? =

Disable the overlapping features in your theme's settings, or turn off the corresponding features under Output in the plugin settings. The settings screen includes guidance for Cocoon and SWELL.

= How do I show breadcrumbs? =

Add the breadcrumbs block in the editor, or call `emiano_seo_breadcrumbs()` in your theme where you want breadcrumbs to appear.

= What happens to my data if I delete the plugin? =

Your settings and metadata are kept in the database. Deleting the plugin does not remove them.

== Changelog ==

= 1.0.0 =
* Initial release.
