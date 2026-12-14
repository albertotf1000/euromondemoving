(() => {
  const madrid = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const isQa = document.documentElement.hasAttribute('data-euromonde-qa');

  function reference(date) {
    const stamp = madrid.format(date).replace(/:/g, '').replace(/-/g, '').replace(' ', '-');
    const suffix = String(crypto.getRandomValues(new Uint16Array(1))[0] % 1000).padStart(3, '0');
    return [isQa ? 'QA-EM' : 'EM', stamp, suffix].join('-');
  }

  function populate(form) {
    const date = new Date();
    const id = reference(date);
    const attribution = window.euromondeAttribution?.current();
    const fields = {
      subject: [isQa ? '[PRUEBA]' : '', form.dataset.formSubject, '·', id].filter(Boolean).join(' '),
      'referencia-solicitud': id,
      'pagina-origen': location.origin + location.pathname,
      pagina: form.dataset.pageLabel || document.title,
      'fecha-solicitud': date.toLocaleString('es-ES', {
        timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'medium'
      }),
      procedencia: attribution?.referrer || attribution?.channel || 'Sin atribución',
      'canal-adquisicion': attribution?.channel || 'Sin atribución',
      fuente: attribution?.detected || '',
      medio: attribution?.via || '',
      'senal-clic': attribution?.signal || '',
      'pagina-entrada': attribution?.landing || '',
      'utm-source': attribution?.source || '',
      'utm-medium': attribution?.medium || '',
      'utm-campaign': attribution?.campaign || ''
    };
    for (const [name, value] of Object.entries(fields)) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.value = value;
    }
  }

  window.euromondeQuote = {
    bind(form, ui) {
      let sending = false;
      let completed = false;
      let started = false;

      function resetJourney() {
        completed = false;
        started = false;
      }

      form.addEventListener('input', event => {
        if (!event.target.matches('input:not([type="hidden"]):not([name="bot-field"]), select, textarea')) return;
        if (completed) {
          if (!ui.startOnEdit) return;
          resetJourney();
        }
        if (started || !window.euromondeTrack?.('Formulario iniciado')) return;
        started = true;
      });

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending || completed) return;
        if (!form.checkValidity()) {
          ui.showInvalid?.(form.querySelector(':invalid'));
          form.reportValidity();
          return;
        }
        if (form.elements.namedItem('bot-field')?.value) return;

        sending = true;
        ui.pending(true);
        try {
          populate(form);
          const body = new URLSearchParams(new FormData(form));
          body.set('form-name', form.name);
          const response = await fetch('/__forms.html', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body,
            cache: 'no-store'
          });
          if (!response.ok || response.type === 'opaque') throw new Error('Netlify Forms');
        } catch {
          ui.error();
          sending = false;
          ui.pending(false);
          return;
        }

        completed = true;
        sending = false;
        ui.pending(false);
        form.reset();
        ui.success();
        window.euromondeTrack?.('Formulario enviado');
      });
      return resetJourney;
    }
  };
})();
