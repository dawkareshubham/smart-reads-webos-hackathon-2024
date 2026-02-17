import React , {useState} from 'react';
import Button from '@enact/sandstone/Button';
import "./FiltersRow.css";

const genre = ['All', "Kids", "Sports", 'Mystery', 'Horror', 'Fantasy', 'Philosophy', 'Literature', 'Self-Help', 'Fiction'];

function FiltersRow({ selectFilter, spotlightDisabled }) {
  const [selectedButtonIndex, setSelectedButtonIndex] = useState(null);

  const handleItemClick = (index) => {
    selectFilter(genre[index]);
    setSelectedButtonIndex(index)
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Enter') {
      selectFilter(genre[index]);
    }
  };

  return (
    <div className='filters-row-container'>
      {genre.map((item, index) => (
        <Button
          onClick={() => handleItemClick(index)}
          className={`filter-button ${selectedButtonIndex === index ? 'selected' : ''}`}
          onKeyDown={(event) => handleKeyDown(index, event)}
          key={index}
          style={{
            marginRight: '10px',
            padding: '8px 12px',
            fontSize: '0.8rem',
            minWidth: 'auto',
            height: '40px',
          }}
          spotlightId={`filter-${index}`}
          spotlightDisabled={spotlightDisabled}  // Disable focus when dialog is open
        >
          {item}
        </Button>
      ))}
    </div>
  );
}

export default FiltersRow;
