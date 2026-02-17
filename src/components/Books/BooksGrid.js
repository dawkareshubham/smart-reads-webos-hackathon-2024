import React, { useState, useEffect } from 'react';
import { VirtualGridList } from '@enact/sandstone/VirtualList';
import ImageItem from '@enact/sandstone/ImageItem';
import DialogBox from './DialogBox';
import Button from '@enact/sandstone/Button';
import { InputField } from '@enact/sandstone/Input';
import FiltersRow from './FiltersRow';
import ri from '@enact/ui/resolution';
import TabLayout, { Tab } from '@enact/sandstone/TabLayout';
import {getBooksList, getBookThumbnailUrl} from '../../data/api';

import "./BooksGrid.css";

const leftNavItems = [
  { title: 'All Books', icon: 'bookmark' },
  { title: 'Favorites', icon: 'heart' },
  { title: 'Trending', icon: 'hearthollow' },
  { title: 'New Releases', icon: 'wisa' }
];

function BooksGrid(props) {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState('All Books');
  const [filteredItems, setFilteredItems] = useState([]);
  const [selectedTab, setSelectedTab] = useState('All Books');

  useEffect(() => {
    // fetch('books/booksInfo.json')
    // .then(response => response.json())
    // .then(data => setItems(data))
    // .catch(error => console.error('Error fetching books:', error));
    getBooksList()
        .then(data => setItems(data))
        .catch((error) => {
            console.error('Error fetching books:', error);
            setItems([]);
    });

    const link = document.createElement("link");
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Add event listener for back key
    document.addEventListener('keydown', handleBackKey);

    return () => {
      document.removeEventListener('keydown', handleBackKey);
    };
  }, []);

  useEffect(() => {
    applyAllFilters();
  }, [items, selectedFilter, searchQuery, selectedTab]);
    

  const handleItemClick = (index) => {
    setSelectedItem(filteredItems[index]);
    setDialogVisible(true);
  };

  const applyAllFilters = () => {
    const filtered = items.filter((item) => {
      const matchesGenre = selectedFilter === 'All Books' || item.genre.toLowerCase() === selectedFilter.toLowerCase();
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase())
        || item.author.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchesTab = true;
      switch (selectedTab) {
        case 'Favorites':
          matchesTab = (JSON.parse(window.localStorage.getItem('favorites')) || []).includes(item.id);
          break;
        case 'Trending':
          console.log('trend');
          matchesTab = item.tag && item.tag.toLowerCase().includes('trending');
          break;
        case 'New Releases':
          console.log('new');
          matchesTab = item.tag && item.tag.toLowerCase().includes('new releases');
          break;
        case 'All Books':
        default:
          matchesTab = true; // No additional filter needed for "All Books"
      }
      
      return matchesGenre && matchesSearch && matchesTab;
    });
    
    setFilteredItems(filtered);
  };

  const handleBackKey = (event) => {
    if (event.key === 'Escape' || event.key === 'Back') {
      setDialogVisible(false);
    }
  };
  
  const handleKeyDown = (index, event) => {
    if (event.key === 'Enter') {
        setSelectedItem(filteredItems[index]);
        setDialogVisible(true);
    }
  };
  
  const handleCloseDialog = (event) => {
    if (event.key === 'Enter' || event.type === 'click') {
      setDialogVisible(false);
    }
  };

  const handleFilterSelect = (filter) => {
    setSelectedFilter(filter === "All" ? "All Books" : filter);
  };

  const handleOnTabClicked = (title) => {
    setSelectedTab(title);
  };

  const renderItem = ({ index, ...rest }) => {
    if (!filteredItems[index]) {
      return null; // If the item is undefined, return null to prevent errors
    }
    
    const { title, id } = filteredItems[index];
    const thumbnail = getBookThumbnailUrl(id);
    return (
      <ImageItem
          {...rest}
          src={thumbnail}
          label={title}
          onClick={() => handleItemClick(index)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          className='thumbnail'
          style={{
            padding: '5px',
            textAlign: 'center',
            backgroundColor: '#1A1A2E', /* Dark background color */
            borderRadius: '8px', /* Smooth, rounded corners */
            overflow: 'hidden', /* Ensure images fit within rounded borders */
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', /* Subtle shadow for depth */
            margin: '2px 10px', /* Space between thumbnails */
            transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out' 
          }}
      />
  );
  };

  const renderVirtualGridList = (length, title, icon) => {
    return (
      <Tab
        icon={icon}
        title={title}
        onTabClick={() => { handleOnTabClicked(title); }}
      >
        {length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#fff' }}>
            No Books according to the selected Filter
            <br />
            <Button onClick={() => setSelectedTab('All Books')} style={{ marginTop: '10px' }}>
              Back to All Books
            </Button>
          </div>
        ) : (
          <VirtualGridList
            dataSize={length}
            itemRenderer={renderItem}
            itemSize={{ minHeight: ri.scale(700), minWidth: ri.scale(500) }}
          />
        )}
      </Tab>
    );
  };

  return (
    <>
      <div className='search-box-container' spotlightDisabled={dialogVisible}>
        <InputField
          className='input-field'
          onChange={(e) => setSearchQuery(e.value)}
          placeholder='Search for books..'
          spotlightDisabled={dialogVisible}
        />
        {<i className="fas fa-search search-icon"></i>}
      </div>
      <FiltersRow
        selectFilter={handleFilterSelect}
        spotlightDisabled={dialogVisible}
      />
      <div style={{ height: 'calc(100vh - 160px)', overflow: 'auto' }} spotlightDisabled={dialogVisible}>
        <TabLayout spotlightDisabled={dialogVisible}>
          {leftNavItems.map((item) => renderVirtualGridList(filteredItems.length, item.title, item.icon))}
        </TabLayout>
      </div>
      {dialogVisible && (
        <DialogBox
            open={dialogVisible}
            onClose={handleCloseDialog}
            title={selectedItem?.title}
            author={selectedItem?.author}
            thumbnail={getBookThumbnailUrl(selectedItem?.id)}
            description={selectedItem?.summary}
		    id={selectedItem?.id}
            closeButton
            spotlightRestrict="self-first"
            readBook={props.navigateToBookRead}
        >
          <p>{`You selected ${selectedItem?.title}`}</p>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogBox>
      )}
    </>
  );
}

export default BooksGrid;
