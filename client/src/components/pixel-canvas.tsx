import { useState, useCallback } from "react";
import type { CanvasState } from "@shared/schema";

interface PixelCanvasProps {
  gridSize: number;
  canvasState: CanvasState;
  onPixelClick: (x: number, y: number) => void;
  isConnected: boolean;
}

export function PixelCanvas({ gridSize, canvasState, onPixelClick, isConnected }: PixelCanvasProps) {
  const [isDrawing, setIsDrawing] = useState(false);

  const handleMouseDown = useCallback((x: number, y: number) => {
    if (!isConnected) return;
    setIsDrawing(true);
    onPixelClick(x, y);
  }, [isConnected, onPixelClick]);

  const handleMouseEnter = useCallback((x: number, y: number) => {
    if (!isConnected || !isDrawing) return;
    onPixelClick(x, y);
  }, [isConnected, isDrawing, onPixelClick]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const renderPixel = useCallback((x: number, y: number) => {
    const key = `${x},${y}`;
    const pixelId = y * gridSize + x;
    const color = canvasState.pixels[key] || '#ffffff';
    
    // Reduce borders and hover effects for large grids
    const isLargeGrid = gridSize >= 48;
    const borderClass = isLargeGrid ? '' : 'border border-gray-100';
    const hoverClass = isLargeGrid ? '' : 'hover:scale-110 hover:z-10';
    
    return (
      <div
        key={pixelId}
        className={`pixel bg-white cursor-crosshair transition-all duration-75 relative ${borderClass} ${hoverClass}`}
        style={{ 
          backgroundColor: color,
          width: '100%',
          aspectRatio: '1 / 1',
        }}
        onMouseDown={() => handleMouseDown(x, y)}
        onMouseEnter={() => handleMouseEnter(x, y)}
        data-testid={`pixel-${x}-${y}`}
      />
    );
  }, [gridSize, canvasState.pixels, handleMouseDown, handleMouseEnter]);

  const pixels = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      pixels.push(renderPixel(x, y));
    }
  }

  const isLargeGrid = gridSize >= 48;
  const gap = isLargeGrid ? '0px' : '1px';
  const padding = isLargeGrid ? '0' : '0.25rem';

  return (
    <div className="relative bg-secondary/30 rounded-lg p-4 overflow-auto">
      <div className="flex items-center justify-center">
        <div
          className="pixel-grid bg-gray-200 border-2 border-gray-300 rounded-lg"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: gap,
            padding: padding,
            width: 'clamp(280px, min(90vw, 90vh), 800px)',
            aspectRatio: '1 / 1',
          }}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          data-testid="pixel-canvas"
        >
          {pixels}
        </div>
      </div>
      
      {!isConnected && (
        <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
          <div className="bg-card p-4 rounded-lg text-center">
            <p className="text-muted-foreground">Connecting to server...</p>
          </div>
        </div>
      )}
    </div>
  );
}
