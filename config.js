// ค่าตั้งของชุดนี้ (ไม่บังคับ) — ชุดอื่น/ของคนอื่น แก้ไฟล์นี้ไฟล์เดียว ไม่ต้องแตะ index.html
// api: URL ของ Worker · googleClientId: OAuth Client ID (ต้องเพิ่ม origin ของเว็บใน Google Cloud)
// apiAllow: Worker อื่นที่ใช้เว็บนี้ร่วมกัน — ล็อกอินแล้วถ้า Worker หลักไม่รับอีเมลนั้น เว็บจะลองตัวในรายการนี้เอง
window.LILY_CONFIG = {
  // api: "https://lily.jsuparkit.workers.dev",
  // googleClientId: "…apps.googleusercontent.com",
  apiAllow: ["https://lily.prapelle-me.workers.dev"], // ข้าวโอ๊ต
};
