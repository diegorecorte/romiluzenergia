from io import BytesIO
from pathlib import Path
import uuid
from django.db import models
from django.core.files.base import ContentFile
from django.core.validators import MinValueValidator, MaxValueValidator
from PIL import Image, ImageOps
from django.utils import timezone
from .equipment import DEYE_INVERTER, EQUIPMENT_VIEWS

class Service(models.Model):
    title = models.CharField('Título',max_length=120)
    slug = models.SlugField('URL',unique=True)
    summary = models.TextField('Descripción breve')
    body = models.TextField('Descripción completa')
    image = models.CharField('Imagen del archivo (nombre)',max_length=150,blank=True)
    order = models.PositiveIntegerField('Orden',default=0)
    class Meta:
        ordering=['order','title']; verbose_name='Servicio'
    def __str__(self): return self.title

class FAQ(models.Model):
    service = models.ForeignKey(Service,on_delete=models.CASCADE,blank=True,null=True,verbose_name='Servicio',related_name='faqs')
    question = models.CharField('Pregunta',max_length=250)
    answer = models.TextField('Respuesta')
    order = models.PositiveIntegerField('Orden',default=0)
    class Meta: ordering=['order','id']; verbose_name='Pregunta frecuente'
    def __str__(self):return self.question

class Project(models.Model):
    title = models.CharField('Título',max_length=180)
    slug = models.SlugField('URL',unique=True)
    category = models.CharField('Categoría',max_length=80,choices=[(s,s) for s in ['Autoconsumo','Aisladas','Baterías','Puntos de recarga','Instalaciones eléctricas','Camper','Domótica y otras']])
    municipality = models.CharField('Municipio (sin dirección particular)',max_length=120)
    description = models.TextField('Descripción y trabajo realizado')
    equipment = models.TextField('Equipos y características',blank=True)
    published = models.BooleanField('Publicado',default=False)
    order = models.PositiveIntegerField('Orden',default=0)
    date = models.DateField('Fecha',null=True,blank=True)
    class Meta: ordering=['order','-id']; verbose_name='Proyecto'
    def __str__(self):return self.title

class ProjectPhoto(models.Model):
    def clean(self):validate_picture(self.image)
    project = models.ForeignKey(Project,on_delete=models.CASCADE,related_name='photos')
    image = models.ImageField('Fotografía',upload_to='projects/')
    alt = models.CharField('Descripción accesible (ALT)',max_length=250)
    order = models.PositiveIntegerField('Orden (0 = portada)',default=0)
    class Meta: ordering=['order','id']; verbose_name='Fotografía'
    def save(self,*args,**kwargs):
        if self.image and not self.image._committed:
            with Image.open(self.image) as src:
                if src.width*src.height>40_000_000: raise ValueError('La imagen supera los 40 megapíxeles.')
                img=ImageOps.exif_transpose(src).convert('RGB');img.thumbnail((1920,1920))
                output=BytesIO();img.save(output,format='WEBP',quality=85)
                self.image.save(uuid.uuid4().hex+'.webp',ContentFile(output.getvalue()),save=False)
        super().save(*args,**kwargs)
    def __str__(self):return self.alt

class Article(models.Model):
    cover = models.ImageField('Imagen de portada',upload_to='articles/',blank=True)
    image_alt = models.CharField('ALT de la imagen',max_length=250,blank=True)
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.cover and not self.image_alt:raise ValidationError({'image_alt':'Describe la imagen para lectores de pantalla.'})
        validate_picture(self.cover)
    def save(self,*args,**kwargs):
        optimize_image(self.cover)
        super().save(*args,**kwargs)
    title = models.CharField('Título',max_length=180)
    slug = models.SlugField('URL',unique=True)
    category = models.CharField('Categoría',max_length=100,choices=[(s,s) for s in ['Ahorro en factura','Autoconsumo','Baterías','Recarga','Electricidad','Camper','Consejos técnicos']])
    body = models.TextField('Contenido (texto; no HTML)')
    published = models.BooleanField('Publicado',default=False)
    publish_at = models.DateTimeField('Publicar a partir de',null=True,blank=True)
    updated = models.DateTimeField('Actualizado',auto_now=True)
    class Meta: ordering=['-updated']; verbose_name='Artículo'
    def __str__(self):return self.title

