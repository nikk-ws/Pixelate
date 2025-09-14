import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PaintBucket, Eraser } from "lucide-react";

interface DrawingToolsProps {
  activeTool: 'paint' | 'eraser';
  onToolSelect: (tool: 'paint' | 'eraser') => void;
}

export function DrawingTools({ activeTool, onToolSelect }: DrawingToolsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center">
          <div className="w-4 h-4 mr-2">
            <svg viewBox="0 0 24 24" fill="none" className="text-primary">
              <path
                d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          Tools
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          variant={activeTool === 'paint' ? 'default' : 'secondary'}
          className="w-full justify-start"
          onClick={() => onToolSelect('paint')}
          data-testid="button-tool-paint"
        >
          <PaintBucket className="w-4 h-4 mr-3" />
          Paint
        </Button>
        
        <Button
          variant={activeTool === 'eraser' ? 'default' : 'secondary'}
          className="w-full justify-start"
          onClick={() => onToolSelect('eraser')}
          data-testid="button-tool-eraser"
        >
          <Eraser className="w-4 h-4 mr-3" />
          Eraser
        </Button>
      </CardContent>
    </Card>
  );
}
