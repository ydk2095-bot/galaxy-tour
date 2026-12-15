const routeColors = {science:'#3838a0',auto:'#df701d',history:'#ba8c0a',media:'#ab326c',stage:'#c03539',port:'#227f91',climate:'#287653',aviation:'#2367a7',sports:'#90512c',civic:'#343e54'};
function routeColor(theme) { return routeColors[theme.id]; }

// Each row owns the two halves of its rail so wrapping labels never break the line.
function rail(first, last) {
  return `<span class="rail-symbol" aria-hidden="true">
    <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" />
    ${first || last ? '<circle class="hub" cx="12" cy="12" r="3"/>' : ''}</svg>
    <svg class="connector" preserveAspectRatio="none" viewBox="0 0 24 2"><path d="M12 0V2"/></svg></span>`;
}
const example = themes[0].courses.find(course => course.featured);
const [am, lunch, pm] = example.days[0];
function dot(x, y, terminal = false) {
  return `<circle class="r-stop" cx="${x}" cy="${y}" r="7"/>${terminal ? `<circle class="r-hub" cx="${x}" cy="${y}" r="2.5"/>` : ''}`;
}
document.querySelector('#cover-map').innerHTML = `<figcaption>${esc(example.name)}</figcaption>
<svg viewBox="0 0 360 241" role="img" aria-label="학교 출발, 오전 ${esc(am[0])}, 점심 ${esc(lunch[0])}, 오후 ${esc(pm[0])}, 학교 복귀">
<path class="r-track" d="M24 40H76L110 74H290L327 111V130L302 155H159L115 199H24"/>
${dot(24,40,true)}${dot(133,74)}${dot(290,74)}${dot(200,155)}${dot(24,199,true)}
<g class="place"><text x="16" y="24">학교 출발</text><text x="109" y="55">${esc(am[0])}</text><text x="262" y="55">${esc(lunch[0].replace(' 식사 공간',''))}</text><text x="150" y="185">${esc(pm[0])}</text><text x="16" y="230">학교 복귀</text></g>
<g class="slot"><text x="109" y="34">오전</text><text x="262" y="34">점심</text><text x="150" y="137">오후</text></g>
</svg>`;
function serviceMap(stage) {
  return `<svg viewBox="0 12 320 108" aria-hidden="true" class="service-map">
    <path class="r-track" d="M28 62H94L116 84H218L240 62H292"/>
    ${dot(28,62,true)}${dot(292,62,stage === 4)}
    <g class="place"><text x="12" y="42">학교 출발</text><text x="308" y="42" text-anchor="end">${stage === 4 ? '귀교 확인' : '학교 복귀'}</text></g>
    ${stage >= 1 ? `${dot(150,84)}<text class="place" x="150" y="111" text-anchor="middle">방문지</text>` : ''}
    ${stage >= 2 ? '<path d="M150 74V44" class="guide-line"/><circle cx="150" cy="30" r="5" fill="currentColor"/><path d="M141 44q0-14 9-14t9 14" fill="currentColor"/><text class="place" x="164" y="39">인솔자</text>' : ''}
    ${stage >= 3 ? `${dot(211,84)}<path d="M211 75V55l17 4-17 6" class="flag"/><text class="place" x="216" y="111">현장 프로그램</text>` : ''}
    ${stage === 4 ? '<path d="m280 78 6 6 12-13" fill="none" stroke="currentColor" stroke-width="4"/>' : ''}</svg>`;
}
document.querySelectorAll('.beat-map').forEach((map, i) => { map.innerHTML = serviceMap(i); });
