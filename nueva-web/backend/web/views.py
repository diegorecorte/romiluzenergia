from pathlib import Path
import uuid
import hashlib
from django.conf import settings
from django.contrib import messages
from django.core.files.base import ContentFile
from django.db import transaction
from django.db.models import Q
from django.http import FileResponse,Http404,HttpResponse,JsonResponse
from django.shortcuts import get_object_or_404,redirect,render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_GET,require_http_methods
from .forms import ContactForm,GROUPS
from .equipment import DEYE_BATTERY, DEYE_INVERTER, DEYE_LAYOUT, DEYE_LAYOUT_Y
from .models import Service,Project,ProjectPhoto,Article,Lead,Invoice,LegalText,FinanceTerms,FAQ,HomeSection,HeroSlide,Review,Brand,CatalogProduct
from .services import allowed_rate,notify,payment

SUPPLIERS = (
    ('Naturgy', 'web/comercializadoras/naturgy.webp'),
    ('Iberdrola', 'web/comercializadoras/iberdrola.webp'),
    ('Repsol', 'web/comercializadoras/repsol.webp'),
    ('Galp', 'web/comercializadoras/galp.webp'),
    ('CYE Energía', 'web/comercializadoras/cye.webp'),
    ('TotalEnergies', 'web/comercializadoras/totalenergies.webp'),
    ('Imagina Energía', 'web/comercializadoras/imagina.webp'),
    ('Endesa', 'web/comercializadoras/endesa.webp'),
    ('niba', 'web/comercializadoras/niba.webp'),
    ('EDP', 'web/comercializadoras/edp.webp'),
    ('nordy', 'web/comercializadoras/nordy.webp'),
    ('Eleia Energía', 'web/comercializadoras/eleia.webp'),
    ('Plenitude', 'web/comercializadoras/plenitude.webp'),
    ('Axpo', 'web/comercializadoras/axpo.webp'),
    ('Nexus Energía', 'web/comercializadoras/nexus.webp'),
    ('MET Energía', 'web/comercializadoras/met.webp'),
    ('Enérgya-VM', 'web/comercializadoras/energya-vm.webp'),
    ('Acciona Energía', 'web/comercializadoras/acciona.webp'),
)

def homepage(request):
    from .models import is_google_review_link,SocialProfile
    google_profile=SocialProfile.objects.filter(network='google',visible=True).first()
    google_reviews_url=google_profile.url if google_profile and is_google_review_link(google_profile.url) else ''
    reviews=list(Review.objects.filter(verified=True))
    for review in reviews:
        review.has_direct_google_review=is_google_review_link(review.google_review_url)
        review.google_destination=review.google_review_url if review.has_direct_google_review else google_reviews_url

    return render(request,'web/home.html',{
        'title':'Energía Renovable en Conil y Cádiz',
        'projects':Project.objects.filter(published=True)[:3],
        'sections':{s.key:s for s in HomeSection.objects.all()},
        'slides':HeroSlide.objects.filter(published=True),
        'reviews':reviews, 'google_reviews_url':google_reviews_url,
    })

