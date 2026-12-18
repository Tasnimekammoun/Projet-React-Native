export function scaleQuantity(
  quantity: number,
  baseServings: number,
  newServings: number,
): number {
  if (baseServings <= 0) {
    return quantity;
  }

  const scaledQuantity = (quantity * newServings) / baseServings;
  return Math.round((scaledQuantity + Number.EPSILON) * 100) / 100;
}

export function formatQuantity(quantity: number): string {
  return Number(quantity.toFixed(2)).toString();
}
