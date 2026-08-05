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

export function createPriorityMap(
    vectorSource,
    state
) {

    function updatePriorityMap() {
    
      prioritySource.clear();
    
      const current =
        state.knockoutPriority[
          state.knockoutPriority.length - 1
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

    return {
        updatePriorityMap
    };
}
