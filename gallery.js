const courseCaptions = {
  'science-a': ['로봇 전시 관람', '로봇 팔의 움직임 관찰', '숲에서 함께하는 네트 체험', '숲길 이동'],
  'science-b': ['과학관 탐구 수업', '확대경으로 표본 관찰', '조별 놀이공원 탐방', '친구들과 놀이기구 이용'],
  'science-c': ['보행 로봇 전시', '로봇 관절 관찰', '수조 속 가오리 관찰', '수중 생물 탐방'],
  'auto-a': ['차량 실내 디자인 관찰', '내장재 색과 질감 비교', '성수 연무장길 산책', '버스 안전띠 착용'],
  'auto-b': ['차체 조립 공정 관람', '차체 골격 관찰', '스타필드에서 휴식', '버스에서 출발 준비'],
  'auto-c': ['전시 차량과 자동차 모형 관찰', '전시 차량의 구조 관찰', '미디어아트 감상', '영상이 채우는 공간'],
  'history-a': ['옥사 외벽 관찰', '독립운동 전시 자료 관람', '조별 실내 미션', '학교 앞 하차'],
  'history-b': ['옛 거리 사진 관람', '전시 자료 속 생활용품 관찰', '친구들과 범퍼카 이용', '버스 승차 대기'],
  'history-c': ['토기와 석기 관찰', '전시 도자기 비교', '전망대에서 북측 조망', '헬멧을 쓰고 루지 탑승']
};

function existingCaptions(key, course) {
  const [morning, detail, afternoon, last] = courseCaptions[key];
  const lunch = course.lunchCaption;
  const returns = ['auto-a', 'auto-b', 'history-a', 'history-b'].includes(key);
  return [
    '오전 · 버스에서 내려 체험 장소로 이동', '오전 · ' + morning, '오전 · ' + detail,
    '점심 · ' + lunch, '오후 · ' + afternoon, (returns ? '귀교 · ' : '오후 · ') + last
  ];
}

const sceneSizes = {
 "trip-auto-a-1": [1536,1024],
 "trip-auto-a-2": [1536,1024],
 "trip-auto-a-3": [1536,717],
 "trip-auto-a-4": [1536,1024],
 "trip-auto-a-5": [1536,1024],
 "trip-auto-a-6": [1536,1024],
 "trip-auto-b-1": [1536,1024],
 "trip-auto-b-2": [1536,1024],
 "trip-auto-b-3": [1536,1024],
 "trip-auto-b-4": [1536,1024],
 "trip-auto-b-5": [1536,1024],
 "trip-auto-b-6": [1536,1024],
 "trip-auto-c-1": [1536,1024],
 "trip-auto-c-2": [1536,1024],
 "trip-auto-c-3": [1536,1024],
 "trip-auto-c-4": [1536,1024],
 "trip-auto-c-5": [1536,1024],
 "trip-auto-c-6": [1536,1024],
 "trip-civic-b-2": [1200,656],
 "trip-history-a-1": [1536,1024],
 "trip-history-a-2": [1536,1024],
 "trip-history-a-3": [1536,1024],
 "trip-history-a-4": [1536,1024],
 "trip-history-a-5": [1536,1024],
 "trip-history-a-6": [1536,1024],
 "trip-history-b-1": [1536,1024],
 "trip-history-b-2": [1536,1024],
 "trip-history-b-3": [1536,1024],
 "trip-history-b-4": [1536,1024],
 "trip-history-b-5": [1536,1024],
 "trip-history-b-6": [1536,1024],
 "trip-history-c-1": [1536,1024],
 "trip-history-c-2": [1536,1024],
 "trip-history-c-3": [1536,778],
 "trip-history-c-4": [1536,1024],
 "trip-history-c-5": [1536,1024],
 "trip-history-c-6": [1536,1024],
 "trip-port-b-2": [1200,608],
 "trip-science-a-1": [1672,941],
 "trip-science-a-2": [1536,1024],
 "trip-science-a-3": [1536,1024],
 "trip-science-a-4": [1536,1024],
 "trip-science-a-5": [1536,1024],
 "trip-science-a-6": [1672,941],
 "trip-science-b-1": [1536,1024],
 "trip-science-b-2": [1536,1024],
 "trip-science-b-3": [1536,758],
 "trip-science-b-4": [1536,1024],
 "trip-science-b-5": [1536,1024],
 "trip-science-b-6": [1536,1024],
 "trip-science-c-1": [1536,1024],
 "trip-science-c-2": [1536,1024],
 "trip-science-c-3": [1536,1024],
 "trip-science-c-4": [1536,1024],
 "trip-science-c-5": [1536,1024],
 "trip-science-c-6": [1536,1024],
 "wide-auto-a": [1200,608],
 "wide-auto-b": [1200,608],
 "wide-aviation-a": [1200,600],
 "wide-aviation-b": [1200,600],
 "wide-civic-a": [1440,662],
 "wide-civic-b": [1440,672],
 "wide-civic-c": [1440,595],
 "wide-climate-a": [1440,634],
 "wide-climate-c": [1440,960],
 "wide-history-a": [1200,600],
 "wide-port-b": [1200,600],
 "wide-science-a": [1200,680],
 "wide-science-b": [1200,600],
 "wide-sports-b": [1200,600],
 "wide-stage-b": [1200,600]
};
function imageSize(file) {
  const [width, height] = venuePhotos[file]?.size || sceneSizes[file] || [1200, 800];
  return `width="${width}" height="${height}"`;
}
function sceneSources(file) {
  const width = (venuePhotos[file]?.size || sceneSizes[file] || [1200])[0];
  const version = '?v=61';
  return `assets/small58/${file}.webp${version} 640w, assets/tone57/${file}.webp${version} ${width}w`;
}

