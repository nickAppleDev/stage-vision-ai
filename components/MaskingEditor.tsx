import React, { useState, useRef, useEffect, useCallback } from 'react';
import { dataURLtoFile } from '../utils';
import { BrushIcon, MinusIcon, RefreshIcon, TrashIcon, PlusIcon, ChevronDownIcon } from './Icon';

interface MaskingEditorProps {
  imageSrc: string;
  onMaskUpdate: (maskFile: File) => void;
  onRemoveImage: () => void;
}

export const MaskingEditor: React.FC<MaskingEditorProps> = ({ imageSrc, onMaskUpdate, onRemoveImage }) => {
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState(40);

  const [isToolDropdownOpen, setIsToolDropdownOpen] = useState(false);
  const [isBrushPopoverOpen, setIsBrushPopoverOpen] = useState(false);
  const brushPopoverRef = useRef<HTMLDivElement>(null);
  const toolDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (brushPopoverRef.current && !brushPopoverRef.current.contains(event.target as Node)) {
        setIsBrushPopoverOpen(false);
      }
      if (toolDropdownRef.current && !toolDropdownRef.current.contains(event.target as Node)) {
        setIsToolDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const drawImageOnCanvas = useCallback(() => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const container = containerRef.current;
      const imageCanvas = imageCanvasRef.current;
      const drawingCanvas = drawingCanvasRef.current;

      if (container && imageCanvas && drawingCanvas) {
        const { clientWidth } = container;
        const scale = clientWidth / image.width;
        const height = image.height * scale;

        container.style.height = `${height}px`;
        [imageCanvas, drawingCanvas].forEach(canvas => {
          canvas.width = clientWidth;
          canvas.height = height;
        });

        const imgCtx = imageCanvas.getContext('2d');
        imgCtx?.drawImage(image, 0, 0, clientWidth, height);
        
        updateMask();
      }
    };
  }, [imageSrc, onMaskUpdate]);
  
  useEffect(() => {
    drawImageOnCanvas();
    window.addEventListener('resize', drawImageOnCanvas);
    return () => {
      window.removeEventListener('resize', drawImageOnCanvas);
    };
  }, [imageSrc, drawImageOnCanvas]);

  const updateMask = useCallback(() => {
    const canvas = drawingCanvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      const maskFile = dataURLtoFile(dataUrl, 'mask.png');
      onMaskUpdate(maskFile);
    }
  }, [onMaskUpdate]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent): { x: number, y: number } | null => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCoords(e);
    if (!coords) return;
    const { x, y } = coords;
    const ctx = drawingCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoords(e);
    if (!coords) return;
    const { x, y } = coords;
    
    const ctx = drawingCanvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = tool === 'brush' ? 'source-over' : 'destination-out';
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.7)';
    ctx.fillStyle = 'rgba(79, 70, 229, 0.7)';
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  
  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const ctx = drawingCanvasRef.current?.getContext('2d');
    if (ctx) {
        ctx.beginPath();
    }
    updateMask();
  };

  const clearMask = () => {
    const canvas = drawingCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      updateMask();
    }
  };

  return (
    <div className="bg-dark-card p-6 rounded-lg border border-dark-border">
      <h2 className="text-xl font-semibold mb-4 text-dark-text">2. Mask Area to Furnish</h2>
      <div 
        ref={containerRef}
        className="relative w-full cursor-crosshair rounded-lg overflow-hidden"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      >
        <canvas ref={imageCanvasRef} className="absolute top-0 left-0 w-full h-full" />
        <canvas ref={drawingCanvasRef} className="absolute top-0 left-0 w-full h-full" />
        <button
          onClick={onRemoveImage}
          className="absolute top-3 right-3 z-10 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors duration-200"
          aria-label="Remove image"
          title="Remove image"
        >
          <TrashIcon className="w-5 h-5 text-white" />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
            <div ref={toolDropdownRef} className="relative">
                <button 
                    onClick={() => setIsToolDropdownOpen(!isToolDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-700 text-dark-text rounded-md hover:bg-gray-600 transition-colors"
                >
                    {tool === 'brush' ? <PlusIcon className="w-5 h-5 text-green-400" /> : <MinusIcon className="w-5 h-5 text-red-400" />}
                    <span className="text-sm font-medium">{tool === 'brush' ? 'Add to mask' : 'Remove from mask'}</span>
                    <ChevronDownIcon className="w-4 h-4" />
                </button>
                {isToolDropdownOpen && (
                    <div className="absolute bottom-full mb-2 z-10 w-full bg-dark-card border border-dark-border rounded-md shadow-lg p-1">
                       <button 
                         onClick={() => { setTool('brush'); setIsToolDropdownOpen(false); }}
                         className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-text rounded-md hover:bg-gray-700"
                       >
                           <PlusIcon className="w-5 h-5 text-green-400" /> Add to mask
                       </button>
                       <button 
                         onClick={() => { setTool('eraser'); setIsToolDropdownOpen(false); }}
                         className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-text rounded-md hover:bg-gray-700"
                       >
                           <MinusIcon className="w-5 h-5 text-red-400" /> Remove from mask
                       </button>
                    </div>
                )}
            </div>

            <div ref={brushPopoverRef} className="relative">
                <button
                    onClick={() => setIsBrushPopoverOpen(!isBrushPopoverOpen)}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-700 text-dark-text rounded-md hover:bg-gray-600 transition-colors"
                >
                    <BrushIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">Brush size</span>
                </button>
                {isBrushPopoverOpen && (
                     <div className="absolute bottom-full mb-2 z-10 bg-dark-card border border-dark-border rounded-md shadow-lg p-4">
                        <input 
                            id="brush-size"
                            type="range"
                            min="10"
                            max="100"
                            value={brushSize}
                            onChange={(e) => setBrushSize(Number(e.target.value))}
                            className="w-32 accent-brand-primary"
                        />
                     </div>
                )}
            </div>
        </div>
        <button onClick={clearMask} className="flex items-center gap-2 text-sm text-dark-text-secondary hover:text-white px-3 py-2 rounded-md bg-gray-700 hover:bg-gray-600 transition-colors">
          <RefreshIcon className="w-4 h-4" />
          Reset
        </button>
      </div>
    </div>
  );
};