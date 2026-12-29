import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

from site_meta import PAGES, crawler_file, page_html


class SiteMetadataTest(unittest.TestCase):
    origin = "https://nova-klinik.onrender.com"
    root = Path(__file__).resolve().parent

    def test_sitemap_lists_all_visitor_pages(self):
        content_type, body = crawler_file("sitemap.xml", self.origin)
        self.assertEqual(content_type, "application/xml")
        urls = ET.fromstring(body).findall(".//{*}loc")
        self.assertEqual([node.text for node in urls], [self.origin + path for path in PAGES])
        for filename in ("robots.txt", "llms.txt"):
            self.assertIn(self.origin, crawler_file(filename, self.origin)[1])

    def test_metadata_uses_the_live_origin(self):
        for route in PAGES:
            filename = route.lstrip("/") or "index.html"
            body = page_html((self.root / filename).read_text(), self.origin, filename).decode()
            self.assertIn(f'<link rel="canonical" href="{self.origin + route}">', body)
            self.assertIn('property="og:description"', body)
            self.assertIn('type="application/ld+json"', body)

    def test_missing_page_is_excluded_from_search(self):
        filename = "404.html"
        body = page_html((self.root / filename).read_text(), self.origin, filename).decode()
        self.assertIn('<meta name="robots" content="noindex">', body)
        self.assertNotIn('rel="canonical"', body)
        self.assertNotIn('/404.html', crawler_file("sitemap.xml", self.origin)[1])
