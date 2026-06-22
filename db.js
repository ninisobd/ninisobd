/* =========================================================
   NINI SO — Shared Data Layer (localStorage-backed)
   Keys: nini_products, nini_orders, nini_customers, nini_settings
========================================================= */
const DB_KEYS = {
  products: 'nini_products',
  orders: 'nini_orders',
  customers: 'nini_customers',
  settings: 'nini_settings',
};

const DEFAULT_CATEGORIES = [
  {id:'keychain', name:'কিচেইন', ic:'🐱'},
  {id:'stationery', name:'স্টেশনারি', ic:'✏️'},
  {id:'gadget', name:'গ্যাজেট', ic:'🌀'},
  {id:'organizer', name:'অর্গানাইজার', ic:'🗄️'},
  {id:'toy', name:'টয় সেট', ic:'🧱'},
  {id:'beauty', name:'বিউটি', ic:'💧'},
];

const SEED_PRODUCTS = [
  {id:'p1', name:'কিউট কিটি কিচেইন (Buy 5 Get 1 Free)', cat:'keychain', emoji:'🐱', costPrice:60, price:120, oldPrice:150, stock:48, sku:'NS-KC-001', tag:'hot', tagLabel:'৫+১ ফ্রি', desc:'নরম, কিউট কিটি ডিজাইনের কিচেইন — ব্যাগ, পার্স বা চাবির রিং এ লাগানোর জন্য পারফেক্ট। ৫টা কিনলে ১টা একদম ফ্রি! একাধিক রঙে এভেইলেবল।', active:true},
  {id:'p2', name:'মিনি কিউট ক্যাট হ্যান্ড ফ্যান (রিচার্জেবল)', cat:'gadget', emoji:'🌀', costPrice:260, price:450, oldPrice:550, stock:22, sku:'NS-GD-002', tag:'hot', tagLabel:'বেস্ট সেলার', desc:'গরমে স্বস্তি দিতে রিচার্জেবল মিনি ফ্যান, কিউট ক্যাট ডিজাইনে। হালকা, পোর্টেবল, ব্যাগে নিয়ে ঘোরার জন্য একদম উপযুক্ত।', active:true},
  {id:'p3', name:'ট্রান্সপারেন্ট অ্যানিমাল প্রিন্ট পেন্সিল কেস', cat:'stationery', emoji:'✏️', costPrice:110, price:220, oldPrice:null, stock:35, sku:'NS-ST-003', tag:'new', tagLabel:'নতুন', desc:'স্বচ্ছ পেন্সিল কেস কিউট অ্যানিমাল প্রিন্টে — পেন, পেন্সিল, ইরেজার সব গুছিয়ে রাখার জন্য পারফেক্ট। স্কুল-কলেজ স্টুডেন্টদের ফেভারিট।', active:true},
  {id:'p4', name:'মিনি ক্যারেক্টার ব্রিক বিল্ডিং সেট', cat:'toy', emoji:'🧱', costPrice:190, price:350, oldPrice:420, stock:18, sku:'NS-TY-004', tag:null, tagLabel:null, desc:'মজার মিনি ক্যারেক্টার ব্রিক সেট — নিজে বানাও পছন্দের ডিজাইন। সবার জন্য রিল্যাক্সিং আর ক্রিয়েটিভ একটিভিটি।', active:true},
  {id:'p5', name:'ডেস্ক অর্গানাইজার বক্স উইথ ক্লক', cat:'organizer', emoji:'🗄️', costPrice:310, price:580, oldPrice:680, stock:14, sku:'NS-OR-005', tag:'hot', tagLabel:'ট্রেন্ডিং', desc:'মাল্টি-কালার ডেস্ক অর্গানাইজার, সাথে বিল্ট-ইন ক্লক — মেকআপ ব্রাশ, স্টেশনারি বা ছোটখাটো সবকিছু সাজিয়ে রাখো এক জায়গায়।', active:true},
  {id:'p6', name:'রেট্রো ক্যাসেট ডিজাইন কিচেইন', cat:'keychain', emoji:'📼', costPrice:65, price:140, oldPrice:null, stock:40, sku:'NS-KC-006', tag:'new', tagLabel:'নস্টালজিয়া', desc:'৯০ দশকের রেট্রো ক্যাসেট লুকে কিউট কিচেইন — নস্টালজিক ভাইব চাইলে এটা মিস করা যাবে না। একাধিক প্যাস্টেল কালারে পাওয়া যাবে।', active:true},
  {id:'p7', name:'ফেসিয়াল মিস্ট স্প্রে (পোর্টেবল)', cat:'beauty', emoji:'💧', costPrice:190, price:380, oldPrice:null, stock:26, sku:'NS-BT-007', tag:null, tagLabel:null, desc:'গরমে ত্বক রিফ্রেশ রাখতে পোর্টেবল ন্যানো মিস্ট স্প্রে। ব্যাগে নিয়ে ঘোরার মতো ছোট সাইজ, USB রিচার্জেবল।', active:true},
  {id:'p8', name:'প্যাস্টেল ফোন গ্রিপ স্ট্র্যাপ', cat:'gadget', emoji:'📱', costPrice:80, price:160, oldPrice:200, stock:30, sku:'NS-GD-008', tag:null, tagLabel:null, desc:'কিউট প্যাস্টেল কালারের ফোন স্ট্র্যাপ — ফোন হাত থেকে পড়া রোধ করে আর লুকটাও বানায় আরও কিউট।', active:true},
  {id:'p9', name:'কিটি ডিজাইন মেকআপ ব্রাশ হোল্ডার', cat:'organizer', emoji:'🖌️', costPrice:160, price:310, oldPrice:null, stock:20, sku:'NS-OR-009', tag:'new', tagLabel:'নতুন', desc:'কিটি প্রিন্ট মেকআপ/স্টেশনারি হোল্ডার — ড্রেসিং টেবিল বা স্টাডি টেবিলকে দেয় এক্সট্রা কিউট টাচ।', active:true},
  {id:'p10', name:'মিনি স্কুল ব্যাগ চার্ম সেট', cat:'keychain', emoji:'🎒', costPrice:45, price:99, oldPrice:130, stock:50, sku:'NS-KC-010', tag:null, tagLabel:null, desc:'কিউট চার্ম সেট স্কুল ব্যাগ বা টোট ব্যাগ সাজানোর জন্য। সেট অনুযায়ী একাধিক ডিজাইনে পাওয়া যায়।', active:true},
  {id:'p11', name:'অ্যানিমাল শেপ ইরেজার সেট (৬পিস)', cat:'stationery', emoji:'🧽', costPrice:40, price:90, oldPrice:null, stock:60, sku:'NS-ST-011', tag:null, tagLabel:null, desc:'কিউট অ্যানিমাল শেপের ইরেজার সেট — কালেক্ট করার মতো, আর দৈনন্দিন ব্যবহারেও কাজে লাগে।', active:true},
  {id:'p12', name:'গ্লিটার জেল পেন সেট (১০ কালার)', cat:'stationery', emoji:'🖊️', costPrice:120, price:250, oldPrice:300, stock:33, sku:'NS-ST-012', tag:'hot', tagLabel:'পপুলার', desc:'১০টি ভিন্ন গ্লিটার কালারের জেল পেন সেট — নোট নেওয়া, ডায়েরি লেখা বা ডুডলিং এর জন্য পারফেক্ট কম্বো।', active:true},
];

