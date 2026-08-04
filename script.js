// =========================
// ①② CRS定義（EPSG:6680）
// =========================
proj4.defs("EPSG:6680",
"+proj=tmerc +lat_0=44 +lon_0=142.25 " +
"+k=0.9999 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs"
);


ol.proj.proj4.register(proj4);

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



// =========================
// ④ GeoJSON読み込み
// =========================
const vectorSource = new ol.source.Vector({
    url: './data2.geojson',
    format: new ol.format.GeoJSON({
      dataProjection: 'EPSG:6680',   // ← GeoJSONの座標系
})
});

let visibleTypes = new Set(['akuro', 'hosoro', 'C']);


// route
const routeColorMap = {
  "A-B": "#ff0000",
  "B-C": "#0000ff"
};

// grandprix
const grandprixColorMap = {
  kinoko: ["white", "red"],
  test: "black"
};

// knockout
const knockoutColorMap = {
  golden: ["#fff850", "#ffc30d"],
  ice: ["#0074df", "#58d5ec"],
  moon: ["#624712", "#fff44d"],
  spiny: ["#1f2549", "#0075e9"],
  cherry: ["#17c280", "#ff484b"],
  acorn: ["#f43d1d", "#f4831d"],
  cloud: ["#1ea36a", "#f0f7fd"],
  heart: ["#ffdb1b", "#ff4b4d"],
  drill: ["#ff4605", "#c4c4c4"],
  boomerang: ["#fafafa", "#00afff"],
};

const colorMap = {
  akuro: 'red',
  hosoro: 'blue',
  C: 'green'
};

// 状態管理
let enabledRoutes = new Set(["A-B", "B-C"]);
let enableRouteColoring = true;

let enableGrandprixColoring = false;


// 全体ON/OFF
let enableKnockoutColoring = true;

// 個別ON/OFF
let enabledKnockouts = new Set(['golden']);

// 優先順位考慮した配列
let knockoutPriority = ['golden'];

// 選択をハイライト用
let selectedFeature = null;

let hoveredFeature = null;


// スタイル
const defaultStyle = new ol.style.Style({
  stroke: new ol.style.Stroke({
    color: '#999',
    width: 2
  })
});

// ハイライト用のスタイル
const highlightStyle = new ol.style.Style({
  stroke: new ol.style.Stroke({
    color: '#00ffff',
    width: 10
  })
});

const styleCache = {};

function getStyle(color) {
  if (!styleCache[color]) {
    styleCache[color] = new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: color,
        width: 3
      })
    });
  }
  return styleCache[color];
}

function getMultiColorStyle(colors) {

  const styles = [];

  let width = colors.length * 3 + 2;

  for (const color of colors) {
    styles.push(
      new ol.style.Style({
        stroke: new ol.style.Stroke({
          color: color,
          width: width
        })
      })
    );

    width -= 3;
  }

  return styles;
}

// ネオンサイン風
function getNeonHighlightStyle() {
  return [

    // 外側の光
    new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: 'rgba(0,128,255,0.2)',
        width: 20
      })
    }),

    // 中間の光
    new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: 'rgba(0,128,255,0.5)',
        width: 14
      })
    }),

    // 本体
    new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: '#0080ff',
        width: 8
      })
    }),

    // 芯
    new ol.style.Style({
      stroke: new ol.style.Stroke({
        color: '#ffffff',
        width: 3
      })
    })

  ];
}

// 中点ｹﾞﾄｰ
function getFeatureCenter(feature) {
  return feature
    .getGeometry()
    .getCoordinateAt(0.5);
}

function buildLegendLine(container, colors) {

  container.innerHTML = '';

  let height = 10;

  for (const color of colors) {

    const layer =
      document.createElement('span');

    layer.className =
      'ko-line-layer';

    layer.style.backgroundColor =
      color;

    layer.style.height =
      `${height}px`;

    layer.style.top =
      `${(10 - height) / 2}px`;

    container.appendChild(layer);

    height -= 4;
  }
}

