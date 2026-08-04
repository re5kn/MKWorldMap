// =========================
// ①② CRS定義（EPSG:6680）
// =========================
export function initProjection(){
    proj4.defs("EPSG:6680",
        "+proj=tmerc +lat_0=44 +lon_0=142.25 " +
        "+k=0.9999 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs"
        );
    
    
    ol.proj.proj4.register(proj4);
}