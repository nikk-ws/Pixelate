import { z } from "zod";

export const pixelDataSchema = z.object({
  x: z.number().min(0),
  y: z.number().min(0),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const canvasStateSchema = z.object({
  gridSize: z.number().min(8).max(64),
  pixels: z.record(z.string(), z.string()),
});

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  isActive: z.boolean().default(true),
});

export const websocketMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pixel_update"),
    data: pixelDataSchema,
    userId: z.string(),
  }),
  z.object({
    type: z.literal("user_joined"),
    data: userSchema,
  }),
  z.object({
    type: z.literal("user_left"),
    data: z.object({ userId: z.string() }),
  }),
  z.object({
    type: z.literal("clear_board"),
    userId: z.string(),
  }),
  z.object({
    type: z.literal("canvas_state"),
    data: canvasStateSchema,
  }),
  z.object({
    type: z.literal("user_list"),
    data: z.array(userSchema),
  }),
]);

export type PixelData = z.infer<typeof pixelDataSchema>;
export type CanvasState = z.infer<typeof canvasStateSchema>;
export type User = z.infer<typeof userSchema>;
export type WebSocketMessage = z.infer<typeof websocketMessageSchema>;
