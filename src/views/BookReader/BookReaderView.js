import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/webpack';
import AudioPlayer from '../../components/AudioPlayer/AudioPlayer';
import { getBookPdfUrl, getBookAudioUrl } from '../../data/api'
import './BookReaderView.css'

const BookReaderView = ({ bookId, onBack }) => {
    const canvasRef = useRef(null);
    const audioPlayerRef = useRef(null);
    const [pdfDoc, setPdfDoc] = useState(null);
    const [pageNum, setPageNum] = useState(1);

    const scale = 2;

    useEffect(() => {
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keyup', handleKeyUp);
        };
    });

    useEffect(() => {
        if (pdfDoc && pageNum > 0 && pageNum <= pdfDoc.numPages) {
            renderPage(pageNum);
        }
    }, [pdfDoc, pageNum]);
    
    useEffect(() => {
        const pdfUrl = getBookPdfUrl(bookId);
        // Fetch the PDF document
        pdfjsLib.getDocument(pdfUrl).promise.then((pdf) => {
            setPdfDoc(pdf);
        });
    }, [bookId]);

    // useEffect(() => {
    //      // Add event listener for audio ended
    //      const audioPlayer = audioPlayerRef.current;
    //      audioPlayer.addEventListener('ended', handleAudioEnded);
 
    //      // Cleanup the event listener when the component unmounts
    //      return () => {
    //      audioPlayer.removeEventListener('ended', handleAudioEnded);
    //      };
    // }, [audioPlayerRef, pdfDoc, pageNum]);

    const handleKeyUp = (event) => {
        const exitBtn = document.getElementById('exitBtn');
        if (event.key === 'Escape' || event.key === 'Backspace') {
            onBack();
        }

        if (event.key === 'Enter' && document.activeElement === exitBtn) {
            onBack();
        }
    };

    const stopAudio = () => {
        if (!audioPlayerRef.current.paused) {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.currentTime = 0;
        }
    };

    const playAudio = (pageNum) => {
        const audioUrl = getBookAudioUrl(bookId, pageNum);
        audioPlayerRef.current.pause();
        audioPlayerRef.current.play(audioUrl);
    };

    const renderPage = (num) => {

        pdfDoc.getPage(num).then((page) => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const viewport = page.getViewport({ scale });
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderCtx = {
                canvasContext: ctx,
                viewport,
            };

            const renderTask = page.render(renderCtx);

            // Reset visibility and then set it after a delay
            canvas.classList.remove('visible');
            renderTask.promise.then(() => {
                setTimeout(() => {
                    canvas.classList.add('visible');
                }, 100);

                // Handle audio play
                // if (!audioPlayerRef.current.paused) {
                //     audioPlayerRef.current.pause();
                //     audioPlayerRef.current.currentTime = 0;
                // }

                // const audioUrl = `${audioBaseUrl}/page${num}.mp3`;
                // audioPlayerRef.current.src = audioUrl;
                // audioPlayerRef.current.play().catch((error) => {
                //     console.error('Error playing audio:', error);
                // });

                // const audioUrl = `${audioBaseUrl}/page${num}.mp3`;
                // audioPlayerRef.current.pause();
                // audioPlayerRef.current.play(audioUrl);
                stopAudio();
                playAudio(num);

            });
        });

        // Update page number display
        document.querySelector('#page-num').textContent = `Page ${num} of ${pdfDoc.numPages}`;
    };

    const showPrevPage = () => {
        if (pageNum > 1) {
            setPageNum((prev) => prev - 1);
        }
    };

    const showNextPage = () => {
       // if (pageNum < pdfDoc.numPages) {
            setPageNum((prev) => prev + 1);
       // }
    };

    const handleAudioEnded = () => {
        if (pageNum < pdfDoc?.numPages) {
            setPageNum((prev) => prev + 1);
        }
    };

    return (
        <div>
          <div id="pdf-container">
            <canvas ref={canvasRef} id="pdf-render"></canvas>
          </div>
          <span id="page-num">Page {pageNum}</span>
          {/* <div id="audio-controls">
            <button onClick={showPrevPage}>&larr;</button>
            <audio ref={audioPlayerRef} id="audio-player" preload="auto" controls controlsList="nodownload"></audio>
            <button onClick={showNextPage}>&rarr;</button>
            <span id="page-num">Page {pageNum}</span>
          </div> */}
          <AudioPlayer ref={audioPlayerRef} onBack={handleKeyUp} onPrev={showPrevPage} onNext={showNextPage} />
        </div>
    );
};

export default BookReaderView;
