// At or below this, stock is shown as low. Same as LOW_STOCK in inventory.service.js.
export const LOW_STOCK = 5;

export const variantName = ({ size, color }: { size: string; color: string }) =>
  [color, size].filter(Boolean).join(", ");
