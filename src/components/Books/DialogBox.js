import React, { useEffect, useState } from "react";
import Button from '@enact/sandstone/Button';
import Spotlight from '@enact/spotlight';
import PDFViewer from "./PdfViewer";

import "./DialogBox.css";

function DialogBox(props) {
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    // Check if the book is already in favorites when the component mounts
    const favoritesList = window.localStorage.getItem('favorites');
    let favoritesListArray = [];

    try {
      favoritesListArray = JSON.parse(favoritesList) || [];
    } catch (error) {
      favoritesListArray = [];
    }

    // Set the state based on whether the book is in the favorites list
    setIsFavorite(favoritesListArray.includes(props.id));
  }, [props.id]);

  const handleReadBook = () => {
    //props.readBook('books/001-HIDE-AND-SEEK/book.pdf', 'books/001-HIDE-AND-SEEK/audio/echo');
    props.readBook(props.id);
  };

  const handleAddToFav = () => {
    const favoritesList = window.localStorage.getItem('favorites');
    let favoritesListArray = [];

    try {
      favoritesListArray = JSON.parse(favoritesList) || [];
    } catch (error) {
      favoritesListArray = [];
    }

    if (isFavorite) {
      // Remove the book from favorites if it's already there
      favoritesListArray = favoritesListArray.filter(item => item !== props.id);
      setIsFavorite(false);
    } else {
      // Add the book to favorites if it's not already there
      favoritesListArray.push(props.id);
      setIsFavorite(true);
    }

    // Save the updated array back to localStorage
    window.localStorage.setItem('favorites', JSON.stringify(favoritesListArray));
    console.log(favoritesListArray); // Log the updated array
  };

  const handleClosePDFViewer = () => {
    setShowPDFViewer(false);
  };

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    const readButton = document.getElementById('readButton');
    readButton.focus();
  }, [props.open]);

  return (
    <div className="dialog-box-overlay">
      <div className="dialog-box" data-spotlight-id="dialog-box">
        {/* DIALOG BOX CONTENT START */}
        <h1 className="dialog-box-header-book-title">{props.title}</h1>
        <h2 className="dialog-box-header-book-author">by {props.author}</h2>

        <div className="dialog-box-book-content">
          <div className="dialog-box-book-image-container">
            <img
            src={props.thumbnail}
            alt={props.title}
            className="book-cover"
            />
          </div>
          {/* BOOK IMAGE END */}
          {/* BOOK DETAILS START */}
          <div className="book-description-container">
            <h3 className="book-description">{props.description}</h3>
          </div>
        </div>
        <div className="dialog-box-buttons">
          <Button id="readButton" className="read-button" onClick={handleReadBook}><i className="fa-solid fa-play"></i> Read Book</Button>
          <Button className="favorites-button" onClick={handleAddToFav}>
            <i className={`fa-solid fa-${isFavorite ? 'minus' : 'plus'}`}></i>
            {isFavorite ? ' Remove from Favorites' : ' Add to Favorites'}
          </Button>
          <Button onClick={props.onClose} onKeyDown={props.onClose} style={{minWidth: '10vh'}} className="close-button"><i class="fa-solid fa-right-from-bracket"></i></Button>
        </div>
        {showPDFViewer && (
          <PDFViewer url="./Books/001-HIDE-AND-SEEK/book.pdf" onClose={handleClosePDFViewer} />
        )}
      </div>
    </div>
  );
}

export default DialogBox;
