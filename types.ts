
export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER'
}

export type ViewMode = 'admin' | 'customer';

export interface User {
  id: string;
  firstName: string; 
  email?: string;    // เพิ่มสำหรับระบบ Login
  password?: string; // เพิ่มสำหรับระบบ Login
  phone: string;     
  role: UserRole;
  points?: number;   // เพิ่มสำหรับระบบสะสมแต้ม
  managedCafeId?: string;
}

export interface Cafe {
  id: string;
  name: string;
  location: string;
  openTime: string;
  closeTime: string;
  imageUrl: string;
}

export enum OrderStatus {
  PENDING = 'รอดำเนินการ',
  PREPARING = 'กำลังเตรียม',
  READY = 'พร้อมรับ',
  COMPLETED = 'เสร็จสิ้น',
  CANCELLED = 'ยกเลิก'
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  cafeId?: string;
  cafeName: string;
  pickupDate: string;
  pickupTime: string;
  status: OrderStatus;
  items: OrderItem[];
  totalPrice: number;
  createdAt: string;
  note?: string;
  adminName?: string;
}

export interface Product {
  id: string;
  cafeId: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
}
