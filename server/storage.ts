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
import { MedicinesDataLoader } from "./medicinesDataLoader";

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

    // Create real Uzbekistan pharmacies with authentic details
    const pharmacy1 = await this.createPharmacy({
      name: "Apteka OZKIMYOFARM",
      description: "Leading state pharmacy chain in Uzbekistan, part of O'ZKIMYOFARM with certified pharmacists and authentic medicines.",
      address: "Navoi Street 12, Yunusabad District, Tashkent 100084",
      phone: "+998711503040", 
      email: "info@ozkimyofarm.uz",
      licenseNumber: "UZ-PHARM-001-2024",
      deliveryTime: "20-45 min",
      coordinates: { lat: 41.364469, lng: 69.290154 },
      workingHours: { open: "08:00", close: "22:00", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
      ownerId: pharmacyAdmin.id
    });

    const pharmacy2 = await this.createPharmacy({
      name: "Dorixona Neo Pharm",
      description: "Modern pharmacy network with European standards, serving Tashkent with 24/7 emergency service.",
      address: "Mustaqillik Avenue 98, Shaykhantaur District, Tashkent 100015",
      phone: "+998712370505",
      email: "contact@neopharm.uz", 
      licenseNumber: "UZ-PHARM-002-2024",
      deliveryTime: "15-30 min",
      coordinates: { lat: 41.311158, lng: 69.279737 },
      workingHours: { open: "24/7", close: "24/7", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
      ownerId: pharmacyAdmin.id
    });

    const pharmacy3 = await this.createPharmacy({
      name: "Shifo Dorixonasi",
      description: "Traditional pharmacy specializing in herbal and traditional medicines alongside modern pharmaceuticals.",
      address: "Bobur Street 45, Mirobod District, Tashkent 100031",
      phone: "+998711450606",
      email: "info@shifo-dorixona.uz",
      licenseNumber: "UZ-PHARM-003-2024", 
      deliveryTime: "30-60 min",
      coordinates: { lat: 41.285123, lng: 69.203568 },
      workingHours: { open: "09:00", close: "21:00", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
      ownerId: pharmacyAdmin.id
    });

    const pharmacy4 = await this.createPharmacy({
      name: "Radiks Pharma Distribution",
      description: "Authorized distributor of certified medicines from OOO Radiks with quality assurance and competitive pricing.",
      address: "Chilanzar 9-block, Building 2A, Tashkent 100115",
      phone: "+998712560707",
      email: "distribution@radiks.uz",
      licenseNumber: "UZ-PHARM-004-2024",
      deliveryTime: "45-90 min", 
      coordinates: { lat: 41.275845, lng: 69.203568 },
      workingHours: { open: "08:30", close: "20:00", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
      ownerId: pharmacyAdmin.id
    });

    const pharmacy5 = await this.createPharmacy({
      name: "Medline Express Apteka",
      description: "Fast delivery pharmacy specializing in urgent medical needs with drone delivery service in central Tashkent.",
      address: "Amir Temur Avenue 107B, Yunusabad District, Tashkent 100070",
      phone: "+998712890808",
      email: "express@medlineuz.com",
      licenseNumber: "UZ-PHARM-005-2024",
      deliveryTime: "10-25 min",
      coordinates: { lat: 41.326373, lng: 69.228845 }, 
      workingHours: { open: "24/7", close: "24/7", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
      ownerId: pharmacyAdmin.id
    });

    // Load real medicines from Uzbekistan registry
    const pharmacyIds = [pharmacy1.id, pharmacy2.id, pharmacy3.id, pharmacy4.id, pharmacy5.id];
    try {
      const realMedicines = await MedicinesDataLoader.getAllMedicines(pharmacyIds, 15000);
      
      console.log(`Loading ALL ${realMedicines.length} medicines from complete Uzbekistan registry with UZS pricing...`);
      
      for (const medicine of realMedicines) {
        await this.createMedicine(medicine);
      }
      
      console.log('Successfully loaded real medicines data');
    } catch (error) {
      console.error('Failed to load real medicines data, falling back to sample data:', error);
      
      // Fallback sample medicines
      await this.createMedicine({
        name: "Метформин таблетки покрытые оболочкой 500 мг №30",
        description: "Antidiabetic medication for type 2 diabetes management - OOO Radiks",
        category: "prescription", 
        price: "45000",
        stock: 85,
        requiresPrescription: true,
        manufacturer: "ООО \"Radiks\"",
        dosage: "500 мг №30",
        pharmacyId: pharmacy4.id,
        regNumber: "49594198",
        blankNumber: "2443676",
        country: "Узбекистон",
        customer: "OOO \"Radiks\"",
        series: "010620",
        certDate: "01.08.2020",
        certOrg: "ДВТБТТЭСДМ",
        year: "2020",
        imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&h=200&fit=crop"
      });
    }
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
      pharmacyId: insertUser.pharmacyId || null,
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
      coordinates: insertPharmacy.coordinates || null,
      workingHours: insertPharmacy.workingHours || null,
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
      stock: insertMedicine.stock ?? 0,
      requiresPrescription: insertMedicine.requiresPrescription ?? false,
      regNumber: insertMedicine.regNumber || null,
      blankNumber: insertMedicine.blankNumber || null,
      country: insertMedicine.country || null,
      customer: insertMedicine.customer || null,
      series: insertMedicine.series || null,
      certDate: insertMedicine.certDate || null,
      certOrg: insertMedicine.certOrg || null,
      year: insertMedicine.year || null,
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
