import {
  routeColorMap,
  grandprixColorMap,
  knockoutColorMap
} from './config/colors.js';

import { initProjection } from './config/projection.js';

import { appState } from './state/appState.js'

import { defaultStyle, highlightStyle, getStyle, getMultiColorStyle, getNeonHighlightStyle } from './map/style.js';

import { createPriorityMap } from './minimap/priorityMap.js';

import { setupPopup } from './map/popup.js';

import { setupControls } from './ui/controls.js';

import { createVectorLayer } from './map/vectorLayer.js';

initProjection();

// =========================
// ③ 地図作成
// =========================
const map = new ol.Map({
target: 'map',
view: new ol.View({
    projection: 'EPSG:6680', // 表示はWeb Mercator
    center: [0, 0],
    zoom: 2,
    minZoom: 13
})
});


const imageLayer = new ol.layer.Image({
  source: new ol.source.ImageStatic({
    url: './mkwmap2.png',
    projection: 'EPSG:6680',
    imageExtent: [
      0,
      -13339.44,
      15803.34,
      0
    ]
  })
});

map.addLayer(imageLayer);



const {
    vectorSource,
    vectorLayer
} = createVectorLayer(appState);


const {
    updatePriorityMap
} = createPriorityMap(
    vectorSource,
    appState
);


map.addLayer(vectorLayer);

  
vectorSource.on('featuresloadend', () => {
  console.log(vectorSource.getExtent());
  map.getView().fit(vectorSource.getExtent());
});


// =========================
  // UIイベント
  // =========================
  document.querySelectorAll('input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) {
        appState.visibleTypes.add(cb.value);
      } else {
        appState.visibleTypes.delete(cb.value);
      }
      vectorLayer.changed(); // 再描画
    });
  });
  

setupControls(appState, vectorLayer, updatePriorityMap, knockoutColorMap);


// document.getElementById('routeToggle').onchange = e => {
//   enableRouteColoring = e.target.checked;
//   vectorLayer.changed();
// };

// 吹き出し表示
setupPopup(map, vectorLayer, appState);

// 初期表示時のミニマップ
vectorSource.on('featuresloadend', () => {

  updatePriorityMap();

});
