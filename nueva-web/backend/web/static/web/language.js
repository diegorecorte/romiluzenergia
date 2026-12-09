(() => {
  const language = document.documentElement.lang;
  const picker = document.querySelector('.language-picker');
  if (!picker) return;
  function updateDestinations() {
    for (const link of picker.querySelectorAll('a')) {
      const url = new URL(link.href);
      url.search = location.search;
      url.hash = location.hash;
      link.href = url.href;
    }
  }
  updateDestinations();
  picker.addEventListener('toggle', updateDestinations);
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape') { picker.open = false; picker.querySelector('summary').focus(); }
  });
  if (language === 'es') return;
  const publicRoute = /^\/(?:$|(?:equipos|blog|proyectos|herramientas)(?:\/|$)|(?:contacto|solicitud-registrada|diagnostico|tienda|asi-funciona|financiacion|compara-tu-factura|tarifas-comercializadoras|puntos-de-recarga|aisladas-baterias|autoconsumo-solar|instalaciones-electricas|camper-autocaravanas|ahorro-financiacion|preguntas-frecuentes|aviso-legal|politica-cookies|politica-privacidad)\/?$|area-clientes(?:\/(?:acceso|demo))?\/?$)/;
  function localizedLink(link) {
    if (link.matches('[data-language]')) return;
    const raw = link.getAttribute('href');
    if (!raw?.startsWith('/') || raw.startsWith('//')) return;
    const url = new URL(raw, location.origin);
    if (publicRoute.test(url.pathname)) link.setAttribute('href', '/' + language + raw);
  }
  const src = document.currentScript.src;
  const excluded = 'script,style,textarea,[contenteditable=true],[translate=no],.assistant-message span,#assistant-lead-review,#attachment-status';
  fetch(new URL('languages/' + language + '.json', src)).then(r => {
    if (!r.ok) throw Error();
    return r.json();
  }).then(catalog => {
    const own = key => Object.hasOwn(catalog, key);
    const fragments = ['Cuota estimada:', 'al mes durante', 'cuotas de', 'y una última cuota estimada de',
      'Plazo elegido:', 'Elegir', 'Sin incluir gastos adicionales pendientes de confirmar.',
      'Aprovechamiento:', 'Ahorro estimado:', 'Ahorro estimado para este periodo:', 'Inversión indicada:',
      'Amortización simple:', 'horas', 'días', 'años', 'año'];
    fragments.push('Paso', 'de 4', 'Carga', 'Entrega', 'Importando', 'Exportando', 'En espera',
      'Sin intercambio', 'kWp solares · batería', 'kWh · casa', 'kWh/día · coche solicita');
    const phrases = [...new Set([...fragments, ...Object.keys(catalog).filter(key => key.length >= 16)])]
      .filter(own).sort((a,b) => b.length-a.length);
    const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fragmentPattern = new RegExp('(?<![\\p{L}])(' + phrases.map(escape).join('|') + ')(?![\\p{L}])', 'gu');
    const translate = text => {
      const key = text.trim();
      if (own(key)) return text.replace(key, () => catalog[key]);
      if (key.length >= 4) return text.replace(fragmentPattern, match => catalog[match]);
      return text;
    };
    window.romiluzText = translate;
    function textNode(node) {
      if (!node.parentElement || node.parentElement.closest(excluded)) return;
      const translated = translate(node.data);
      if (translated !== node.data) node.data = translated;
    }
    function attributes(el) {
      if (el.matches('a[href]')) localizedLink(el);
      for (const name of ['aria-label','placeholder','title','alt']) {
        const value = el.getAttribute(name);
        if (value && translate(value) !== value) el.setAttribute(name, translate(value));
      }
    }
    function refresh(node) {
      if (node.nodeType === Node.TEXT_NODE) return textNode(node);
      if (node.nodeType !== Node.ELEMENT_NODE || node.closest(excluded)) return;
      attributes(node);
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) textNode(walker.currentNode);
      node.querySelectorAll('a[href],[aria-label],[placeholder],[title],[alt]').forEach(attributes);
    }
    // Only UI strings shipped with the site are eligible for translation.
    const observer = new MutationObserver(records => {
      observer.disconnect();
      try {
        for (const record of records) {
          if (record.type === 'attributes') attributes(record.target);
          else if (record.type === 'characterData') textNode(record.target);
          else record.addedNodes.forEach(refresh);
        }
      } finally { observe(); }
    });
    function observe() {
      observer.observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,
        attributeFilter:['href','aria-label','placeholder','title','alt']});
    }
    refresh(document.body);
    observe();
  }).catch(() => { /* The HTML still contains the translated page and navigation. */ });
})();
