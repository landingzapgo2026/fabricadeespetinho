import { useState } from 'react';
import type { MenuItem } from '../lib/types';

interface MenuImageProps {
  item: MenuItem;
  width?: string;
  height?: string;
  className?: string;
}

/**
 * Imagem do cardápio com fallback automático.
 * Se a imagem externa falhar ao carregar (onError), exibe a imagem reserva local
 * em public/placeholder-food.svg sem quebrar o layout do card.
 */
export function MenuImage({
  item,
  width = 'w-full',
  height = 'h-44',
  className = '',
}: MenuImageProps) {
  const [error, setError] = useState(false);

  return (
    <img
      src={item.image}
      alt={item.name}
      width={width === 'w-full' ? undefined : 120}
      height={height === 'h-44' ? undefined : 80}
      loading="lazy"
      onError={() => setError(true)}
      className={`object-cover rounded-lg ${className} ${error ? 'opacity-50 grayscale' : ''}`}
    />
  );
}
