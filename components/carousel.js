'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { IconContext } from 'react-icons';


function Carousel({ images, interval = 5000 }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const timerRef = useRef(null);

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  };

  useEffect(() => {
    if (interval && isAutoPlaying) {
      timerRef.current = setInterval(goToNext, interval);
    }
    return () => clearInterval(timerRef.current);
  }, [interval, currentIndex, isAutoPlaying, goToNext]);


    const handleMouseEnter = () => {
        setIsAutoPlaying(false);
        clearInterval(timerRef.current);
    };

    const handleMouseLeave = () => {
        setIsAutoPlaying(true);
        if (interval) {
            timerRef.current = setInterval(goToNext, interval);
        }
    };

  return (
    <div className="relative w-full h-96 overflow-hidden" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute top-0 left-0 w-full h-full transition-transform duration-500 ${
            index === currentIndex ? 'translate-x-0' : `translate-x-${(index - currentIndex) * 100}%`
          }`}
          style={{ backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
      ))}
      {/* Boutons de navigation */}
      <button onClick={goToPrevious} className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full z-10">
        <IconContext.Provider value={{ size: '2em' }}>
          <IoIosArrowBack />
        </IconContext.Provider>
      </button>
      <button onClick={goToNext} className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full z-10">
        <IconContext.Provider value={{ size: '2em' }}>
          <IoIosArrowForward />
        </IconContext.Provider>
      </button>
    </div>
  );
}

export default Carousel;