function photoCaption([file, fallback]) {
  const photo = venuePhotos[file];
  return photo ? photo.venue + ' · ' + photo.caption : fallback;
}

function photoCredit(photo) {
  if (!photo) return '체험 예시 이미지';
  const by = photo.agency === '서울관광재단' && photo.author && photo.author !== photo.agency
    ? photo.agency + ' · ' + photo.author : photo.author || photo.agency;
  return '방문지 실사 · 사진: ' + by + ' (' + photo.license + ')';
}

function galleryPosition(file) {
  const focus = venuePhotos[file]?.focusY;
  return focus == null ? '' : 'style="object-position:50% ' + focus + '%"';
}

function galleryScenes(theme, course) {
  const key = theme.id + '-' + course.id;
  const captions = course.captions ?? existingCaptions(key, course);
  return captions.map((caption, i) => ['trip-' + key + '-' + (i + 1), caption]);
}

// Each course uses a different scene on the card and inside the gallery.
const coverScene = {
  science:[1,1,5], auto:[2,2,5], history:[2,1,5], media:[1,5,4],
  stage:[4,1,2], port:[4,4], climate:[4,1,1], aviation:[1,1],
  sports:[5,5], civic:[1,1,1]
};
function coursePhotos(theme, course) {
  const key = theme.id + '-' + course.id;
  const scenes = galleryScenes(theme, course);
  const coverIndex = coverScene[theme.id][theme.courses.indexOf(course)] - 1;
  const cover = scenes[coverIndex];
  scenes.splice(coverIndex, 1);
  scenes.push(['wide-' + key, course.thumbAlt]);
  return {cover, scenes};
}

function mountGallery(host, scenes) {
  host.innerHTML = `<div class="gallery-track" tabindex="0" role="region" aria-label="코스 사진">${scenes.map(([file, caption], i) =>
    `<figure><img ${galleryPosition(file)} sizes="(max-width:436px) calc(100vw - 36px), 400px" ${i ? 'data-srcset' : 'srcset'}="${sceneSources(file)}" ${i ? 'data-src' : 'src'}="assets/tone57/${file}.webp?v=61" loading="lazy" alt="${esc(photoCaption([file, caption]))}" draggable="false" ${imageSize(file)}><figcaption><span>${esc(photoCaption([file, caption]))}</span><small>${esc(photoCredit(venuePhotos[file]))}</small></figcaption></figure>`
  ).join('')}</div><div class="gallery-nav"><button aria-label="이전 장">‹</button><output aria-label="현재 장">1 / ${scenes.length}</output><button aria-label="다음 장">›</button></div>`;
  const track = host.querySelector('.gallery-track');
  const slides = [...track.children];
  const [prev, next] = host.querySelectorAll('.gallery-nav button');
  const counter = host.querySelector('output');
  const offset = i => slides[i].offsetLeft - slides[0].offsetLeft;
  const index = () => slides.reduce((best, slide, i) =>
    Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft) ? i : best, 0);
  const load = i => {
    const img = slides[i]?.querySelector('[data-src]');
    if (img) {
      img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-srcset');
      img.removeAttribute('data-src');
    }
  };
  let destination = null;
  function update(preload = true) {
    const i = index();
    if (destination === i && Math.abs(track.scrollLeft - offset(i)) < 1) destination = null;
    slides.forEach((slide, n) => { slide.classList.toggle('current', n === i); slide.inert = n !== i; });
    load(i); if (preload) load(i + 1);
    const label = (i + 1) + ' / ' + slides.length;
    if (counter.value !== label) counter.value = label;
    prev.setAttribute('aria-disabled', i === 0);
    next.setAttribute('aria-disabled', i === slides.length - 1);
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    destination = i;
    load(i);
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({left:offset(i), behavior: instant ? 'instant' : 'smooth'});
    if (instant) update();
  }
  prev.onclick = () => go((destination ?? index()) - 1);
  next.onclick = () => go((destination ?? index()) + 1);
  host.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const start = destination ?? index();
    go(({Home:0, End:slides.length-1, ArrowLeft:start-1, ArrowRight:start+1})[e.key]);
  };
  let drag;
  track.onpointerdown = e => {
    destination = null;
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
    drag = {x:e.clientX, left:track.scrollLeft};
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
  };
  track.onpointermove = e => { if (drag) track.scrollLeft = drag.left + drag.x - e.clientX; };
  track.onlostpointercapture = track.onpointerup = track.onpointercancel = () => {
    if (!drag) return;
    const i = index();
    drag = null;
    track.classList.remove('dragging');
    go(i);
  };
  track.addEventListener('scroll', update, {passive:true});
  track.addEventListener('wheel', () => { destination = null; }, {passive:true});
  update(false);
  return go;
}
