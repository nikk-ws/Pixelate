import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Palette } from "lucide-react";

interface ColorPaletteProps {
  colors: string[];
  selectedColor: string;
  onColorSelect: (color: string) => void;
}

export function ColorPalette({ colors, selectedColor, onColorSelect }: ColorPaletteProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center">
          <Palette className="w-4 h-4 mr-2 text-primary" />
          Color Palette
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2 mb-4">
          {colors.map((color) => (
            <button
              key={color}
              className={`w-8 h-8 rounded-md border-2 transition-all duration-200 hover:scale-110 hover:shadow-lg ${
                selectedColor === color
                  ? 'border-gray-800 shadow-lg ring-2 ring-primary'
                  : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              onClick={() => onColorSelect(color)}
              data-testid={`color-${color}`}
            />
          ))}
        </div>
        
        <div className="p-3 bg-secondary rounded-md">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Selected:</span>
            <div className="flex items-center space-x-2">
              <div 
                className="w-6 h-6 rounded border border-border" 
                style={{ backgroundColor: selectedColor }}
              />
              <span className="text-xs font-mono text-muted-foreground" data-testid="text-selected-color">
                {selectedColor}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
