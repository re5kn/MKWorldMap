import { knockoutColorMap } from "../config/colors.js";

export function setupControls(
    state,
    vectorLayer,
    updatePriorityMap
) {

    function buildLegendLine(container, colors) {
    
      container.innerHTML = '';
    
      let height = 10;
    
      for (const color of colors) {
    
        const layer = document.createElement('span');
    
        layer.className = 'ko-line-layer';
        layer.style.backgroundColor = color;
        layer.style.height = `${height}px`;
        layer.style.top = `${(10 - height) / 2}px`;
    
        container.appendChild(layer);
    
        height -= 4;
      }
    };

    document.querySelectorAll('input[type=checkbox]').forEach(cb => {
        cb.addEventListener('change', () => {
            if (cb.checked) {
                state.visibleTypes.add(cb.value);
            } else {
                state.visibleTypes.delete(cb.value);
            }
            vectorLayer.changed();
        });
    });

    // グランプリ
    document.getElementById('gpToggle')
    .addEventListener('change', e => {

        state.enableGrandprixColoring = e.target.checked;
        vectorLayer.changed();
    });

    // KOTourの全体
    document.getElementById('koAll')
    .addEventListener('change', e => {

        state.enableKnockoutColoring = e.target.checked;
        vectorLayer.changed();
    });

    // kobetu
    document
    .querySelectorAll('.ko-item')
    .forEach(item => {

        item.addEventListener('click', () => {

        const value = item.dataset.value;

        if (state.enabledKnockouts.has(value)) {

            state.enabledKnockouts.delete(value);

            item.classList.remove('active');
            item.classList.add('inactive');

            state.knockoutPriority =
            state.knockoutPriority.filter(
                v => v !== value
            );

        } else {

            state.enabledKnockouts.add(value);

            item.classList.remove('inactive');
            item.classList.add('active');

            state.knockoutPriority =
            state.knockoutPriority.filter(
                v => v !== value
            );

            state.knockoutPriority.push(value);
        }

        updatePriorityMap();

        vectorLayer.changed();

        });
    });

    // 凡例
    document
    .querySelectorAll('.ko-item')
    .forEach(item => {

        const value = item.dataset.value;

        buildLegendLine(item.querySelector('.ko-line'), knockoutColorMap[value]
        );
    });
}