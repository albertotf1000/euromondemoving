(() => {
  'use strict';
  const ID = 'G-QVS2CTNRPH', KEY = 'euromonde_consent_v1', AGE = 180 * 86400000;
  const lang = document.documentElement.lang.slice(0, 2);
  const copy = {
    es: ['Tu privacidad, tu decisión', 'EuroMonde Moving utiliza cookies de Google Analytics para medir visitas y mejorar la web, solo si lo aceptas. Puedes rechazar sin limitar la navegación y cambiar tu decisión cuando quieras.', 'Aceptar', 'Rechazar', 'Configurar cookies', 'Política de cookies', '/politica-cookies/'],
    en: ['Your privacy, your choice', 'EuroMonde Moving uses Google Analytics cookies to measure visits and improve the website, only with your consent. You can reject them without limiting browsing and change your choice at any time.', 'Accept', 'Reject', 'Cookie settings', 'Cookie policy', '/en/cookie-policy/'],
    fr: ['Votre vie privée, votre choix', 'EuroMonde Moving utilise des cookies Google Analytics pour mesurer les visites et améliorer le site, uniquement avec votre accord. Vous pouvez refuser sans limiter la navigation et modifier votre choix à tout moment.', 'Accepter', 'Refuser', 'Gérer les cookies', 'Politique de cookies', '/fr/politique-de-cookies/']
  }[lang] || null;
  const t = copy || ['Tu privacidad, tu decisión', 'Usamos Google Analytics solo con tu consentimiento.', 'Aceptar', 'Rechazar', 'Configurar cookies', 'Política de cookies', '/politica-cookies/'];
  let choice = null, loaded = false;
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.version === 1 && typeof saved.analytics === 'boolean' && saved.at <= Date.now() && Date.now() - saved.at < AGE) choice = saved.analytics; } catch (_) {}
  window['ga-disable-' + ID] = choice !== true;
  
  const qa = document.documentElement.hasAttribute('data-euromonde-qa');
  const measurementEnabled = Boolean(ID);
  const debugOptions = qa ? {debug_mode: true} : {};
  const cleanURL = () => location.origin + location.pathname;
  window.euromondeTrack = (name, props = {}) => {
    if (choice !== true || !loaded) return false;
    const names = {'Formulario enviado':'generate_lead', 'Formulario iniciado':'quote_form_start', 'Clic WhatsApp':'contact_whatsapp', 'Clic llamar':'contact_phone', 'Clic presupuesto':'quote_click', 'Cambio idioma':'language_change', 'Clic servicio':'service_click'};
    const event = names[name]; if (!event) return false;
    window.gtag('event', event, {page_location: cleanURL(), page_path:location.pathname, language:lang, ...debugOptions, ...(props.ubicacion ? {placement:props.ubicacion} : {})});
    return true;
  };
  function activate() {
    window.euromondeAttribution.setConsent(true);
    if (!measurementEnabled || loaded) return;
    window['ga-disable-' + ID] = false;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('consent', 'update', {analytics_storage:'granted'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {allow_google_signals:false, allow_ad_personalization_signals:false, cookie_expires:15552000, page_location:cleanURL(), ...window.euromondeAttribution.campaign(), ...debugOptions, page_referrer:document.referrer ? new URL(document.referrer).origin : '', send_page_view:true});
    const tag = document.createElement('script'); tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.appendChild(tag);
  }
  function clearAnalyticsCookies() {
    const host = location.hostname.split('.');
    const domains = ['', ...host.map((_,i) => host.slice(i).join('.')).flatMap(h => [h, '.' + h])];
    for (const item of document.cookie.split(';')) {
      const name = item.split('=')[0].trim(); if (!/^(_ga|_gid|_gat)(_|$)/.test(name)) continue;
      for (const domain of domains) document.cookie = name + '=; Max-Age=0; Path=/' + (domain ? '; Domain=' + domain : '') + '; SameSite=Lax';
    }
  }
  const panel = document.createElement('section'); panel.id = 'em-consent'; panel.setAttribute('aria-label',t[0]);
  panel.innerHTML = '<div class="em-consent-copy"><strong></strong><p></p><a></a></div><div class="em-consent-actions"><button type="button" data-choice="reject"></button><button type="button" data-choice="accept"></button></div>';
  panel.querySelector('strong').textContent=t[0]; panel.querySelector('p').textContent=t[1];
  const policy = panel.querySelector('a'); policy.textContent=t[5]; policy.href=t[6];
  panel.querySelector('[data-choice="accept"]').textContent=t[2]; panel.querySelector('[data-choice="reject"]').textContent=t[3];
  const settings = document.createElement('button'); settings.type='button'; settings.id='em-cookie-settings'; settings.textContent=t[4]; settings.setAttribute('aria-controls','em-consent');
  function render() { panel.hidden = choice !== null; settings.hidden = choice === null; settings.setAttribute('aria-expanded', String(!panel.hidden)); }
  function save(allow) {
    const hadLoaded = loaded; choice = allow;
    try {localStorage.setItem(KEY, JSON.stringify({version:1, analytics:allow, at:Date.now()}));} catch (_) {}
    if (allow) activate();
    else {window.euromondeAttribution.setConsent(false); window['ga-disable-' + ID] = true; clearAnalyticsCookies();}
    render(); settings.focus();
    // Unload the already-running Google library after withdrawal.
    if (!allow && hadLoaded) location.reload();
  }
  panel.addEventListener('click', e => {const btn=e.target.closest('[data-choice]'); if(btn) save(btn.dataset.choice === 'accept');});
  settings.addEventListener('click', () => {panel.hidden=false; settings.setAttribute('aria-expanded','true'); panel.querySelector('button').focus();});
  panel.addEventListener('keydown', e => {if(e.key==='Escape' && choice!==null){render();settings.focus();}});
  document.body.append(panel,settings); render();
  document.addEventListener('click',e=>{const el=e.target.closest('[data-umami-event]'); if(el) window.euromondeTrack(el.dataset.umamiEvent,{ubicacion:el.dataset.umamiEventUbicacion});});
  window.addEventListener('storage',e=>{if(e.key===KEY) location.reload();});
  if(choice === true) activate(); else {window.euromondeAttribution.setConsent(false); clearAnalyticsCookies();}
})();
