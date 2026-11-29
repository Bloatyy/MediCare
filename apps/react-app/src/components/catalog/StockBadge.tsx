import { getStockLabel, getStockStatus } from '@medicare/shared';

export interface StockBadgeProps {
  stock: number;
}

/** Shows whether a medicine can be ordered right now. */
export function StockBadge({ stock }: StockBadgeProps) {
  const status = getStockStatus(stock);

  return (
    <span className={'mc-stock mc-stock--' + status}>
      <span className="mc-stock__dot" aria-hidden="true" />
      {getStockLabel(stock)}
    </span>
  );
}