def service(request,slug):
    context={'service':get_object_or_404(Service,slug=slug)}
    categories = {
        'autoconsumo-solar': ['Autoconsumo', 'Baterías'],
        'aisladas-baterias': ['Baterías', 'Autoconsumo'],
        'puntos-de-recarga': ['Recarga'],
        'instalaciones-electricas': ['Electricidad'],
        'camper-autocaravanas': ['Camper'],
    }
    context['related_guides'] = Article.objects.filter(
        published=True, category__in=categories.get(slug, [])
    ).filter(Q(publish_at__isnull=True) | Q(publish_at__lte=timezone.now()))[:3]
    if slug == 'puntos-de-recarga':
        from .tool_views import tool_config
        config = tool_config('recarga')
        products = CatalogProduct.objects.select_related('brand').in_bulk(
            [row['slug'] for row in config['chargers']], field_name='slug'
        )
        context.update(
            tool_key='recarga', tool_config=config, **finance_context(),
            chargers=[products[row['slug']] for row in config['chargers'] if row['slug'] in products],
            projects=Project.objects.filter(published=True, category='Puntos de recarga')[:3],
        )
        return render(request, 'web/charging_service.html', context)
    from urllib.parse import quote, urlencode
    interests = {
        'autoconsumo-solar': ('Solar, baterías y eólica', 'Nueva instalación solar'),
        'aisladas-baterias': ('Solar, baterías y eólica', 'Instalación aislada'),
        'instalaciones-electricas': ('Electricidad y punto de recarga', 'Trabajo eléctrico'),
        'camper-autocaravanas': ('Camper, autocaravana y náutica', ''),
    }
    context['service_contact'] = reverse('contact')
    if slug in interests:
        group, need = interests[slug]
        context['service_contact'] += '?' + urlencode({'servicio':group, 'necesidad':need}, safe='', quote_via=quote)
    if slug in ('autoconsumo-solar', 'aisladas-baterias'):
        context['battery_brands'] = Brand.objects.filter(
            visible=True, products__kind='battery', products__visible=True
        ).distinct()
    if slug == 'autoconsumo-solar':
        from .tool_views import night_batteries, solar_resources
        # Power of each precise variant represented in the 3D catalogue.
        watts = {'astronergy-astro-n5-585-605': 595, 'astronergy-astro-n7-455': 455,
                 'ja-solar-topcon-535': 535, 'canadian-topbihiku6-620': 620}
        visible = CatalogProduct.objects.select_related('brand').filter(
            kind='panel', visible=True, brand__visible=True
        ).in_bulk(watts, field_name='slug')
        panels = [visible[key] for key in watts if key in visible and visible[key].viewer]
        config = {
            'resources': solar_resources(),
            'panels': {p.slug: {'width': p.viewer.width/100, 'height': p.viewer.height/100,
                                'watts': watts[p.slug], 'name': p.viewer.variant,
                                'asset': p.viewer.asset} for p in panels},
        }
        context.update(panels=panels, solar_config=config, batteries=night_batteries(),
                       show_installation=len(deye_pair()) == 2, **finance_context(),
                       projects=Project.objects.filter(published=True, category='Autoconsumo')[:3])
        return render(request, 'web/solar_service.html', context)
    if slug=='instalaciones-electricas':
        import json
        categories=json.loads((Path(__file__).parent/'home_automation.json').read_text())
        for category in categories:
            category['contact_url']=reverse('contact')+'?'+urlencode({'servicio':'Electricidad y punto de recarga','necesidad':category['need']})
        context['automation_categories']=categories
        context['automation_controls']=json.loads((Path(__file__).parent/'home_automation_controls.json').read_text())
    return render(request,'web/service.html',context)

def faq(request):return render(request,'web/faq.html',{'title':'Preguntas frecuentes','faqs':FAQ.objects.select_related('service').all()})

def projects(request):
    qs=Project.objects.filter(published=True)
    category=request.GET.get('categoria','')
    if category:qs=qs.filter(category=category)
    return render(request,'web/projects.html',{'title':'Proyectos','projects':qs,'categories':[x[0] for x in Project._meta.get_field('category').choices],'selected_category':category})

def project(request,slug):
    return render(request,'web/project.html',{'project':get_object_or_404(Project,published=True,slug=slug)})

def photo(request,pk):
    obj=get_object_or_404(ProjectPhoto,pk=pk,project__published=True)
    return FileResponse(obj.image.open('rb'),content_type='image/webp')