const DEFAULT_SETTINGS = {
  adminPasswordHash: null, // set on first run via hash('nini1234')
  storeName: 'NINI SO',
  tagline: 'Little Things That Make You Smile',
  phone: '+880 1825-874170',
  email: 'ninisobd@gmail.com',
  address: '1 Link Road, Dhaka, Bangladesh, 1217',
  facebook: 'https://www.facebook.com/ninisobd',
  instagram: 'https://www.instagram.com/ninisobd',
  dhakaDeliveryFee: 80,
  outsideDeliveryFee: 130,
  steadfast: {
    apiKey: '',
    secretKey: '',
    connected: false,
  },
};

/* ---------- simple hash (not cryptographically strong, but fine for a local admin gate) ---------- */
function simpleHash(str){
  let h = 0;
  for(let i=0;i<str.length;i++){
    h = (Math.imul(31,h) + str.charCodeAt(i)) | 0;
  }
  return 'h' + h.toString(36) + str.length;
}

/* ---------- init / migration ---------- */
function dbInit(){
  if(!localStorage.getItem(DB_KEYS.products)){
    localStorage.setItem(DB_KEYS.products, JSON.stringify(SEED_PRODUCTS));
  }
  if(!localStorage.getItem(DB_KEYS.orders)){
    localStorage.setItem(DB_KEYS.orders, JSON.stringify([]));
  }
  if(!localStorage.getItem(DB_KEYS.customers)){
    localStorage.setItem(DB_KEYS.customers, JSON.stringify([]));
  }
  if(!localStorage.getItem(DB_KEYS.settings)){
    const s = {...DEFAULT_SETTINGS, adminPasswordHash: simpleHash('nini1234')};
    localStorage.setItem(DB_KEYS.settings, JSON.stringify(s));
  }
}

