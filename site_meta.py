"""Public page metadata shared by the HTML and crawler endpoints."""
from html import escape
from json import dumps
from re import search
from xml.sax.saxutils import escape as xml_escape

PAGES = ('/', '/branslar.html', '/klinik.html', '/iletisim.html')


def page_html(body, origin, path):
    title = search(r'<title>(.*?)</title>', body)[1]
    description = search(r'<meta name="description" content="([^"]*)">', body)[1]
    canonical = origin + ('/' if path == 'index.html' else '/' + path)
    fields = {
        'og:type': 'website', 'og:site_name': 'Nova Klinik', 'og:locale': 'tr_TR',
        'og:title': title, 'og:description': description,
        'og:image': origin + '/assets/klinik-kapak.jpg',
        'og:image:alt': 'Nova Klinik tanıtım görseli',
    }
    metadata = ''.join(f'<meta property="{key}" content="{escape(value, quote=True)}">\n'
                       for key, value in fields.items())
    if path != '404.html':
        safe_url = escape(canonical, quote=True)
        metadata += f'<link rel="canonical" href="{safe_url}">\n<meta property="og:url" content="{safe_url}">\n'
        schema = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Nova Klinik',
                  'url': origin + '/', 'inLanguage': ['tr', 'en'],
                  'description': 'Akıllı klinik eğitim projesi ve randevu demosu.'}
        metadata += '<script type="application/ld+json">' + dumps(schema).replace('<', '\\u003c') + '</script>\n'
    return body.replace('</head>', metadata + '</head>').encode()


def crawler_file(path, origin):
    if path == 'robots.txt':
        return ('text/plain', f'User-agent: *\nDisallow: /api/\nDisallow: /404.html\nSitemap: {origin}/sitemap.xml\n')
    if path == 'sitemap.xml':
        links = ''.join(f'<url><loc>{xml_escape(origin + page)}</loc></url>\n' for page in PAGES)
        return ('application/xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + links + '</urlset>\n')
    return ('text/plain', f'# Nova Klinik\n\n> Akıllı klinik eğitim projesi. Randevular ve hekim profilleri örnektir.\n\n'
            f'- [Ana sayfa ve randevu]({origin}/)\n- [Branşlar]({origin}/branslar.html)\n'
            f'- [Dijital Klinik]({origin}/klinik.html)\n- [İletişim]({origin}/iletisim.html)\n')