const vectorLayer = new ol.layer.Vector({
  source: vectorSource,
  style: function (feature) {
  
    if (feature === hoveredFeature) {
      return getNeonHighlightStyle();
    }

  // 選択中なら優先
    if (feature === selectedFeature) {
      return getNeonHighlightStyle();
    }


// =========================
    // ① grandprix
    // =========================
    if (enableGrandprixColoring) {
      const gp = feature.get('grandprix');

      if (gp && grandprixColorMap[gp]) {
        return getMultiColorStyle(grandprixColorMap[gp]);
      }
    }

    
// =========================
  // knockout（拡張版）
  // =========================
if (enableKnockoutColoring) {
  const kos = feature.get('knockout3');
  if (Array.isArray(kos)) {
    for (let i = knockoutPriority.length - 1; i >= 0; i--) {
      const priorityKo = knockoutPriority[i];
      if (
        kos.includes(priorityKo) &&
        enabledKnockouts.has(priorityKo)
      ) {
        return getMultiColorStyle(
              knockoutColorMap[priorityKo]
            );

      }
    }
  }
}




    // =========================
    // ③ route（複数対応）
    // =========================
    if (enableRouteColoring) {
      const routes = feature.get('routes');

      if (routes) {
        for (let r of routes) {
          if (enabledRoutes.has(r) && routeColorMap[r]) {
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
        visibleTypes.add(cb.value);
      } else {
        visibleTypes.delete(cb.value);
      }
      vectorLayer.changed(); // 再描画
    });
  });
  
document.getElementById('gpToggle').onchange = e => {
  enableGrandprixColoring = e.target.checked;
  vectorLayer.changed();
};


// 全体
document.getElementById('koAll').addEventListener('change', (e) => {
  enableKnockoutColoring = e.target.checked;
  vectorLayer.changed();
});

// 個別
document
  .querySelectorAll('.ko-item')
  .forEach(item => {

    item.addEventListener('click', () => {

      const value =
        item.dataset.value;

      if (enabledKnockouts.has(value)) {

        enabledKnockouts.delete(value);

        item.classList.remove('active');
        item.classList.add('inactive');

        knockoutPriority =
          knockoutPriority.filter(
            v => v !== value
          );

      } else {

        enabledKnockouts.add(value);

        item.classList.remove('inactive');
        item.classList.add('active');

        knockoutPriority =
          knockoutPriority.filter(
            v => v !== value
          );

        knockoutPriority.push(value);
      }

      // ミニマップ更新
      updatePriorityMap();

      vectorLayer.changed();
    });

  });

// document.getElementById('routeToggle').onchange = e => {
//   enableRouteColoring = e.target.checked;
//   vectorLayer.changed();
// };

// 左ペインの色分けを出す
document
  .querySelectorAll('.ko-item')
  .forEach(item => {

    const value = item.dataset.value;

    buildLegendLine(
      item.querySelector('.ko-line'),
      knockoutColorMap[value]
    );

  });


console.log('map=' ,map);
// 吹き出しを出す
const hoverPopupElement =
  document.getElementById('hover-popup');

const detailPopupElement =
  document.getElementById('detail-popup');

const hoverPopup = new ol.Overlay({
  element: hoverPopupElement,
  positioning: 'top-left',
  offset: [15, 15]
});

const detailPopup = new ol.Overlay({
  element: detailPopupElement,
  offset: [0, -10],
  positioning: 'bottom-center'
});

map.addOverlay(hoverPopup);
map.addOverlay(detailPopup);

map.on('singleclick', function(evt) {

  const feature =
    map.forEachFeatureAtPixel(
      evt.pixel,
      f => f
    );

  if (!feature) {

    selectedFeature = null;
    hoveredFeature = null;

    detailPopup.setPosition(undefined);
    hoverPopup.setPosition(undefined);

    vectorLayer.changed();

    return;
  }

  selectedFeature = feature;

  hoverPopup.setPosition(undefined);

  detailPopupElement.innerHTML = `
     <b>FID</b>:
    ${feature.get('fid')}<br>

    <b>highway</b>:
    ${feature.get('highway')}<br>

    <b>type</b>:
    ${feature.get('type')}<br>

    <b>length</b>:
    ${feature.get('e_length')} m<br>

    <b>grandprix</b>:
    ${feature.get('grandprix') || '-'}<br>

    <b>knockout</b>:
    ${(feature.get('knockout3') || []).join(', ')}
  `;

  detailPopup.setPosition(
    getFeatureCenter(feature)
  );

  vectorLayer.changed();
});

// マウスホバー
map.on('pointermove', function(evt) {

  if (selectedFeature) {
    return;
  }

  const feature =
    map.forEachFeatureAtPixel(
      evt.pixel,
      f => f
    );

  map.getTargetElement().style.cursor =
    feature ? 'pointer' : '';

  if (feature === hoveredFeature) {
    return;
  }

  hoveredFeature = feature;

  vectorLayer.changed();

  if (!feature) {
    hoverPopup.setPosition(undefined);
    return;
  }

  hoverPopupElement.innerHTML = `
    <b>FID:</b>
    ${feature.get('fid')}
    <br>
    <i>道路をクリックして詳細を表示</i>
  `;

  hoverPopup.setPosition(
    evt.coordinate
  );
});

// 初期表示時のミニマップ
vectorSource.on('featuresloadend', () => {

  updatePriorityMap();

});

// 縮小版の地図
const prioritySource =
  new ol.source.Vector();

const priorityLayer =
  new ol.layer.Vector({
    source: prioritySource
  });

const priorityMap =
  new ol.Map({
    target: 'priority-map',
    layers: [priorityLayer],
    controls: [],
    interactions: [],
    view: new ol.View({
      center: [0, 0],
      zoom: 1
    })
  });

function updatePriorityMap() {

  prioritySource.clear();

  const current =
    knockoutPriority[
      knockoutPriority.length - 1
    ];

  if (!current) {
    return;
  }

  vectorSource.getFeatures()
    .forEach(feature => {

      const kos =
        feature.get('knockout3') || [];

      if (kos.includes(current)) {
        prioritySource.addFeature(
          feature.clone()
        );
      }

    });

  priorityMap.getView().fit(
    prioritySource.getExtent(),
    {
      padding: [10,10,10,10]
    }
  );
}