class FinanceTerms(models.Model):
    lender = models.CharField('Entidad',max_length=180)
    source = models.URLField('Fuente de las condiciones')
    annual_rate = models.DecimalField('TIN anual (%)',max_digits=6,decimal_places=3,validators=[MinValueValidator(0),MaxValueValidator(100)])
    upfront_fee = models.DecimalField('Comisión inicial fija (€), pagada al inicio',max_digits=10,decimal_places=2,default=0,validators=[MinValueValidator(0)])
    min_amount = models.DecimalField('Importe mínimo',max_digits=10,decimal_places=2,validators=[MinValueValidator(1)])
    max_amount = models.DecimalField('Importe máximo',max_digits=10,decimal_places=2,validators=[MinValueValidator(1)])
    months = models.CharField('Plazos permitidos, separados por comas',max_length=120,help_text='Por ejemplo: 12,24,36. Introducir solo plazos documentados.')
    conditions = models.TextField('Condiciones y advertencias')
    verified = models.BooleanField('Condiciones verificadas y vigentes',default=False)
    updated = models.DateField('Fecha de verificación')
    class Meta: verbose_name='Condiciones de financiación'
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.min_amount and self.max_amount and self.min_amount>self.max_amount:raise ValidationError('El mínimo supera al máximo.')
        try:
            values=[int(x.strip()) for x in self.months.split(',')]
            if not values or any(x<1 or x>360 for x in values):raise ValueError
        except ValueError:raise ValidationError('Indica plazos enteros entre 1 y 360 meses.')
    def __str__(self):return self.lender

class LegalText(models.Model):
    slug = models.SlugField('Página',unique=True,choices=[('aviso-legal','Aviso legal'),('politica-privacidad','Privacidad'),('politica-cookies','Cookies')])
    title = models.CharField('Título',max_length=180)
    body = models.TextField('Contenido revisado')
    reviewed = models.BooleanField('Revisado y aprobado',default=False)
    def __str__(self):return self.title

class Lead(models.Model):
    id = models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    created = models.DateTimeField('Recibida',auto_now_add=True)
    name = models.CharField('Nombre',max_length=100)
    phone = models.CharField('Teléfono',max_length=25)
    service = models.CharField('Servicio',max_length=100)
    need = models.CharField('Qué necesita',max_length=100,blank=True)
    zone = models.CharField('Zona',max_length=100)
    town = models.CharField('Municipio',max_length=100,blank=True)
    comment = models.TextField('Comentario',blank=True)
    privacy_version = models.CharField('Versión de privacidad aceptada',max_length=100)
    status = models.CharField('Estado',max_length=20,default='Nueva',choices=[(s,s) for s in ['Nueva','En estudio','Contactado','Cerrada']])
    email_sent = models.BooleanField('Aviso por correo enviado',default=False)
    notes = models.TextField('Notas internas',blank=True)
    class Meta: ordering=['-created']; verbose_name='Solicitud'
    def __str__(self):return f'{self.created:%d/%m/%Y} · {self.service}' if self.created else str(self.id)

class Invoice(models.Model):
    lead = models.OneToOneField(Lead,on_delete=models.CASCADE,related_name='invoice')
    file = models.FileField('Factura privada',upload_to='invoices/')
    content_type = models.CharField(max_length=50)
    original_name = models.CharField(max_length=180)
    def __str__(self):return 'Factura privada'

class RateWindow(models.Model):
    key = models.CharField(max_length=100,primary_key=True)
    started = models.FloatField()
    count = models.PositiveIntegerField(default=1)

class HomeSection(models.Model):
    key = models.SlugField('Bloque',unique=True,choices=[('intro','Presentación'),('finance','Financiación'),('why','Por qué ROMILUZ')])
    title = models.CharField('Título',max_length=250)
    body = models.TextField('Texto')
    class Meta: verbose_name='Texto de portada'; verbose_name_plural='Textos de portada'
    def __str__(self):return self.get_key_display()

