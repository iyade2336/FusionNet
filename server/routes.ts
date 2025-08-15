import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./firebaseAuth";
import { insertServiceSchema, insertOrderSchema, insertNotificationSchema } from "@shared/schema";
import axios from "axios";

// Moogold API configuration
const MOOGOLD_CONFIG = {
  USER_ID: process.env.MOOGOLD_USER_ID || "227850",
  PARTNER_ID: process.env.MOOGOLD_PARTNER_ID || "f6194f28634c2aaa2d3ba27144a4ac1f",
  SECRET: process.env.MOOGOLD_SECRET || "i6vWHZmPsz",
  BASE_URL: process.env.MOOGOLD_BASE_URL || "https://api.moogold.com",
};

export async function registerRoutes(app: Express): Promise<Server> {

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Services routes
  app.get('/api/services', async (req, res) => {
    try {
      const { search, category } = req.query;
      let services;
      
      if (search || category) {
        services = await storage.searchServices(
          search as string || '', 
          category as string
        );
      } else {
        services = await storage.getAllServices();
      }
      
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get('/api/services/:id', async (req, res) => {
    try {
      const service = await storage.getServiceById(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  // Orders routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const orderData = insertOrderSchema.parse({
        ...req.body,
        userId,
      });

      const service = await storage.getServiceById(orderData.serviceId);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }

      // Check if user has sufficient balance
      const userBalance = parseFloat(user.balance);
      const orderPrice = parseFloat(orderData.price);
      
      if (userBalance < orderPrice) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Create order
      const order = await storage.createOrder(orderData);

      // Deduct balance
      const newBalance = (userBalance - orderPrice).toFixed(2);
      await storage.updateUserBalance(userId, newBalance);

      // Create balance transaction
      await storage.createBalanceTransaction({
        userId,
        amount: `-${orderPrice}`,
        type: 'debit',
        description: `Order payment for ${service.name}`,
        orderId: order.id,
      });

      // Create notification
      await storage.createNotification({
        userId,
        title: "Order Placed",
        message: `Your order for ${service.name} has been placed successfully.`,
      });

      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Notifications routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Balance routes
  app.get('/api/balance/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const transactions = await storage.getUserBalanceTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching balance transactions:", error);
      res.status(500).json({ message: "Failed to fetch balance transactions" });
    }
  });

  app.post('/api/balance/topup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const { amount } = req.body;
      
      if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.balance);
      const topupAmount = parseFloat(amount);
      const newBalance = (currentBalance + topupAmount).toFixed(2);

      await storage.updateUserBalance(userId, newBalance);

      await storage.createBalanceTransaction({
        userId,
        amount: topupAmount.toString(),
        type: 'credit',
        description: 'Balance top-up',
      });

      await storage.createNotification({
        userId,
        title: "Balance Updated",
        message: `Your balance has been credited with $${topupAmount.toFixed(2)}.`,
      });

      res.json({ success: true, newBalance });
    } catch (error) {
      console.error("Error topping up balance:", error);
      res.status(500).json({ message: "Failed to top up balance" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/admin/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const orders = await storage.getOrdersWithDetails();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.patch('/api/admin/orders/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);

      // Create notification for user
      await storage.createNotification({
        userId: order.userId,
        title: "Order Status Updated",
        message: `Your order status has been updated to ${status}.`,
      });

      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  app.post('/api/admin/services', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const serviceData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(serviceData);
      res.json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(500).json({ message: "Failed to create service" });
    }
  });

  app.patch('/api/admin/services/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const service = await storage.updateService(req.params.id, req.body);
      res.json(service);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  app.delete('/api/admin/services/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteService(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(500).json({ message: "Failed to delete service" });
    }
  });

  // Moogold API integration routes
  app.get('/api/provider/get-services', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const response = await axios.get(`${MOOGOLD_CONFIG.BASE_URL}/api/services`, {
        headers: {
          'Authorization': `Bearer ${MOOGOLD_CONFIG.SECRET}`,
          'Content-Type': 'application/json',
        },
        params: {
          user_id: MOOGOLD_CONFIG.USER_ID,
          partner_id: MOOGOLD_CONFIG.PARTNER_ID,
        },
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error fetching Moogold services:", error);
      res.status(500).json({ message: "Failed to fetch Moogold services" });
    }
  });

  app.post('/api/provider/place-order', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { serviceId, quantity, ...orderData } = req.body;

      const response = await axios.post(`${MOOGOLD_CONFIG.BASE_URL}/api/orders`, {
        user_id: MOOGOLD_CONFIG.USER_ID,
        partner_id: MOOGOLD_CONFIG.PARTNER_ID,
        service_id: serviceId,
        quantity,
        ...orderData,
      }, {
        headers: {
          'Authorization': `Bearer ${MOOGOLD_CONFIG.SECRET}`,
          'Content-Type': 'application/json',
        },
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error placing Moogold order:", error);
      res.status(500).json({ message: "Failed to place Moogold order" });
    }
  });

  app.get('/api/provider/order-status/:orderId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.firebaseUser?.uid;
      if (!userId) return res.status(401).json({ message: "User not authenticated" });
      const user = await storage.getUser(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const response = await axios.get(`${MOOGOLD_CONFIG.BASE_URL}/api/orders/${req.params.orderId}`, {
        headers: {
          'Authorization': `Bearer ${MOOGOLD_CONFIG.SECRET}`,
          'Content-Type': 'application/json',
        },
        params: {
          user_id: MOOGOLD_CONFIG.USER_ID,
          partner_id: MOOGOLD_CONFIG.PARTNER_ID,
        },
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error fetching Moogold order status:", error);
      res.status(500).json({ message: "Failed to fetch Moogold order status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