def blog(request,slug=None):
    qs=Article.objects.filter(published=True).filter(Q(publish_at__isnull=True)|Q(publish_at__lte=timezone.now()))
    if slug:
        article=get_object_or_404(qs,slug=slug)
        related={'Autoconsumo':'autoconsumo-solar','Baterías':'aisladas-baterias','Recarga':'puntos-de-recarga','Electricidad':'instalaciones-electricas','Camper':'camper-autocaravanas'}
        return render(request,'web/article.html',{'article':article,'related_service':Service.objects.filter(slug=related.get(article.category,'')).first()})
    return render(request,'web/blog.html',{'title':'Blog','articles':qs})

def legal(request,slug):
    obj=get_object_or_404(LegalText,slug=slug)
    return render(request,'web/legal.html',{'legal':obj,'title':obj.title})

@require_http_methods(['GET','POST'])
def contact(request,invoice=False):
    policy=LegalText.objects.filter(slug='politica-privacidad',reviewed=True).first()
    ready=settings.PRIVACY_READY and bool(policy)
    initial={}
    if invoice:initial={'servicio':'Ahorro en factura y tarifas','necesidad':'Revisar mi factura'}
    elif request.GET.get('servicio') in GROUPS:
        initial['servicio']=request.GET['servicio']
        if request.GET.get('necesidad') in GROUPS[initial['servicio']]:
            initial['necesidad']=request.GET['necesidad']
    if not invoice and request.GET.get('producto'):
        product=CatalogProduct.objects.filter(slug=request.GET['producto'],visible=True,brand__visible=True).first()
        if product:
            initial.update(servicio=product.enquiry_service,necesidad=product.enquiry_need,comentario=product.enquiry_text(request.GET.get('modalidad','')))
    if not invoice and request.GET.get('estudio'):
        from django.core import signing
        try:
            study=signing.loads(request.GET['estudio'],salt='romiluz-study',max_age=7*86400)
            if isinstance(study,dict) and study.get('service') in GROUPS and study.get('need') in GROUPS[study['service']]:
                initial.update(servicio=study['service'],necesidad=study['need'],comentario=str(study['summary'])[:1800],estudio=request.GET['estudio'])
        except (signing.BadSignature,TypeError,KeyError):pass
    form=ContactForm(request.POST if request.method=='POST' else None,request.FILES if request.method=='POST' else None,initial=initial)
    status=200
    blocked_error=""
    if request.method=='POST':
        if not ready:
            form=ContactForm(initial=initial);blocked_error='La recepción de solicitudes todavía no está activada. Puedes contactar por teléfono o WhatsApp.';status=503
        elif not allowed_rate(request,'contact',5):
            form=ContactForm(initial=initial);blocked_error='Has alcanzado el límite de solicitudes. Inténtalo más tarde o llámanos.';status=429
        elif form.is_valid():
            d=form.cleaned_data
            with transaction.atomic():
                from .studies import internal_notes
                lead=Lead.objects.create(notes=internal_notes(request,d.get('estudio','')),name=d['nombre'],phone=d['telefono'],service=d['servicio'],need=d.get('necesidad',''),zone=d['zona'],town=d.get('municipio',''),comment=d.get('comentario',''),privacy_version=str(policy.pk)+':'+hashlib.sha256(policy.body.encode()).hexdigest()[:16])
                upload=d.get('factura')
                if upload:
                    # UUID evita rutas y nombres particulares en el almacenamiento.
                    ext=Path(upload.name).suffix.lower()
                    obj=Invoice(lead=lead,original_name=Path(upload.name).name[:180],content_type=upload.verified_type)
                    obj.file.save(uuid.uuid4().hex+ext,upload,save=True)
            notify(lead)
            messages.success(request,'Tu solicitud se ha registrado correctamente. ROMILUZ la revisará y contactará contigo.')
            return redirect('contact-success')
        else:status=400
    return render(request,'web/contact.html',{'title':'Compara tu factura' if invoice else 'Contacto','form':form,'is_invoice':invoice,'suppliers':SUPPLIERS if invoice else (),'canonical':settings.CANONICAL_ORIGIN+(reverse('compare') if invoice else request.path),'groups':GROUPS,'intake_ready':ready,'blocked_error':blocked_error},status=status)

