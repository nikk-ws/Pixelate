import { type User, type CanvasState, type PixelData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getCanvasState(): Promise<CanvasState>;
  updatePixel(pixelData: PixelData): Promise<void>;
  clearBoard(): Promise<void>;
  addUser(user: Omit<User, 'id'>): Promise<User>;
  removeUser(userId: string): Promise<void>;
  getUsers(): Promise<User[]>;
  getUserById(userId: string): Promise<User | undefined>;
}

export class MemStorage implements IStorage {
  private canvasState: CanvasState;
  private users: Map<string, User>;

  constructor() {
    this.canvasState = {
      gridSize: 32,
      pixels: {},
    };
    this.users = new Map();
  }

  async getCanvasState(): Promise<CanvasState> {
    return { ...this.canvasState };
  }

  async updatePixel(pixelData: PixelData): Promise<void> {
    const key = `${pixelData.x},${pixelData.y}`;
    this.canvasState.pixels[key] = pixelData.color;
  }

  async clearBoard(): Promise<void> {
    this.canvasState.pixels = {};
  }

  async addUser(userData: Omit<User, 'id'>): Promise<User> {
    const id = randomUUID();
    const user: User = { ...userData, id };
    this.users.set(id, user);
    return user;
  }

  async removeUser(userId: string): Promise<void> {
    this.users.delete(userId);
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserById(userId: string): Promise<User | undefined> {
    return this.users.get(userId);
  }
}

export const storage = new MemStorage();
