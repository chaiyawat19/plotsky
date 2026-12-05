export interface WordAlternative {
  word: string;
  tone: string;
}

export interface CuratedWordEntry {
  id: string;
  category: "emotion" | "verb" | "sensory" | "genre_chinese" | "genre_royal" | "genre_fantasy";
  categoryLabel: string;
  baseWord: string;
  isPro: boolean;
  alternatives: WordAlternative[];
}

export const CURATED_WORD_BANK: CuratedWordEntry[] = [
  {
    id: "w-angry",
    category: "emotion",
    categoryLabel: "อารมณ์",
    baseWord: "โกรธ",
    isPro: false,
    alternatives: [
      { word: "ขุ่นเคือง", tone: "อัดอั้น/สุภาพ" },
      { word: "ฉุนเฉียว", tone: "หงุดหงิดฉับพลัน" },
      { word: "เดือดดาล", tone: "รุนแรง" },
      { word: "คิ้วขมวดมุ่น", tone: "บรรยายสีหน้า" },
      { word: "ปวดใจแกมโมโห", tone: "ดราม่า" },
    ],
  },
  {
    id: "w-smile",
    category: "verb",
    categoryLabel: "กิริยา",
    baseWord: "ยิ้ม",
    isPro: false,
    alternatives: [
      { word: "คลี่ยิ้มบาง", tone: "อ่อนโยน" },
      { word: "ยกยิ้มมุมปาก", tone: "เจ้าเล่ห์/เท่" },
      { word: "ยิ้มละไม", tone: "อบอุ่น" },
      { word: "ฝืนยิ้มขมขื่น", tone: "เศร้า" },
      { word: "แสร้งยิ้ม", tone: "เก็บซ่อนอารมณ์" },
    ],
  },
  {
    id: "w-look",
    category: "verb",
    categoryLabel: "กิริยา",
    baseWord: "มอง",
    isPro: false,
    alternatives: [
      { word: "จับจ้อง", tone: "จริงจัง" },
      { word: "ชำเลือง", tone: "แอบมอง" },
      { word: "ทอดสายตา", tone: "เหม่อ/ละมุน" },
      { word: "เพ่งพิศ", tone: "พิจารณา" },
      { word: "สบประสาน", tone: "โรแมนติก" },
    ],
  },
  {
    id: "w-say",
    category: "verb",
    categoryLabel: "กิริยา",
    baseWord: "พูด",
    isPro: false,
    alternatives: [
      { word: "เอ่ยเสียงแผ่ว", tone: "อ่อนลง" },
      { word: "พึมพำ", tone: "พูดกับตัวเอง" },
      { word: "สวนกลับทันควัน", tone: "คู่กัด" },
      { word: "เปรยขึ้น", tone: "เกริ่นเบาๆ" },
      { word: "กระซิบชิดใบหู", tone: "ใกล้ชิด" },
    ],
  },
  {
    id: "w-light",
    category: "sensory",
    categoryLabel: "บรรยากาศ",
    baseWord: "แสงแดด",
    isPro: false,
    alternatives: [
      { word: "แสงสีทองอาบไล้", tone: "ยามเย็น" },
      { word: "ลำแสงสาดลอด", tone: "มีมิติ" },
      { word: "แสงสลัวราง", tone: "หม่น/ลึกลับ" },
      { word: "ประกายพร่างพราว", tone: "สดใส" },
    ],
  },
  {
    id: "w-cn-time",
    category: "genre_chinese",
    categoryLabel: "จีนโบราณ",
    baseWord: "หน่วยเวลาจีนโบราณ",
    isPro: true,
    alternatives: [
      { word: "1 เค่อ (15 นาที)", tone: "เวลาสั้น" },
      { word: "1 ก้านธูป (~15–30 นาที)", tone: "เปรียบเทียบ" },
      { word: "1 ชั่วยาม (2 ชั่วโมง)", tone: "ช่วงเวลา" },
      { word: "ยามจื่อ (23:00–01:00)", tone: "เที่ยงคืน" },
      { word: "ยามเหม่า (05:00–07:00)", tone: "รุ่งสาง" },
    ],
  },
  {
    id: "w-royal",
    category: "genre_royal",
    categoryLabel: "ราชาศัพท์",
    baseWord: "คำกิริยาราชาศัพท์พื้นฐาน",
    isPro: true,
    alternatives: [
      { word: "ทอดพระเนตร (มอง)", tone: "กษัตริย์/เจ้านาย" },
      { word: "ตรัส (พูด)", tone: "กษัตริย์/เจ้านาย" },
      { word: "ทรงพระสรวล (หัวเราะ)", tone: "กษัตริย์/เจ้านาย" },
      { word: "กราบทูล (พูดกับเจ้า)", tone: "ผู้น้อยทูล" },
    ],
  },
];
