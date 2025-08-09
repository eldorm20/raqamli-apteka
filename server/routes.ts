import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { insertUserSchema, insertPharmacySchema, insertMedicineSchema, insertOrderSchema, insertReviewSchema } from "@shared/schema";
import paymentRoutes from "./routes/paymentRoutes";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware for JWT authentication
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    const { password, ...userWithoutPassword } = req.user;
    res.json({ user: userWithoutPassword });
  });

  // Pharmacy routes
  app.get("/api/pharmacies", async (req, res) => {
    try {
      const pharmacies = await storage.getPharmacies();
      res.json(pharmacies);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/pharmacies/:id", async (req, res) => {
    try {
      const pharmacy = await storage.getPharmacy(req.params.id);
      if (!pharmacy) {
        return res.status(404).json({ message: "Pharmacy not found" });
      }
      res.json(pharmacy);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/pharmacies", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'pharmacy_admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const pharmacyData = insertPharmacySchema.parse({
        ...req.body,
        ownerId: req.user.id
      });
      
      const pharmacy = await storage.createPharmacy(pharmacyData);
      res.status(201).json(pharmacy);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Medicine routes
  app.get("/api/medicines", async (req, res) => {
    try {
      const { pharmacyId, category, search } = req.query;
      const medicines = await storage.getMedicines(
        pharmacyId as string,
        category as string,
        search as string
      );
      res.json(medicines);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/medicines/:id", async (req, res) => {
    try {
      const medicine = await storage.getMedicine(req.params.id);
      if (!medicine) {
        return res.status(404).json({ message: "Medicine not found" });
      }
      res.json(medicine);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/medicines", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'pharmacy_admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const medicineData = insertMedicineSchema.parse(req.body);
      const medicine = await storage.createMedicine(medicineData);
      res.status(201).json(medicine);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Order routes
  app.get("/api/orders", authenticateToken, async (req: any, res) => {
    try {
      const orders = await storage.getOrders(req.user.id);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/orders/:id", authenticateToken, async (req: any, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Check if user owns this order
      if (order.userId !== req.user.id && req.user.role !== 'super_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/orders", authenticateToken, async (req: any, res) => {
    try {
      const { items, ...orderData } = req.body;
      
      const order = await storage.createOrder(
        {
          ...orderData,
          userId: req.user.id
        },
        items
      );

      // Create payment and delivery records
      await storage.createPayment(order.id, orderData.paymentMethod, parseFloat(orderData.totalAmount));
      await storage.createDelivery(order.id);

      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/orders/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Update delivery status
      if (status === 'out_for_delivery') {
        await storage.updateDeliveryStatus(req.params.id, 'in_transit');
      } else if (status === 'delivered') {
        await storage.updateDeliveryStatus(req.params.id, 'delivered');
      }

      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Review routes
  app.get("/api/pharmacies/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviews(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/reviews", authenticateToken, async (req: any, res) => {
    try {
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Payment simulation routes
  app.post("/api/payments/click", authenticateToken, async (req: any, res) => {
    try {
      const { orderId, amount } = req.body;
      
      // Simulate Click payment processing
      const payment = await storage.createPayment(orderId, 'click', amount);
      
      // Update order payment status
      await storage.updateOrderStatus(orderId, 'confirmed');
      
      res.json({ 
        success: true, 
        transactionId: payment.transactionId,
        message: "Payment processed successfully via Click" 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/payments/payme", authenticateToken, async (req: any, res) => {
    try {
      const { orderId, amount } = req.body;
      
      // Simulate Payme payment processing
      const payment = await storage.createPayment(orderId, 'payme', amount);
      
      // Update order payment status
      await storage.updateOrderStatus(orderId, 'confirmed');
      
      res.json({ 
        success: true, 
        transactionId: payment.transactionId,
        message: "Payment processed successfully via Payme" 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Yandex Delivery simulation
  app.post("/api/delivery/track", authenticateToken, async (req: any, res) => {
    try {
      const { orderId } = req.body;
      
      // Simulate Yandex delivery tracking
      res.json({
        orderId,
        status: "in_transit",
        estimatedTime: new Date(Date.now() + 25 * 60 * 1000), // 25 minutes
        courierLocation: {
          lat: 41.2995,
          lng: 69.2401
        },
        message: "Your order is on the way via Yandex Delivery"
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Mount payment and delivery routes
  app.use("/api", paymentRoutes);

  const httpServer = createServer(app);
  return httpServer;
}
