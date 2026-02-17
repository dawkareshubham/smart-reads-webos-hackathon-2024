import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './AudioPlayer.css';

const AudioPlayer = forwardRef(({ initialAudioUrl, onPrev, onNext, onBack }, ref) => {
    const audioPlayerRef = useRef(null);
    const [audioUrl, setAudioUrl] = useState(initialAudioUrl || '');
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [focusedControlIndex, setFocusedControlIndex] = useState(3);

    // IDs of the controls
    const controlIds = [
      'prevBtn',
      'nextBtn',
      'rewindBtn',
      'playPauseBtn',
      'forwardBtn',
      'muteUnmuteBtn',
      'exitBtn'
    ];

    // Keyboard navigation and activation
    useEffect(() => {
      const handleKeyUp = (event) => {
          switch (event.key) {
              case 'ArrowLeft':
                  setFocusedControlIndex(prevIndex => (prevIndex > 0 ? prevIndex - 1 : controlIds.length - 1));
                  break;
              case 'ArrowRight':
                  setFocusedControlIndex(prevIndex => (prevIndex < controlIds.length - 1 ? prevIndex + 1 : 0));
                  break;
              case 'Enter':
                 // document.getElementById(controlIds[focusedControlIndex]).click();
                  break;
              default:
                  break;
          }
      };

      window.addEventListener('keyup', handleKeyUp);
      return () => window.removeEventListener('keyup', handleKeyUp);
    }, []);

    useEffect(() => {
      // Set default focus to Play/Pause button
      document.getElementById(controlIds[focusedControlIndex]).focus();
    }, [focusedControlIndex, controlIds]);

    useEffect(() => {
        const audioPlayer = audioPlayerRef.current;

        const updateProgress = () => {
            setCurrentTime(audioPlayer.currentTime);
        };

        const setAudioData = () => {
            setDuration(audioPlayer.duration);
        };

        audioPlayer.addEventListener('timeupdate', updateProgress);
        audioPlayer.addEventListener('loadedmetadata', setAudioData);
        audioPlayer.addEventListener('ended', handleAudioEnded);

        return () => {
            audioPlayer.removeEventListener('timeupdate', updateProgress);
            audioPlayer.removeEventListener('loadedmetadata', setAudioData);
            audioPlayer.removeEventListener('ended', handleAudioEnded);
        };
    }, []);

    useImperativeHandle(ref, () => ({
        play: (url) => {
            if (url) {
                setAudioUrl(url);
            }
           // audioPlayerRef.current.play();
           // setIsPlaying(true);
        },
        pause: () => {
            audioPlayerRef.current.pause();
            setIsPlaying(false);
        },
        stop: () => {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.currentTime = 0;
            setIsPlaying(false);
        },
    }));

    useEffect(() => {
        if (audioUrl) {
            audioPlayerRef.current.load();
            audioPlayerRef.current.play();
            setIsPlaying(true);
        }
    }, [audioUrl]);

    const handleAudioEnded = () => {
      onNext();
    };

    const handlePlayPause = () => {
        if (isPlaying) {
            audioPlayerRef.current.pause();
        } else {
            audioPlayerRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleMuteUnmute = () => {
        audioPlayerRef.current.muted = !isMuted;
        setIsMuted(!isMuted);
    };

    const handleRewind = () => {
        audioPlayerRef.current.currentTime -= 10;
    };

    const handleForward = () => {
        audioPlayerRef.current.currentTime += 10;
    };

    const handleSelect = (control) => {
        switch (control) {
            case 'playPause':
                handlePlayPause();
                break;
            case 'muteUnmute':
                handleMuteUnmute();
                break;
            case 'rewind':
                handleRewind();
                break;
            case 'forward':
                handleForward();
                break;
            case 'prev':
                onPrev();
                break;
            case 'next':
                onNext();
                break;
            default:
                break;
        }
    };

    const formatTime = (time) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    return (
        <div className="audioPlayer">
            <audio ref={audioPlayerRef}>
                <source src={audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
            </audio>
            <div className="progressBarContainer">
                <span>{formatTime(currentTime)}</span>
                <progress value={currentTime} max={duration}></progress>
                <span>{formatTime(duration)}</span>
            </div>
            <div className="mediaControls">
                <button id="prevBtn" className="audio-control" onClick={onPrev} aria-label="Previous">
                    <i className="fa-solid fa-left-long"></i>
                </button>
                <button id="nextBtn" className="audio-control" onClick={onNext} aria-label="Next">
                    <i className="fa-solid fa-right-long"></i>
                </button>
                <button id="rewindBtn" className="audio-control" onClick={handleRewind} aria-label="Rewind">
                    <i className="fa-solid fa-backward"></i>
                </button>
                <button id="playPauseBtn" className="audio-control" onClick={handlePlayPause} aria-label="Play/Pause">
                    <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
                </button>
                <button id="forwardBtn" className="audio-control" onClick={handleForward} aria-label="Forward">
                    <i className="fa-solid fa-forward"></i>
                </button>
                <button id="muteUnmuteBtn" className="audio-control" onClick={handleMuteUnmute} aria-label="Mute/Unmute">
                    <i className={`fas ${isMuted ? 'fa-volume-mute' : 'fa-volume-up'}`}></i>
                </button>
                <button id="exitBtn" className="audio-control" onClick={onBack} aria-label="Exit">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        </div>
    );
});

export default AudioPlayer;
