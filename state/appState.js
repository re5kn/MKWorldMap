export const appState = {
  selectedFeature: null,
  hoveredFeature: null,
  enabledKnockouts: new Set(['golden']),
  knockoutPriority: ['golden'],
  visibleTypes: new Set(['akuro', 'hosoro', 'C']),
  enabledRoutes: new Set(["A-B", "B-C"]),
  enableRouteColoring: true,
  enableGrandprixColoring: false,
  enableKnockoutColoring: true
};