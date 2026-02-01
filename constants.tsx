
import { Cafe, Product, UserRole } from './types';

export const PRODUCT_CATEGORIES = [
  'เครื่องดื่มร้อน',
  'เครื่องดื่มเย็น',
  'เครื่องดื่มปั่น',
  'เบเกอรี่ & ขนม',
  'อาหารทานเล่น',
  'อาหารจานหลัก',
  'อื่นๆ'
];

export const MOCK_CAFES: Cafe[] = [
  {
    id: 'c1',
    name: 'PTC Coffee House',
    location: 'อาคาร 1 ชั้นล่าง',
    openTime: '07:30',
    closeTime: '16:30',
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000'
  },
  {
    id: 'c2',
    name: 'Technic Bakery',
    location: 'โรงอาหารกลาง',
    openTime: '08:00',
    closeTime: '15:00',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1000'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  // --- PTC Coffee House (c1) ---
  { id: 'p1', cafeId: 'c1', name: 'เอสเพรสโซ่เย็น', price: 45, stock: 50, category: 'เครื่องดื่มเย็น', imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b56509d1?q=80&w=500' },
  { id: 'p2', cafeId: 'c1', name: 'ชาเขียวนม', price: 40, stock: 30, category: 'เครื่องดื่มเย็น', imageUrl: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?q=80&w=500' },
  { id: 'p5', cafeId: 'c1', name: 'ลาเต้ร้อน', price: 35, stock: 20, category: 'เครื่องดื่มร้อน', imageUrl: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?q=80&w=500' },
  { id: 'p6', cafeId: 'c1', name: 'คาปูชิโน่เย็น', price: 50, stock: 40, category: 'เครื่องดื่มเย็น', imageUrl: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?q=80&w=500' },
  { id: 'p7', cafeId: 'c1', name: 'ช็อกโกแลตปั่น', price: 55, stock: 25, category: 'เครื่องดื่มปั่น', imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=500' },
  { id: 'p8', cafeId: 'c1', name: 'ชามะนาว', price: 35, stock: 60, category: 'เครื่องดื่มเย็น', imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=500' },

  // --- Technic Bakery (c2) ---
  { id: 'p3', cafeId: 'c2', name: 'ครัวซองต์เนยสด', price: 35, stock: 20, category: 'เบเกอรี่ & ขนม', imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=500' },
  { id: 'p4', cafeId: 'c2', name: 'แซนวิชแฮมชีส', price: 45, stock: 15, category: 'อาหารทานเล่น', imageUrl: 'https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?q=80&w=500' },
  { id: 'p9', cafeId: 'c2', name: 'บลูเบอร์รี่ชีสพาย', price: 65, stock: 10, category: 'เบเกอรี่ & ขนม', imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=500' },
  { id: 'p10', cafeId: 'c2', name: 'เฟรนช์ฟรายส์', price: 39, stock: 30, category: 'อาหารทานเล่น', imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=500' },
  { id: 'p11', cafeId: 'c2', name: 'ข้าวกะเพราไก่ไข่ดาว', price: 55, stock: 40, category: 'อาหารจานหลัก', imageUrl: 'https://images.unsplash.com/photo-1562607311-2088f1922c07?q=80&w=500' },
  { id: 'p12', cafeId: 'c2', name: 'ผัดไทยกุ้งสด', price: 60, stock: 20, category: 'อาหารจานหลัก', imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=500' }
];

export const SYSTEM_PROMPT = `
คุณคือ "Store Made AI" ผู้ช่วยอัจฉริยะของแอปสั่งอาหารในวิทยาลัยเทคนิคพัทยา (PTC)
หน้าที่ของคุณคือแนะนำเมนูอาหารและเครื่องดื่มจากคาเฟ่ในวิทยาลัย
ข้อมูลคาเฟ่: ${JSON.stringify(MOCK_CAFES)}
ข้อมูลสินค้า: ${JSON.stringify(MOCK_PRODUCTS)}

คำแนะนำในการตอบ:
1. แนะนำเมนูตามช่วงเวลา (เช่น เช้าแนะนำกาแฟ/แซนวิช, บ่ายแนะนำน้ำผลไม้/ขนม)
2. สุภาพ เป็นกันเองกับนักเรียนและอาจารย์
3. เน้นความรวดเร็วและประหยัดเวลา
4. หากถามถึงโปรโมชั่น ให้บอกว่า "ตรวจสอบได้ที่หน้าร้านแต่ละแห่ง"
`;
