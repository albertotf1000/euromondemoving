(() => {
  const key = 'euromonde_attribution_v2';
  const fields = ['source', 'medium', 'campaign'];
  const expiry = 30 * 60 * 1000;
  const cleanLabel = value =>
    typeof value === 'string' && /^[\p{L}\d][\p{L}\d ._+-]{0,99}$/u.test(value) ? value.trim() : '';
  const query = new URLSearchParams(location.search);
  const entry = Object.fromEntries(fields.map(field => [field, cleanLabel(query.get('utm_' + field))]));
  let referrer = '';
  try {
    const url = new URL(document.referrer);
    if (/^https?:$/.test(url.protocol)) referrer = url.origin;
  } catch {}
  const internal = referrer === location.origin;
  const host = internal || !referrer ? '' : new URL(referrer).hostname.replace(/^www\./,'');
  const signal = ['gclid','gbraid','wbraid','msclkid','ttclid','fbclid']
    .find(k => /^[\w.-]{1,512}$/.test(query.get(k) || '')) || '';
  const tagged = signal || Object.values(entry).some(Boolean);
  function classify() {
    let source = entry.source.toLowerCase() || host;
    let medium = entry.medium.toLowerCase();
    const result = channel => ({...entry, channel, signal, detected:source, via:medium,
      referrer:internal ? '' : referrer, landing:location.pathname});
    if (['gclid','gbraid','wbraid','msclkid','ttclid'].includes(signal)) {
      const vendor = signal === 'msclkid' ? 'bing' : signal === 'ttclid' ? 'tiktok' : 'google';
      source = entry.source || vendor;
      medium ||= vendor === 'tiktok' ? 'paid_social' : 'cpc';
      return result({google:'Google Ads',bing:'Microsoft Ads',tiktok:'TikTok Ads'}[vendor]);
    }
    if (signal === 'fbclid' && !entry.source && !/(facebook|instagram)/.test(host)) source = 'meta';
    const google = /^(www\.)?google(?:\.[a-z]{2,3}(?:\.[a-z]{2})?)?$/.test(source);
    const social = /(^|\.)(meta|fb|ig|instagram|facebook|linkedin|tiktok|twitter|x|t\.co|pinterest|whatsapp)(\.com)?$/.test(source);
    if (/^(cpc|ppc|paid.*|social[_ -]paid|display|cpm|cpa|retargeting)$/.test(medium))
      return result(google ? 'Google Ads' : social || medium.includes('social') ? 'Redes de pago' : 'Pago');
    if (medium === 'email') return result('Email');
    if (/(^|\.)(chatgpt|chat\.openai|perplexity|claude|gemini\.google|copilot\.microsoft|deepseek)(\.(com|ai))?$/.test(source)) {
      medium ||= 'referral';
      return result(source.includes('chat') ? 'ChatGPT' : 'Otros asistentes IA');
    }
    if (social || signal || medium === 'social') {
      medium ||= 'social';
      return result('Redes sociales');
    }
    if (medium === 'organic' || (!medium && !entry.source && (google || /(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$/.test(host)))) {
      medium = 'organic';
      return result((google ? 'Google orgánico' : 'Búsqueda orgánica') + (entry.medium ? '' : ' (estimado)'));
    }
    if (medium === 'referral' || (host && !tagged)) {
      medium ||= 'referral';
      return result('Referido');
    }
    return result(internal || tagged ? 'Sin atribución' : 'Directo (estimado)');
  }
  let allowed = false;
  let held = null;

  function read() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (saved && Date.now() >= saved.at && Date.now() - saved.at < expiry) return saved;
    } catch {}
    return null;
  }

  function current() {
    if (!allowed) return null;
    const now = Date.now();
    const previous = held && now - held.at < expiry ? held : read();
    const attribution = previous || classify();
    held = { ...attribution, at: now };
    try { sessionStorage.setItem(key, JSON.stringify(held)); } catch {}
    return held;
  }

  window.euromondeAttribution = {
    current,
    setConsent(value) {
      allowed = value === true;
      try { sessionStorage.removeItem('euromonde_attribution_v1'); } catch {}
      if (!allowed) {
        held = null;
        try { sessionStorage.removeItem(key); } catch {}
        return;
      }
      if (!held && (tagged || host)) {
        held = { ...classify(), at: Date.now() };
      }
      current();
    },
    campaign() {
      const attribution = current();
      if (!attribution) return {};
      const paid = attribution.signal && attribution.signal !== 'fbclid';
      const values = {...attribution, source:attribution.source || (paid ? attribution.detected : ''),
        medium:attribution.medium || (paid || attribution.source ? attribution.via : '')};
      return Object.fromEntries(fields
        .map(field => ['campaign_' + (field === 'campaign' ? 'name' : field), cleanLabel(values[field])])
        .filter(([, value]) => value));
    }
  };
})();
