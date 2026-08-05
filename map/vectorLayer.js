import {
    routeColorMap,
    grandprixColorMap,
    knockoutColorMap
}
from '../config/colors.js';

import {
    defaultStyle,
    getStyle,
    getMultiColorStyle,
    getNeonHighlightStyle
}
from './style.js';

export function createVectorLayer(
    state
) {
    // =========================
    // ④ GeoJSON読み込み
    // =========================
    const vectorSource = new ol.source.Vector({
        url: './data2.geojson',
        format: new ol.format.GeoJSON({
          dataProjection: 'EPSG:6680',   // ← GeoJSONの座標系
        })
    });

    const vectorLayer = new ol.layer.Vector({
        source: vectorSource,
        style: function (feature) {
        
            if (feature === state.hoveredFeature) {
                return getNeonHighlightStyle();
            }

            // 選択中なら優先
            if (feature === state.selectedFeature) {
                return getNeonHighlightStyle();
            }


            // =========================
            // ① grandprix
            // =========================
            if (state.enableGrandprixColoring) {
                const gp = feature.get('grandprix');
                if (gp && grandprixColorMap[gp]) {
                    return getMultiColorStyle(grandprixColorMap[gp]);
                }
            }

            
            // =========================
            // knockout（拡張版）
            // =========================
            if (state.enableKnockoutColoring) {
                const kos = feature.get('knockout3');
                if (Array.isArray(kos)) {
                    for (let i = state.knockoutPriority.length - 1; i >= 0; i--) {
                        const priorityKo = state.knockoutPriority[i];
                        if (kos.includes(priorityKo) && state.enabledKnockouts.has(priorityKo)) {
                            return getMultiColorStyle(knockoutColorMap[priorityKo]);
                        }
                    }
                }
            }

            // =========================
            // ③ route（複数対応）
            // =========================
            if (state.enableRouteColoring) {
                const routes = feature.get('routes');
                if (routes) {
                    for (let r of routes) {
                        if (state.enabledRoutes.has(r) && routeColorMap[r]) {
                            return getStyle(routeColorMap[r]);
                        }
                    }
                }
            }

            // =========================
            // ④ デフォルト
            // =========================
            return defaultStyle;
        }
    });

    return {
        vectorSource,
        vectorLayer
    };
}