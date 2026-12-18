// Contas de posição usadas pelos carrosséis de rolagem.

export function getVisibleCarouselItemCount(track, items) {
 if (!(track instanceof HTMLElement) || !items.length) return 1;

 var firstItem = items[0];
 var itemWidth = firstItem.getBoundingClientRect().width;
 var trackStyles = window.getComputedStyle(track);
 var gap = parseFloat(trackStyles.columnGap || trackStyles.gap) || 0;
 if (!itemWidth) return 1;

 return Math.max(1, Math.min(items.length, Math.floor((track.clientWidth + gap) / (itemWidth + gap))));
}

export function getCarouselItemScrollLeft(track, item, centerSingleItem) {
 if (!(track instanceof HTMLElement) || !(item instanceof HTMLElement)) return 0;

 var trackStyles = window.getComputedStyle(track);
 var scrollPadding = parseFloat(trackStyles.scrollPaddingInlineStart) || 0;
 var targetLeft = item.offsetLeft - scrollPadding;
 if (centerSingleItem) {
  targetLeft = item.offsetLeft - ((track.clientWidth - item.offsetWidth) / 2);
 }

 return Math.max(0, Math.min(track.scrollWidth - track.clientWidth, targetLeft));
}

export function getNearestCarouselIndex(track, items, maximum, centerSingleItem) {
 var nearestIndex = 0;
 var nearestDistance = Infinity;

 items.slice(0, maximum + 1).forEach(function (item, index) {
  var distance = Math.abs(track.scrollLeft - getCarouselItemScrollLeft(track, item, centerSingleItem));
  if (distance < nearestDistance) {
   nearestDistance = distance;
   nearestIndex = index;
  }
 });

 return nearestIndex;
}
