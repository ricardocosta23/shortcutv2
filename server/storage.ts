import {
  type User,
  type InsertUser,
  type Property,
  type InsertProperty,
  type AccessLog,
  type InsertAccessLog,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(): Promise<User[]>;

  getProperty(id: string): Promise<Property | undefined>;
  getAllProperties(): Promise<Property[]>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<void>;
  deleteOldProperties(daysOld: number): Promise<number>;

  createAccessLog(log: InsertAccessLog): Promise<AccessLog>;
  getAllAccessLogs(): Promise<AccessLog[]>;
  getAccessLogsByUser(username: string): Promise<AccessLog[]>;
  getAccessLogsByProperty(propertyId: string): Promise<AccessLog[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private properties: Map<string, Property>;
  private accessLogs: Map<string, AccessLog>;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.accessLogs = new Map();

    const adminId = randomUUID();
    this.users.set(adminId, {
      id: adminId,
      username: "admin",
      password: "$2b$10$jmZXWpX/Qu8u/0tibkUD8eoKuFuZtYDjfj/EkbkRBQxRGHlXNQmRO",
      role: "admin",
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getProperty(id: string): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async getAllProperties(): Promise<Property[]> {
    return Array.from(this.properties.values()).sort(
      (a, b) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const id = randomUUID();
    const property: Property = {
      ...insertProperty,
      id,
      uploadedAt: new Date(),
      ownerRevealed: 0,
      whatsappClicks: 0,
    };
    this.properties.set(id, property);
    return property;
  }

  async updateProperty(
    id: string,
    updates: Partial<Property>
  ): Promise<Property | undefined> {
    const property = this.properties.get(id);
    if (!property) return undefined;

    const updated = { ...property, ...updates };
    this.properties.set(id, updated);
    return updated;
  }

  async deleteProperty(id: string): Promise<void> {
    this.properties.delete(id);
  }

  async deleteOldProperties(daysOld: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    let deletedCount = 0;
    for (const [id, property] of this.properties.entries()) {
      if (new Date(property.uploadedAt) < cutoffDate) {
        this.properties.delete(id);
        deletedCount++;
      }
    }

    return deletedCount;
  }

  async createAccessLog(insertLog: InsertAccessLog): Promise<AccessLog> {
    const id = randomUUID();
    const log: AccessLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.accessLogs.set(id, log);
    return log;
  }

  async getAllAccessLogs(): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values()).sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getAccessLogsByUser(username: string): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values())
      .filter((log) => log.username === username)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }

  async getAccessLogsByProperty(propertyId: string): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values())
      .filter((log) => log.propertyId === propertyId)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }
}

export const storage = new MemStorage();
