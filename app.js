const $ = selector => document.querySelector(selector);
const sheet = $('#sheet'), form = $('#request');
const selection = (t,c) => t.name+' / '+c.name;
const themeHash = t => '#theme/'+t.id;
let active, current, opener;
$('#tabs').innerHTML = themes.map(t => `<button role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-label="${t.name}">${t.shortName || t.name}</button>`).join('');
const toggle = $('#theme-toggle'), themeList = $('#theme-list');
const desktopThemes = matchMedia('(min-width:760px)');
themeList.innerHTML = themes.map(t => `<button type="button" data-theme="${t.id}">${esc(t.name)}<span aria-hidden="true">✓</span></button>`).join('');
function closeThemeList(focus = false) {
  themeList.hidden = true;
  toggle.setAttribute('aria-expanded','false');
  if (focus) toggle.focus();
}
toggle.onclick = () => {
  if (!themeList.hidden) return closeThemeList(true);
  themeList.hidden = false;
  toggle.setAttribute('aria-expanded','true');
};
themeList.onclick = event => {
  const button = event.target.closest('[data-theme]');
  if (!button) return;
  select(themes.find(t => t.id === button.dataset.theme));
  history.replaceState(null,'',themeHash(active));
  closeThemeList(true);
};
$('.theme-picker').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) closeThemeList();
});
$('.theme-picker').addEventListener('keydown', event => {
  if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
    event.preventDefault();
    const options = [...themeList.children];
    const i = options.indexOf(document.activeElement);
    if (themeList.hidden) toggle.click();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
      i < 0 ? themes.indexOf(active) : (i + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next].focus();
    return;
  }
  if (event.key === 'Escape' && !themeList.hidden) {
    event.preventDefault();
    closeThemeList(true);
  }
});
desktopThemes.addEventListener('change', () => closeThemeList());
function courseCard(theme, course) {
  const {cover} = coursePhotos(theme, course);
  const coverPhoto = venuePhotos[cover[0]];
  const cardWidth = coverPhoto ? Math.floor(coverPhoto.size[0] / 3) : 400;
  const [morning, , afternoon] = course.days[0];
  return `<button class="course route-card" style="--track:${routeColor(theme)}" data-course="${course.id}" aria-label="${esc(course.name)} 하루 일정 보기" aria-haspopup="dialog">
    <span class="card-visual"${cardWidth < 400 ? ' style="max-width:'+cardWidth+'px"' : ''}><img src="assets/tone57/${cover[0]}.webp?v=61" srcset="${sceneSources(cover[0])}" sizes="(max-width:479px) min(400px, calc(100vw - 36px)), (max-width:759px) calc((100vw - 56px) / 2), (max-width:1000px) min(400px, calc((100vw - 100px) / 2 - 8px)), (max-width:1260px) calc((100vw - 120px) / 3 - 8px), 372px" ${imageSize(cover[0])} loading="lazy" alt="${esc(photoCaption(cover))}"><small>${esc(photoCredit(coverPhoto))}</small></span>
    <strong>${esc(course.name)}</strong><span class="card-intro">${esc(course.blurb)}</span>
    <span class="station-pair">${[[ '오전', morning ], [ '오후', afternoon ]].map(([slot, [place]], i) =>
      `<span class="pair-stop">${rail(i === 0, i === 1)}<small>${slot}</small><b>${esc(place)}</b></span>`).join('')}</span>
    <span class="course-action">하루 일정 보기 <span aria-hidden="true">→</span></span></button>`;
}
$('#panels').innerHTML = themes.map(t => `<div role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}">${t.courses.map(c => courseCard(t,c)).join('')}</div>`).join('');
for (const t of themes) for (const c of t.courses) form.course.add(new Option(selection(t,c),selection(t,c)));
function select(t) {
  active = t;
  closeThemeList();
  $('#theme-value').textContent = (t.shortName || t.name) + ' · 코스 ' + t.courses.length + '개';
  for (const option of themeList.children) option.setAttribute('aria-current', String(option.dataset.theme === t.id));
  for (const theme of themes) {
    const chosen = t === theme, tab = $('#tab-'+theme.id);
    tab.setAttribute('aria-selected',chosen);
    tab.tabIndex = chosen ? 0 : -1;
    $('#panel-'+theme.id).hidden = !chosen;
  }

}
$('#tabs').addEventListener('click',event=>{
  const tab=event.target.closest('button');
  if (!tab) return;
  select(themes.find(t=>'tab-'+t.id===tab.id));
  history.replaceState(null,'',themeHash(active));
});
$('#tabs').addEventListener('keydown',event=>{
  const i=themes.indexOf(active), n=themes.length;
  const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[event.key];
  if(next===undefined)return;
  event.preventDefault();
  const tab=$('#tab-'+themes[next].id); tab.click(); tab.focus({preventScroll:true});
});
function openCourse(c) {
  current=c;
  opener=$('#panel-'+active.id+' [data-course="'+c.id+'"]');
  $('#sheet-title').textContent=c.name;
  const notes = [['추천 대상', c.fit], ['학년 단체 운영', c.group], ['유의사항', c.note]];
  const stations = [
    ['출발', '학교', '학교에서 버스로 출발합니다.'],
    ...c.days[0].map(([place, action], i) => [['오전', '점심', '오후'][i], place, action]),
    ['복귀', '학교', '체험을 마치고 학교로 돌아옵니다.']
  ];
  const {scenes} = coursePhotos(active, c);
  function photoLinks(slot) {
    if (!['오전', '오후'].includes(slot)) return '';
    const links = new Map();
    scenes.forEach(([file], index) => {
      const photo = venuePhotos[file];
      if (photo?.slot === slot && !links.has(photo.venue)) links.set(photo.venue, index);
    });
    if (!links.size) {
      const earlyCourse = !c.captions;
      const positions = slot === '오전' ? (earlyCourse ? [2,3] : [1,2]) : (earlyCourse ? [5,6] : [4,5]);
      const index = scenes.findIndex(([file]) => !venuePhotos[file] && positions.some(pos => file.endsWith('-' + pos)));
      if (index >= 0) links.set('', index);
    }
    return [...links].map(([name, index]) => '<button type="button" class="view-stop-photo" data-slide="' + index + '" aria-label="' + esc(name || slot) + ' 사진 보기">' + (links.size > 1 ? esc(name) + ' ' : '') + '사진 보기</button>').join('');
  }
  $('#detail').innerHTML = `<section class="day-map" style="--track:${routeColor(active)}"><h3>하루 일정</h3>
    <ol>${stations.map(([slot, place, action], i) => `<li>${rail(i === 0, i === 4)}<span class="day-slot">${slot}</span><div><strong>${esc(place)}</strong><p>${esc(action)}</p>${photoLinks(slot)}</div></li>`).join('')}</ol></section>
    <div class="course-gallery"></div>
    <dl class="course-notes">${notes.filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  if(!sheet.open)sheet.showModal();
  const go = mountGallery($('.course-gallery'), scenes);
  for (const button of sheet.querySelectorAll('[data-slide]')) {
    button.onclick = () => {
      go(Number(button.dataset.slide));
      const track = sheet.querySelector('.gallery-track');
      track.focus({preventScroll:true});
      track.scrollIntoView({block:'center', behavior:'instant'});
    };
  }
  sheet.scrollTop = 0;
}
$('#panels').onclick=event=>{
  const card=event.target.closest('[data-course]');
  if (!card) return;
  const course = active.courses.find(c => c.id === card.dataset.course);
  history.replaceState({card:course.id, y:scrollY}, '', themeHash(active));
  history.pushState({fromList:true}, '', themeHash(active) + '/' + course.id);
  openCourse(course);
};
let afterCourseClose;
function closeCourse() {
  if (history.state?.fromList) {
    if (!closingCourse) { closingCourse = true; history.back(); }
  } else {
    history.replaceState(null, '', themeHash(active));
    restore();
  }
}
let closingCourse = false;
$('#close').onclick=closeCourse;
sheet.addEventListener('cancel',event=>{event.preventDefault();closeCourse();});
sheet.onclick=event=>{if(event.target===sheet){const r=sheet.getBoundingClientRect();if(event.clientY<r.top||event.clientY>r.bottom||event.clientX<r.left||event.clientX>r.right)closeCourse();}};
function restore(){
  closingShare = false;
  const [,id,course]=location.hash.split('/');
  const t=themes.find(t=>t.id===id && location.hash.startsWith('#theme/'));
  select(t || active || themes[0]);
  const c=t?.courses.find(c=>c.id===course);
  closingCourse = false;
  if (c) {
    if ($('#share-sheet').open && !history.state?.sharing) $('#share-sheet').close();
    if ($('#consult-sheet').open) $('#consult-sheet').close();
    if (!sheet.open || current !== c) openCourse(c);
    if (history.state?.sharing && !$('#share-sheet').open) openShare();
    return;
  }
  if ($('#share-sheet').open) $('#share-sheet').close();
  const wasOpen = sheet.open;
  if (wasOpen) sheet.close();
  if (t && history.state?.card) {
    scrollTo({top:history.state.y, behavior:'instant'});
    $('#panel-'+t.id+' [data-course="'+history.state.card+'"]')?.focus({preventScroll:true});
  } else if (t && wasOpen && opener) {
    opener.scrollIntoView({block:'center',behavior:'instant'});
    opener.focus({preventScroll:true});
  } else if (t) {
    $('#courses').scrollIntoView({behavior:'instant'});
    if (wasOpen) (desktopThemes.matches ? $('#tab-'+t.id) : toggle).focus({preventScroll:true});
  }
  if (afterCourseClose) {
    const action = afterCourseClose;
    afterCourseClose = null;
    action();
  }
}
window.addEventListener('popstate', () => {
  closingConsult = false;
  if (history.state?.consulting) {
    if (!choiceSheet.open && !consultation.open) choiceSheet.showModal();
    return;
  }
  if (choiceSheet.open || consultation.open) {
    if (choiceSheet.open) choiceSheet.close();
    if (consultation.open) consultation.close();
    updatePill();
    const trigger = consultOpener;
    trigger?.focus({preventScroll:true});
    // Fragment history restoration can move focus after popstate returns.
    if (location.hash === '#main') requestAnimationFrame(() => {
      if (document.activeElement === document.querySelector('#main')) trigger?.focus({preventScroll:true});
    });
    return;
  }
  restore();
});
const consultation = $('#consult-sheet');
const choiceSheet = $('#consult-choice');
let consultOpener, selectedCourse;
const choiceCall = $('#choice-call');
choiceCall.href = phoneHref;
choiceCall.querySelector('small').textContent = settings.phone;
function chooseConsult(trigger, course = '') {
  consultOpener = trigger;
  selectedCourse = course;
  history.pushState({...history.state, consulting:true}, '', location.href);
  choiceSheet.showModal();
}
$('#callback').onclick = () => {
  choiceSheet.close();
  openConsult(consultOpener, selectedCourse);
};
$('#choice-close').onclick = closeConsult;
choiceSheet.oncancel = event => { event.preventDefault(); closeConsult(); };

function fitConsult() {
  if (!consultation.open) return;
  const viewport = window.visualViewport;
  const height = viewport?.height ?? innerHeight;
  const top = viewport?.offsetTop ?? 0;
  consultation.style.setProperty('--visible-height', height + 'px');
  consultation.style.setProperty('--bottom-gap', Math.max(0, document.documentElement.clientHeight - top - height) + 'px');
  const field = document.activeElement;
  const editing = form.contains(field) && field.matches('input,textarea,select,summary');
  consultation.classList.toggle('compact', form.contains(field) || height < 540 || height < document.documentElement.clientHeight - 1);
  if (editing) {
    const scroller = form.querySelector('.form-scroll');
    const box = scroller.getBoundingClientRect();
    const target = field.type === 'checkbox' ? field.closest('label') : field;
    const rect = target.getBoundingClientRect();
    if (rect.top < box.top + 8) scroller.scrollTop += rect.top - box.top - 8;
    else {
      const bottom = field.getAttribute('aria-invalid') === 'true'
        ? Math.max(rect.bottom, fieldError.getBoundingClientRect().bottom) : rect.bottom;
      if (bottom > box.bottom - 8) scroller.scrollTop += bottom - box.bottom + 8;
    }
  }
}
const queueFit = () => requestAnimationFrame(fitConsult);
window.visualViewport?.addEventListener('resize', queueFit);
window.visualViewport?.addEventListener('scroll', queueFit);
window.addEventListener('resize', queueFit);
consultation.addEventListener('focusin', queueFit);
function updateSelectedCourse() {
  const summary = $('#selected-course');
  summary.textContent = form.course.value;
  summary.hidden = !form.course.value;
}
form.course.addEventListener('change', updateSelectedCourse);
function openConsult(trigger, course = '') {
  consultOpener = trigger;
  form.course.value = course;
  updateSelectedCourse();
  form.querySelector('details').open = Boolean(course);
  form.hidden = false;
  $('#result').hidden = true;
  clearFieldError();
  consultation.showModal();
  fitConsult();
  form.querySelector('.form-scroll').scrollTop = 0;
}
let closingConsult = false;
function closeConsult() {
  if (!closingConsult) { closingConsult = true; history.back(); }
}
$('#consult-close').onclick = closeConsult;
consultation.addEventListener('cancel', event => {
  event.preventDefault();
  closeConsult();
});
for (const dialog of [choiceSheet, consultation]) dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientY < r.top || event.clientY > r.bottom || event.clientX < r.left || event.clientX > r.right) closeConsult();
});
document.querySelectorAll('[data-consult]').forEach(button => {
  button.onclick = () => chooseConsult(button);
});
$('#pick').onclick = () => {
  const choice = selection(active,current);
  afterCourseClose = () => chooseConsult(opener, choice);
  closeCourse();
};
for (const modal of [sheet, choiceSheet, consultation, $('#share-sheet')]) {
  modal.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const items = [...modal.querySelectorAll('button,input,textarea,select,summary,a[href]')].filter(el => el.checkVisibility() && !el.disabled);
    const first = items[0], last = items.at(-1);
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
}
const sharing = $('#share-sheet');
const linkField = $('#share-url');
function showShareLink() {
  $('#share-fallback').hidden = false;
}
function openShare() {
  const url = new URL(location.href);
  url.hash = themeHash(active) + '/' + current.id;
  const title = '갤럭시관광 현장체험학습 — ' + current.name;
  const body = encodeURIComponent(title + '\n' + url.href);
  $('#share-course').textContent = title;
  linkField.value = url.href;
  $('#share-sms').href = 'sms:?&body=' + body;
  $('#share-mail').href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + body;
  $('#share-fallback').hidden = true;
  $('#share-status').textContent = '';
  sharing.showModal();
}
$('#share').onclick = () => {
  history.pushState({...history.state, sharing:true}, '', location.href);
  openShare();
};
for (const link of sharing.querySelectorAll('a')) link.onclick = showShareLink;
$('#share-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(linkField.value);
    $('#share-status').textContent = '링크를 복사했습니다.';
  } catch {
    showShareLink();
    linkField.focus();
    linkField.select();
  }
};
$('#share-native').onclick = async () => {
  if (typeof navigator.share !== 'function') {
    showShareLink();
    $('#share-status').textContent = '이 브라우저에서는 코스 링크를 복사해 다른 앱에 붙여 넣을 수 있습니다.';
    linkField.focus();
    linkField.select();
    return;
  }
  try {
    const text = $('#share-course').textContent;
    await navigator.share({title:text, text, url:linkField.value});
  } catch (error) {
    if (error.name !== 'AbortError') showShareLink();
  }
};
let closingShare = false;
function closeShare() {
  if (closingShare || !sharing.open) return;
  if (history.state?.sharing) {
    closingShare = true;
    history.back();
  }
  else sharing.close();
}
$('#share-close').onclick = closeShare;
sharing.addEventListener('cancel', event => { event.preventDefault(); closeShare(); });
sharing.addEventListener('close', () => { if (sheet.open) $('#share').focus({preventScroll:true}); });
sharing.addEventListener('click', event => {
  if (event.target !== sharing) return;
  const r = sharing.getBoundingClientRect();
  if (event.clientY < r.top || event.clientY > r.bottom || event.clientX < r.left || event.clientX > r.right) closeShare();
});
restore();
const videoSheet = $('#video');
const player = $('#video-player');
const safetyVideos = {
  student: { summary: "학생 탑승 안전수칙 글로 보기", rules: ["차량 번호와 목적지를 확인한 뒤 차례대로 탑승합니다.","앉으면 안전벨트의 꼬임을 펴고 버클을 채운 뒤 당겨서 확인합니다.","운행 중에는 자리에 앉아 통로 이동과 장난을 삼갑니다.","연기나 불꽃을 발견하면 즉시 큰 소리로 알립니다.","차량이 완전히 멈추고 하차 안내를 받을 때까지 안전벨트를 매고 앉아 있습니다.","휴게소에서 다시 탈 때는 차량 번호와 출발 시각을 확인하고 안전벨트를 맵니다."], title: '학생 탑승 안전안내', src: settings.studentVideo, poster: 'assets/video/student-safety-poster.jpg', duration: '5:08' },
  driver: { summary: "운전원 안전점검 글로 보기", rules: ["탑승 위치가 불명확하거나 장소 이름이 비슷하면 배차 담당자에게 확인합니다.","배차가 바뀌면 변경된 일정과 경로를 다시 확인합니다.","운전석과 승객석의 청결 상태, 통로와 출입문 주변의 장애물을 확인합니다.","통로에서 이동하거나 짐을 정리하는 사람이 있는지 살피고 모든 승객의 착석을 확인합니다.","제한속도와 교통신호를 지키고 안전거리를 충분히 확보합니다.","교차로와 횡단보도에서는 보행자와 주변 차량을 살핍니다.","목적지에서 안전하게 정차한 뒤 승객의 하차를 안내합니다."], title: '운전원 안전점검', src: settings.driverVideo, poster: 'assets/video/driver-rules-poster.jpg', duration: '6:20' }
};
let videoOpener;
$('#videos').innerHTML = Object.entries(safetyVideos).map(([key, video]) => `
  <div class="safety-item"><button type="button" data-video="${key}" aria-haspopup="dialog" aria-controls="video">
    <figure><img loading="lazy" src="assets/tone57/${key}.webp" srcset="assets/small58/${key}.webp 640w, assets/tone57/${key}.webp 1672w" sizes="auto, 100vw" alt="" width="1672" height="941"><figcaption>체험 예시 이미지</figcaption>${video.src ? '<i aria-hidden="true"></i>' : ''}</figure>
    <span><strong>${video.title}</strong><small class="video-state">${video.src ? '영상 보기 · ' + video.duration : '준비 중'}</small></span>
  </button><details><summary>${video.summary}</summary><ul>${video.rules.map(rule => `<li>${esc(rule)}</li>`).join('')}</ul></details></div>`).join('');

$('#videos').onclick = event => {
  const card = event.target.closest('[data-video]');
  if (!card) return;
  const key = card.dataset.video;
  const video = safetyVideos[key];
  videoOpener = card;
  $('#video-title').textContent = video.title;
  $('#video-pending').hidden = Boolean(video.src);
  player.hidden = !video.src;
  videoSheet.showModal();
  if (video.src) {
    player.poster = video.poster;
    player.src = video.src;
    player.play().catch(() => {}); // 기본 재생 버튼으로 다시 시작할 수 있다.
  }
};
const closeVideo = videoSheet.querySelector('button');
closeVideo.addEventListener('keydown', event => {
  if (event.key === 'Tab' && event.shiftKey) {
    event.preventDefault();
    if (!player.hidden) player.focus();
  }
});
$('#video-focus-end').addEventListener('focus', () => closeVideo.focus());
videoSheet.addEventListener('close', () => {
  if (videoSheet.open) return;
  player.pause();
  player.currentTime = 0;
  player.removeAttribute('src');
  player.load();
  videoOpener?.focus({preventScroll:true});
});
$('#scopes').innerHTML=['버스','예약','인솔','진행','상담하며 결정'].map(s=>`<label><input type="checkbox" name="scope" value="${s}" ${s==='예약'?'aria-describedby="reservation-note"':''}>${s}</label>`).join('');
if(settings.inquiryEndpoint){form.action=settings.inquiryEndpoint;$('#demo').hidden=true;}
if (settings.smsNumber) $('#demo').textContent = '작성하신 내용으로 상담 문자를 준비합니다.';
const fieldError = $('#field-error');
const fieldHints = {
  school: '학교명이 필요합니다.',
  grade: '학년이 필요합니다.',
  people: '예상 인원은 1명 이상의 정수입니다.',
  period: '희망 시기가 필요합니다.',
  contact: '회신받을 전화번호나 이메일이 필요합니다.',
  consent: '상담을 요청하려면 정보 수집·이용 동의가 필요합니다.'
};
function clearFieldError() {
  const previous = form.querySelector('[aria-describedby="field-error"]');
  if (previous) {
    previous.removeAttribute('aria-describedby');
    previous.removeAttribute('aria-invalid');
  }
  fieldError.hidden = true;
  fieldError.textContent = '';
}
form.addEventListener('invalid', event => {
  event.preventDefault();
  const field = event.target;
  if (field !== form.querySelector(':invalid')) return;
  clearFieldError();
  (field.closest('label, .contact-row')).after(fieldError);
  fieldError.className = 'wide';
  fieldError.hidden = false;
  fieldError.textContent = field.name === 'contact' && field.value ? (field.type === 'tel' ? '전화번호 형식이 맞지 않습니다.' : '이메일 주소 형식이 맞지 않습니다.') : fieldHints[field.name];
  field.setAttribute('aria-describedby', fieldError.id);
  field.setAttribute('aria-invalid','true');
  field.focus();
  queueFit();
}, true);
form.addEventListener('input', event => {
  if (event.target.getAttribute('aria-describedby') === fieldError.id && event.target.validity.valid) clearFieldError();
});
form.addEventListener('reset', clearFieldError);
const method = $('#contact-method');
const contactDrafts = {tel:'', email:''};
function setContactMethod() {
  const input = form.contact;
  input.type = input.inputMode = input.autocomplete = method.value;
  input.placeholder = method.value === 'tel' ? '전화번호' : '이메일 주소';
  input.setCustomValidity('');
  clearFieldError();
}
method.onchange = () => {
  contactDrafts[form.contact.type] = form.contact.value;
  setContactMethod();
  form.contact.value = contactDrafts[method.value];
  form.contact.oninput();
  form.contact.focus();
};
form.contact.oninput = () => {
  const input = form.contact;
  const badPhone = input.type === 'tel' && input.value && !/^\+?[\d ()-]+$/.test(input.value);
  input.setCustomValidity(badPhone || (input.type === 'tel' && input.value && input.value.replace(/\D/g,'').length < 7) ? '전화번호 형식이 맞지 않습니다.' : '');
};
form.onsubmit=event=>{
  for(const field of form.querySelectorAll('input[required]:not([type=checkbox])')){
    if(!field.value.trim()){event.preventDefault();field.value='';field.reportValidity();return;}
  }
  if(settings.inquiryEndpoint && !settings.smsNumber)return;
  event.preventDefault();
  const result=$('#result'), scopes=new FormData(form).getAll('scope');
  const body = [
    '현장체험 상담 요청',
    '코스 · ' + (form.course.value || '상담하며 결정'),
    '학교 · ' + form.school.value.trim(),
    '인원 · ' + form.people.value + '명',
    '시기 · ' + form.period.value.trim(),
    '연락처 · ' + form.contact.value.trim(),
    '범위 · ' + (scopes.join(', ') || '상담하며 결정'),
    ...[['학년',form.grade],['출발·귀교',form.preferredTimes],['추가 내용',form.notes]]
      .filter(([,field]) => field.value.trim()).map(([label,field]) => label + ' · ' + field.value.trim())
  ].join('\n');
  result.innerHTML = '<p></p><details class="inquiry-preview"><summary>작성한 내용 확인</summary><p></p></details><div class="consult-actions"><a id="retry-sms">문자 앱 열기</a><a id="result-call"></a><button id="copy-inquiry">내용 복사</button></div><textarea id="copy-text" aria-label="복사할 상담 내용" readonly hidden></textarea><small role="status"></small>';
  const sms = $('#retry-sms');
  $('#result-call').href = phoneHref;
  $('#result-call').textContent = '대표번호 · ' + settings.phone;
  const message = result.querySelector('p');
  if (settings.smsNumber) {
    sms.href = 'sms:' + settings.smsNumber.replace(/[^+0-9]/g,'') + '?&body=' + encodeURIComponent(body);
    message.textContent = '문자 앱에서 전송을 눌러 주시면 접수됩니다.';
    if (settings.inquiryEndpoint) {
      const target = document.querySelector('#inquiry-delivery') || document.createElement('iframe');
      target.hidden = true;
      target.name = target.id = 'inquiry-delivery';
      if (!target.isConnected) document.body.append(target);
      form.target = target.name;
      HTMLFormElement.prototype.submit.call(form);
      form.removeAttribute('target');
    }
    sms.click();
  } else {
    sms.remove();
    message.textContent = '시안에서는 상담 내용이 전송되지 않습니다. 대표번호로 상담하실 수 있습니다.';
  }
  $('#copy-inquiry').onclick = async () => {
    try {
      await navigator.clipboard.writeText(body);
      result.querySelector('[role=status]').textContent = '상담 내용을 복사했습니다.';
    } catch {
      const field = $('#copy-text');
      field.hidden = false;
      field.value = body;
      field.focus();
      field.select();
    }
  };
  form.reset();
  contactDrafts.tel = contactDrafts.email = '';
  setContactMethod();
  form.hidden = true;
  result.hidden = false;
  result.focus();
  form.querySelector('.form-scroll').scrollTop = 0;

};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scope = $('.service-route'), panel = $('.service-panel');
const beats = [...scope.querySelectorAll('.beats > li')];
const stripes = [...scope.querySelectorAll('.scope-stripe i')];
let scopeFrame = 0;
function paintScope() {
  scopeFrame = 0;
  const pinned = scope.classList.contains('pinned');
  const start = parseFloat(getComputedStyle(panel).top) || 0;
  const travel = Math.max(1, scope.offsetHeight - panel.offsetHeight);
  const beat = Math.max(0, Math.min(4, Math.round((start - scope.getBoundingClientRect().top) * 4 / travel)));
  beats.forEach((row, i) => {
    row.classList.toggle('active', i === beat);
    row.inert = pinned && i !== beat;
  });
  stripes.forEach((band, i) => band.classList.toggle('upcoming', pinned && i > beat));
}
function measureScope() {
  scope.classList.add('pinned');
  const fits = document.documentElement.clientHeight >= 630 && panel.scrollHeight <= innerHeight + 1 &&
    beats.every(row => row.querySelector('picture').clientHeight >= 96);
  scope.classList.toggle('pinned', !reducedMotion.matches && CSS.supports('height','1svh') && fits);
  scope.style.setProperty('--snap-step', (scope.offsetHeight - panel.offsetHeight) / 4 + 'px');
  paintScope();
  updatePill();
}
function queueScope() {
  if (!scopeFrame) scopeFrame = requestAnimationFrame(paintScope);
}
let swipe;
let lastWheelAt = -Infinity, lastWheelDelta = 0, wheelTarget = -1;
function scopePosition() {
  const start = scope.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(panel).top);
  const step = (scope.offsetHeight - panel.offsetHeight) / 4;
  return {start, step, position:(scrollY - start) / step};
}
scope.addEventListener('wheel', event => {
  if (!scope.classList.contains('pinned') || !event.cancelable || event.ctrlKey ||
      event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  const {start, step, position} = scopePosition();
  if (position < -.04 || position > 4.04) return;
  const now = performance.now();
  const interval = now - lastWheelAt;
  const delta = event.deltaY;
  const direction = Math.sign(delta);
  const next = Math.round(position) + direction;
  // Separated, equal wheel notches can start a new step after the panel settles.
  // Keep closely spaced trackpad samples and their decaying tail on one step.
  const notch = interval >= 80 && Math.abs(position - wheelTarget) < .04 &&
    delta === lastWheelDelta && (event.deltaMode !== 0 || Math.abs(delta) >= 40);
  const continuing = direction === Math.sign(lastWheelDelta) && interval < 180 && !notch;
  lastWheelAt = now;
  lastWheelDelta = delta;
  if (!continuing && (next < 0 || next > 4)) {
    lastWheelDelta = 0;
    wheelTarget = -1;
    return;
  }
  event.preventDefault();
  if (continuing) return;
  wheelTarget = next;
  scrollTo({top:start + next * step, behavior:'smooth'});
}, {passive:false});
scope.addEventListener('touchstart', event => {
  swipe = null;
  if (!scope.classList.contains('pinned') || event.touches.length !== 1) return;
  const {start, step, position} = scopePosition();
  if (position < -.04 || position > 4.04) return;
  const {clientX:x, clientY:y} = event.touches[0];
  swipe = {start, step, beat:Math.max(0,Math.min(4,Math.round(position))), x, y, committed:false};
}, {passive:true});
scope.addEventListener('touchmove', event => {
  if (!swipe || event.touches.length !== 1 || !event.cancelable) return;
  const finger = event.touches[0];
  const dy = swipe.y - finger.clientY;
  if (swipe.committed) { event.preventDefault(); return; }
  if (Math.abs(dy) <= Math.abs(finger.clientX - swipe.x)) return;
  const next = swipe.beat + Math.sign(dy);
  if (next < 0 || next > 4) { swipe = null; return; }
  event.preventDefault();
  if (Math.abs(dy) >= 26) {
    swipe.committed = true;
    scrollTo({top:swipe.start + next * swipe.step, behavior:'smooth'});
  }
}, {passive:false});
for (const type of ['touchend', 'touchcancel']) scope.addEventListener(type, () => { swipe = null; });

window.addEventListener('resize', measureScope);
document.fonts.ready.then(measureScope);
reducedMotion.addEventListener('change', measureScope);
window.addEventListener('scroll', queueScope, {passive:true});
measureScope();
function updatePill() {
  const box = scope.getBoundingClientRect();
  const stickyTop = parseFloat(getComputedStyle(panel).top) || 0;
  const holding = scope.classList.contains('pinned') &&
    box.top <= stickyTop + 1 && box.bottom >= innerHeight - 1;
  $('.consult-pill').hidden = !holding || Boolean($('dialog[open]'));
}
window.addEventListener('scroll', updatePill, {passive:true});
window.addEventListener('resize', updatePill);
const modalState = new MutationObserver(updatePill);
document.querySelectorAll('dialog').forEach(dialog => modalState.observe(dialog, {attributes:true, attributeFilter:['open']}));
updatePill();

const timeline = document.querySelector('#steps');
const stops = [...timeline.children];
let timelineFrame = 0;
let farthest = 0;
function drawTimeline() {
  timelineFrame = 0;
  if (reducedMotion.matches) return;
  const bounds = timeline.getBoundingClientRect();
  const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
  const readingLine = innerHeight * .59;
  const nearEnd = Math.max(0, 1 - remaining / 100);
  farthest = Math.max(farthest, Math.min(bounds.height, readingLine + (innerHeight - readingLine) * nearEnd - bounds.top));
  const positions = stops.map(stop => [stop.offsetTop - timeline.offsetTop, stop.offsetHeight]);
  stops.forEach((stop, i) => {
    const [top, height] = positions[i];
    const length = i === stops.length - 1 ? 19 : height;
    const fill = Math.max(0, Math.min(1, (farthest - top) / length));
    stop.style.setProperty('--fill', fill.toFixed(3));
  });
}
function queueTimeline() {
  if (!timelineFrame && !reducedMotion.matches) timelineFrame = requestAnimationFrame(drawTimeline);
}
function measureTimeline() {
  if (reducedMotion.matches) stops.forEach(stop => stop.style.removeProperty('--fill'));
  else drawTimeline();
}
window.addEventListener('scroll', queueTimeline, {passive:true});
window.addEventListener('resize', queueTimeline);
reducedMotion.addEventListener('change', measureTimeline);
measureTimeline();

const sourceGroups = new Map();
for (const photo of Object.values(venuePhotos)) {
  if (!sourceGroups.has(photo.venue)) sourceGroups.set(photo.venue, new Map());
  sourceGroups.get(photo.venue).set(photo.url, photo);
}
$('#venue-sources').innerHTML = [...sourceGroups].map(([venue, items]) =>
  '<section><h3>' + esc(venue) + '</h3><ul>' + [...items.values()].map(p =>
    '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.caption) +
    '</a><small>' + esc([p.title, ...new Set([p.agency, p.author].filter(Boolean))].join(' · ')) + ' · <a href="' +
    esc(p.licenseURL) + '" target="_blank" rel="noopener noreferrer">' + esc(p.license) + '</a></small></li>'
  ).join('') + '</ul></section>').join('') +
  '<a href="https://archive.visitseoul.net/ko/page/copyright">서울관광 아카이브 저작권 정책</a>';
