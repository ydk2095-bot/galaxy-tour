const phoneHref = 'tel:' + settings.phone.replace(/[^+0-9]/g, '');
﻿const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelector('#company').innerHTML = `<strong>${esc(settings.company)}</strong><span>${esc(settings.address)}</span><a href="${phoneHref}">대표번호 ${esc(settings.phone)}</a>`;