class HeroSlide(models.Model):
    def clean(self):validate_picture(self.image)
    title = models.CharField('Título',max_length=250)
    body = models.TextField('Texto')
    button = models.CharField('Texto del botón',max_length=100)
    asset = models.CharField('Imagen del archivo',max_length=100,choices=[(s,s) for s in ['solar.webp','slide-recarga.webp','slide-camper.webp','slide-electricidad.webp','slide-financiacion.webp']])
    image = models.ImageField('Imagen propia alternativa',upload_to='hero/',blank=True)
    order = models.PositiveIntegerField('Orden',default=0)
    published = models.BooleanField('Visible',default=True)
    class Meta: ordering=['order','id']; verbose_name='Diapositiva de portada'
    def save(self,*args,**kwargs):
        optimize_image(self.image)
        super().save(*args,**kwargs)
    def __str__(self):return self.title

def is_google_review_link(value):
    from urllib.parse import urlsplit
    try:
        parsed=urlsplit(value)
        return parsed.scheme=='https' and parsed.hostname in ('google.com','www.google.com','maps.google.com','search.google.com','google.es','www.google.es','maps.app.goo.gl','g.page','g.co','share.google') and not parsed.username and not parsed.password
    except (TypeError,ValueError):
        return False


def validate_google_review_link(value):
    from django.core.exceptions import ValidationError
    if value and not is_google_review_link(value):
        raise ValidationError('Introduce el enlace HTTPS de «Compartir reseña» de Google Maps.')


class Review(models.Model):
    author = models.CharField('Nombre público del autor',max_length=120)
    external_id = models.CharField('ID de reseña de Google',max_length=250,unique=True,null=True,blank=True)
    synced_at = models.DateTimeField('Última sincronización',null=True,blank=True)
    body = models.TextField('Reseña')
    rating = models.PositiveIntegerField('Estrellas',default=5,validators=[MinValueValidator(1),MaxValueValidator(5)])
    source = models.URLField('Fuente de la reseña')
    google_review_url = models.URLField('Enlace individual de la reseña en Google',max_length=500,blank=True,validators=[validate_google_review_link],help_text='Pega el enlace de Compartir reseña en Google Maps. Si está vacío, la tarjeta abre las reseñas generales de ROMILUZ.')
    verified = models.BooleanField('Fuente comprobada y autorización revisada',default=False)
    order = models.PositiveIntegerField('Orden',default=0)
    class Meta: ordering=['order','id'];verbose_name='Reseña'
    def __str__(self):return self.author

# Se recodifican las imágenes aportadas antes de servirlas al público.
def optimize_image(field):
    if field and not field._committed:
        with Image.open(field) as src:
            if src.width*src.height>40_000_000:raise ValueError('La imagen supera los 40 megapíxeles.')
            image=ImageOps.exif_transpose(src).convert('RGB');image.thumbnail((1920,1920))
            output=BytesIO();image.save(output,format='WEBP',quality=85)
            field.save(uuid.uuid4().hex+'.webp',ContentFile(output.getvalue()),save=False)

def validate_picture(field):
    if field and not field._committed:
        from django.core.exceptions import ValidationError
        position=field.tell()
        try:
            with Image.open(field) as image:
                if image.width*image.height>40_000_000:raise ValidationError('La imagen no puede superar los 40 megapíxeles.')
        finally:field.seek(position)


class SocialProfile(models.Model):
    network = models.CharField('Red',max_length=30,unique=True,choices=[('instagram','Instagram'),('facebook','Facebook'),('linkedin','LinkedIn'),('google','Reseñas de Google')])
    url = models.URLField('Enlace oficial',blank=True)
    visible = models.BooleanField('Mostrar enlace',default=True)
    class Meta: verbose_name='Perfil social';verbose_name_plural='Perfiles sociales'
    def clean(self):
        from django.core.exceptions import ValidationError
        from urllib.parse import urlparse
        domains={'instagram':['instagram.com','www.instagram.com'],'facebook':['facebook.com','www.facebook.com'],'linkedin':['linkedin.com','www.linkedin.com'],'google':['google.com','www.google.com','maps.google.com','g.page','maps.app.goo.gl']}
        if self.url and (urlparse(self.url).scheme!='https' or urlparse(self.url).hostname not in domains[self.network]):raise ValidationError({'url':'Introduce un enlace HTTPS del perfil en la red elegida.'})
    def __str__(self):return self.get_network_display()

