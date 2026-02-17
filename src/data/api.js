const API_HOST = 'https://storage.googleapis.com/smart-read/books';
const API_GET_BOOK_LIST = API_HOST + '/booksInfo.json';
const API_GET_BOOK_PDF = API_HOST + '/{BOOK_ID}' + '/book.pdf';
const API_GET_BOOK_THUMBNAIL = API_HOST + '/{BOOK_ID}' + '/thumbnail.png';
const API_GET_BOOK_AUDIO = API_HOST + '/{BOOK_ID}' + '/audio/echo/page' + '{PAGE_NUM}.mp3';

const getBooksList = () => {
  return new Promise((resolve, reject) => {
    fetch(API_GET_BOOK_LIST)
      .then(response => response.json())
      .then(data => resolve(data))
      .catch(error => {
        console.error('Error fetching books:', error)
        resolve([]);
      });
  });
};

const getBookPdfUrl = (bookId) => {
  return API_GET_BOOK_PDF
    .replace('{BOOK_ID}', bookId);
};

const getBookThumbnailUrl = (bookId) => {
  return API_GET_BOOK_THUMBNAIL
    .replace('{BOOK_ID}', bookId);
};

const getBookAudioUrl = (bookId, pageNum) => {
  return API_GET_BOOK_AUDIO
    .replace('{BOOK_ID}', bookId)
    .replace('{PAGE_NUM}', pageNum);
};

export {
  getBooksList,
  getBookPdfUrl,
  getBookThumbnailUrl,
  getBookAudioUrl
};
