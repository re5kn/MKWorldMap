import { initProjection } from './config/projection.js';
import { appState } from './state/appState.js'
import { createPriorityMap } from './minimap/priorityMap.js';
import { setupPopup } from './map/popup.js';
import { setupControls } from './ui/controls.js';
import { createVectorLayer } from './map/vectorLayer.js';
import { createMap, createImageLayer } from './map/createMap.js';


// 地図の定義
initProjection();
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

// UIのセットアップ
setupControls(appState, vectorLayer, updatePriorityMap);

// 吹き出し表示
setupPopup(map, vectorLayer, appState);

// 初期表示時の処理
vectorSource.on('featuresloadend',() => {
    // 地図全体をうつす
    map.getView().fit(vectorSource.getExtent());
    // ミニマップ更新
    updatePriorityMap();
});
