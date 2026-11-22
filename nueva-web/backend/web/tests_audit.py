import json,tempfile
from io import StringIO
from pathlib import Path
from datetime import timedelta
from unittest.mock import patch
from django.conf import settings
from django.core import signing
from django.core.management import call_command,CommandError
from django.test import TestCase,Client,RequestFactory,override_settings
from django.utils import timezone
from .models import ElectricityTariff,LegalText,Lead,RateWindow
from .services import allowed_rate

@override_settings(DEBUG=True,SECURE_SSL_REDIRECT=False,PRIVACY_READY=True,EMAIL_HOST='')
class AuditRegressionTests(TestCase):
 @classmethod
 def setUpTestData(cls):
  call_command('seed_content',verbosity=0)
  LegalText.objects.filter(slug='politica-privacidad').update(reviewed=True)
 def comparison(self):
  today=timezone.localdate()
  ElectricityTariff.objects.get_or_create(name='PRIVATE_OFFER_CANARY',defaults={'provider':'PRIVATE_PROVIDER_CANARY','source_url':'https://provider-canary.test/contract','energy_p1':.2,'energy_p2':.15,'energy_p3':.1,'power_p1':.1,'power_p2':.02,'monthly_fee':0,'includes_taxes':False,'conditions':'PRIVATE_CONDITIONS_CANARY','verified_on':today,'valid_until':today,'active':True})
  data={'days':30,'p1':100,'p2':100,'p3':100,'kw1':4,'kw2':4,'comparable':100,'confirmed':True,'taxes':False}
  return self.client.post('/api/herramientas/factura',json.dumps(data),content_type='application/json')
 def contact(self,client,token):
  return client.post('/contacto',{'nombre':'Solicitud de prueba','telefono':'600123456','servicio':'Ahorro en factura y tarifas','necesidad':'Revisar mi factura','zona':'Conil/La Janda','comentario':'Quiero información sobre el estudio.','privacidad':'on','estudio':token})
 def test_verified_company_never_reaches_browser_config_api_or_signed_link(self):
  result=self.comparison();self.assertEqual(result.status_code,200)
  for page in ['/herramientas/factura','/herramientas/recarga','/herramientas/cubierta']:
   response=self.client.get(page);self.assertNotContains(response,'PRIVATE_PROVIDER_CANARY');self.assertNotContains(response,'provider-canary.test');self.assertEqual(response.context['tool_config']['tariffs'],[])
  body=json.dumps(result.json());self.assertNotIn('PRIVATE_PROVIDER_CANARY',body);self.assertNotIn('PRIVATE_CONDITIONS_CANARY',body);self.assertNotIn('provider-canary.test',body)
  from urllib.parse import urlsplit,parse_qs
  token=parse_qs(urlsplit(result.json()['contactUrl']).query)['estudio'][0]
  payload=signing.loads(token,salt='romiluz-study');self.assertNotIn('PRIVATE_PROVIDER_CANARY',json.dumps(payload));self.assertIn('private_study',payload)
  self.assertNotContains(self.client.get(result.json()['contactUrl']),'PRIVATE_PROVIDER_CANARY')
  self.assertEqual(self.contact(self.client,token).status_code,302)
  self.assertIn('PRIVATE_PROVIDER_CANARY',Lead.objects.get().notes);self.assertNotIn('PRIVATE_PROVIDER_CANARY',Lead.objects.get().comment)
 def test_other_visitor_cannot_attach_private_comparison(self):
  from urllib.parse import urlsplit,parse_qs
  r=self.comparison();token=parse_qs(urlsplit(r.json()['contactUrl']).query)['estudio'][0]
  other=Client();self.assertEqual(self.contact(other,token).status_code,302);self.assertEqual(Lead.objects.get().notes,'')
 def test_expired_private_comparison_not_attached(self):
  from urllib.parse import urlsplit,parse_qs
  r=self.comparison();token=parse_qs(urlsplit(r.json()['contactUrl']).query)['estudio'][0]
  with patch('web.studies.time.time',return_value=timezone.now().timestamp()+3601):self.assertEqual(self.contact(self.client,token).status_code,302)
  self.assertEqual(Lead.objects.get().notes,'')
 def test_snapshot_count_is_bounded_and_no_market_tariffs_without_valid_source(self):
  for _ in range(10):self.assertEqual(self.comparison().status_code,200)
  self.assertLessEqual(len(self.client.session['romiluz_private_bill_studies']),8)
  ElectricityTariff.objects.update(valid_until=timezone.localdate()-timedelta(days=1))
  r=self.client.post('/api/herramientas/factura',json.dumps({'days':30}),content_type='application/json');self.assertEqual(r.json()['result']['results'],[])
 def test_rate_limit_resets_and_ignores_untrusted_forwarded_address(self):
  factory=RequestFactory();a=factory.get('/',REMOTE_ADDR='192.0.2.1',HTTP_X_FORWARDED_FOR='1.1.1.1');b=factory.get('/',REMOTE_ADDR='192.0.2.1',HTTP_X_FORWARDED_FOR='2.2.2.2');c=factory.get('/',REMOTE_ADDR='192.0.2.2')
  with patch('web.services.time.time',return_value=1000):
   self.assertTrue(allowed_rate(a,'audit',2,60));self.assertTrue(allowed_rate(b,'audit',2,60));self.assertFalse(allowed_rate(a,'audit',2,60));self.assertTrue(allowed_rate(c,'audit',2,60))
  with patch('web.services.time.time',return_value=1061):
   self.assertTrue(allowed_rate(a,'audit',2,60));self.assertTrue(allowed_rate(a,'audit',2,60));self.assertFalse(allowed_rate(a,'audit',2,60))
 def test_backup_rejects_entire_source_checkout(self):
  for destination in [settings.SITE_DIR.parent/'audit-backup',settings.SITE_DIR.parent,settings.SITE_DIR/'backup']:
   with self.assertRaises(CommandError):call_command('backup_private',str(destination),stdout=StringIO())
 def test_optimized_public_images_preserve_pixels_and_transparency(self):
  from PIL import Image
  for name in ['logo-transparente','vivienda-realista']:
   source=settings.SITE_DIR/'assets'/(name+'.png');optimized=source.with_suffix('.webp')
   with Image.open(source) as original,Image.open(optimized) as converted:
    self.assertEqual(original.size,converted.size);self.assertEqual(original.convert('RGBA').tobytes(),converted.convert('RGBA').tobytes())
   self.assertLess(optimized.stat().st_size,source.stat().st_size)
