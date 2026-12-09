from django.test import SimpleTestCase
from lxml import html

from .localization import LANGUAGES, language_url, localize


class LanguageTests(SimpleTestCase):
    def test_links_and_form_values_across_languages(self):
        source = """<html lang="es"><head><link rel="canonical" href="https://example.com/contacto"></head>
        <body><h1>Contacto</h1><a href="/equipos?tipo=battery#catalog-products">Servicios</a>
        <select><option>Servicios</option></select>
        <textarea>Servicios</textarea><script type="application/json">{"topic":"Servicios"}</script>
        <a data-language href="/" hreflang="es">Español</a></body></html>"""
        for language in LANGUAGES[1:]:
            with self.subTest(language=language):
                page = html.fromstring(localize(source, '/contacto', language))
                self.assertEqual(page.get('lang'), language)
                self.assertEqual(page.xpath('string(//a/@href)'), f'/{language}/equipos?tipo=battery#catalog-products')
                self.assertEqual(page.xpath('string(//option/@value)'), 'Servicios')
                self.assertNotEqual(page.xpath('string(//option)'), 'Servicios')
                self.assertEqual(page.xpath('string(//textarea)'), 'Servicios')
                self.assertEqual(page.xpath('string(//a[@hreflang]/@href)'), '/contacto')
                self.assertEqual(page.xpath('string(//script)'), '{"topic":"Servicios"}')
                self.assertEqual(len(page.xpath('//link[@rel="alternate"]')), 5)

    def test_private_and_external_urls_remain_intact(self):
        for url in ('/admin/', '/api/factura-ia', '/area-clientes/documentos/12',
                    '/diagnostico/fotos/9', '/facturas/3', '/static/logo.svg',
                    'https://example.com/contacto', '//example.org/x', '#formulario'):
            self.assertEqual(language_url(url, 'en'), url)
