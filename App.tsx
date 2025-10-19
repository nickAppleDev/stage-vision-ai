
import React, { useState } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { StyleSelector } from './components/StyleSelector';
import { ImageComparator } from './components/ImageComparator';
import { Loader } from './components/Loader';
import { stageRoom } from './services/geminiService';
import { ROOM_TYPES, DESIGN_STYLES } from './constants';
import type { DesignStyle, RoomType } from './types';
import { UploadIcon, TrashIcon } from './components/Icon';

export default function App() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [stagedImages, setStagedImages] = useState<string[] | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomType>(ROOM_TYPES[1]); // Default to Bedroom
  const [selectedStyle, setSelectedStyle] = useState<DesignStyle>(DESIGN_STYLES[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [newImageStartIndex, setNewImageStartIndex] = useState(0);

  const handleFileSelect = (file: File) => {
    setOriginalFile(file);
    setStagedImages(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateClick = async (options?: { regenerate?: boolean }) => {
    if (!originalFile) {
      setError('Please upload an image first.');
      return;
    }

    const isRegenerating = options?.regenerate === true;

    setIsLoading(true);
    setError(null);
    
    const currentImageCount = isRegenerating ? 0 : stagedImages?.length || 0;

    try {
      const generatedImages = await stageRoom(originalFile, selectedRoom.name, selectedStyle.name);
      if (generatedImages.length === 0) {
        throw new Error("The AI failed to generate any images. Please try a different image or style.");
      }
      const newImages = generatedImages.map(img => `data:image/jpeg;base64,${img}`);
      setStagedImages(prevImages => isRegenerating ? newImages : [...(prevImages || []), ...newImages]);
      setNewImageStartIndex(currentImageCount);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during image generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalImagePreview(null);
    setStagedImages(null);
    setError(null);
    setIsLoading(false);
  };
  
  const stepNumbers = { room: 2, style: 3 };

  return (
    <div className="min-h-screen bg-dark-bg font-sans">
      <Header onReset={handleReset} />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {stagedImages && stagedImages.length > 0 && originalImagePreview ? (
            <div className="animate-fade-in">
              <ImageComparator
                originalImage={originalImagePreview}
                stagedImages={stagedImages}
                onTryAnother={handleReset}
                selectedRoom={selectedRoom}
                setSelectedRoom={setSelectedRoom}
                selectedStyle={selectedStyle}
                setSelectedStyle={setSelectedStyle}
                onGenerate={handleGenerateClick}
                isLoading={isLoading}
                newImageStartIndex={newImageStartIndex}
              />
            </div>
          ) : isLoading ? (
             <div className="flex flex-col items-center justify-center h-96 bg-dark-card rounded-lg border border-dark-border">
                <Loader />
                <p className="text-lg mt-4 text-dark-text-secondary">Generating awesome designs...</p>
                <p className="text-sm mt-2 text-dark-text-secondary">This can take up to a minute.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="flex flex-col space-y-8">
                 {!originalImagePreview ? (
                  <FileUpload onFileSelect={handleFileSelect} preview={originalImagePreview} />
                ) : (
                  <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
                    <h2 className="text-xl font-semibold text-dark-text mb-4">1. Your Room Photo</h2>
                    <div className="relative">
                        <img src={originalImagePreview} alt="Uploaded room" className="rounded-lg w-full object-cover" />
                        <button
                            onClick={handleReset}
                            className="absolute top-3 right-3 z-10 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors duration-200"
                            aria-label="Remove image"
                            title="Remove image"
                        >
                            <TrashIcon className="w-5 h-5 text-white" />
                        </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-dark-card p-6 rounded-lg border border-dark-border flex flex-col justify-between">
                <StyleSelector
                  selectedRoom={selectedRoom}
                  setSelectedRoom={setSelectedRoom}
                  selectedStyle={selectedStyle}
                  setSelectedStyle={setSelectedStyle}
                  stepNumbers={stepNumbers}
                />
                <button
                  onClick={() => handleGenerateClick()}
                  disabled={!originalFile || isLoading}
                  className="w-full mt-6 bg-brand-primary hover:bg-brand-secondary disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center text-lg shadow-lg"
                >
                  <UploadIcon className="w-6 h-6 mr-2" />
                  Generate Staged Images
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}