/* 上海漫游 · 轨迹与影像 — 原生 JavaScript + Leaflet 1.9.4 */
(function () {
  'use strict';
  const DATA = window.SH_TRAVEL;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const THEME = { gold:'#ffc85e', mint:'#53e0c4', sky:'#6ec9ff', coral:'#ff9a69', rose:'#ff8dac', violet:'#bea7ff' };
  const ICON = {
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4V8z"/><circle cx="12" cy="13.4" r="3.1"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h11v12H4z"/><path d="M15 10l5-3v10l-5-3"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15l1.7-5.1A2 2 0 0 1 7.6 8.5h8.8a2 2 0 0 1 1.9 1.4L20 15v4h-2.5v-1.8h-11V19H4v-4z"/><path d="M5.8 15h12.4M8 11.3h8"/><circle cx="7.5" cy="15.2" r=".6"/><circle cx="16.5" cy="15.2" r=".6"/></svg>'
  };
  const state = { selected:null, galleryPlace:null, galleryFilter:'all', galleryItems:[], lightItems:[], lightIndex:0, labels:false };
  const local = { ready:false, unavailable:null, importJob:null, feedback:null, urls:new Map() };
  let lastFocusGallery = null;
  let lastFocusLight = null;
  let lastFocusAbout = null;
  // ————————————————————————— 一天一段故事：编辑配置 —————————————————————————
  // 每一站引用真实路线 id、真实地点相册与真实照片 id；故事只负责串联高光，不改写任何轨迹/统计。
  const STORIES = [
    {
      date:'2026-08-21', day:'01', weekday:'周五', accent:'#ffc56d', cover:'assets/camera/thumbs/c0005.jpg',
      title:'从动物王国到天际线',
      summary:'午间在野生动物园看飞鸟走兽，入夜走向陆家嘴，等玻璃幕墙亮起蓝调与霓虹。',
      beats:[
        { route:'r01', title:'清晨抵达，先向临港出发', text:'06:34 的顺风车订单，从浦东机场指向临港的住处。订单只有上下车点与订单信息，没有行驶轨迹，却替这趟旅程写下了开场。', place:'pudong-airport', media:'p0038' },
        { route:'t14', title:'午后，把镜头交给动物们', text:'从人民西路走到野生动物园地铁站。随后相机在园里留下 53 张调色成片：犀鸟的黄、火烈鸟的粉、小熊猫的棕，都是午后的颜色。', place:'wildlife-park', media:'c0005' },
        { route:'t16', title:'蓝调落下，陆家嘴亮起来', text:'从花园石桥路走到陆家嘴。天色从浅蓝沉入靛青，东方明珠与玻璃幕墙相继亮灯；相机在 18:24–19:03 之间留下 16 张暮色与夜色。', place:'lujiazui-night', media:'c0044' }
      ]
    },
    {
      date:'2026-08-22', day:'02', weekday:'周六', accent:'#59dfc4', cover:'assets/camera/thumbs/c0068.jpg',
      title:'从千年器物到霓虹夜展',
      summary:'上博东馆的青铜与金饰、米哈游园区的蓝色展墙，最后落在叠彩路的霓虹夜色里。',
      beats:[
        { route:'t22', title:'在博物馆里，把脚步放慢', text:'从丁香路走进上海博物馆东馆。青铜的绿、金银的亮、书画的留白，在展柜灯下各有层次；相机在这里留下 58 张成片。', place:'museum-east', media:'c0068' },
        { route:'t24', title:'穿过展厅，走进玩家客厅', text:'从宜山路走到米哈游园区北楼。蓝色展墙、手办与游戏手柄，把午后的展陈染成年轻而清透的颜色。', place:'mihoyo', media:'c0099' },
        { route:'t27', title:'夜色里，霓虹替展品发光', text:'从苍梧路走到桂林公园地铁站，夜晚属于叠彩路主题展。冷青色光翼掠过花丛，机甲与流光成了这一天的压轴。', place:'diecai', media:'c0116' }
      ]
    },
    {
      date:'2026-08-23', day:'03', weekday:'周日', accent:'#ff9fb4', cover:'assets/thumbs/p0371.jpg',
      title:'穿过老街，走到外滩夜色',
      summary:'从四行仓库的历史砖墙，到南京东路的二次元人潮，再沿外滩灯光走到深夜的顺风车。',
      beats:[
        { route:'t06', title:'在四行仓库，读一段城市记忆', text:'午后的脚步停在光复路四行仓库。老墙、纪念墙与展陈，让这趟旅行从风景走进历史。', place:'sihang', media:'p0250' },
        { route:'t08', title:'南京东路，另一种年轻的心跳', text:'从国庆路、曲阜路一路走到南京东路。百联ZX的卡通招牌、橱窗与人群，把这条老街变成二次元的游乐场。', place:'bailian', media:'p0276' },
        { route:'t10', title:'外滩夜色，隔江与高楼相望', text:'从江西南路走到金陵东路码头。入夜后，外滩的暖金建筑与对岸陆家嘴的冷蓝灯光遥相呼应，恰好与前一天的视角互换。', place:'bund', media:'p0371' },
        { route:'r02', title:'23:57，一趟顺风车为旅程收尾', text:'从海仑宾馆停车场北侧到虹桥机场 T1：顺风车-独享高档车，39.8 元，已完成并已部分退款。订单没有行驶轨迹，却替三天的故事写下最后一站。', place:'hongqiao', media:'p0437' }
      ]
    }
  ];
  window.SH_STORIES = STORIES;
  const STORY_INTERVAL = 7600;
  const story = { dayIndex:null, beat:0, playing:false, timer:null };

  // ————————————————————————————— 地图 —————————————————————————————
  const map = L.map('map', { zoomControl:false, attributionControl:false, minZoom:10, maxZoom:20, zoomSnap:0.25, wheelPxPerZoomLevel:90, preferCanvas:false });
  window.tripMap = map;
  L.control.zoom({ position:'topright', zoomInTitle:'放大', zoomOutTitle:'缩小' }).addTo(map);
  L.control.attribution({ position:'bottomright', prefix:false }).addTo(map);
  map.setView([31.244,121.470],13);

  const SAT_URL = 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}';
  const LABEL_URL = 'https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}';
  const baseOptions = { subdomains:['1','2','3','4'], maxZoom:20, maxNativeZoom:18, updateWhenZooming:false, keepBuffer:3 };
  const satellite = L.tileLayer(SAT_URL, Object.assign({}, baseOptions, { zIndex:1, attribution:'卫星影像 © <a href="https://www.amap.com/" target="_blank" rel="noopener">高德地图</a>' })).addTo(map);
  // 默认只显示卫星影像；路名、道路标注由右上角“路名”按需叠加。
  const labels = L.tileLayer(LABEL_URL, Object.assign({}, baseOptions, { zIndex:2, opacity:0.92 }));
  let labelsAttached = false;
  const offlineHint = $('#offlineHint');
  let tileErrors = 0, tileLoaded = 0;
  satellite.on('tileload', () => { tileLoaded++; if (tileLoaded >= 2) offlineHint.hidden = true; });
  satellite.on('tileerror', () => { tileErrors++; if (!tileLoaded && tileErrors >= 6) offlineHint.hidden = false; });

  const routesGroup = L.layerGroup().addTo(map);
  const selectedGroup = L.layerGroup().addTo(map);
  const placesGroup = L.layerGroup().addTo(map);
  const routeLayers = {};
  const routeMeta = {};
  DATA.tracks.forEach((t, idx) => { routeMeta[t.id] = { track:t, idx:idx+1, color:THEME[t.theme] || '#ffc85e' }; });

  function baselineStyle(t) {
    const ride = t.mode === 'ride';
    return { color:THEME[t.theme] || '#ffc85e', weight:ride ? 3 : 4, opacity:ride ? .82 : 1, lineCap:'round', lineJoin:'round', dashArray: t.detail ? null : (ride ? '2 10' : '3 9'), className:'route-core' + (ride ? ' route-ride' : '') };
  }
  function tooltipTag(t, idx) {
    const no = (idx < 10 ? '0' : '') + idx;
    const kind = t.mode === 'ride' ? 'TRIP ' : 'ROUTE ';
    const tail = t.detail ? '' : (t.mode === 'ride' ? ' · 订单起终点示意' : t.mode === 'drive' ? ' · 驾车起终点示意' : ' · 仅起终点示意');
    return '<b>' + kind + no + ' · ' + esc(t.time) + '</b> ' + esc(t.short) + tail;
  }
  DATA.tracks.forEach(t => {
    const meta = routeMeta[t.id];
    const line = L.polyline(t.routeGcj, baselineStyle(t));
    line.bindTooltip(tooltipTag(t, meta.idx), { sticky:true, direction:'top', className:'trip-tip', opacity:1 });
    line.on('click', () => selectRoute(t.id, true, true));
    line.addTo(routesGroup);
    if (line.getElement()) line.getElement().dataset.routeLine = t.id;
    routeLayers[t.id] = line;
    // 细线好看但不好按：叠加一条透明的宽线，增大地图上选中路线的可点范围。
    const hit = L.polyline(t.routeGcj, { color:'#000', opacity:.001, weight:18, lineCap:'round', lineJoin:'round', className:'route-hit' });
    hit.bindTooltip(tooltipTag(t, meta.idx) + ' · 点击选中这段', { sticky:true, direction:'top', className:'trip-tip', opacity:1 });
    hit.on('click', () => selectRoute(t.id, true, true));
    hit.addTo(routesGroup);
    if (hit.getElement()) hit.getElement().dataset.routeLine = t.id;
  });

  // 18 个可以从地图直接点开的影像地点
  DATA.places.forEach(p => {
    const size = p.count >= 20 ? 'l' : (p.count >= 5 ? 'm' : 's');
    const icon = L.divIcon({
      className:'place-div-icon',
      html:'<div class="place-marker size-' + size + (p.count < 5 ? ' is-small' : '') + '" style="background-image:url(\'' + p.cover + '\')"><span class="place-count">' + p.count + '</span></div>',
      iconSize:[58,58], iconAnchor:[29,29]
    });
    const marker = L.marker([p.gcjLat,p.gcjLon], { icon, title:p.name + ' · ' + p.count + ' 张/段影像', keyboard:true, riseOnHover:true, zIndexOffset: p.count * 12 + 900 });
    marker.bindTooltip('<b>' + esc(p.name) + '</b> · ' + p.count + ' 张/段', { direction:'top', offset:[0,-20], className:'place-tip', opacity:1 });
    marker.on('click', () => openGallery(p.id));
    marker.on('add', () => { const el = marker.getElement(); if (el) { el.setAttribute('aria-label', p.name + '，' + p.count + ' 张照片或视频，点击查看'); el.dataset.placeId = p.id; } });
    marker.addTo(placesGroup);
    p._marker = marker;
  });
  function updateMinorMarkers() {
    const z = map.getZoom();
    DATA.places.forEach(p => {
      const el = p._marker.getElement();
      if (!el) return;
      const dot = el.querySelector('.place-marker'); if (!dot) return;
      // 总览缩小时把照片图钉稍稍收小，给彩色轨迹让出视线；放大后恢复完整尺寸。
      dot.classList.toggle('is-far', z < 14.5);
    });
  }
  map.on('zoomend', updateMinorMarkers);

  const allBounds = L.latLngBounds(DATA.tracks.flatMap(t => t.routeGcj));
  map.fitBounds(allBounds, { paddingTopLeft:[32,92], paddingBottomRight:[32,62] });
  setTimeout(updateMinorMarkers, 350);

  // ————————————————————————————— 侧栏：轨迹卡片 —————————————————————————————
  function factHtml(t) {
    if (t.mode === 'ride') return '<div class="route-facts ride-facts"><span><b>' + esc(t.price) + '</b></span><span><b>' + esc(t.orderStatus) + '</b></span><span><b>' + esc(t.membershipGrowth.replace('本单成长值','成长值 ')) + '</b></span></div>';
    return '<div class="route-facts"><span><b>' + esc(t.distance) + '</b></span><span><b>' + esc(t.duration) + '</b></span><span><b>' + esc(t.speed) + '</b></span></div>';
  }
  let routesDate = '';
  const weekdayNames = ['周日','周一','周二','周三','周四','周五','周六'];
  DATA.tracks.forEach((t, idx) => {
    const meta = routeMeta[t.id];
    const routesList = $('#routesList');
    if (t.date !== routesDate) {
      routesDate = t.date;
      const divider = document.createElement('div');
      divider.className = 'date-divider';
      divider.innerHTML = '<span>' + esc(t.date.slice(5).replace('-','.')) + '</span><i></i><span>' + weekdayNames[new Date(t.date + 'T12:00:00').getDay()] + '</span>';
      divider.style.setProperty('--i', Math.min(idx, 8));
      routesList.appendChild(divider);
    }
    const entry = document.createElement('div');
    entry.className = 'route-entry theme-' + t.theme + (t.mode ? ' mode-' + t.mode : '');
    entry.style.setProperty('--i', Math.min(idx, 12));
    entry.id = 'entry-' + t.id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-card theme-' + t.theme;
    button.dataset.route = t.id;
    button.setAttribute('aria-pressed','false');
    const modeLabel = t.mode === 'drive' ? '驾车' : t.mode === 'ride' ? '顺风车订单' : '步行';
    const ariaFacts = t.mode === 'ride' ? t.price + '，' + t.orderStatus + (t.refundStatus ? '，' + t.refundStatus : '') : t.distance + '，' + t.duration;
    button.setAttribute('aria-label', t.time + '，' + modeLabel + '，' + t.title + '，' + t.start + '到' + t.end + '，' + ariaFacts);
    const noLabel = t.mode === 'ride' ? 'TRIP ' : 'ROUTE ';
    button.innerHTML =
      '<div class="route-card-top"><span class="route-time">' + esc(t.date.slice(5)) + ' · ' + esc(t.time) + '</span><span class="route-arrow">/</span><span class="route-no">' + noLabel + (meta.idx < 10 ? '0' : '') + meta.idx + '</span></div>' +
      '<div class="route-title">' + esc(t.title) + '</div>' +
      '<div class="route-path-mini"><span><i class="start-dot"></i>' + esc(t.start) + '</span><span><i class="end-dot"></i>' + esc(t.end) + '</span></div>' +
      factHtml(t) +
      (!t.detail ? '<span class="route-schematic">◇ ' + (t.mode === 'ride' ? '顺风车订单' + (t.refundStatus ? ' · ' + esc(t.refundStatus) : '') + ' · 无行驶轨迹 · 虚线仅示意起终点' : t.mode === 'drive' ? '驾车记录 · 仅总览 · 最快 ' + esc(t.maxSpeed) + ' · 预估油费 ' + esc(t.fuelCost) + ' · 虚线为起终点示意' : '仅总览记录 · 虚线为起终点示意') + '</span>' : '');
    button.addEventListener('click', () => selectRoute(t.id, true, false));
    button.addEventListener('mouseenter', () => { if (!state.selected && routeLayers[t.id]) routeLayers[t.id].setStyle({weight:5.2, opacity:1}); });
    button.addEventListener('mouseleave', () => { if (!state.selected && routeLayers[t.id]) routeLayers[t.id].setStyle(baselineStyle(t)); });
    entry.appendChild(button);
    const related = document.createElement('div');
    related.className = 'related';
    related.hidden = true;
    related.innerHTML = t.nearby.length ? '<span class="near-label">这段附近的地点相册</span>' + t.nearby.map(pid => {
      const p = DATA.places.find(x => x.id === pid);
      return p ? '<button type="button" data-related-place="' + p.id + '">' + ICON.camera + esc(p.name) + ' <span style="opacity:.6">' + p.count + '</span></button>' : '';
    }).join('') : '';
    related.addEventListener('click', e => { const b = e.target.closest('[data-related-place]'); if (b) openGallery(b.dataset.relatedPlace); });
    entry.appendChild(related);
    routesList.appendChild(entry);
  });

  function selectRoute(id, fly, fromMap) {
    const meta = routeMeta[id]; if (!meta) return;
    // 在故事里直接点地图线，视作接管地图：退出自动故事，保留刚选中的这段路线。
    if (story.dayIndex !== null && fromMap) leaveStory(false);
    state.selected = id;
    $$('.route-card').forEach(b => { const on = b.dataset.route === id; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); const rel = b.parentElement.querySelector('.related'); if (rel) rel.hidden = !on || !rel.childElementCount; });
    DATA.tracks.forEach(t => routeLayers[t.id].setStyle(t.id === id ? Object.assign({}, baselineStyle(t), {opacity:0}) : Object.assign({}, baselineStyle(t), {opacity:.2, weight:2.3})));
    selectedGroup.clearLayers();
    const t=meta.track, coords=t.routeGcj, color=meta.color;
    L.polyline(coords, { color:'#051318', weight:11, opacity:.58, lineCap:'round', lineJoin:'round', className:'route-selected-halo', interactive:false }).addTo(selectedGroup);
    L.polyline(coords, { color, weight:5, opacity:1, lineCap:'round', lineJoin:'round', dashArray:t.detail?null:'2 9', className:'route-selected-core', interactive:false }).addTo(selectedGroup);
    const startIcon = L.divIcon({ className:'selected-marker-icon', html:'<div class="marker-start" style="--c:' + color + '"><span>' + meta.idx + '</span></div>', iconSize:[36,46], iconAnchor:[18,43] });
    const endIcon = L.divIcon({ className:'selected-marker-icon', html:'<div class="marker-end"><span>终</span></div>', iconSize:[34,40], iconAnchor:[17,35] });
    L.marker(coords[0], { icon:startIcon, interactive:false, zIndexOffset:4000 }).addTo(selectedGroup);
    L.marker(coords[coords.length-1], { icon:endIcon, interactive:false, zIndexOffset:4000 }).addTo(selectedGroup);
    renderBrief(meta);
    document.body.classList.add('has-brief');
    if (fly) {
      map.flyToBounds(L.latLngBounds(coords), { paddingTopLeft:[58,80], paddingBottomRight:[58,90], maxZoom:17.25, duration:.85 });
      if (window.innerWidth <= 860) closeDrawer(); else if (fromMap) $('#entry-' + id).scrollIntoView({ behavior:'smooth', block:'nearest' });
    }
  }
  function clearSelection(fly) {
    state.selected = null;
    selectedGroup.clearLayers();
    $$('.route-card').forEach(b => { b.classList.remove('is-selected'); b.setAttribute('aria-pressed','false'); const rel = b.parentElement.querySelector('.related'); if (rel) rel.hidden = true; });
    DATA.tracks.forEach(t => routeLayers[t.id].setStyle(baselineStyle(t)));
    $('#mapBrief').hidden = true;
    document.body.classList.remove('has-brief');
    if (fly) map.flyToBounds(allBounds, { paddingTopLeft:[32,92], paddingBottomRight:[32,62], duration:.85 });
  }
  function renderBrief(meta) {
    const t=meta.track;
    const places = t.nearby.map(id=>DATA.places.find(p=>p.id===id)).filter(Boolean);
    const brief = $('#mapBrief');
    brief.style.setProperty('--c', meta.color);
    const kind = t.mode === 'ride' ? 'TRIP ' : 'ROUTE ';
    const facts = t.mode === 'ride' ? (t.service + ' · ' + t.price + (t.refundStatus ? '（' + t.refundStatus + '）' : '') + ' · ' + t.start + ' → ' + t.end) : (t.distance + ' · ' + t.duration + ' · ' + t.speed + ' · ' + t.start + ' → ' + t.end);
    brief.innerHTML =
      '<div class="brief-badge">' + meta.idx + '</div>' +
      '<div class="brief-copy"><div class="brief-kicker">' + kind + (meta.idx<10?'0':'') + meta.idx + ' · ' + esc(t.date.slice(5)) + ' ' + esc(t.time) + '</div><div class="brief-title">' + esc(t.title) + '</div><div class="brief-facts">' + esc(facts) + '</div></div>' +
      '<div class="brief-actions">' + places.slice(0,2).map(p=>'<button type="button" class="brief-near" data-brief-place="' + p.id + '">看影像 · ' + esc(p.name) + '</button>').join('') + '<button type="button" class="brief-close" id="briefClose" aria-label="取消选中，回到总览" title="回到总览">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    brief.hidden = false;
    $('#briefClose').addEventListener('click', () => clearSelection(true));
    brief.onclick = e => { const b=e.target.closest('[data-brief-place]'); if (b) openGallery(b.dataset.briefPlace); };
  }

  // ————————————————————————————— 侧栏：地点列表 & tabs —————————————————————————————
  function shortDate(iso) { return iso.slice(5,10).replace('-','.'); }
  function timeRange(p) {
    if (p.dates.length === 1) return shortDate(p.first) + ' · ' + p.first.slice(11,16) + '–' + p.last.slice(11,16);
    return shortDate(p.first) + '–' + shortDate(p.last);
  }
  function buildPlaceList() {
    const wrap = $('#placesList');
    DATA.places.forEach((p, index) => {
      const b = document.createElement('button');
      b.type='button'; b.className='place-item'; b.dataset.placeId=p.id;
      b.style.setProperty('--i', Math.min(index,12));
      b.innerHTML = '<span class="place-thumb"><img src="' + p.cover + '" alt="" loading="lazy"></span><span class="place-copy"><span class="place-name">' + esc(p.name) + '</span><span class="place-sub">' + esc(timeRange(p)) + ' · ' + esc(p.kind) + '</span></span><span class="place-side"><span class="place-total">' + p.count + ' 张/段</span>' + (p.videos ? '<span class="place-video-flag">含 ' + p.videos + ' 段视频</span>' : '') + '</span>';
      b.addEventListener('click', () => openGallery(p.id));
      wrap.appendChild(b);
    });
  }
  buildPlaceList();
  $('#statRoutes').textContent = DATA.meta.routeCount;
  $('#legendNote').textContent = DATA.meta.routeDetailCount + ' 张详情图描线 · ' + (DATA.meta.routeCount - DATA.meta.routeDetailCount) + ' 段仅起终点示意';
  $('#statPhotos').textContent = DATA.meta.photoCount;
  $('#statVideos').textContent = DATA.meta.videoCount;
  $('#placeTabCount').textContent = DATA.meta.placeCount;

  function switchTab(name) {
    if (story.dayIndex !== null && name !== 'stories') leaveStory(false);
    $$('.tab').forEach(tab => { const on=tab.dataset.tab===name; tab.classList.toggle('is-active',on); tab.setAttribute('aria-selected',on?'true':'false'); });
    $('#panelRoutes').hidden = name !== 'routes';
    $('#panelPlaces').hidden = name !== 'places';
    $('#panelStories').hidden = name !== 'stories';
    $('#sidebarScroll').scrollTop = 0;
  }
  $$('.tab').forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));

  function openDrawer() { document.body.classList.add('drawer-open'); $('#drawerOpen').setAttribute('aria-expanded','true'); }
  function closeDrawer() { document.body.classList.remove('drawer-open'); $('#drawerOpen').setAttribute('aria-expanded','false'); }
  $('#drawerOpen').addEventListener('click', openDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawerBackdrop').addEventListener('click', closeDrawer);
  $('#drawerOpen').setAttribute('aria-expanded','false');
  window.addEventListener('resize', () => { if (window.innerWidth > 860) closeDrawer(); });

  $('#overviewTop').addEventListener('click', () => { leaveStory(false); clearSelection(true); if (window.innerWidth<=860) closeDrawer(); });
  $('#labelsToggle').setAttribute('aria-pressed', state.labels ? 'true' : 'false');
  $('#labelsToggle').addEventListener('click', e => {
    state.labels = !state.labels;
    if (state.labels && !labelsAttached) { labels.addTo(map); labelsAttached = true; }
    labels.setOpacity(state.labels ? .92 : 0);
    e.currentTarget.setAttribute('aria-pressed', state.labels ? 'true':'false');
  });

  // ————————————————————————————— 一天一段故事：侧栏章节 & 地图游览 —————————————————————————————
  const storyDeck = $('#storyDeck'), storyList = $('#storyList');
  function buildStoryList() {
    storyList.innerHTML = STORIES.map((ch, i) => {
      const camCount = DATA.media.filter(m => m.graded && m.taken.slice(0,10) === ch.date).length;
      const routeCount = DATA.tracks.filter(t => t.date === ch.date).length;
      const meta = ch.beats.length + ' 站 · ' + (camCount ? camCount + ' 张相机调色' : routeCount + ' 段记录');
      return '<button type="button" class="story-card" style="--story:' + ch.accent + ';--i:' + i + '" data-story-start="' + i + '" aria-label="' + esc('第 ' + (i+1) + ' 天 ' + ch.date + '，' + ch.title + '，' + ch.summary) + '">' +
        '<span class="story-card-cover"><img src="' + esc(ch.cover) + '" alt="" loading="lazy"><span class="story-card-day">DAY ' + ch.day + '</span></span>' +
        '<span class="story-card-body"><span class="story-card-date">' + ch.date.slice(5).replace('-','.') + ' · ' + ch.weekday + ' · 第 ' + (i+1) + ' 天</span><span class="story-card-title">' + esc(ch.title) + '</span><span class="story-card-summary">' + esc(ch.summary) + '</span><span class="story-card-foot"><span class="story-card-meta">' + esc(meta) + '</span><span class="story-card-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg>播放这一天</span></span></span></button>';
    }).join('');
  }
  function currentStory() { return story.dayIndex === null ? null : STORIES[story.dayIndex]; }
  function updateStoryCards() {
    $$('#storyList .story-card').forEach(card => {
      const on = story.dayIndex !== null && Number(card.dataset.storyStart) === story.dayIndex;
      card.classList.toggle('is-active', on); card.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function updateStoryTransport() {
    const on = story.playing;
    $('#storyPlayIcon').setAttribute('d', on ? 'M8 6v12M16 6v12' : 'M8 5l11 7-11 7V5z');
    const label = story.ended ? '重新播放这一天' : on ? '暂停自动播放' : '继续自动播放';
    const btn = $('#storyPlay'); btn.setAttribute('aria-label', label); btn.title = label;
    btn.classList.toggle('is-playing', on);
  }
  function armStoryClock(reset) {
    clearTimeout(story.timer); story.timer = null;
    const bar = $('#storyTimerFill');
    if (reset) {
      story.remaining = STORY_INTERVAL;
      bar.style.animation = 'none'; void bar.offsetWidth;
      bar.style.animation = 'storyTimerFill ' + STORY_INTERVAL + 'ms linear forwards';
    }
    bar.style.animationPlayState = story.playing ? 'running' : 'paused';
    if (story.playing) {
      const now = performance.now(); story.startedAt = now; story.deadline = now + story.remaining;
      story.timer = setTimeout(() => { story.timer = null; goStory(1, true); }, story.remaining);
    }
    updateStoryTransport();
  }
  function toggleStoryPlay() {
    if (story.dayIndex === null) return;
    if (story.ended) {
      story.ended = false; story.playing = true; story.beat = 0; renderStoryBeat(true); return;
    }
    if (story.playing) {
      clearTimeout(story.timer); story.timer = null;
      story.remaining = Math.max(80, story.deadline - performance.now());
      story.playing = false; $('#storyTimerFill').style.animationPlayState = 'paused';
      updateStoryTransport(); return;
    }
    story.playing = true; armStoryClock(false);
  }
  function goStory(delta, auto) {
    if (story.dayIndex === null) return;
    const ch = currentStory(), next = story.beat + delta;
    if (auto && next >= ch.beats.length) {
      // 自动播完最后一站：停在结尾，图标变成“重播”，不无限循环打扰阅读。
      clearTimeout(story.timer); story.timer = null; story.playing = false; story.ended = true; story.remaining = 0;
      updateStoryTransport(); return;
    }
    story.ended = false; story.beat = (next + ch.beats.length) % ch.beats.length;
    renderStoryBeat(true);
  }
  function renderStoryBeat(fly) {
    const ch = currentStory(); if (!ch) return;
    const beat = ch.beats[story.beat], t = DATA.tracks.find(x => x.id === beat.route), place = DATA.places.find(p => p.id === beat.place);
    const media = beat.media ? DATA.media.find(m => m.id === beat.media) : null;
    if (!t || !place) { leaveStory(false); return; }
    storyDeck.style.setProperty('--story', ch.accent);
    const img = $('#storyImage'); img.src = media ? media.thumb : place.cover; img.alt = media ? media.placeName + ' · 故事照片' : place.name + ' 相册封面';
    $('#storyMediaTag').textContent = media ? (media.kind === 'video' ? '现场视频' : media.graded ? '相机调色' : '现场实拍') : place.name;
    $('#storyKicker').textContent = 'DAY ' + ch.day + ' · ' + ch.date.slice(5).replace('-','.') + ' ' + ch.weekday + ' · 第 ' + (story.beat+1) + ' 站 / 共 ' + ch.beats.length + ' 站';
    $('#storyDots').innerHTML = ch.beats.map((_, i) => '<i class="' + (i === story.beat ? 'is-on' : i < story.beat ? 'is-done' : '') + '"></i>').join('');
    $('#storyTitle').textContent = beat.title;
    $('#storyText').textContent = beat.text;
    const rm = routeMeta[t.id]; $('#storyRouteChip').textContent = (t.mode === 'ride' ? 'TRIP ' : 'ROUTE ') + (rm.idx < 10 ? '0' : '') + rm.idx;
    $('#storyRouteName').textContent = t.time + ' · ' + t.title;
    $('#storyPhotos').dataset.place = place.id; $('#storyPhotos').setAttribute('aria-label', '打开「' + place.name + '」相册，查看这一站的照片');
    $('#storyPhotosLabel').textContent = media && media.graded ? '看这一站的调色成片' : '看这一站的照片';
    $('#storyMedia').dataset.place = place.id; $('#storyMedia').setAttribute('aria-label', '打开「' + place.name + '」相册'); $('#storyMedia').title = '打开「' + place.name + '」相册';
    selectRoute(beat.route, fly, false);
    armStoryClock(true);
  }
  function startStory(index) {
    const ch = STORIES[index]; if (!ch) return;
    switchTab('stories');
    clearTimeout(story.timer); story.timer = null;
    story.dayIndex = index; story.beat = 0; story.remaining = STORY_INTERVAL; story.ended = false;
    story.playing = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.body.classList.add('story-mode'); storyDeck.hidden = false;
    updateStoryCards(); renderStoryBeat(true);
  }
  function leaveStory(clearRoute) {
    const wasActive = story.dayIndex !== null;
    clearTimeout(story.timer); story.timer = null;
    story.dayIndex = null; story.beat = 0; story.playing = false; story.ended = false; story.remaining = STORY_INTERVAL;
    storyDeck.hidden = true; document.body.classList.remove('story-mode');
    const bar = $('#storyTimerFill'); bar.style.animation = 'none'; bar.style.animationPlayState = 'paused';
    updateStoryCards(); updateStoryTransport();
    if (wasActive && clearRoute) clearSelection(true);
  }
  buildStoryList();
  updateStoryCards();
  storyList.addEventListener('click', e => { const card = e.target.closest('[data-story-start]'); if (card) startStory(Number(card.dataset.storyStart)); });
  $('#storyOpen').addEventListener('click', () => { switchTab('stories'); if (window.innerWidth <= 860) openDrawer(); });
  $('#storyExit').addEventListener('click', () => leaveStory(true));
  $('#storyPrev').addEventListener('click', () => goStory(-1, false));
  $('#storyNext').addEventListener('click', () => goStory(1, false));
  $('#storyPlay').addEventListener('click', toggleStoryPlay);
  $('#storyPhotos').addEventListener('click', e => { const id = e.currentTarget.dataset.place; if (id) openGallery(id); });
  $('#storyMedia').addEventListener('click', e => { const id = e.currentTarget.dataset.place; if (id) openGallery(id); });

  // ————————————————————————————— 地点相册 —————————————————————————————
  const galleryModal = $('#galleryModal');
  const galleryDialog = $('.gallery-dialog', galleryModal);
  let galleryCloseTimer = null;
  function sortedMedia(p) { return DATA.media.filter(m => m.placeId === p.id).sort((a,b) => a.taken.localeCompare(b.taken)); }
  function placeMetaText(p) {
    const range = p.dates.length === 1 ? (shortDate(p.first) + ' · ' + p.first.slice(11,16) + '–' + p.last.slice(11,16)) : (shortDate(p.first) + '–' + shortDate(p.last));
    return range + '  ·  ' + p.photos + ' 张照片' + (p.videos ? ' · ' + p.videos + ' 段视频' : '') + '  ·  ' + p.kind;
  }
  function openGallery(placeId) {
    const p = DATA.places.find(x => x.id === placeId); if (!p) return;
    if (story.dayIndex !== null && story.playing) toggleStoryPlay();
    clearTimeout(galleryCloseTimer);
    state.galleryPlace = p; state.galleryFilter = 'all'; state.galleryItems = sortedMedia(p);
    if (local.feedback && local.feedback.placeId !== p.id) local.feedback = null;
    lastFocusGallery = document.activeElement;
    $('#galleryTitle').textContent = p.name;
    $('#galleryKind').textContent = p.kind;
    $('#galleryMeta').textContent = placeMetaText(p) + ' · 点击任意照片或视频查看';
    renderGalleryTools();
    renderGalleryGrid();
    galleryModal.hidden = false;
    $('#galleryScroll').scrollTop = 0;
    galleryDialog.focus({preventScroll:true});
  }
  function closeGallery() {
    if (!galleryModal.hidden) { galleryModal.hidden = true; state.galleryPlace = null; state.galleryItems=[]; if (!local.importJob) local.feedback=null; if (lastFocusGallery && lastFocusGallery.isConnected) { try { lastFocusGallery.focus({preventScroll:true}); } catch(e){} } }
  }
  function renderGalleryTools() {
    const p = state.galleryPlace; if (!p) return;
    const items = state.galleryItems;
    const photos = items.filter(x=>x.kind==='photo').length, videos=items.filter(x=>x.kind==='video').length;
    let html = '<button class="filter-chip' + (state.galleryFilter==='all'?' is-active':'') + '" data-filter="all">全部 ' + items.length + '</button>';
    if (photos) html += '<button class="filter-chip' + (state.galleryFilter==='photo'?' is-active':'') + '" data-filter="photo">照片 ' + photos + '</button>';
    if (videos) html += '<button class="filter-chip' + (state.galleryFilter==='video'?' is-active':'') + '" data-filter="video">视频 ' + videos + '</button>';
    const busy = !!local.importJob;
    const addDisabled = !local.ready || busy;
    html += '<span class="gallery-tip">内置视频为 720p 预览 · 手动条目使用原文件</span>';
    html += '<button type="button" class="add-media-btn" id="addMediaBtn"' + (addDisabled ? ' disabled' : '') + ' title="把本机的照片或视频加入这个地点"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>' + (busy ? '正在处理…' : '添加照片 / 视频') + '</span></button>';
    if (local.unavailable) {
      html += '<span class="local-save-status is-error" role="status">无法使用本机存储：' + esc(local.unavailable) + '。请检查浏览器是否允许本地存储后刷新。</span>';
    } else if (local.importJob && local.importJob.placeId === p.id) {
      const job = local.importJob;
      html += '<span class="local-save-status" role="status" aria-live="polite">正在检查并保存 ' + job.done + ' / ' + job.total + '：' + esc(job.name || '准备中') + '…</span>';
    } else if (local.feedback && local.feedback.placeId === p.id) {
      html += '<span class="local-save-status ' + (local.feedback.ok ? 'is-ok' : 'is-error') + '" role="status" aria-live="polite">' + esc(local.feedback.text) + '</span>';
    }
    html += '<p class="gallery-local-note">手动加入的影像只保存在这台电脑的当前浏览器，不改动原素材，也不会上传。</p>';
    $('#galleryTools').innerHTML = html;
  }
  function filteredGallery() {
    if (state.galleryFilter === 'all') return state.galleryItems.slice();
    return state.galleryItems.filter(x => x.kind === state.galleryFilter);
  }
  function renderGalleryGrid() {
    const items = filteredGallery();
    const grid = $('#mediaGrid');
    if (!items.length) { grid.innerHTML = '<div class="gallery-empty">这个筛选下没有影像。</div>'; return; }
    grid.innerHTML = items.map((m,index) => {
      const isV = m.kind === 'video';
      const label = m.date.replace('-','.') + ' ' + m.time + (isV ? '，播放视频 ' + m.duration : '，查看照片') + (m.manual ? '，手动加入' : '') + (m.graded ? '，相机 RAW 调色成片' : '');
      const thumbHtml = m.thumb
        ? '<img src="' + esc(m.thumb) + '" alt="' + esc(m.placeName + ' ' + m.date + ' ' + m.time) + '" loading="lazy" decoding="async">'
        : '<span class="tile-placeholder" aria-hidden="true">' + ICON.video + '</span>';
      return '<button type="button" class="media-tile' + (isV?' is-video':'') + '" style="--i:' + Math.min(index,12) + '" data-index="' + index + '" aria-label="' + esc(label) + '">' +
        thumbHtml + (m.manual ? '<span class="tile-manual">手动加入</span>' : '') + (m.graded ? '<span class="tile-graded">相机调色</span>' : '') +
        '<span class="tile-shade"></span><span class="tile-when">' + esc(m.date.replace('-','.')) + ' ' + esc(m.time) + '</span>' +
        '<span class="tile-type">' + (isV ? ICON.video + ' ' + esc(m.duration) : ICON.camera + ' 照片') + '</span>' +
        (isV ? '<span class="play-badge">' + ICON.play + '</span>' : '') + '</button>';
    }).join('');
  }
  $('#galleryTools').addEventListener('click', e => {
    const b=e.target.closest('[data-filter]');
    if (b) { state.galleryFilter=b.dataset.filter; renderGalleryTools(); renderGalleryGrid(); $('#galleryScroll').scrollTop=0; return; }
    const add=e.target.closest('#addMediaBtn');
    if (add && !add.disabled) $('#addMediaInput').click();
  });
  $('#addMediaInput').addEventListener('change', e => {
    const input=e.currentTarget, files=Array.from(input.files || []); input.value='';
    if (state.galleryPlace) importLocalFiles(files, state.galleryPlace.id);
  });
  $('#mediaGrid').addEventListener('click', e => {
    const tile = e.target.closest('.media-tile'); if (!tile) return;
    const items = filteredGallery(); const index = Number(tile.dataset.index);
    openLightbox(items,index,tile);
  });
  $$('[data-close-gallery]').forEach(el => el.addEventListener('click', closeGallery));

  // ——————————————————————— 手动添加的照片 / 视频（只存当前浏览器） ———————————————————————
  const LOCAL_DB_NAME = 'shanghai-travel-local-media';
  const LOCAL_DB_VERSION = 1;
  const LOCAL_STORE = 'media';
  const MAX_LOCAL_PHOTO_BYTES = 50 * 1024 * 1024;
  const MAX_LOCAL_VIDEO_BYTES = 1024 * 1024 * 1024;
  let localDb = null;
  let toastTimer = null;
  function toast(message, ms) {
    const el = $('#toast'); el.textContent = message; el.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-show'), ms || 4500);
  }
  function userError(message) { const e = new Error(message); e.userMessage = message; return e; }
  function localDateTime(d) {
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '时长未知';
    const total = Math.floor(sec); return String(Math.floor(total/60)).padStart(2,'0') + ':' + String(total%60).padStart(2,'0');
  }
  function newLocalId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return 'local-' + window.crypto.randomUUID();
    return 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 11);
  }
  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('浏览器不支持本地数据库')); return; }
      let req;
      try { req = window.indexedDB.open(LOCAL_DB_NAME, LOCAL_DB_VERSION); } catch (err) { reject(err); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(LOCAL_STORE)) db.createObjectStore(LOCAL_STORE, { keyPath:'id' });
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); localDb = null; };
        resolve(db);
      };
      req.onerror = () => reject(req.error || new Error('浏览器数据库打开失败'));
      req.onblocked = () => reject(new Error('浏览器数据库被另一个页面占用'));
    });
  }
  function idbGetAll() {
    return new Promise((resolve, reject) => {
      if (!localDb) { reject(new Error('浏览器数据库尚未打开')); return; }
      let req;
      try { req = localDb.transaction(LOCAL_STORE, 'readonly').objectStore(LOCAL_STORE).getAll(); } catch (err) { reject(err); return; }
      req.onsuccess = () => resolve(Array.from(req.result || []));
      req.onerror = () => reject(req.error || new Error('无法读取浏览器数据库'));
    });
  }
  function idbWrite(mode, action) {
    return new Promise((resolve, reject) => {
      if (!localDb) { reject(new Error('浏览器数据库尚未打开')); return; }
      let tx, req;
      try {
        tx = localDb.transaction(LOCAL_STORE, mode);
        req = action(tx.objectStore(LOCAL_STORE));
        req.onerror = () => { /* 由 transaction.onerror / onabort 统一报告 */ };
      } catch (err) { reject(err); return; }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || req.error || new Error('浏览器数据库写入失败'));
      tx.onabort = () => reject(tx.error || req.error || new Error('浏览器数据库写入被取消'));
    });
  }
  function storageMessage(err) {
    if (err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message||'')))) return '浏览器本地存储空间不足';
    return '写入浏览器本地存储失败，可能是存储空间不足或浏览器禁止本地数据库';
  }
  function kindOfFile(file) {
    const mime = String(file.type || '').toLowerCase();
    if (mime.startsWith('image/')) return 'photo';
    if (mime.startsWith('video/')) return 'video';
    const ext = String(file.name || '').toLowerCase().split('.').pop();
    if (['jpg','jpeg','png','gif','webp','bmp','avif','heic','heif','svg'].includes(ext)) return 'photo';
    if (['mp4','m4v','mov','webm','ogv','mkv','avi'].includes(ext)) return 'video';
    return null;
  }
  function makePoster(source, width, height) {
    try {
      const max = 640, scale = Math.min(1, max / Math.max(width, height));
      const cw = Math.max(1, Math.round(width * scale)), ch = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch;
      const ctx = canvas.getContext('2d'); if (!ctx) return Promise.resolve(null);
      ctx.fillStyle = '#0c1c22'; ctx.fillRect(0, 0, cw, ch); ctx.drawImage(source, 0, 0, cw, ch);
      return new Promise(resolve => { try { canvas.toBlob(b => resolve(b || null), 'image/jpeg', 0.82); } catch (e) { resolve(null); } });
    } catch (e) { return Promise.resolve(null); }
  }
  async function inspectPhoto(file) {
    let bitmap = null, url = null, img = null;
    try {
      if (typeof window.createImageBitmap === 'function') {
        try {
          const b = await window.createImageBitmap(file, { imageOrientation:'from-image' });
          if (b && b.width > 0 && b.height > 0) bitmap = b; else if (b && b.close) b.close();
        } catch (e) { bitmap = null; }
      }
      if (!bitmap) {
        url = URL.createObjectURL(file); img = new Image();
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('image decode timeout')), 15000);
          img.onload = () => { clearTimeout(timer); resolve(); };
          img.onerror = () => { clearTimeout(timer); reject(new Error('image decode failed')); };
          img.src = url;
        });
      }
      const width = bitmap ? bitmap.width : img.naturalWidth, height = bitmap ? bitmap.height : img.naturalHeight;
      if (!width || !height) throw new Error('image has no dimensions');
      const posterBlob = await makePoster(bitmap || img, width, height);
      return { width, height, durationSec:0, posterBlob };
    } catch (err) {
      throw userError('浏览器无法解码这个图片，文件可能已损坏，或格式暂不支持（如部分 HEIC）');
    } finally {
      if (bitmap && bitmap.close) bitmap.close();
      if (url) URL.revokeObjectURL(url);
    }
  }
  async function inspectVideo(file) {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto'; video.muted = true; video.playsInline = true;
    try {
      await new Promise((resolve, reject) => {
        let settled = false;
        const done = err => {
          if (settled) return; settled = true; clearTimeout(timer);
          video.removeEventListener('loadedmetadata', ok); video.removeEventListener('error', bad);
          if (err) reject(err); else resolve();
        };
        const ok = () => done(), bad = () => done(video.error || new Error('video decode failed'));
        const timer = setTimeout(() => done(new Error('video metadata timeout')), 15000);
        video.addEventListener('loadedmetadata', ok); video.addEventListener('error', bad);
        video.src = url; video.load();
      });
      const width = video.videoWidth, height = video.videoHeight;
      if (!width || !height) throw new Error('video has no dimensions');
      const durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      let posterBlob = null;
      try {
        if (video.readyState < 2) {
          await new Promise(resolve => {
            let settled = false;
            const done = () => { if (settled) return; settled = true; clearTimeout(timer); video.removeEventListener('loadeddata', done); video.removeEventListener('error', done); resolve(); };
            const timer = setTimeout(done, 5000);
            video.addEventListener('loadeddata', done); video.addEventListener('error', done);
          });
        }
        const target = durationSec > 0 ? Math.min(Math.max(durationSec * 0.1, 0.05), 1) : 0.05;
        await new Promise(resolve => {
          let settled = false;
          const done = () => { if (settled) return; settled = true; clearTimeout(timer); video.removeEventListener('seeked', done); resolve(); };
          const timer = setTimeout(done, 2500);
          video.addEventListener('seeked', done);
          try { video.currentTime = target; } catch (e) { done(); }
        });
        if (video.readyState >= 2) posterBlob = await makePoster(video, width, height);
      } catch (e) { posterBlob = null; }
      return { width, height, durationSec, posterBlob };
    } catch (err) {
      throw userError('浏览器无法解码这个视频（编码格式可能不受支持）');
    } finally {
      video.removeAttribute('src'); try { video.load(); } catch (e) {}
      URL.revokeObjectURL(url);
    }
  }
  async function saveLocalFile(file, place) {
    if (!local.ready || !localDb) throw userError('本机存储尚未准备好，请稍后重试');
    if (!file || !file.size) throw userError('文件为空');
    const kind = kindOfFile(file); if (!kind) throw userError('不是支持的照片或视频格式');
    if (kind === 'photo' && file.size > MAX_LOCAL_PHOTO_BYTES) throw userError('照片超过 50 MB 上限');
    if (kind === 'video' && file.size > MAX_LOCAL_VIDEO_BYTES) throw userError('视频超过 1 GB 上限');
    const info = kind === 'photo' ? await inspectPhoto(file) : await inspectVideo(file);
    const now = new Date();
    const record = { id:newLocalId(), placeId:place.id, kind, name:file.name || '未命名文件', mime:file.type || '', size:file.size,
      addedAt:now.toISOString(), taken:localDateTime(now), width:info.width, height:info.height,
      durationSec:info.durationSec || 0, blob:file, posterBlob:info.posterBlob || null };
    try { await idbWrite('readwrite', store => store.put(record)); }
    catch (err) { throw userError(storageMessage(err)); }
    return record;
  }
  function addRuntimeRecord(record) {
    const p = DATA.places.find(x => x.id === record.placeId); if (!p) return null;
    const src = URL.createObjectURL(record.blob);
    const thumb = record.posterBlob ? URL.createObjectURL(record.posterBlob) : (record.kind === 'photo' ? src : null);
    local.urls.set(record.id, { src, thumb });
    const taken = record.taken || localDateTime(new Date(record.addedAt || Date.now()));
    const item = { id:record.id, placeId:p.id, placeName:p.name, kind:record.kind, taken, date:taken.slice(5,10), time:taken.slice(11,16),
      lat:p.lat, lon:p.lon, camera:'', thumb, src, orig:record.name || '未命名文件',
      manual:true, addedAt:record.addedAt || '', mime:record.mime || '', size:record.size || 0 };
    if (record.kind === 'video') { item.durationSec = record.durationSec || 0; item.duration = formatDuration(item.durationSec); }
    DATA.media.push(item);
    return item;
  }
  function recomputePlaceStats(p) {
    const items = sortedMedia(p);
    p.count = items.length;
    p.photos = items.filter(x => x.kind === 'photo').length;
    p.videos = items.filter(x => x.kind === 'video').length;
    if (items.length) { p.first = items[0].taken; p.last = items[items.length-1].taken; p.dates = Array.from(new Set(items.map(x => x.date))).sort(); }
  }
  function syncOpenGallery() {
    if (galleryModal.hidden || !state.galleryPlace) return;
    const p = state.galleryPlace;
    state.galleryItems = sortedMedia(p);
    if (state.galleryFilter !== 'all' && !state.galleryItems.some(x => x.kind === state.galleryFilter)) state.galleryFilter = 'all';
    $('#galleryTitle').textContent = p.name;
    $('#galleryKind').textContent = p.kind;
    $('#galleryMeta').textContent = placeMetaText(p) + ' · 点击任意照片或视频查看';
    renderGalleryTools(); renderGalleryGrid();
  }
  function refreshAllPlaceViews() {
    DATA.places.forEach(recomputePlaceStats);
    DATA.meta.photoCount = DATA.places.reduce((n,p) => n + p.photos, 0);
    DATA.meta.videoCount = DATA.places.reduce((n,p) => n + p.videos, 0);
    $('#statPhotos').textContent = DATA.meta.photoCount;
    $('#statVideos').textContent = DATA.meta.videoCount;
    $$('.place-item').forEach(btn => {
      const p = DATA.places.find(x => x.id === btn.dataset.placeId); if (!p) return;
      btn.querySelector('.place-sub').textContent = timeRange(p) + ' · ' + p.kind;
      btn.querySelector('.place-side').innerHTML = '<span class="place-total">' + p.count + ' 张/段</span>' + (p.videos ? '<span class="place-video-flag">含 ' + p.videos + ' 段视频</span>' : '');
      const marker = p._marker; if (!marker) return;
      const el = marker.getElement();
      if (el) {
        const dot = el.querySelector('.place-marker');
        if (dot) {
          const size = p.count >= 20 ? 'l' : (p.count >= 5 ? 'm' : 's');
          dot.classList.remove('size-s','size-m','size-l','is-small'); dot.classList.add('size-' + size);
          if (p.count < 5) dot.classList.add('is-small');
          const badge = dot.querySelector('.place-count'); if (badge) badge.textContent = p.count;
        }
        el.title = p.name + ' · ' + p.count + ' 张/段影像';
        el.setAttribute('aria-label', p.name + '，' + p.count + ' 张照片或视频，点击查看');
      }
      marker.setTooltipContent('<b>' + esc(p.name) + '</b> · ' + p.count + ' 张/段');
      marker.setZIndexOffset(p.count * 12 + 900);
    });
    $$('.related button[data-related-place]').forEach(btn => {
      const p = DATA.places.find(x => x.id === btn.dataset.relatedPlace);
      const count = btn.querySelector('span:last-child'); if (p && count) count.textContent = p.count;
    });
    updateMinorMarkers();
    syncOpenGallery();
  }
  async function importLocalFiles(files, placeId) {
    if (local.importJob) return;
    const p = DATA.places.find(x => x.id === placeId); if (!p) return;
    if (!local.ready) { toast('本机存储不可用，暂时不能添加影像', 6000); return; }
    if (!files.length) return;
    const job = { placeId, total:files.length, done:0, ok:0, name:'', failures:[] };
    local.importJob = job; local.feedback = null; syncOpenGallery();
    for (const file of files) {
      job.name = file.name || '未命名文件'; syncOpenGallery();
      try {
        const record = await saveLocalFile(file, p);
        if (!addRuntimeRecord(record)) throw userError('找不到对应的地点');
        job.ok++;
        if (state.galleryPlace && state.galleryPlace.id === placeId) state.galleryFilter = 'all';
        refreshAllPlaceViews();
      } catch (err) {
        job.failures.push({ name:job.name, reason:err && err.userMessage ? err.userMessage : '无法处理这个文件' });
      }
      job.done++; syncOpenGallery();
      if (state.galleryPlace && state.galleryPlace.id === placeId) { const sc = $('#galleryScroll'); sc.scrollTop = sc.scrollHeight; }
    }
    const failed = job.failures.length;
    let text = '';
    if (job.ok) text += '已向「' + p.name + '」加入 ' + job.ok + ' 条影像' + (failed ? '（保留在当前浏览器）' : '，刷新后仍会保留') + '。';
    if (failed) {
      if (job.ok) text += ' ';
      text += (job.ok ? '另有 ' : '') + failed + ' 条未加入：' + job.failures.map(f => f.name + '：' + f.reason).join('；') + '。';
    }
    local.importJob = null;
    local.feedback = { placeId, ok:job.ok > 0 && !failed, text };
    syncOpenGallery();
    toast(job.ok ? '已加入 ' + job.ok + ' 条影像' + (failed ? '，' + failed + ' 条未加入，详见相册提示' : '，仅保存在当前浏览器') : '没有加入影像：' + (failed ? failed + ' 条未处理，详见相册提示' : '没有收到文件'), failed ? 6500 : 4500);
  }
  async function removeLocalRecord(id) {
    if (!localDb) throw new Error('浏览器数据库尚未打开');
    try { await idbWrite('readwrite', store => store.delete(id)); }
    catch (err) { throw userError(storageMessage(err).replace('写入', '移除')); }
  }
  function dropRuntimeRecord(id) {
    const index = DATA.media.findIndex(x => x.id === id); if (index < 0) return null;
    const item = DATA.media.splice(index, 1)[0];
    const urls = local.urls.get(id);
    if (urls) { try { URL.revokeObjectURL(urls.src); } catch (e) {} if (urls.thumb && urls.thumb !== urls.src) { try { URL.revokeObjectURL(urls.thumb); } catch (e) {} } local.urls.delete(id); }
    return item;
  }
  async function initLocalMedia() {
    try {
      localDb = await idbOpen();
      const records = await idbGetAll();
      records.sort((a,b) => String(a.addedAt || '').localeCompare(String(b.addedAt || '')));
      for (const record of records) {
        if (!record || !record.id || !['photo','video'].includes(record.kind) || !record.blob || typeof record.blob.size !== 'number' || !DATA.places.some(p => p.id === record.placeId)) continue;
        if (DATA.media.some(x => x.id === record.id)) continue;
        try { addRuntimeRecord(record); } catch (err) { console.warn('跳过无法恢复的本机影像', record.id); }
      }
      local.ready = true;
    } catch (err) {
      local.unavailable = '当前浏览器没有提供可用的本地数据库';
      console.warn('本机影像存储不可用：' + (err && err.message ? err.message : String(err)));
    }
    refreshAllPlaceViews();
  }

  // ————————————————————————————— 照片 / 视频灯箱 —————————————————————————————
  const lightbox = $('#lightbox');
  const lightContent = $('#lightContent');
  let currentVideo = null;
  function formatTaken(iso) { const m=(iso||'').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/); return m ? m[1] + '.' + m[2] + '.' + m[3] + ' · ' + m[4] : (iso||''); }
  function openLightbox(items,index,focusEl) {
    if (!items.length) return;
    clearTimeout(toastTimer); $('#toast').classList.remove('is-show');
    lightbox.hidden = false;
    state.lightItems = items.slice(); state.lightIndex = ((index % items.length) + items.length) % items.length;
    lastFocusLight = focusEl || document.activeElement;
    renderLightbox();
  }
  function renderLightbox() {
    if (currentVideo) { try { currentVideo.pause(); } catch(e){} currentVideo = null; }
    lightContent.innerHTML = '';
    const items = state.lightItems, i = state.lightIndex, m = items[i]; if (!m) return;
    lightbox.classList.toggle('is-video', m.kind === 'video');
    if (m.kind === 'video') {
      const v = document.createElement('video');
      v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'metadata'; if (m.thumb) v.poster = m.thumb; v.src = m.src;
      v.setAttribute('aria-label', m.placeName + ' ' + formatTaken(m.taken) + ' 的现场视频');
      v.addEventListener('error', () => { if (!v.dataset.fallbackShown) { v.dataset.fallbackShown='1'; $('#lightCounter').textContent = (i+1)+' / '+items.length+' · 视频文件尚未就绪，请确认 assets/videos 目录完整'; } }, true);
      lightContent.appendChild(v); currentVideo = v;
      const p = v.play(); if (p && p.catch) p.catch(()=>{});
    } else {
      const img = document.createElement('img'); img.src = m.src; img.alt = m.placeName + ' · ' + formatTaken(m.taken) + (m.manual ? ' 手动加入的照片' : m.graded ? ' 的相机调色照片' : ' 的实拍照片'); img.decoding = 'async';
      lightContent.appendChild(img);
    }
    $('#lightPlace').textContent = m.placeName;
    $('#lightWhen').textContent = m.graded
      ? formatTaken(m.taken) + ' · 相机 RAW 调色 · ' + m.camera + ' · ISO ' + m.iso + ' · ' + m.focal + 'mm · ' + m.exposure + 's'
      : m.manual
      ? formatTaken(m.taken) + ' · 手动加入的' + (m.kind === 'video' ? '视频' : '照片')
      : formatTaken(m.taken) + ' · ' + (m.kind === 'video' ? '现场视频 ' + m.duration : '实拍照片' + (m.camera ? ' · ' + m.camera : ''));
    $('#lightCounter').textContent = (i+1) + ' / ' + items.length + (m.kind==='video' && !m.manual ? ' · 720p 网页预览' : m.manual ? ' · 仅当前浏览器' : m.graded ? ' · 已调色' : '');
    const remove = $('#lightRemove'); remove.hidden = !m.manual; remove.disabled = false;
    $('#lightHint').textContent = '方向键切换 · Esc 关闭';
    $('#lightPrev').disabled = items.length < 2; $('#lightNext').disabled = items.length < 2;
  }
  function closeLightbox() {
    if (lightbox.hidden) return;
    if (currentVideo) { try { currentVideo.pause(); } catch(e){} currentVideo.removeAttribute('src'); try { currentVideo.load(); } catch(e){} currentVideo=null; }
    lightContent.innerHTML = ''; lightbox.hidden=true; lightbox.classList.remove('is-video'); state.lightItems=[];
    if (lastFocusLight && lastFocusLight.isConnected) { try { lastFocusLight.focus({preventScroll:true}); } catch(e){} }
  }
  function stepLight(delta) { if (state.lightItems.length<2) return; state.lightIndex = (state.lightIndex + delta + state.lightItems.length) % state.lightItems.length; renderLightbox(); }
  $('#lightClose').addEventListener('click', closeLightbox);
  $('#lightPrev').addEventListener('click', () => stepLight(-1));
  $('#lightNext').addEventListener('click', () => stepLight(1));
  $('#lightRemove').addEventListener('click', async () => {
    const m = state.lightItems[state.lightIndex]; if (!m || !m.manual) return;
    if (!window.confirm('只从当前浏览器移除「' + m.orig + '」吗？\n\n不会删除你电脑上的原文件，也不会影响内置相册内容。')) return;
    const btn = $('#lightRemove'); btn.disabled = true;
    try {
      await removeLocalRecord(m.id);
      dropRuntimeRecord(m.id);
      if (local.feedback && local.feedback.placeId === m.placeId) local.feedback = null;
      state.lightItems = state.lightItems.filter(x => x.id !== m.id);
      if (!state.lightItems.length) closeLightbox();
      else { state.lightIndex = Math.min(state.lightIndex, state.lightItems.length - 1); renderLightbox(); }
      refreshAllPlaceViews();
      toast('已从当前浏览器移除「' + m.orig + '」，没有改动原素材', 5000);
    } catch (err) {
      btn.disabled = false;
      toast('移除失败：' + (err && err.userMessage ? err.userMessage : '浏览器本地存储不可用'), 6000);
    }
  });
  $('#lightStage').addEventListener('click', e => { if (e.target === e.currentTarget) closeLightbox(); });
  // 触摸左右滑切换
  let touchStartX = null, touchStartY = null;
  $('#lightStage').addEventListener('touchstart', e => { if (e.touches.length===1) { touchStartX=e.touches[0].clientX; touchStartY=e.touches[0].clientY; } }, {passive:true});
  $('#lightStage').addEventListener('touchend', e => {
    if (touchStartX === null || !e.changedTouches.length) return;
    const dx=e.changedTouches[0].clientX-touchStartX, dy=e.changedTouches[0].clientY-touchStartY; touchStartX=null;
    if (Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.4 && e.target.tagName!=='VIDEO') stepLight(dx<0?1:-1);
  }, {passive:true});

  // ————————————————————————————— 数据说明 —————————————————————————————
  const aboutModal = $('#aboutModal'); const aboutDialog = $('.about-dialog', aboutModal);
  $('#aboutOpen').addEventListener('click', () => { lastFocusAbout=document.activeElement; aboutModal.hidden=false; aboutDialog.focus({preventScroll:true}); });
  $$('[data-close-about]').forEach(el => el.addEventListener('click', () => { aboutModal.hidden=true; if(lastFocusAbout&&lastFocusAbout.isConnected){try{lastFocusAbout.focus({preventScroll:true});}catch(e){}} }));
  // 点击胶囊按钮之外的空处不关闭；小屏幕可用底部把手/关闭键。

  // ————————————————————————————— 键盘与模态优先级 —————————————————————————————
  document.addEventListener('keydown', e => {
    if (!lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !['INPUT','TEXTAREA','VIDEO'].includes((e.target.tagName||'').toUpperCase())) { e.preventDefault(); stepLight(e.key==='ArrowLeft' ? -1 : 1); }
      else if (e.key === 'Tab') trapFocus(e, lightbox);
      return;
    }
    if (!galleryModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeGallery(); }
      else if (e.key === 'Tab') trapFocus(e, galleryModal);
      return;
    }
    if (!aboutModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); aboutModal.hidden=true; }
      else if (e.key === 'Tab') trapFocus(e, aboutModal);
      return;
    }
    if (story.dayIndex !== null && !document.body.classList.contains('drawer-open')) {
      if (e.key === 'Escape') { e.preventDefault(); leaveStory(true); return; }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !['INPUT','TEXTAREA','SELECT'].includes((e.target.tagName||'').toUpperCase())) { e.preventDefault(); goStory(e.key === 'ArrowLeft' ? -1 : 1, false); return; }
    }
    if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) closeDrawer();
  });
  function trapFocus(e, root) {
    const nodes = $$('button:not([disabled]), a[href], input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])', root).filter(el => el.offsetParent !== null);
    if (!nodes.length) return;
    const first=nodes[0], last=nodes[nodes.length-1];
    if (e.shiftKey && document.activeElement===first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement===last) { e.preventDefault(); first.focus(); }
  }
  // 抽屉打开时，Tab 留在抽屉内；并在点击遮罩时关闭。
  window.addEventListener('pageshow', () => { setTimeout(() => map.invalidateSize(), 50); });

  // 地图加载失败时告诉用户相册仍可用（包括完全禁用联网时）。
  window.addEventListener('offline', () => { if (!tileLoaded) offlineHint.hidden = false; });
  // 异步恢复用户手动加入当前浏览器的影像；内置相册先立即可用。
  initLocalMedia();
})();