def success(request):return render(request,'web/success.html',{'title':'Solicitud registrada'})

@require_GET
def private_invoice(request,pk):
    if not request.user.is_active or not request.user.is_staff or not request.user.has_perm('web.view_lead'):
        raise Http404
    obj=get_object_or_404(Invoice,pk=pk)
    response=FileResponse(obj.file.open('rb'),as_attachment=True,filename='factura'+Path(obj.file.name).suffix,content_type=obj.content_type)
    response['Cache-Control']='private, no-store';response['X-Robots-Tag']='noindex, nofollow'
    return response

def finance_context():
    import json
    terms=FinanceTerms.objects.filter(verified=True).order_by('-updated').first()
    config=json.loads((Path(__file__).parent/'finance_reference.json').read_text())
    if terms:
        config={'annualRate':float(terms.annual_rate),'months':[int(x.strip()) for x in terms.months.split(',')],'upfrontFee':float(terms.upfront_fee),'minAmount':float(terms.min_amount),'maxAmount':float(terms.max_amount),'reference':terms.lender,'feesConfirmed':True,'reviewedOn':str(terms.updated)}
    options=[{'months':m,'label':str(m)+' meses · '+str(m//12)+(' año' if m//12==1 else ' años')+(' y '+str(m%12)+' meses' if m%12 else '')} for m in config['months']]
    return {'terms':terms,'finance_config':config,'finance_options':options}

def savings(request,part='index'):
    return render(request,'web/savings.html',{'title':{'index':'Ahorro y financiación','rates':'Tarifas y comercializadoras','finance':'Financiación'}[part],'part':part,**finance_context()})

@require_GET
def finance_calculate(request):
    terms=FinanceTerms.objects.filter(verified=True).order_by('-updated').first()
    if not terms:return JsonResponse({'error':'No hay condiciones verificadas disponibles.'},status=503)
    try:
        amount=float(request.GET.get('importe',''));months=int(request.GET.get('plazo',''))
        import math
        if not math.isfinite(amount) or not float(terms.min_amount)<=amount<=float(terms.max_amount) or months not in [int(x) for x in terms.months.split(',')] or float(terms.upfront_fee)>=amount:raise ValueError
    except (ValueError,OverflowError):return JsonResponse({'error':'Revisa el importe y el plazo permitido.'},status=400)
    return JsonResponse({**payment(amount,months,float(terms.annual_rate),float(terms.upfront_fee)),'tin':float(terms.annual_rate),'fee':float(terms.upfront_fee),'updated':str(terms.updated),'lender':terms.lender,'notice':'Cálculo orientativo, sujeto a aprobación. No constituye una oferta vinculante.'})

@require_GET
def asset(request,name):
    if name not in ('styles.css','app.js'):raise Http404
    return HttpResponse((settings.SITE_DIR/name).read_text().replace('url(assets/', 'url(/static/assets/'),content_type='text/css' if name.endswith('.css') else 'application/javascript')

def robots(request):
    text='User-agent: *\n'+('Allow: /\nDisallow: /admin/\nDisallow: /facturas/\nSitemap: '+settings.CANONICAL_ORIGIN+'/sitemap.xml\n' if settings.SITE_PUBLIC else 'Disallow: /\n')
    return HttpResponse(text,content_type='text/plain')

def sitemap(request):
    from xml.sax.saxutils import escape
    paths=['/herramientas','/herramientas/ahorro','/herramientas/cubierta','/herramientas/recarga','/herramientas/backup','/herramientas/factura','/tienda','/','/equipos','/asi-funciona','/contacto','/proyectos','/blog','/preguntas-frecuentes','/ahorro-financiacion','/compara-tu-factura','/tarifas-comercializadoras','/financiacion']+['/'+s.slug for s in Service.objects.all()]+['/equipos/'+p.slug for p in CatalogProduct.objects.filter(visible=True,brand__visible=True)]+['/proyectos/'+p.slug for p in Project.objects.filter(published=True)]+['/blog/'+p.slug for p in Article.objects.filter(published=True).filter(Q(publish_at__isnull=True)|Q(publish_at__lte=timezone.now()))]
    xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+escape(settings.CANONICAL_ORIGIN+path)+'</loc></url>' for path in paths)+'</urlset>'
    return HttpResponse(xml,content_type='application/xml')

@require_GET
def content_image(request,kind,pk):
    if kind=='hero':obj=get_object_or_404(HeroSlide,pk=pk,published=True);field=obj.image
    elif kind=='equipo':obj=get_object_or_404(CatalogProduct,pk=pk,visible=True,brand__visible=True);field=obj.image
    elif kind=='article':
        obj=get_object_or_404(Article.objects.filter(published=True).filter(Q(publish_at__isnull=True)|Q(publish_at__lte=timezone.now())),pk=pk);field=obj.cover
    else:raise Http404
    if not field:raise Http404
    return FileResponse(field.open('rb'),content_type='image/webp')

@require_GET
def energy(request):
    products=CatalogProduct.objects.select_related('brand').filter(visible=True,brand__visible=True)
    groups=[]
    for key,kind,title in [('solar','panel','Paneles solares'),('inverter','inverter','Inversores'),('battery','battery','Baterías'),('car','evcharger','Puntos de recarga')]:
        groups.append({'key':key,'kind':kind,'title':title,'products':list(products.filter(kind=kind)[:3])})
    return render(request,'web/energy.html',{'title':'Así funciona tu instalación solar','equipment_groups':groups})


def deye_pair():
    return CatalogProduct.objects.filter(
        visible=True, brand__visible=True, slug__in=(DEYE_INVERTER, DEYE_BATTERY)
    ).in_bulk(field_name='slug')


@require_GET
def installation_example(request, layout_y=False):
    pair = deye_pair()
    if len(pair) != 2:
        raise Http404
    return render(request, 'web/installation_example.html', {
        'title': 'Instalación Deye en 3D',
        'viewer': DEYE_LAYOUT_Y if layout_y else DEYE_LAYOUT,
        'layout_y': layout_y,
        'fit_options': [DEYE_LAYOUT, DEYE_LAYOUT_Y],
        'panel_target': '0.2925m 0.56m 0.14m' if layout_y else '0m 0.199m 0.14m',
        'inverter': pair[DEYE_INVERTER],
        'battery': pair[DEYE_BATTERY],
        'enquiry_url': pair[DEYE_INVERTER].enquiry_url('conjunto-y' if layout_y else 'conjunto'),
    })


@require_GET
def catalog(request):
    products=CatalogProduct.objects.select_related('brand').filter(visible=True,brand__visible=True)
    brand=request.GET.get('marca','')
    kind=request.GET.get('tipo','')
    if brand:products=products.filter(brand__name=brand)
    if kind:products=products.filter(kind=kind)
    return render(request, 'web/catalog.html', {
        'title': 'Inversores, baterías, paneles y equipos de carga',
        'products': products,
        'show_installation': len(deye_pair()) == 2,
        'selected_brand': brand,
        'selected_kind': kind,
        'product_kinds': CatalogProduct._meta.get_field('kind').choices,
        'powergem_reference': CatalogProduct.objects.filter(
            slug='hinaess-powergem', visible=True, brand__visible=True
        ).first(),
    })


@require_GET
def catalog_product(request,slug):
    product=get_object_or_404(CatalogProduct.objects.select_related('brand'),slug=slug,visible=True,brand__visible=True)
    from .tool_views import approved_offers
    return render(request, 'web/catalog_product.html', {
        'title': str(product),
        'product': product,
        'viewer': product.viewer,
        'fit_options': [product.viewer],
        'show_installation': slug in (DEYE_INVERTER, DEYE_BATTERY) and len(deye_pair()) == 2,
        'purchase_offers': approved_offers(product),
    })
