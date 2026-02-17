import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/webpack';

const PDFViewer = () => {
  const canvasRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const [pageNum, setPageNum] = useState(1);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pageIsRendering, setPageIsRendering] = useState(false);
  const [pageNumIsPending, setPageNumIsPending] = useState(null);

  const url = '/books/001-HIDE-AND-SEEK/book.pdf'; // Absolute path to your PDF file

  const renderPage = (num, document) => {
    setPageIsRendering(true);

    document.getPage(num).then((page) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderCtx = {
        canvasContext: ctx,
        viewport,
      };

      const renderTask = page.render(renderCtx);
      canvas.classList.remove('visible');

      renderTask.promise.then(() => {
        setPageIsRendering(false);
        setTimeout(() => {
          canvas.classList.add('visible');
        }, 100);

        const audioPlayer = audioPlayerRef.current;
        if (!audioPlayer.paused) {
          audioPlayer.pause();
          audioPlayer.currentTime = 0;
        }

        const audioUrl = `/books/001-HIDE-AND-SEEK/audio/echo/page${num}.mp3`;
        audioPlayer.src = audioUrl;
        audioPlayer.play().catch((error) => {
          console.error('Error playing audio:', error);
        });

        if (pageNumIsPending !== null) {
          renderPage(pageNumIsPending, document);
          setPageNumIsPending(null);
        }
      });
    });
  };

  const handleAudioEnded = () => {
    if (pdfDoc && pageNum < pdfDoc.numPages) {
      console.log('handleAudioEndedTriggered');
      setPageNum((prevPageNum) => {
        const newPageNum = prevPageNum + 1;
        renderPage(newPageNum, pdfDoc);
        return newPageNum;
      });
    }
  };

  useEffect(() => {
    const loadDocument = async () => {
      try {
        const loadedPdfDoc = await pdfjsLib.getDocument(url).promise;
        setPdfDoc(loadedPdfDoc);
        renderPage(1, loadedPdfDoc);
      } catch (error) {
        console.error('Error loading PDF document:', error);
      }
    };

    loadDocument();
  }, [url]); // Only runs on initial load

  useEffect(() => {
    const audioPlayer = audioPlayerRef.current;
    audioPlayer.addEventListener('ended', handleAudioEnded);

    return () => {
      audioPlayer.removeEventListener('ended', handleAudioEnded);
    };
  }, [pdfDoc, pageNum]); // Only setup/remove listener when pdfDoc or pageNum changes

  const showPrevPage = () => {
    if (pageNum <= 1) return;
    setPageNum((prevPageNum) => {
      const newPageNum = prevPageNum - 1;
      renderPage(newPageNum, pdfDoc);
      return newPageNum;
    });
  };

  const showNextPage = () => {
    if (pdfDoc && pageNum < pdfDoc.numPages) {
      setPageNum((prevPageNum) => {
        const newPageNum = prevPageNum + 1;
        renderPage(newPageNum, pdfDoc);
        return newPageNum;
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div id="pdf-container" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#f0f0f0' }}>
        <canvas ref={canvasRef} id="pdf-render" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', transition: 'opacity 0.5s ease-in-out' }} className="visible"></canvas>
      </div>
      <div id="controls" style={{ display: 'flex', justifyContent: 'center', padding: '10px', backgroundColor: '#fff', boxShadow: '0 -2px 5px rgba(0,0,0,0.1)' }}>
        <button onClick={showPrevPage} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '10px' }}>&larr;</button>
        <span id="page-num">{`Page ${pageNum} of ${pdfDoc?.numPages || 0}`}</span>
        <button onClick={showNextPage} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '10px' }}>&rarr;</button>
      </div>
      <div id="audio-controls" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '10px', backgroundColor: '#fff', boxShadow: '0 -2px 5px rgba(0,0,0,0.1)' }}>
        <audio ref={audioPlayerRef} id="audio-player" preload="auto" controls></audio>
      </div>
    </div>
  );
};

export default PDFViewer;




