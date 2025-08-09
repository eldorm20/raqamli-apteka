import { 
  type User, 
  type InsertUser, 
  type Pharmacy, 
  type InsertPharmacy,
  type Medicine,
  type InsertMedicine,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Review,
  type InsertReview,
  type Payment,
  type Delivery,
  type OrderWithItems,
  type PharmacyWithMedicines,
  type MedicineWithPharmacy
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Pharmacies
  getPharmacies(): Promise<PharmacyWithMedicines[]>;
  getPharmacy(id: string): Promise<PharmacyWithMedicines | undefined>;
  createPharmacy(pharmacy: InsertPharmacy): Promise<Pharmacy>;
  getPharmaciesByOwner(ownerId: string): Promise<Pharmacy[]>;
  
  // Medicines
  getMedicines(pharmacyId?: string, category?: string, search?: string): Promise<MedicineWithPharmacy[]>;
  getMedicine(id: string): Promise<MedicineWithPharmacy | undefined>;
  createMedicine(medicine: InsertMedicine): Promise<Medicine>;
  updateMedicineStock(id: string, stock: number): Promise<Medicine | undefined>;
  
  // Orders
  getOrders(userId?: string): Promise<OrderWithItems[]>;
  getOrder(id: string): Promise<OrderWithItems | undefined>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Reviews
  getReviews(pharmacyId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Payments & Delivery (mock)
  createPayment(orderId: string, method: string, amount: number): Promise<Payment>;
  createDelivery(orderId: string): Promise<Delivery>;
  updateDeliveryStatus(orderId: string, status: string): Promise<Delivery | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private pharmacies: Map<string, Pharmacy>;
  private medicines: Map<string, Medicine>;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem>;
  private reviews: Map<string, Review>;
  private payments: Map<string, Payment>;
  private deliveries: Map<string, Delivery>;

  constructor() {
    this.users = new Map();
    this.pharmacies = new Map();
    this.medicines = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.reviews = new Map();
    this.payments = new Map();
    this.deliveries = new Map();
    
    this.seedData();
  }

  private async seedData() {
    // Create test users
    const testUser = await this.createUser({
      username: "testuser",
      email: "test@example.com",
      password: "password123",
      firstName: "Test",
      lastName: "User",
      phone: "+998901234567",
      address: "Test Address, Tashkent",
      role: "client"
    });

    const pharmacyAdmin = await this.createUser({
      username: "pharmacyadmin",
      email: "admin@healthplus.com",
      password: "admin123",
      firstName: "Pharmacy",
      lastName: "Admin",
      phone: "+998901234568",
      address: "Downtown Medical District",
      role: "pharmacy_admin"
    });

    // Create real Uzbekistan pharmacies
    const pharmacy1 = await this.createPharmacy({
      name: "Farmatsiya Tashkent",
      description: "Leading pharmacy chain in Uzbekistan with certified pharmacists and 24/7 emergency service.",
      address: "Amir Temur Avenue 47, Tashkent 100001",
      phone: "+998711234567",
      email: "info@farmatsiya.uz",
      licenseNumber: "UZ-PHARM-001",
      deliveryTime: "30-60 min",
      ownerId: pharmacyAdmin.id
    });

    const pharmacy2 = await this.createPharmacy({
      name: "Dorixona Plus Samarkand",
      description: "Trusted pharmacy serving Samarkand region with authentic medicines and professional consultation.",
      address: "Rudaki Street 15, Samarkand 140100",
      phone: "+998662123456",
      email: "contact@dorixona-plus.uz",
      licenseNumber: "UZ-PHARM-002",
      deliveryTime: "45-90 min",
      ownerId: pharmacyAdmin.id
    });

    const pharmacy3 = await this.createPharmacy({
      name: "Shifo Apteka Bukhara",
      description: "Historic pharmacy chain providing quality healthcare solutions since 1995.",
      address: "Nakshbandi Street 23, Bukhara 200100",
      phone: "+998653987654",
      email: "info@shifo-apteka.uz",
      licenseNumber: "UZ-PHARM-003",
      deliveryTime: "60-120 min",
      ownerId: pharmacyAdmin.id
    });

    // Create authentic medicines available in Uzbekistan
    await this.createMedicine({
      name: "Paracetamol Medisorb 500mg",
      description: "Effective pain reliever and fever reducer, manufactured in Uzbekistan",
      category: "otc",
      price: "12000",
      stock: 150,
      requiresPrescription: false,
      manufacturer: "Medisorb Pharmaceuticals, Uzbekistan",
      dosage: "500mg tablets",
      pharmacyId: pharmacy1.id,
      imageUrl: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&h=200&fit=crop"
    });

    await this.createMedicine({
      name: "Vitamin D3 PharmStandard",
      description: "Essential vitamin for bone health and immune system support",
      category: "vitamins",
      price: "25000",
      stock: 80,
      requiresPrescription: false,
      manufacturer: "PharmStandard, Russia",
      dosage: "1000 IU capsules",
      pharmacyId: pharmacy1.id,
      imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&h=200&fit=crop"
    });

    await this.createMedicine({
      name: "Amoxicillin Sandoz 250mg",
      description: "Broad-spectrum antibiotic for bacterial infections treatment",
      category: "prescription",
      price: "45000",
      stock: 40,
      requiresPrescription: true,
      manufacturer: "Sandoz Pharmaceuticals",
      dosage: "250mg capsules",
      pharmacyId: pharmacy2.id,
      imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&h=200&fit=crop"
    });

    await this.createMedicine({
      name: "Cardiomagnil",
      description: "Cardiovascular protection with aspirin and magnesium hydroxide",
      category: "prescription",
      price: "35000",
      stock: 60,
      requiresPrescription: true,
      manufacturer: "Nycomed, Norway",
      dosage: "75mg+15.2mg tablets",
      pharmacyId: pharmacy3.id,
      imageUrl: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop"
    });

    await this.createMedicine({
      name: "Supradyn Active",
      description: "Multivitamin complex with coenzyme Q10 for energy and vitality",
      category: "vitamins",
      price: "89000",
      stock: 25,
      requiresPrescription: false,
      manufacturer: "Bayer Consumer Health",
      dosage: "Film-coated tablets",
      pharmacyId: pharmacy1.id,
      imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop"
    });

    await this.createMedicine({
      name: "Nurofen Express",
      description: "Fast-acting pain relief for headaches, dental pain, and muscle aches",
      category: "otc",
      price: "28000",
      stock: 100,
      requiresPrescription: false,
      manufacturer: "Reckitt Benckiser Healthcare",
      dosage: "200mg capsules",
      pharmacyId: pharmacy2.id,
      imageUrl: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&h=200&fit=crop"
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = {
      ...insertUser,
      id,
      phone: insertUser.phone || null,
      address: insertUser.address || null,
      role: insertUser.role || "client",
      password: hashedPassword,
      isActive: insertUser.isActive ?? true,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getPharmacies(): Promise<PharmacyWithMedicines[]> {
    const pharmacies = Array.from(this.pharmacies.values())
      .filter(p => p.isApproved && p.isActive);
    
    return pharmacies.map(pharmacy => {
      const medicines = Array.from(this.medicines.values())
        .filter(m => m.pharmacyId === pharmacy.id && m.isActive);
      
      const reviews = Array.from(this.reviews.values())
        .filter(r => r.pharmacyId === pharmacy.id);
      
      return {
        ...pharmacy,
        medicines,
        reviewCount: reviews.length
      };
    });
  }

  async getPharmacy(id: string): Promise<PharmacyWithMedicines | undefined> {
    const pharmacy = this.pharmacies.get(id);
    if (!pharmacy) return undefined;

    const medicines = Array.from(this.medicines.values())
      .filter(m => m.pharmacyId === id && m.isActive);
    
    const reviews = Array.from(this.reviews.values())
      .filter(r => r.pharmacyId === id);

    return {
      ...pharmacy,
      medicines,
      reviewCount: reviews.length
    };
  }

  async createPharmacy(insertPharmacy: InsertPharmacy): Promise<Pharmacy> {
    const id = randomUUID();
    const pharmacy: Pharmacy = {
      ...insertPharmacy,
      id,
      description: insertPharmacy.description || null,
      isApproved: true,
      isActive: insertPharmacy.isActive ?? true,
      rating: "4.5",
      deliveryTime: insertPharmacy.deliveryTime || null,
      createdAt: new Date(),
    };
    this.pharmacies.set(id, pharmacy);
    return pharmacy;
  }

  async getPharmaciesByOwner(ownerId: string): Promise<Pharmacy[]> {
    return Array.from(this.pharmacies.values())
      .filter(p => p.ownerId === ownerId);
  }

  async getMedicines(pharmacyId?: string, category?: string, search?: string): Promise<MedicineWithPharmacy[]> {
    let medicines = Array.from(this.medicines.values())
      .filter(m => m.isActive);

    if (pharmacyId) {
      medicines = medicines.filter(m => m.pharmacyId === pharmacyId);
    }

    if (category && category !== 'all') {
      medicines = medicines.filter(m => m.category === category);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      medicines = medicines.filter(m => 
        m.name.toLowerCase().includes(searchLower) ||
        m.description?.toLowerCase().includes(searchLower) ||
        m.manufacturer?.toLowerCase().includes(searchLower)
      );
    }

    return medicines.map(medicine => {
      const pharmacy = this.pharmacies.get(medicine.pharmacyId)!;
      return {
        ...medicine,
        pharmacy
      };
    });
  }

  async getMedicine(id: string): Promise<MedicineWithPharmacy | undefined> {
    const medicine = this.medicines.get(id);
    if (!medicine) return undefined;

    const pharmacy = this.pharmacies.get(medicine.pharmacyId)!;
    return {
      ...medicine,
      pharmacy
    };
  }

  async createMedicine(insertMedicine: InsertMedicine): Promise<Medicine> {
    const id = randomUUID();
    const medicine: Medicine = {
      ...insertMedicine,
      id,
      description: insertMedicine.description || null,
      manufacturer: insertMedicine.manufacturer || null,
      dosage: insertMedicine.dosage || null,
      imageUrl: insertMedicine.imageUrl || null,
      isActive: insertMedicine.isActive ?? true,
      createdAt: new Date(),
    };
    this.medicines.set(id, medicine);
    return medicine;
  }

  async updateMedicineStock(id: string, stock: number): Promise<Medicine | undefined> {
    const medicine = this.medicines.get(id);
    if (!medicine) return undefined;

    const updated = { ...medicine, stock };
    this.medicines.set(id, updated);
    return updated;
  }

  async getOrders(userId?: string): Promise<OrderWithItems[]> {
    let orders = Array.from(this.orders.values());
    
    if (userId) {
      orders = orders.filter(o => o.userId === userId);
    }

    return orders.map(order => {
      const items = Array.from(this.orderItems.values())
        .filter(item => item.orderId === order.id)
        .map(item => {
          const medicine = this.medicines.get(item.medicineId)!;
          return { ...item, medicine };
        });

      const pharmacy = this.pharmacies.get(order.pharmacyId)!;

      return {
        ...order,
        items,
        pharmacy
      };
    });
  }

  async getOrder(id: string): Promise<OrderWithItems | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const items = Array.from(this.orderItems.values())
      .filter(item => item.orderId === id)
      .map(item => {
        const medicine = this.medicines.get(item.medicineId)!;
        return { ...item, medicine };
      });

    const pharmacy = this.pharmacies.get(order.pharmacyId)!;

    return {
      ...order,
      items,
      pharmacy
    };
  }

  async createOrder(insertOrder: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems> {
    const orderId = randomUUID();
    const order: Order = {
      ...insertOrder,
      id: orderId,
      status: "pending",
      paymentStatus: "pending",
      estimatedDelivery: insertOrder.estimatedDelivery || null,
      createdAt: new Date(),
    };
    this.orders.set(orderId, order);

    const orderItemsWithMedicine = items.map(item => {
      const itemId = randomUUID();
      const orderItem: OrderItem = {
        ...item,
        id: itemId,
        orderId
      };
      this.orderItems.set(itemId, orderItem);

      const medicine = this.medicines.get(item.medicineId)!;
      return { ...orderItem, medicine };
    });

    const pharmacy = this.pharmacies.get(order.pharmacyId)!;

    return {
      ...order,
      items: orderItemsWithMedicine,
      pharmacy
    };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updated = { ...order, status };
    this.orders.set(id, updated);
    return updated;
  }

  async getReviews(pharmacyId: string): Promise<Review[]> {
    return Array.from(this.reviews.values())
      .filter(r => r.pharmacyId === pharmacyId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = {
      ...insertReview,
      id,
      orderId: insertReview.orderId || null,
      comment: insertReview.comment || null,
      createdAt: new Date(),
    };
    this.reviews.set(id, review);
    return review;
  }

  async createPayment(orderId: string, method: string, amount: number): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      id,
      orderId,
      method,
      amount: amount.toString(),
      status: "completed", // Mock success
      transactionId: `txn_${randomUUID()}`,
      metadata: { mockPayment: true },
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async createDelivery(orderId: string): Promise<Delivery> {
    const id = randomUUID();
    const delivery: Delivery = {
      id,
      orderId,
      courierName: "Ahmed Nazarov",
      courierPhone: "+998901234567",
      status: "assigned",
      estimatedTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      actualDeliveryTime: null,
      trackingData: { mockDelivery: true },
      createdAt: new Date(),
    };
    this.deliveries.set(id, delivery);
    return delivery;
  }

  async updateDeliveryStatus(orderId: string, status: string): Promise<Delivery | undefined> {
    const delivery = Array.from(this.deliveries.values())
      .find(d => d.orderId === orderId);
    
    if (!delivery) return undefined;

    const updated = { ...delivery, status };
    this.deliveries.set(delivery.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
