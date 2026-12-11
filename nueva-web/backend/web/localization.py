"""Publish five versions of the same public routes, using local, versioned copy."""
import json
from functools import lru_cache
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from lxml import etree, html

LANGUAGES = ('es', 'en', 'de', 'fr', 'pt')
CATALOGS = Path(__file__).parent / 'static/web/languages'
# Match public pages only. Authentication checks and uploads keep their original URLs.
SECTIONS = {'', 'herramientas', 'diagnostico', 'tienda', 'area-clientes', 'equipos',
            'asi-funciona', 'contacto', 'solicitud-registrada', 'compara-tu-factura',
            'proyectos', 'blog', 'preguntas-frecuentes', 'ahorro-financiacion',
            'tarifas-comercializadoras', 'financiacion', 'autoconsumo-solar',
            'aisladas-baterias', 'puntos-de-recarga', 'instalaciones-electricas',
            'camper-autocaravanas', 'aviso-legal', 'politica-cookies', 'politica-privacidad'}


def public_path(path):
    parts = path.strip('/').split('/')
    if parts[0] == 'area-clientes':
        return len(parts) == 1 or parts[1:] in (['demo'], ['acceso'])
    return parts[0] in SECTIONS and (len(parts) == 1 or
        len(parts) == 2 and parts[0] in {'blog', 'equipos', 'proyectos', 'herramientas'})


def language_url(url, language):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path.startswith('/') or not public_path(parts.path):
        return url
    prefix = '' if language == 'es' else '/' + language
    return urlunsplit(('', '', prefix + parts.path, parts.query, parts.fragment))


@lru_cache(maxsize=4)
def dictionary(language):
    return json.loads((CATALOGS / (language + '.json')).read_text())


def localize(markup, path, language):
    doc = html.fromstring(markup)
    doc.set('lang', language)
    catalog = dictionary(language) if language != 'es' else {}
    def translate(value):
        key = value.strip()
        return value.replace(key, catalog[key], 1) if key in catalog else value

    for element in doc.iter():
        if not isinstance(element.tag, str):
            continue
        if element.tag == 'option' and 'value' not in element.attrib:
            element.set('value', element.text_content())
        if element.tag not in ('script', 'style', 'textarea') and element.text:
            if language != 'en' and element.tag == 'dd' and element.text.endswith(' cm'):
                element.text = element.text.replace('.', ',')
            element.text = translate(element.text)
        if element.tail:
            element.tail = translate(element.tail)
        for attr in ('title', 'alt', 'aria-label', 'placeholder'):
            if element.get(attr):
                element.set(attr, translate(element.get(attr)))
        if element.tag == 'meta' and element.get('name') == 'description':
            element.set('content', translate(element.get('content', '')))
        if element.tag == 'a' and element.get('href'):
            target = element.get('hreflang') if 'data-language' in element.attrib else None
            element.set('href', language_url(path if target else element.get('href'), target or language))
            if language != 'es' and element.get('href').startswith('https://wa.me/'):
                wa = urlsplit(element.get('href'))
                query = [(k, translate(v) if k == 'text' else v) for k, v in parse_qsl(wa.query)]
                element.set('href', urlunsplit(wa._replace(query=urlencode(query))))
            if target == language:
                element.set('aria-current', 'page')
        if element.tag == 'form' and element.get('action'):
            element.set('action', language_url(element.get('action'), language))
    select = doc.xpath('//*[@id="language-code"]')
    if select:
        select[0].text = language.upper()
        flags = dict(zip(LANGUAGES, ('🇪🇸', '🇬🇧', '🇩🇪', '🇫🇷', '🇵🇹')))
        doc.get_element_by_id('language-flag').text = flags[language]
    canonical = doc.xpath('//link[@rel="canonical"]')
    if canonical:
        base = urlsplit(canonical[0].get('href'))
        origin = base.scheme + '://' + base.netloc
        canonical[0].set('href', origin + language_url(base.path, language))
        for code in LANGUAGES:
            etree.SubElement(doc.find('head'), 'link', rel='alternate', hreflang=code,
                             href=origin + language_url(base.path, code))
    return '<!doctype html>\n' + html.tostring(doc, encoding='unicode')


class PublicLanguageMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        path = request.path_info
        first, _, tail = path.lstrip('/').partition('/')
        language = 'es'
        if first in LANGUAGES[1:] and public_path('/' + tail):
            language = first
            path = '/' + tail
            request.path_info = request.path = path
            request.META['PATH_INFO'] = path
        response = self.get_response(request)
        if public_path(path) and response.get('Content-Type', '').startswith('text/html') and not response.streaming and b'id="language-code"' in response.content:
            response.content = localize(response.content.decode(response.charset), path, language)
            response['Content-Language'] = language
            response['Content-Length'] = str(len(response.content))
        if language != 'es' and 'Location' in response:
            response['Location'] = language_url(response['Location'], language)
        return response
