interface PriceTagProps {
  price: number;
  discountPercent?: number;
  discountedPrice?: number;
  size?: 'sm' | 'md';
}

export default function PriceTag({ price, discountPercent = 0, discountedPrice, size = 'md' }: PriceTagProps) {
  const hasDiscount = discountPercent > 0 && discountedPrice !== undefined;
  const textSize = size === 'sm' ? 'text-[11px]' : 'text-xs';

  return (
    <div className="flex items-center gap-2">
      <span className={`tag ${hasDiscount ? 'tag-sale' : ''} ${textSize}`}>
        ${(hasDiscount ? discountedPrice! : price).toFixed(2)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-ink-soft dark:text-dark-text/50 line-through text-xs font-mono">
            ${price.toFixed(2)}
          </span>
          <span className="text-brick text-[11px] font-mono uppercase tracking-tag">
            −{discountPercent}%
          </span>
        </>
      )}
    </div>
  );
}