class Brand(models.Model):
    name = models.CharField('Marca',max_length=100,unique=True)
    category = models.CharField('Familia',max_length=12,choices=[('energy','Inversores y baterías'),('panel','Paneles solares'),('charging','Puntos de recarga')],default='energy')
    url = models.URLField('Web oficial (opcional)',blank=True)
    order = models.PositiveIntegerField('Orden',default=0)
    visible = models.BooleanField('Mostrar en la web',default=True)
    class Meta: ordering=['order','name'];verbose_name='Marca';verbose_name_plural='Marcas con las que trabajamos'
    @property
    def logo_asset(self):
        return {'Dyness':'dyness.svg','V2C':'v2c.png','ORBIS':'orbis.png','LuxPowerTek':'luxpowertek.webp','HinaESS':'hinaess.webp','Deye':'deye.webp','Growatt':'growatt.png','Solis':'solis.png','Victron Energy':'victron.svg','Sungrow':'sungrow.svg','Jinko Solar':'jinko.png','JA Solar':'ja-solar.svg','LONGi':'longi.svg','Trina Solar':'trina.png','Canadian Solar':'canadian.png','Astronergy':'astronergy.png'}.get(self.name,'')
    @property
    def logo_dark(self):return self.name in ('Victron Energy','Trina Solar','Sungrow','Dyness')
    def __str__(self):return self.name


class CatalogProduct(models.Model):
    brand = models.ForeignKey(Brand,on_delete=models.CASCADE,related_name='products',verbose_name='Marca')
    slug = models.SlugField(unique=True)
    title = models.CharField('Modelo o gama',max_length=160)
    kind = models.CharField('Tipo',max_length=12,choices=[('inverter','Inversor'),('battery','Batería'),('panel','Panel solar'),('controller','Regulador solar'),('dccharger','Cargador DC-DC'),('distribution','Distribución de baterías'),('evcharger','Punto de recarga')])
    capacity = models.CharField('Potencia o capacidad',max_length=160)
    description = models.TextField('Descripción')
    asset = models.CharField('Imagen del catálogo inicial',max_length=160,blank=True)
    image = models.ImageField('Foto propia alternativa',upload_to='catalog/',blank=True)
    source_url = models.URLField('Ficha de referencia',max_length=500)
    image_source_url = models.URLField('Procedencia de la imagen',max_length=500,blank=True)
    verified_on = models.DateField('Fecha de consulta de la ficha')
    order = models.PositiveIntegerField('Orden',default=0)
    visible = models.BooleanField('Mostrar en la web',default=True)
    class Meta:
        ordering=['brand__order','brand__name','order','id']
        verbose_name='Equipo';verbose_name_plural='Catálogo de equipos'
    def clean(self):
        from django.core.exceptions import ValidationError
        validate_picture(self.image)
        if self.asset and (not self.asset.startswith('catalog/') or '..' in self.asset or '\\' in self.asset):
            raise ValidationError({'asset':'Utiliza una imagen de la carpeta catalog/.'})
        if not self.asset and not self.image:
            raise ValidationError('Añade una imagen antes de publicar el equipo.')
    def save(self,*args,**kwargs):
        optimize_image(self.image)
        super().save(*args,**kwargs)
    @property
    def viewer(self):
        return EQUIPMENT_VIEWS.get(self.slug)

    @property
    def interest_text(self):return f'Me interesa {self.brand.name} {self.title} ({self.capacity}). Quisiera asesoramiento para mi instalación.'
    def enquiry_text(self,mode=''):
        if mode in ('conjunto', 'conjunto-y') and self.slug == DEYE_INVERTER:
            layout = 'en Y' if mode == 'conjunto-y' else 'vertical'
            return f'Quiero un estudio de instalación {layout} con inversor Deye de 6 kW, batería SE-F16 Max de 16 kWh y cuadro de protecciones.'
        suffix={'suministro':' Me interesa solo el suministro del equipo.','instalacion':' Quiero un estudio con instalación.'}.get(mode,'')
        return self.interest_text+suffix
    @property
    def enquiry_service(self):
        if self.kind=='evcharger':return 'Electricidad y punto de recarga'
        return 'Camper, autocaravana y náutica' if self.kind=='dccharger' else 'Solar, baterías y eólica'
    @property
    def enquiry_need(self):
        if self.kind=='evcharger':return 'Punto de recarga'
        if self.kind=='dccharger':return 'Instalación nueva'
        if self.kind in ('controller','distribution'):return 'Ampliación o avería'
        return 'Batería' if self.kind=='battery' else 'Nueva instalación solar'
    def enquiry_url(self,mode=''):
        from urllib.parse import urlencode
        from django.urls import reverse
        params={'producto':self.slug,'servicio':self.enquiry_service,'necesidad':self.enquiry_need,'comentario':self.enquiry_text(mode)}
        if mode in ('suministro','instalacion','conjunto','conjunto-y'):params['modalidad']=mode
        return reverse('contact')+'?'+urlencode(params)
    @property
    def contact_url(self):return self.enquiry_url()
    @property
    def supply_contact_url(self):return self.enquiry_url('suministro')
    @property
    def installation_contact_url(self):return self.enquiry_url('instalacion')
    def __str__(self):return f'{self.brand.name} · {self.title}'


