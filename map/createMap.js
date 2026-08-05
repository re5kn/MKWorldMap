export function createMap() {

    return new ol.Map({
        target: 'map',
        view: new ol.View({
            projection: 'EPSG:6680',
            center: [0, 0],
            zoom: 2,
            minZoom: 13
        })
    });
}

export function createImageLayer() {

    return new ol.layer.Image({
        source:
            new ol.source.ImageStatic({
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
}