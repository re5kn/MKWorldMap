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

import { createMap, createImageLayer } from './map/createMap.js';

initProjection();

// 地図の定義
const map = createMap();
const imageLayer = createImageLayer();
const {
    vectorSource,
    vectorLayer
} = createVectorLayer(appState);

map.addLayer(imageLayer);
map.addLayer(vectorLayer);


const {
    updatePriorityMap
} = createPriorityMap(vectorSource, appState);



  
vectorSource.on('featuresloadend', () => {
  map.getView().fit(vectorSource.getExtent());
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
