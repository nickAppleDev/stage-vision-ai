
import React, { useState, useEffect } from 'react';
import type { RoomType, DesignStyle } from '../types';
import { ROOM_TYPES, DESIGN_STYLES } from '../constants';
import { 
    DownloadIcon, 
    RefreshIcon, 
    ChevronLeftIcon, 
    ChevronRightIcon, 
    PlusIcon,
    RoomIcon,
    StyleIcon,
    SparklesIcon
} from './Icon';
import { Loader } from './Loader';

interface ImageComparatorProps {
  originalImage: string;
  stagedImages: string[];
  onTryAnother: () => void;
  onGenerate: (options?: { regenerate?: boolean }) => void;
  isLoading: boolean;
  selectedRoom: RoomType;
  setSelectedRoom: (room: RoomType) => void;
  selectedStyle: DesignStyle;
  setSelectedStyle: (style: DesignStyle) => void;
  newImageStartIndex: number;
}

export const ImageComparator: React.FC<ImageComparatorProps> = ({ 
    originalImage, 
    stagedImages, 
    onTryAnother,
    onGenerate,
    isLoading,
    selectedRoom,
    setSelectedRoom,
    selectedStyle,
    setSelectedStyle,
    newImageStartIndex
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // When new images are added, set the active index to the start of the new batch.
    if (stagedImages.length > 0 && newImageStartIndex < stagedImages.length) {
        setActiveIndex(newImageStartIndex);
    }
  }, [newImageStartIndex, stagedImages.length]); // Rerun when the start index or total count changes

  const handleDownload = () => {
    const imageUrl = stagedImages[activeIndex];
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `staged-room-option-${activeIndex + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % stagedImages.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + stagedImages.length) % stagedImages.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Panel */}
      <div className="lg:col-span-1 flex flex-col space-y-6 bg-dark-card p-6 rounded-lg border border-dark-border">
          <div>
              <h3 className="text-lg font-semibold mb-3 text-dark-text">Input photo</h3>
              <img src={originalImage} alt="Original empty room" className="rounded-lg w-full object-cover aspect-video" />
          </div>

          <div className="space-y-4">
               <div>
                  <label className="text-sm font-medium text-dark-text-secondary flex items-center mb-2">
                    <RoomIcon className="w-5 h-5 mr-2" />
                    Room type
                  </label>
                  <select
                    value={selectedRoom.id}
                    onChange={(e) => {
                      const room = ROOM_TYPES.find(r => r.id === e.target.value);
                      if(room) setSelectedRoom(room);
                    }}
                    className="w-full bg-gray-800 border border-dark-border text-dark-text text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-3"
                  >
                    {ROOM_TYPES.map((room) => (
                      <option key={room.id} value={room.id}>{room.name}</option>
                    ))}
                  </select>
               </div>
               <div>
                  <label className="text-sm font-medium text-dark-text-secondary flex items-center mb-2">
                    <StyleIcon className="w-5 h-5 mr-2" />
                    Furniture style
                  </label>
                  <select
                     value={selectedStyle.id}
                     onChange={(e) => {
                       const style = DESIGN_STYLES.find(s => s.id === e.target.value);
                       if(style) setSelectedStyle(style);
                     }}
                    className="w-full bg-gray-800 border border-dark-border text-dark-text text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-3"
                  >
                    {DESIGN_STYLES.map((style) => (
                      <option key={style.id} value={style.id}>{style.name}</option>
                    ))}
                  </select>
               </div>
          </div>
          
          <div className="flex flex-col space-y-3 pt-4 border-t border-dark-border">
              <button 
                onClick={() => onGenerate({ regenerate: true })}
                disabled={isLoading}
                className="w-full flex items-center justify-center text-center px-4 py-3 font-semibold text-white bg-brand-secondary hover:bg-purple-700 rounded-lg disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
              >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Regenerate All
              </button>
              <button 
                onClick={() => onGenerate()}
                disabled={isLoading}
                className="w-full flex items-center justify-center text-center px-4 py-3 font-semibold text-white bg-brand-primary hover:bg-brand-secondary rounded-lg disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
              >
                  <RefreshIcon className="w-5 h-5 mr-2" />
                  Create more
              </button>
              <button 
                onClick={onTryAnother}
                className="w-full flex items-center justify-center text-center px-4 py-3 font-semibold text-dark-text-secondary bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
              >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Try another photo
              </button>
          </div>
      </div>
      
      {/* Right Panel */}
      <div className="lg:col-span-2">
         <h2 className="text-2xl font-bold text-dark-text mb-4">Your results ({stagedImages.length} outputs)</h2>
         <div className="relative mb-4">
            <img src={stagedImages[activeIndex]} alt={`Staged room option ${activeIndex + 1}`} className="w-full object-cover rounded-lg aspect-video" />
            
            {isLoading && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg animate-fade-in">
                <Loader className="w-10 h-10" />
                <p className="mt-4 text-lg font-semibold text-white">Creating new designs...</p>
                <p className="text-sm text-dark-text-secondary">This may take a moment.</p>
              </div>
            )}
            
            {stagedImages.length > 1 && (
              <>
                <button onClick={handlePrev} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition-all" aria-label="Previous image">
                  <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <button onClick={handleNext} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition-all" aria-label="Next image">
                  <ChevronRightIcon className="w-6 h-6" />
                </button>
              </>
            )}

            <button 
              onClick={handleDownload}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-900/80 hover:bg-gray-900 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 flex items-center backdrop-blur-sm shadow-lg"
            >
                <DownloadIcon className="w-5 h-5 mr-2" />
                Download
            </button>
         </div>
         
         <div className="flex items-center space-x-3 overflow-x-auto p-1">
            {stagedImages.map((image, index) => (
                <img 
                    key={index}
                    src={image}
                    alt={`Thumbnail option ${index + 1}`}
                    onClick={() => !isLoading && setActiveIndex(index)}
                    className={`rounded-md w-24 h-20 object-cover border-2 transition-all duration-200 ${activeIndex === index ? 'border-brand-primary' : 'border-transparent opacity-60 hover:opacity-100'} ${isLoading ? 'cursor-not-allowed grayscale' : 'cursor-pointer'}`}
                />
            ))}
            {isLoading && (
                Array(3).fill(0).map((_, i) => (
                    <div key={`loader-${i}`} className="flex-shrink-0 w-24 h-20 bg-gray-700/50 rounded-md flex items-center justify-center animate-pulse">
                        <Loader />
                    </div>
                ))
            )}
         </div>
      </div>
    </div>
  );
};
