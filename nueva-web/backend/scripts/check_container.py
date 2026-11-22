"""Non-production smoke check. Uses a disposable database and never sends notifications."""
import json,os,re,secrets,tempfile
from pathlib import Path

def main():
    backend=Path(__file__).resolve().parent.parent
    assert os.getuid()!=0,'Run the application as a non-root user.'
    assert not [p for p in backend.rglob('.env*') if p.name!='.env.example'],'Private environment files must not be in the image.'
    assert not list(backend.rglob('*.sqlite3')),'A database must not be packaged in the image.'
    assert not Path('/run/secrets/pip_ca').exists(),'Build trust bundle must not persist.'
    with tempfile.TemporaryDirectory(prefix='romiluz-container-check-') as temp:
        os.environ.update(DJANGO_SETTINGS_MODULE='config.settings',DJANGO_DEBUG='0',DJANGO_SECRET_KEY=secrets.token_urlsafe(64),DJANGO_ALLOWED_HOSTS='testserver',ROMILUZ_PRIVATE_ROOT=temp,ROMILUZ_CANONICAL_ORIGIN='https://audit.example.test',ROMILUZ_PRIVACY_READY='0',ROMILUZ_SITE_PUBLIC='0',ROMILUZ_ASSISTANT_ENABLED='0',ROMILUZ_AI_INVOICE_ENABLED='0',SMTP_HOST='')
        import sys
        sys.path.insert(0,str(backend))
        import django
        django.setup()
        from django.conf import settings
        from django.core.management import call_command
        from django.core.checks import run_checks
        from django.test import Client
        from PIL import __version__
        assert not settings.DEBUG and (settings.STATIC_ROOT/'staticfiles.json').exists()
        call_command('migrate',verbosity=0);call_command('seed_content',verbosity=0)
        client=Client();statuses={}
        for url in ['/','/herramientas/factura','/herramientas/recarga','/equipos','/instalaciones-electricas','/area-clientes/acceso','/robots.txt','/sitemap.xml']:
            response=client.get(url,secure=True);assert response.status_code==200,(url,response.status_code);statuses[url]=response.status_code
            if url=='/':homepage=response.content.decode()
            response.close()
        for url in re.findall(r'(?:src|href)="(/static/[^"?]+)',homepage):
            response=client.get(url,secure=True);assert response.status_code==200,(url,response.status_code);response.close()
        assert client.get('/api/asistente/config',secure=True).json()['aiReady'] is False
        checks=run_checks(include_deployment_checks=True)
        assert not [c for c in checks if c.level>=40]
        print(json.dumps({'uid':os.getuid(),'debug':settings.DEBUG,'pillow':__version__,'pages':statuses,'static_manifest':True,'private_files_excluded':True,'deployment_check_ids':[c.id for c in checks]},ensure_ascii=False))
if __name__=='__main__':main()
