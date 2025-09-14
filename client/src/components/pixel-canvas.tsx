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
    
    return (
      <div
        key={pixelId}
        className="pixel bg-white border border-gray-100 cursor-crosshair transition-all duration-75 hover:scale-110 hover:z-10 relative"
        style={{ 
          backgroundColor: color,
          width: '12px',
          height: '12px',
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

  return (
    <div className="relative bg-secondary/30 rounded-lg p-4 overflow-auto" style={{ minHeight: '500px' }}>
      <div className="flex items-center justify-center">
        <div
          className="pixel-grid bg-gray-200 border-2 border-gray-300 rounded-lg p-1"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            gridTemplateRows: `repeat(${gridSize}, 1fr)`,
            gap: '1px',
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
