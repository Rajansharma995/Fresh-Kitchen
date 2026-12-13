import React, { useContext } from 'react';
import './FoodDisplay.css';
import { StoreContext } from "../../Context/StoreContext";
import FoodItems from '../FoodItems/FoodItems';

const FoodDisplay = ({ category }) => {
  const { food_list, searchTerm, setSearchTerm } = useContext(StoreContext);
  const term = searchTerm.trim().toLowerCase();

  const visible = food_list.filter((item) =>
    (category === "All" || item.category === category) &&
    (!term || item.name.toLowerCase().includes(term) || item.category.toLowerCase().includes(term))
  );

  return (
    <div className='food-display' id='food-display'>
      <h2>
        {term ? `Results for "${searchTerm.trim()}"` : category === "All" ? "Top Dishes Near You" : category}
      </h2>
      {visible.length === 0 ? (
        <div className="food-display-empty">
          <p>No dishes match your search.</p>
          <button onClick={() => setSearchTerm("")}>Clear search</button>
        </div>
      ) : (
        <div className="food-display-list">
          {visible.map((item) => (
            <FoodItems
              key={item._id}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FoodDisplay;
