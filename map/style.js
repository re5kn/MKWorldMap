const styleCache = {};

// スタイル
export const defaultStyle = new ol.style.Style({
  stroke: new ol.style.Stroke({
    color: '#999',
    width: 2
  })
});

// ハイライト用のスタイル
export const highlightStyle = new ol.style.Style({
  stroke: new ol.style.Stroke({
    color: '#00ffff',
    width: 10
  })
});

export function getStyle(color) {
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

export function getMultiColorStyle(colors) {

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
export function getNeonHighlightStyle() {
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