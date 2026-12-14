import React from 'react';
import './HeartButton.css';
import { useStore } from '../../Context/useStore';

const HeartButton = ({ food, size = 22, className = '' }) => {
  const { favorites, toggleFavorite } = useStore();
  const active = favorites.includes(food.id);
  return (
    <button
      type="button"
      className={`heart-button ${active ? 'active' : ''} ${className}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(food); }}
      aria-label={active ? `Remove ${food.name} from favourites` : `Save ${food.name} to favourites`}
      aria-pressed={active}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
};

export default HeartButton;