class ElectricityTariff(models.Model):
    name=models.CharField('Tarifa',max_length=120)
    provider=models.CharField('Comercializadora',max_length=120)
    source_url=models.URLField('Condiciones oficiales',max_length=500)
    energy_p1=models.FloatField('€/kWh punta',validators=[MinValueValidator(0),MaxValueValidator(5)])
    energy_p2=models.FloatField('€/kWh llano',validators=[MinValueValidator(0),MaxValueValidator(5)])
    energy_p3=models.FloatField('€/kWh valle',validators=[MinValueValidator(0),MaxValueValidator(5)])
    power_p1=models.FloatField('€/kW/día P1',validators=[MinValueValidator(0),MaxValueValidator(5)])
    power_p2=models.FloatField('€/kW/día P2',validators=[MinValueValidator(0),MaxValueValidator(5)])
    monthly_fee=models.FloatField('Cuota mensual €',default=0,validators=[MinValueValidator(0),MaxValueValidator(1000)])
    includes_taxes=models.BooleanField('Precios con impuestos',default=False)
    conditions=models.TextField('Condiciones, descuentos y permanencia')
    verified_on=models.DateField('Comprobada el')
    valid_until=models.DateField('Válida hasta')
    active=models.BooleanField('Publicar',default=False)
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.valid_until and self.verified_on and self.valid_until<self.verified_on:raise ValidationError('La vigencia termina antes de la comprobación.')
    def __str__(self):return f'{self.provider} · {self.name}'

class ChargerPricing(models.Model):
    product=models.OneToOneField(CatalogProduct,on_delete=models.CASCADE,limit_choices_to={'kind':'evcharger'})
    equipment_eur=models.FloatField('Equipo, sin IVA',validators=[MinValueValidator(0)])
    installation_eur=models.FloatField('Instalación base, sin IVA',validators=[MinValueValidator(0)])
    included_metres=models.FloatField('Metros incluidos',default=5,validators=[MinValueValidator(0)])
    extra_metre_eur=models.FloatField('Metro adicional, sin IVA',validators=[MinValueValidator(0)])
    vat_percent=models.FloatField('IVA %',default=21,validators=[MinValueValidator(0),MaxValueValidator(100)])
    conditions=models.TextField('Qué incluye y excluye')
    verified_on=models.DateField('Comprobado el')
    valid_until=models.DateField('Válido hasta')
    active=models.BooleanField('Precio revisado y publicado',default=False)
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.product_id and self.product.kind!='evcharger':raise ValidationError('Selecciona un punto de recarga.')
        if self.valid_until and self.verified_on and self.valid_until<self.verified_on:raise ValidationError('Revisa las fechas.')
    def __str__(self):return str(self.product)

