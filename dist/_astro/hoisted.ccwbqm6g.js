document.querySelectorAll(".mobile-nav a").forEach(t=>{t.addEventListener("click",()=>t.closest("details")?.removeAttribute("open"))});const e=document.querySelector("#budget-form");const v=Array.from(e?.querySelectorAll("[data-step]")??[]),x=Array.from(e?.querySelectorAll("[data-progress]")??[]);let l=0;const L=t=>{l=Math.max(0,Math.min(t,v.length-1)),v.forEach((n,r)=>{n.hidden=r!==l}),x.forEach((n,r)=>{n.classList.toggle("is-active",r===l),n.classList.toggle("is-complete",r<l)})};e?.querySelectorAll("[data-next]").forEach(t=>{t.addEventListener("click",()=>{const n=v[l],o=Array.from(n.querySelectorAll("[required]")).find(i=>!i.checkValidity());if(o){o.reportValidity();return}L(l+1)})});e?.querySelectorAll("[data-prev]").forEach(t=>{t.addEventListener("click",()=>L(l-1))});const c=e?.querySelector(".form-status"),m=e?.querySelector("[data-form-success]"),d=e?.querySelector("[data-submit]"),F=e?.querySelector("[data-new-submission]");
const reopenQuote = e && window.euromondeQuote.bind(e, {
  showInvalid(field) {
    const step = v.indexOf(field?.closest('[data-step]'));
    if (step >= 0) L(step);
    field?.focus();
  },
  pending(active) {
    if (d instanceof HTMLButtonElement) {
      d.disabled = active;
      d.textContent = active ? e.dataset.messageSending : e.dataset.messageSubmit;
    }
    if (active && c) {
      c.classList.remove('is-error');
      c.lastChild.textContent = e.dataset.messageSendingStatus;
    }
  },
  error() {
    if (c) {
      c.classList.add('is-error');
      c.lastChild.textContent = e.dataset.messageError;
    }
  },
  success() {
    e.classList.add('is-submitted');
    if (m instanceof HTMLElement) {
      m.hidden = false;
      m.focus();
    }
    L(0);
  }
});
F?.addEventListener("click",()=>{reopenQuote?.();e?.classList.remove("is-submitted"),m instanceof HTMLElement&&(m.hidden=!0),c&&(c.lastChild.textContent=e.dataset.messagePrivacy??""),e?.querySelector('input:not([type="hidden"])')?.focus()});const q=window.matchMedia("(prefers-reduced-motion: reduce)").matches,a=document.querySelector("[data-reviews-track]"),H=document.querySelector("[data-review-prev]"),k=document.querySelector("[data-review-next]"),C=()=>{const t=a?.querySelector(".review-card");if(!(t instanceof HTMLElement)||!(a instanceof HTMLElement))return 0;const n=Number.parseFloat(getComputedStyle(a).columnGap)||16;return t.offsetWidth+n},b=t=>{if(!(a instanceof HTMLElement))return;const n=C(),r=a.scrollWidth-a.clientWidth;let o=a.scrollLeft+n*t;t>0&&a.scrollLeft>=r-8&&(o=0),t<0&&a.scrollLeft<=8&&(o=r),a.scrollTo({left:o,behavior:q?"auto":"smooth"})};H?.addEventListener("click",()=>b(-1));k?.addEventListener("click",()=>b(1));const p=document.querySelector("[data-process-journey]"),S=Array.from(p?.querySelectorAll(".steps li")??[]);let w=0;const M=()=>{if(w=0,!(p instanceof HTMLElement))return;const t=p.getBoundingClientRect(),n=window.innerHeight*.78,r=window.innerHeight*.3,o=Math.max(0,Math.min(1,(n-t.top)/(t.height+n-r)));p.style.setProperty("--process-progress",o.toFixed(3));const i=Math.min(S.length-1,Math.floor(o*S.length));S.forEach((s,u)=>s.classList.toggle("is-reached",u<=i))},T=()=>{w||(w=window.requestAnimationFrame(M))};window.addEventListener("scroll",T,{passive:!0});window.addEventListener("resize",T);M();if(!q&&"IntersectionObserver"in window){const t=document.querySelectorAll(".section-heading, .wide-photo, .service-card, .international-intro > *, .international-maps > *, .groupage-grid > *, .steps li, .about-grid > *, .professional-card, .reviews-heading, .review-card, .closing-grid > *");t.forEach((r,o)=>{r instanceof HTMLElement&&(r.classList.add("reveal"),r.style.setProperty("--reveal-delay",`${o%4*65}ms`))});const n=new IntersectionObserver((r,o)=>{r.forEach(i=>{i.isIntersecting&&(i.target.classList.add("is-visible"),o.unobserve(i.target))})},{threshold:.12,rootMargin:"0px 0px -45px"});t.forEach(r=>n.observe(r))}