/* ---------- generic get/set ---------- */
function dbGet(key){
  try{ return JSON.parse(localStorage.getItem(key)) || null; }
  catch(e){ return null; }
}
function dbSet(key, val){
  localStorage.setItem(key, JSON.stringify(val));
}

/* ---------- products ---------- */
function getProducts(){ return dbGet(DB_KEYS.products) || []; }
function saveProducts(list){ dbSet(DB_KEYS.products, list); }
function getProduct(id){ return getProducts().find(p=>p.id===id); }
function upsertProduct(prod){
  const list = getProducts();
  const idx = list.findIndex(p=>p.id===prod.id);
  if(idx>=0) list[idx] = prod; else list.push(prod);
  saveProducts(list);
}
function deleteProduct(id){
  saveProducts(getProducts().filter(p=>p.id!==id));
}
function decrementStock(id, qty){
  const list = getProducts();
  const p = list.find(x=>x.id===id);
  if(p){ p.stock = Math.max(0, (p.stock||0) - qty); }
  saveProducts(list);
}

/* ---------- orders ---------- */
function getOrders(){ return dbGet(DB_KEYS.orders) || []; }
function saveOrders(list){ dbSet(DB_KEYS.orders, list); }
function addOrder(order){
  const list = getOrders();
  list.unshift(order);
  saveOrders(list);
}
function updateOrderStatus(orderId, status){
  const list = getOrders();
  const o = list.find(x=>x.id===orderId);
  if(o) o.status = status;
  saveOrders(list);
}
function updateOrderCourier(orderId, courierInfo){
  const list = getOrders();
  const o = list.find(x=>x.id===orderId);
  if(o) o.courier = courierInfo;
  saveOrders(list);
}

/* ---------- customers ---------- */
function getCustomers(){ return dbGet(DB_KEYS.customers) || []; }
function saveCustomers(list){ dbSet(DB_KEYS.customers, list); }
function upsertCustomerFromOrder(order){
  const list = getCustomers();
  let c = list.find(x=>x.phone===order.customer.phone);
  if(c){
    c.totalOrders = (c.totalOrders||0) + 1;
    c.totalSpent = (c.totalSpent||0) + order.total;
    c.lastOrderDate = order.createdAt;
    c.address = order.customer.address;
    c.name = order.customer.name;
  } else {
    c = {
      id: 'C' + Date.now().toString(36).toUpperCase(),
      name: order.customer.name,
      phone: order.customer.phone,
      address: order.customer.address,
      firstOrderDate: order.createdAt,
      lastOrderDate: order.createdAt,
      totalOrders: 1,
      totalSpent: order.total,
    };
    list.push(c);
  }
  saveCustomers(list);
}

/* ---------- settings ---------- */
function getSettings(){ return dbGet(DB_KEYS.settings) || DEFAULT_SETTINGS; }
function saveSettings(s){ dbSet(DB_KEYS.settings, s); }

/* ---------- order id generator ---------- */
function generateOrderId(){
  const orders = getOrders();
  const num = (orders.length + 1).toString().padStart(4,'0');
  const d = new Date();
  const ymd = d.getFullYear().toString().slice(2) + (d.getMonth()+1).toString().padStart(2,'0') + d.getDate().toString().padStart(2,'0');
  return `NS${ymd}-${num}`;
}

dbInit();