class AffiliatePartner(models.Model):
    name=models.CharField('Proveedor',max_length=120)
    website=models.URLField('Web oficial')
    allowed_hosts=models.CharField('Dominios permitidos, separados por comas',max_length=500)
    disclosure=models.TextField('Información del acuerdo y comisión al cliente')
    approved=models.BooleanField('Acuerdo comprobado y autorizado por ROMILUZ',default=False)
    def __str__(self):return self.name

class AffiliateOffer(models.Model):
    product=models.ForeignKey(CatalogProduct,on_delete=models.CASCADE,related_name='affiliate_offers')
    partner=models.ForeignKey(AffiliatePartner,on_delete=models.CASCADE)
    url=models.URLField('Enlace de afiliación aprobado',max_length=1000)
    verified_on=models.DateField('Comprobado el')
    valid_until=models.DateField('Revisar antes de')
    active=models.BooleanField('Publicar',default=False)
    def clean(self):
        from urllib.parse import urlsplit
        from django.core.exceptions import ValidationError
        p=urlsplit(self.url)
        hosts={s.strip().lower() for s in self.partner.allowed_hosts.split(',')}
        if p.scheme!='https' or p.hostname not in hosts or p.username or p.password:raise ValidationError('El enlace debe usar HTTPS y un dominio aprobado del proveedor.')
        if self.verified_on and self.valid_until and self.valid_until<self.verified_on:raise ValidationError('Revisa las fechas.')
    def __str__(self):return f'{self.product} · {self.partner}'

class CustomerInstallation(models.Model):
    client=models.ForeignKey('auth.User',on_delete=models.PROTECT,related_name='romiluz_installations')
    title=models.CharField('Instalación',max_length=160)
    reference=models.CharField('Referencia de ROMILUZ CONTROL (opcional)',max_length=100,blank=True)
    stage=models.CharField('Estado',max_length=30,default='accepted',choices=[('accepted','Presupuesto aceptado'),('materials','Materiales y planificación'),('installation','En instalación'),('commissioning','Puesta en marcha'),('aftercare','Seguimiento y revisiones')])
    scheduled_date=models.DateField('Fecha prevista',null=True,blank=True)
    client_message=models.TextField('Información visible para el cliente',blank=True)
    next_revision=models.DateField('Próxima revisión',null=True,blank=True)
    class Meta:verbose_name='Instalación privada de cliente'
    def __str__(self):return self.title

def private_document_path(instance,filename):
    return 'customer-documents/'+uuid.uuid4().hex+Path(filename).suffix.lower()

class CustomerDocument(models.Model):
    installation=models.ForeignKey(CustomerInstallation,on_delete=models.CASCADE,related_name='documents')
    title=models.CharField('Documento o fotografía',max_length=160)
    kind=models.CharField('Tipo',max_length=20,choices=[('photo','Fotografía'),('invoice','Factura'),('warranty','Garantía'),('manual','Manual'),('revision','Revisión'),('other','Otro')])
    file=models.FileField('Archivo privado',upload_to=private_document_path)
    created=models.DateTimeField(auto_now_add=True)
    content_type=models.CharField(max_length=50,editable=False,blank=True)
    def clean(self):
        if self.file and not self.file._committed:
            from .forms import ContactForm
            proxy=type('UploadCheck',(),{'cleaned_data':{'factura':self.file}})()
            checked=ContactForm.clean_factura(proxy);self.content_type=checked.verified_type
            if self.kind=='photo' and self.content_type not in ('image/png','image/jpeg'):
                from django.core.exceptions import ValidationError
                raise ValidationError('Las fotografías deben ser JPG o PNG.')
    def __str__(self):return self.title

class CustomerUpdate(models.Model):
    installation=models.ForeignKey(CustomerInstallation,on_delete=models.CASCADE,related_name='updates')
    title=models.CharField('Actualización visible para el cliente',max_length=160)
    body=models.TextField('Texto visible')
    created=models.DateTimeField(auto_now_add=True)
    class Meta:ordering=['-created']
    def __str__(self):return self.title

