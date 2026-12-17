// 吹き出しを出す

export function setupPopup(
    map,
    vectorLayer,
    state,
) {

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
    
    // 中点ｹﾞﾄｰ
    function getFeatureCenter(feature) {
    return feature
        .getGeometry()
        .getCoordinateAt(0.5);
    }

    map.addOverlay(hoverPopup);
    map.addOverlay(detailPopup);
    
    map.on('singleclick', function(evt) {
    
      const feature =
        map.forEachFeatureAtPixel(
          evt.pixel,
          f => f
        );
    
      if (!feature) {
    
        state.selectedFeature = null;
        state.hoveredFeature = null;
    
        detailPopup.setPosition(undefined);
        hoverPopup.setPosition(undefined);
    
        vectorLayer.changed();
    
        return;
      }
    
      state.selectedFeature = feature;
      // 選択中は pointermove でホバーが更新されないため、ここで解除する
      state.hoveredFeature = null;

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
    
      if (state.selectedFeature) {
        return;
      }
    
      const feature =
        map.forEachFeatureAtPixel(
          evt.pixel,
          f => f
        );
    
      map.getTargetElement().style.cursor =
        feature ? 'pointer' : '';
    
      if (feature === state.hoveredFeature) {
        return;
      }
    
      state.hoveredFeature = feature;
    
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
}