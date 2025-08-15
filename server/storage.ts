import {
  users,
  services,
  orders,
  notifications,
  balanceTransactions,
  type User,
  type UpsertUser,
  type InsertUser,
  type Service,
  type InsertService,
  type Order,
  type InsertOrder,
  type Notification,
  type InsertNotification,
  type BalanceTransaction,
  type InsertBalanceTransaction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, or, like } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserBalance(userId: string, newBalance: string): Promise<void>;
  
  // Service operations
  getAllServices(): Promise<Service[]>;
  getServiceById(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: string): Promise<void>;
  searchServices(query: string, category?: string): Promise<Service[]>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getUserOrders(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: 'pending' | 'accepted' | 'rejected' | 'completed'): Promise<Order>;
  getOrdersWithDetails(): Promise<Array<Order & { user: User; service: Service }>>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Balance transaction operations
  createBalanceTransaction(transaction: InsertBalanceTransaction): Promise<BalanceTransaction>;
  getUserBalanceTransactions(userId: string): Promise<BalanceTransaction[]>;
  
  // Analytics operations
  getOrderStats(): Promise<{
    totalOrders: number;
    totalRevenue: string;
    activeUsers: number;
    successRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async updateUserBalance(userId: string, newBalance: string): Promise<void> {
    await db
      .update(users)
      .set({ balance: newBalance, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Service operations
  async getAllServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.isActive, true)).orderBy(desc(services.createdAt));
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values({
      ...service,
      inputFields: service.inputFields || []
    }).returning();
    return newService;
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service> {
    const updateData: any = { ...service, updatedAt: new Date() };
    if (service.inputFields) {
      updateData.inputFields = service.inputFields;
    }
    const [updatedService] = await db
      .update(services)
      .set(updateData)
      .where(eq(services.id, id))
      .returning();
    return updatedService;
  }

  async deleteService(id: string): Promise<void> {
    await db.update(services).set({ isActive: false }).where(eq(services.id, id));
  }

  async searchServices(query: string, category?: string): Promise<Service[]> {
    let whereClause = and(
      eq(services.isActive, true),
      or(
        like(services.name, `%${query}%`),
        like(services.description, `%${query}%`)
      )
    );

    if (category) {
      whereClause = and(whereClause, eq(services.category, category));
    }

    return await db.select().from(services).where(whereClause).orderBy(desc(services.createdAt));
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async updateOrderStatus(id: string, status: 'pending' | 'accepted' | 'rejected' | 'completed'): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async getOrdersWithDetails(): Promise<Array<Order & { user: User; service: Service }>> {
    return await db
      .select({
        id: orders.id,
        userId: orders.userId,
        serviceId: orders.serviceId,
        status: orders.status,
        inputData: orders.inputData,
        price: orders.price,
        moogoldOrderId: orders.moogoldOrderId,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        user: users,
        service: services,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .innerJoin(services, eq(orders.serviceId, services.id))
      .orderBy(desc(orders.createdAt));
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }

  // Balance transaction operations
  async createBalanceTransaction(transaction: InsertBalanceTransaction): Promise<BalanceTransaction> {
    const [newTransaction] = await db.insert(balanceTransactions).values(transaction).returning();
    return newTransaction;
  }

  async getUserBalanceTransactions(userId: string): Promise<BalanceTransaction[]> {
    return await db
      .select()
      .from(balanceTransactions)
      .where(eq(balanceTransactions.userId, userId))
      .orderBy(desc(balanceTransactions.createdAt));
  }

  // Analytics operations
  async getOrderStats(): Promise<{
    totalOrders: number;
    totalRevenue: string;
    activeUsers: number;
    successRate: number;
  }> {
    const [orderCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders);

    const [revenue] = await db
      .select({ total: sql<string>`sum(${orders.price})` })
      .from(orders)
      .where(eq(orders.status, 'completed'));

    const [userCount] = await db
      .select({ count: sql<number>`count(distinct ${orders.userId})` })
      .from(orders)
      .where(sql`${orders.createdAt} > now() - interval '30 days'`);

    const [completedCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(eq(orders.status, 'completed'));

    const successRate = orderCount.count > 0 ? (completedCount.count / orderCount.count) * 100 : 0;

    return {
      totalOrders: orderCount.count || 0,
      totalRevenue: revenue.total || '0',
      activeUsers: userCount.count || 0,
      successRate: Math.round(successRate * 10) / 10,
    };
  }
}

export const storage = new DatabaseStorage();