class FaultReport(models.Model):
    lead=models.OneToOneField(Lead,on_delete=models.CASCADE,related_name='fault')
    brand=models.CharField('Marca',max_length=100)
    model=models.CharField('Modelo',max_length=120)
    error_code=models.CharField('Código de error',max_length=100,blank=True)
    symptoms=models.TextField('Descripción de la avería')
    hazard=models.BooleanField('Comunica humo, olor a quemado o agua',default=False)
    class Meta:verbose_name='Solicitud de diagnóstico'
    def __str__(self):return str(self.lead_id)

class FaultPhoto(models.Model):
    report=models.ForeignKey(FaultReport,on_delete=models.CASCADE,related_name='photos')
    file=models.FileField(upload_to='fault-photos/')
    content_type=models.CharField(max_length=50)

class SolarPricing(models.Model):
    name=models.CharField('Referencia de precios de ROMILUZ',max_length=120)
    base_eur=models.FloatField('Instalación base, sin IVA',validators=[MinValueValidator(0)])
    panel_eur=models.FloatField('Importe por panel instalado, sin IVA',validators=[MinValueValidator(0)])
    battery_base_eur=models.FloatField('Instalación adicional de batería, sin IVA',validators=[MinValueValidator(0)])
    battery_kwh_eur=models.FloatField('Importe por kWh de batería, sin IVA',validators=[MinValueValidator(0)])
    vat_percent=models.FloatField('IVA %',default=21,validators=[MinValueValidator(0),MaxValueValidator(100)])
    min_panels=models.PositiveIntegerField('Mínimo de paneles',default=2)
    max_panels=models.PositiveIntegerField('Máximo de paneles',default=40)
    conditions=models.TextField('Condiciones públicas y trabajos incluidos/excluidos')
    verified_on=models.DateField('Revisado el')
    valid_until=models.DateField('Válido hasta')
    active=models.BooleanField('Publicar como referencia orientativa',default=False)
    def clean(self):
        from django.core.exceptions import ValidationError
        if self.max_panels<self.min_panels or not 1<=self.min_panels<=300 or self.max_panels>300:raise ValidationError('Revisa el rango de paneles.')
        if self.valid_until<self.verified_on:raise ValidationError('Revisa las fechas.')
    def __str__(self):return self.name

class AssistantConversation(models.Model):
    busy_until=models.DateTimeField(default=timezone.now)
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    created=models.DateTimeField(auto_now_add=True)
    expires=models.DateTimeField()
    messages=models.JSONField(default=list)
    topic=models.CharField(max_length=30,default='solar')
    summary=models.TextField(blank=True)
    privacy_version=models.CharField(max_length=100)
    request_key=models.UUIDField(default=uuid.uuid4,editable=False)
    lead=models.OneToOneField(Lead,on_delete=models.SET_NULL,null=True,blank=True,related_name='assistant_conversation')
    class Meta:verbose_name='Conversación temporal del asistente'

class AssistantRequest(models.Model):
    lead=models.OneToOneField(Lead,on_delete=models.CASCADE,related_name='assistant_request')
    request_key=models.UUIDField(unique=True,default=uuid.uuid4,editable=False)
    preferred_date=models.DateField(null=True,blank=True)
    summary=models.TextField(blank=True)
    control_consent=models.BooleanField(default=False)
    control_id=models.UUIDField(null=True,blank=True)
    sync_status=models.CharField(max_length=20,default='pending',choices=[('pending','Pendiente de enviar'),('sending','Enviando a CONTROL'),('sent','Registrada en CONTROL'),('disabled','Sin envío autorizado')])
    attempts=models.PositiveIntegerField(default=0)
    last_attempt=models.DateTimeField(null=True,blank=True)
    class Meta:verbose_name='Solicitud del asistente'

class AssistantAttachment(models.Model):
    request=models.ForeignKey(AssistantRequest,on_delete=models.CASCADE,related_name='attachments')
    file=models.FileField(upload_to='assistant-attachments/')
    content_type=models.CharField(max_length=50)
    title=models.CharField(max_length=120)
    class Meta:verbose_name='Adjunto privado del asistente'
