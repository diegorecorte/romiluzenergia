"""Private comparison snapshots, scoped to the visitor's server-side session."""
import json,time,uuid
from django.core import signing
MAX_AGE=3600
SESSION_KEY='romiluz_private_bill_studies'

def remember(request,private_result,inputs):
    now=time.time()
    snapshots=request.session.get(SESSION_KEY,{})
    snapshots={k:v for k,v in snapshots.items() if now-v.get('created',0)<MAX_AGE}
    while len(snapshots)>=8:snapshots.pop(next(iter(snapshots)))
    reference=uuid.uuid4().hex
    snapshots[reference]={'created':now,'inputs':{k:inputs.get(k) for k in ['days','p1','p2','p3','kw1','kw2','taxes','confirmed','comparable']},'results':private_result['results'][:10]}
    request.session[SESSION_KEY]=snapshots
    return reference

def internal_notes(request,token):
    if not token:return ''
    try:
        signed=signing.loads(token,salt='romiluz-study',max_age=MAX_AGE)
        if not isinstance(signed,dict):return ''
        snapshot=request.session.get(SESSION_KEY,{}).get(signed.get('private_study'))
        if not snapshot or time.time()-snapshot.get('created',0)>=MAX_AGE:return ''
        return 'Comparativa interna de factura. Revisar vigencia y condiciones antes de proponer un cambio.\n'+json.dumps(snapshot,ensure_ascii=False)
    except (signing.BadSignature,TypeError,ValueError):return ''


def public_bill(verified,manual=None):
    result={k:v for k,v in verified.items() if k!='results'}
    # Only the best indicative result is public. Commercial identity stays private.
    result['results']=[{'name':'Estudio de ahorro','provider':'ROMILUZ','cost':r['cost'],'saving':r['saving'],'url':'','conditions':'Estimación sobre los conceptos comparados. ROMILUZ facilitará la comercializadora y las condiciones completas antes de cualquier contratación.'} for r in verified['results'][:1]]
    if manual:result['results']+=manual['results']
    result['results'].sort(key=lambda x:x['cost'])
    return result
