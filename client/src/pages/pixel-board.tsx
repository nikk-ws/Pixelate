import { useState, useEffect } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { PixelCanvas } from "@/components/pixel-canvas";
import { ColorPalette } from "@/components/color-palette";
import { DrawingTools } from "@/components/drawing-tools";
import { UserList } from "@/components/user-list";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Trash2, Wifi, WifiOff, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PixelData, CanvasState, User } from "@shared/schema";

const DEFAULT_COLORS = [
  '#000000', '#ffffff', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#06b6d4', '#3b82f6',
  '#8b5cf6', '#ec4899', '#64748b', '#84cc16',
  '#f59e0b', '#d946ef', '#0891b2', '#be123c'
];

export default function PixelBoard() {
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [activeTool, setActiveTool] = useState<'paint' | 'eraser'>('paint');
  const [gridSize, setGridSize] = useState(32);
  const [canvasState, setCanvasState] = useState<CanvasState>({ gridSize: 32, pixels: {} });
  const [users, setUsers] = useState<User[]>([]);
  const { toast } = useToast();

  const { 
    isConnected, 
    sendMessage, 
    lastMessage 
  } = useWebSocket();

  // Handle incoming WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    try {
      const message = JSON.parse(lastMessage.data);
      
      switch (message.type) {
        case 'canvas_state':
          setCanvasState(message.data);
          setGridSize(message.data.gridSize);
          break;
          
        case 'pixel_update':
          setCanvasState(prev => ({
            ...prev,
            pixels: {
              ...prev.pixels,
              [`${message.data.x},${message.data.y}`]: message.data.color
            }
          }));
          break;
          
        case 'clear_board':
          setCanvasState(prev => ({ ...prev, pixels: {} }));
          toast({
            title: "Board Cleared",
            description: "The canvas has been cleared by another user.",
          });
          break;
          
        case 'user_joined':
          setUsers(prev => [...prev, message.data]);
          toast({
            title: "User Joined",
            description: `${message.data.name} joined the collaboration.`,
          });
          break;
          
        case 'user_left':
          setUsers(prev => prev.filter(user => user.id !== message.data.userId));
          break;
          
        case 'user_list':
          setUsers(message.data);
          break;
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }, [lastMessage, toast]);

  const handlePixelClick = (x: number, y: number) => {
    if (!isConnected) return;

    const pixelData: PixelData = {
      x,
      y,
      color: activeTool === 'eraser' ? '#ffffff' : selectedColor,
    };

    sendMessage({
      type: 'pixel_update',
      data: pixelData,
      userId: 'current-user', // This would be the actual user ID in production
    });
  };

  const handleClearBoard = () => {
    if (!isConnected) return;
    
    if (confirm('Are you sure you want to clear the entire board? This action cannot be undone.')) {
      sendMessage({
        type: 'clear_board',
        userId: 'current-user',
      });
    }
  };

  const handleExportPNG = () => {
    // Create a canvas element for export
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pixelSize = 10;
    canvas.width = gridSize * pixelSize;
    canvas.height = gridSize * pixelSize;

    // Fill with white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw each pixel
    Object.entries(canvasState.pixels).forEach(([key, color]) => {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
    });

    // Download the image
    const link = document.createElement('a');
    link.download = `pixel-art-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();

    toast({
      title: "Export Complete",
      description: "Your pixel art has been downloaded as PNG.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 grid grid-cols-2 gap-px">
                  <div className="bg-primary-foreground rounded-sm"></div>
                  <div className="bg-primary-foreground rounded-sm"></div>
                  <div className="bg-primary-foreground rounded-sm"></div>
                  <div className="bg-primary-foreground rounded-sm"></div>
                </div>
              </div>
              <h1 className="text-xl font-semibold text-foreground">Pixel Art Board</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center space-x-2">
                {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
              </Badge>
              
              <Badge variant="secondary" className="flex items-center space-x-2">
                <Users className="w-3 h-3" />
                <span data-testid="text-user-count">{users.length} users online</span>
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Sidebar */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="space-y-6">
                
                {/* Color Palette */}
                <ColorPalette
                  colors={DEFAULT_COLORS}
                  selectedColor={selectedColor}
                  onColorSelect={setSelectedColor}
                />

                {/* Drawing Tools */}
                <DrawingTools
                  activeTool={activeTool}
                  onToolSelect={setActiveTool}
                />

                {/* Board Controls */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center">
                      <div className="w-4 h-4 mr-2 grid grid-cols-2 gap-px">
                        <div className="bg-primary rounded-sm"></div>
                        <div className="bg-primary rounded-sm"></div>
                        <div className="bg-primary rounded-sm"></div>
                        <div className="bg-primary rounded-sm"></div>
                      </div>
                      Board Controls
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-2">Grid Size</label>
                      <Select 
                        value={gridSize.toString()} 
                        onValueChange={(value) => setGridSize(Number(value))}
                      >
                        <SelectTrigger data-testid="select-grid-size">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="8">8 x 8</SelectItem>
                          <SelectItem value="12">12 x 12</SelectItem>
                          <SelectItem value="16">16 x 16</SelectItem>
                          <SelectItem value="20">20 x 20</SelectItem>
                          <SelectItem value="24">24 x 24</SelectItem>
                          <SelectItem value="32">32 x 32</SelectItem>
                          <SelectItem value="40">40 x 40</SelectItem>
                          <SelectItem value="48">48 x 48</SelectItem>
                          <SelectItem value="56">56 x 56</SelectItem>
                          <SelectItem value="64">64 x 64</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={handleClearBoard}
                      disabled={!isConnected}
                      data-testid="button-clear-board"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear Board
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleExportPNG}
                      data-testid="button-export"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PNG
                    </Button>
                  </CardContent>
                </Card>

                {/* Active Users */}
                <UserList users={users} />
              </div>
            </div>

            {/* Main Canvas Area */}
            <div className="lg:col-span-3 order-1 lg:order-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Collaborative Canvas</CardTitle>
                    <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                      <span>Grid: <span className="font-mono">{gridSize}x{gridSize}</span></span>
                      <span>Tool: <span className="font-medium capitalize">{activeTool}</span></span>
                      <span>Color: <span className="font-mono">{selectedColor}</span></span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <PixelCanvas
                    gridSize={gridSize}
                    canvasState={canvasState}
                    onPixelClick={handlePixelClick}
                    isConnected={isConnected}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
