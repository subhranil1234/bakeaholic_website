import { Link } from 'react-router-dom';
import { Clock, Sparkles } from 'lucide-react';
import type { Product } from '../../types/domain';
import { formatINR } from '../../utils/format';
import { MediaImage } from '../common/MediaImage';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  return (
    <article className="editorial-card group flex flex-col overflow-hidden rounded-2xl border border-[#E8D8DF] bg-white">
      <Link
        to={`/catalog/product/${product.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-[#F8DCE9]/40"
      >
        <MediaImage
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.bestselling && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#CC117B] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              <Sparkles className="h-3 w-3" />
              Bestseller
            </span>
          )}
          {product.egglessAvailable && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#287D4F]">
              Eggless Option
            </span>
          )}
        </div>
        {!product.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#33201E]/55">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C53030]">
              Currently Unavailable
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {categoryName && (
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#CC117B]">
              {categoryName}
            </p>
          )}
          <h3 className="mt-1 font-editorial text-xl font-bold leading-snug text-[#33201E]">
            <Link
              to={`/catalog/product/${product.id}`}
              className="hover:text-[#CC117B]"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-[#33201E]/75">
            {product.description}
          </p>
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-[#E8D8DF] pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#33201E]/55">
              Starting from
            </span>
            <span className="text-lg font-extrabold text-[#8C1556]">
              {formatINR(product.startingPrice)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 text-xs text-[#33201E]/60 sm:inline-flex">
              <Clock className="h-3.5 w-3.5" />
              {product.preparationHours}h prep
            </span>
            <Link
              to={`/catalog/product/${product.id}`}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                product.available
                  ? 'bg-[#CC117B] text-white hover:bg-[#8C1556]'
                  : 'border border-[#E8D8DF] bg-[#FFF7F9] text-[#33201E]/60'
              }`}
            >
              {product.available ? 'Select Cake' : 'View'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
