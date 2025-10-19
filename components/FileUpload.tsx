
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './Icon';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  preview: string | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, preview }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);


  return (
    <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
      <h2 className="text-xl font-semibold mb-4 text-dark-text">1. Upload Your Room Photo</h2>
      <div className="relative h-80 w-full">
        {preview ? (
          <img src={preview} alt="Room preview" className="object-cover w-full h-full rounded-lg" />
        ) : (
          <label
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center w-full h-full border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300
            ${isDragging ? 'border-brand-primary bg-brand-primary/10' : 'border-dark-border hover:bg-gray-800'}`}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadIcon className="w-10 h-10 mb-3 text-dark-text-secondary" />
              <p className="mb-2 text-sm text-dark-text-secondary"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-dark-text-secondary">JPG, PNG (MAX. 5MB)</p>
            </div>
            <input id="dropzone-file" type="file" className="hidden" accept="image/jpeg, image/png" onChange={handleFileChange} />
          </label>
        )}
      </div>
    </div>
  );
};
