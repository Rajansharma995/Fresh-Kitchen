import React, { useMemo, useState } from 'react';
import './FoodDisplay.css';
import { useStore } from "../../Context/useStore";
import FoodItems from '../FoodItems/FoodItems';
import { useDebounce } from '../../hooks/useDebounce';
import { SORT_OPTIONS, filterFoods, sortFoods } from '../../utils/sortFoods';

const SkeletonCard = () => (
  <div className="food-item-skeleton" aria-hidden="true">
    <div className="skeleton-block skeleton-img" />
    <div className="skeleton-lines">
      <div className="skeleton-block" style={{ height: 18, width: '70%' }} />
      <div className="skeleton-block" style={{ height: 12 }} />
      <div className="skeleton-block" style={{ height: 22, width: '30%' }} />
    </div>
  </div>
);

const FoodDisplay = ({ category }) => {
  const { foods, foodsStatus, loadFoods, searchTerm, setSearchTerm } = useStore();
  const [sortBy, setSortBy] = useState('recommended');
  const search = useDebounce(searchTerm, 300);

  // Only re-filter and re-sort when one of these inputs changes
  const visible = useMemo(
    () => sortFoods(filterFoods(foods, { category, search }), sortBy),
    [foods, category, search, sortBy]
  );

  const title = search.trim()
    ? `Results for "${search.trim()}"`
    : category === "All" ? "Top Dishes Near You" : category;

  return (
    <div className='food-display' id='food-display'>
      <div className="food-display-header">
        <h2>{title}</h2>
        <label className="food-display-sort">
          Sort by
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            {Object.entries(SORT_OPTIONS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {foodsStatus === 'loading' && (
        <div className="food-display-list">
          {Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {foodsStatus === 'error' && (
        <div className="food-display-empty">
          <p>We couldn&apos;t load the menu. Please check your connection.</p>
          <button onClick={loadFoods}>Try again</button>
        </div>
      )}

      {foodsStatus === 'ready' && (visible.length === 0 ? (
        <div className="food-display-empty">
          <p>No dishes match your search.</p>
          <button onClick={() => setSearchTerm("")}>Clear search</button>
        </div>
      ) : (
        <div className="food-display-list">
          {visible.map((food) => <FoodItems key={food.id} food={food} />)}
        </div>
      ))}
    </div>
  );
};

export default FoodDisplay;
