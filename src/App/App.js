import React, { useState } from 'react';
import Panels from '@enact/sandstone/Panels';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import MainPanel from '../views/MainPanel';
import BookReaderView from '../views/BookReader/BookReaderView';
import './app.css'

const App = () => {
    const [index, setIndex] = useState(0);
    // const [pdfUrl, setPdfUrl] = useState(null);
    const [bookIdToRead, setBookIdToRead] = useState(null);
   // const [audioBaseUrl, setAudioBaseUrl] = useState(null);

    const handleNavigateToBookReader = (bookId) => {
        // setPdfUrl(pdfUrl);
        // setAudioBaseUrl(audioBaseUrl);
        setBookIdToRead(bookId);
        setIndex(1);  // Navigate to BookReaderView
    };

    const handleGoBack = () => {
        setIndex(0);  // Navigate back to MainPanel
        // setPdfUrl(null);  // Reset the URLs
        // setAudioBaseUrl(null);
        setBookIdToRead(null);
    };

    return (
        <Panels index={index} className="app">
            <MainPanel navigateToBookRead={handleNavigateToBookReader} />
            {bookIdToRead && (
                // <BookReaderView pdfUrl={pdfUrl} audioBaseUrl={audioBaseUrl} onBack={handleGoBack}/>
                <BookReaderView bookId={bookIdToRead} onBack={handleGoBack}/>
            )}
        </Panels>
    );
};

export default ThemeDecorator(App);
