/* =========================================================
   NINI SO Admin Panel Logic
========================================================= */
function money(n){ return '৳' + Number(n||0).toLocaleString('en-US'); }
function showToast(msg, isError){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.toggle('error', !!isError);
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), 2200);
}
function fmtDate(iso){
  const d = new Date(iso);
  return d.toLocaleDateString('bn-BD', {day:'numeric', month:'short', year:'numeric'}) + ' ' + d.toLocaleTimeString('bn-BD', {hour:'2-digit', minute:'2-digit'});
}
function categoryName(catId){
  const c = DEFAULT_CATEGORIES.find(c=>c.id===catId);
  return c ? c.name : catId;
}

/* =========================================================
   LOGIN
========================================================= */
const SESSION_KEY = 'nini_admin_session';
function isLoggedIn(){ return sessionStorage.getItem(SESSION_KEY) === '1'; }
function doLogin(){
  const pw = document.getElementById('loginPassword').value;
  const s = getSettings();
  if(simpleHash(pw) === s.adminPasswordHash){
    sessionStorage.setItem(SESSION_KEY, '1');
    showAdminShell();
  } else {
    document.getElementById('loginErr').textContent = 'পাসওয়ার্ড সঠিক নয়, আবার চেষ্টা করো';
  }
}
document.getElementById('loginBtn').addEventListener('click', doLogin);
document.getElementById('loginPassword').addEventListener('keydown', (e)=>{ if(e.key==='Enter') doLogin(); });
document.getElementById('logoutBtn').addEventListener('click', ()=>{
  sessionStorage.removeItem(SESSION_KEY);
  document.getElementById('adminShell').style.display='none';
  document.getElementById('loginScreen').style.display='flex';
  document.getElementById('loginPassword').value='';
});

function showAdminShell(){
  document.getElementById('loginScreen').style.display='none';
  document.getElementById('adminShell').style.display='flex';
  document.getElementById('sbStoreName').textContent = getSettings().storeName;
  renderAll();
}

/* =========================================================
   NAVIGATION (tabs)
========================================================= */
const TAB_RENDERERS = {
  dashboard: renderDashboard,
  orders: renderOrdersTab,
  pos: renderPosTab,
  products: renderProductsTab,
  customers: renderCustomersTab,
  courier: renderCourierTab,
  settings: renderSettingsTab,
};
function goToTab(tab){
  document.querySelectorAll('.admin-nav button').forEach(b=>b.classList.toggle('active', b.dataset.tab===tab));
  document.querySelectorAll('.tab-content').forEach(t=>t.classList.toggle('active', t.id===('tab-'+tab)));
  if(TAB_RENDERERS[tab]) TAB_RENDERERS[tab]();
  document.getElementById('adminSidebar').classList.remove('show');
  document.getElementById('sidebarOverlay').classList.remove('show');
  window.scrollTo(0,0);
}
document.querySelectorAll('.admin-nav button').forEach(btn=>{
  btn.addEventListener('click', ()=>goToTab(btn.dataset.tab));
});
document.querySelectorAll('[data-goto]').forEach(btn=>{
  btn.addEventListener('click', ()=>goToTab(btn.dataset.goto));
});
document.getElementById('adminHamBtn').addEventListener('click', ()=>{
  document.getElementById('adminSidebar').classList.add('show');
  document.getElementById('sidebarOverlay').classList.add('show');
});
document.getElementById('sidebarOverlay').addEventListener('click', ()=>{
  document.getElementById('adminSidebar').classList.remove('show');
  document.getElementById('sidebarOverlay').classList.remove('show');
});

function renderAll(){ renderDashboard(); }

/* =========================================================
   DASHBOARD
========================================================= */
function renderDashboard(){
  const orders = getOrders();
  const products = getProducts();
  const customers = getCustomers();
  const today = new Date(); today.setHours(0,0,0,0);
  const last7 = new Date(today); last7.setDate(last7.getDate()-6);

  const todayOrders = orders.filter(o=> new Date(o.createdAt) >= today);
  const todayRevenue = todayOrders.reduce((s,o)=>s+o.total,0);
  const totalRevenue = orders.reduce((s,o)=>s+o.total,0);
  const pendingCount = orders.filter(o=>o.status==='pending').length;
  const lowStockCount = products.filter(p=>p.active!==false && p.stock>0 && p.stock<=5).length;
  const outStockCount = products.filter(p=>p.active!==false && p.stock<=0).length;

  const kpis = [
    {ic:'💰', val: money(todayRevenue), lbl:'আজকের বিক্রি', delta:`${todayOrders.length} অর্ডার আজ`, cls:'up'},
    {ic:'📦', val: orders.length, lbl:'সর্বমোট অর্ডার', delta:`${pendingCount} পেন্ডিং`, cls: pendingCount>0?'down':'up'},
    {ic:'👥', val: customers.length, lbl:'মোট কাস্টমার', delta:`${money(totalRevenue)} মোট আয়`, cls:'up'},
    {ic:'⚠️', val: lowStockCount+outStockCount, lbl:'স্টক সতর্কতা', delta:`${outStockCount} স্টক শেষ`, cls: (lowStockCount+outStockCount)>0?'down':'up'},
  ];
  document.getElementById('kpiGrid').innerHTML = kpis.map(k=>`
    <div class="kpi-card">
      <div class="ic">${k.ic}</div>
      <div class="val">${k.val}</div>
      <div class="lbl">${k.lbl}</div>
      <span class="delta ${k.cls}">${k.delta}</span>
    </div>`).join('');

  // 7-day sales chart
  const days = [];
  for(let i=6;i>=0;i--){
    const d = new Date(today); d.setDate(d.getDate()-i);
    const dayOrders = orders.filter(o=>{
      const od = new Date(o.createdAt); od.setHours(0,0,0,0);
      return od.getTime() === d.getTime();
    });
    days.push({label: d.toLocaleDateString('bn-BD',{weekday:'short'}), total: dayOrders.reduce((s,o)=>s+o.total,0)});
  }
  const maxVal = Math.max(...days.map(d=>d.total), 1);
  document.getElementById('salesChart').innerHTML = days.map(d=>{
    const h = Math.max(6, Math.round((d.total/maxVal)*150));
    return `
      <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px;">
        <div style="font-size:11px; color:#a98; font-weight:600;">${d.total>0?money(d.total):''}</div>
        <div style="width:100%; max-width:38px; height:${h}px; background:linear-gradient(180deg,var(--pink),var(--pink-deep)); border-radius:8px 8px 4px 4px;"></div>
        <div style="font-size:11.5px; color:#5a3a4a; font-weight:600;">${d.label}</div>
      </div>`;
  }).join('');

  // top products
  const salesMap = {};
  orders.forEach(o=>o.items.forEach(it=>{
    if(!salesMap[it.productId]) salesMap[it.productId] = {name:it.name, qty:0, revenue:0};
    salesMap[it.productId].qty += it.qty;
    salesMap[it.productId].revenue += it.lineTotal;
  }));
  const top = Object.values(salesMap).sort((a,b)=>b.qty-a.qty).slice(0,5);
  const topBody = document.querySelector('#topProductsTable tbody');
  topBody.innerHTML = top.length ? top.map(t=>`<tr><td>${t.name}</td><td>${t.qty}</td><td>${money(t.revenue)}</td></tr>`).join('')
    : `<tr><td colspan="3" style="text-align:center; color:#a98; padding:24px;">এখনো কোনো বিক্রি হয়নি</td></tr>`;

  // recent orders
  const recent = orders.slice(0,6);
  const recentBody = document.querySelector('#recentOrdersTable tbody');
  recentBody.innerHTML = recent.length ? recent.map(o=>`
    <tr><td>${o.id}</td><td>${o.customer.name}</td><td>${money(o.total)}</td><td><span class="pill ${o.status}">${statusLabel(o.status)}</span></td><td>${fmtDate(o.createdAt)}</td></tr>`).join('')
    : `<tr><td colspan="5" style="text-align:center; color:#a98; padding:24px;">এখনো কোনো অর্ডার নেই</td></tr>`;
}

function statusLabel(s){
  return {pending:'পেন্ডিং', confirmed:'কনফার্মড', shipped:'শিপড', delivered:'ডেলিভারড', cancelled:'বাতিল'}[s] || s;
}

/* =========================================================
   ORDERS TAB
========================================================= */
let orderStatusFilter = 'all';
let orderSearchTerm = '';

function renderOrdersTab(){
  const statuses = [{id:'all',label:'সব'},{id:'pending',label:'পেন্ডিং'},{id:'confirmed',label:'কনফার্মড'},{id:'shipped',label:'শিপড'},{id:'delivered',label:'ডেলিভারড'},{id:'cancelled',label:'বাতিল'}];
  document.getElementById('orderStatusFilters').innerHTML = statuses.map(s=>`<button class="filter-pill ${s.id===orderStatusFilter?'active':''}" data-status="${s.id}">${s.label}</button>`).join('');
  document.querySelectorAll('#orderStatusFilters .filter-pill').forEach(b=>b.addEventListener('click', ()=>{ orderStatusFilter=b.dataset.status; renderOrdersTable(); renderOrdersTab(); }));
  renderOrdersTable();
}
function renderOrdersTable(){
  let orders = getOrders();
  if(orderStatusFilter!=='all') orders = orders.filter(o=>o.status===orderStatusFilter);
  if(orderSearchTerm){
    const q = orderSearchTerm.toLowerCase();
    orders = orders.filter(o=> o.id.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q));
  }
  const body = document.querySelector('#ordersTable tbody');
  if(orders.length===0){
    body.innerHTML = `<tr><td colspan="10"><div class="empty-state"><div class="ic">📦</div>কোনো অর্ডার পাওয়া যায়নি</div></td></tr>`;
    return;
  }
  body.innerHTML = orders.map(o=>`
    <tr>
      <td><a href="#" data-detail="${o.id}" style="font-weight:700; color:var(--pink-deep);">${o.id}</a>${o.source==='pos'?'<br><span style="font-size:10.5px; color:#a98;">🧾 POS</span>':''}</td>
      <td>${o.customer.name}</td>
      <td>${o.customer.phone}</td>
      <td>${o.items.length} আইটেম</td>
      <td>${money(o.total)}</td>
      <td>${o.paymentMethod==='cod'?'COD':'বিকাশ/নগদ'}</td>
      <td>
        <select class="status-select" data-statusfor="${o.id}">
          ${['pending','confirmed','shipped','delivered','cancelled'].map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${statusLabel(s)}</option>`).join('')}
        </select>
      </td>
      <td>${o.courier ? `<span style="font-size:12px;">📍 ${o.courier.consignmentId||'যুক্ত'}</span>` : `<button class="btn btn-sm btn-outline" data-sendcourier="${o.id}">কুরিয়ারে পাঠাও</button>`}</td>
      <td style="font-size:12px; color:#a98;">${fmtDate(o.createdAt)}</td>
      <td><div class="tbl-actions"><button data-detail2="${o.id}" title="বিস্তারিত">👁️</button></div></td>
    </tr>`).join('');

  body.querySelectorAll('[data-detail], [data-detail2]').forEach(el=>{
    el.addEventListener('click', (e)=>{ e.preventDefault(); openOrderDetail(el.dataset.detail || el.dataset.detail2); });
  });
  body.querySelectorAll('[data-statusfor]').forEach(sel=>{
    sel.addEventListener('change', ()=>{
      updateOrderStatus(sel.dataset.statusfor, sel.value);
      showToast('অর্ডার স্ট্যাটাস আপডেট হয়েছে ✅');
      renderOrdersTable();
    });
  });
  body.querySelectorAll('[data-sendcourier]').forEach(btn=>{
    btn.addEventListener('click', ()=>openSendToCourier(btn.dataset.sendcourier));
  });
}
document.getElementById('orderSearchInput').addEventListener('input', (e)=>{ orderSearchTerm = e.target.value.trim(); renderOrdersTable(); });

function openOrderDetail(orderId){
  const o = getOrders().find(x=>x.id===orderId);
  if(!o) return;
  const modal = document.getElementById('orderDetailModal');
  modal.innerHTML = `
    <div class="modal-head"><h3>অর্ডার বিস্তারিত — ${o.id}</h3><button class="close-btn" id="closeOrderDetail">✕</button></div>
    <div class="modal-body">
      <div class="form-row">
        <div><b>কাস্টমার:</b> ${o.customer.name}</div>
        <div><b>ফোন:</b> ${o.customer.phone}</div>
      </div>
      <p style="margin:10px 0;"><b>ঠিকানা:</b> ${o.customer.address}</p>
      ${o.note ? `<p style="margin-bottom:10px;"><b>নোট:</b> ${o.note}</p>` : ''}
      <div class="table-wrap" style="margin:14px 0;">
        <table class="admin-table">
          <thead><tr><th>প্রোডাক্ট</th><th>পরিমাণ</th><th>দাম</th><th>সাবটোটাল</th></tr></thead>
          <tbody>${o.items.map(it=>`<tr><td>${it.name}</td><td>${it.qty}</td><td>${money(it.price)}</td><td>${money(it.lineTotal)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="sum-row"><span>সাবটোটাল</span><span>${money(o.subtotal)}</span></div>
      <div class="sum-row"><span>ডেলিভারি চার্জ</span><span>${money(o.deliveryFee)}</span></div>
      <div class="sum-row total"><span>সর্বমোট</span><span>${money(o.total)}</span></div>
      <p style="margin-top:14px; font-size:13px; color:#a98;">পেমেন্ট: ${o.paymentMethod==='cod'?'ক্যাশ অন ডেলিভারি':'বিকাশ/নগদ অ্যাডভান্স'} &nbsp;|&nbsp; স্ট্যাটাস: <span class="pill ${o.status}">${statusLabel(o.status)}</span></p>
      ${o.courier ? `<p style="margin-top:10px; font-size:13px;">🚚 কুরিয়ার কনসাইনমেন্ট: <b>${o.courier.consignmentId}</b> (${o.courier.note||''})</p>` : ''}
    </div>`;
  document.getElementById('closeOrderDetail').addEventListener('click', ()=>document.getElementById('orderDetailOverlay').classList.remove('show'));
  document.getElementById('orderDetailOverlay').classList.add('show');
}
document.getElementById('orderDetailOverlay').addEventListener('click', (e)=>{ if(e.target.id==='orderDetailOverlay') e.target.classList.remove('show'); });

function openSendToCourier(orderId){
  const o = getOrders().find(x=>x.id===orderId);
  const s = getSettings();
  if(!s.steadfast.apiKey){
    showToast('প্রথমে কুরিয়ার সেটিংসে Steadfast API key যুক্ত করো', true);
    goToTab('courier');
    return;
  }
  const modal = document.getElementById('orderDetailModal');
  modal.innerHTML = `
    <div class="modal-head"><h3>🚚 Steadfast-এ পাঠাও</h3><button class="close-btn" id="closeSendCourier">✕</button></div>
    <div class="modal-body">
      <p style="font-size:13px; color:#a98; margin-bottom:16px;">⚠️ রিয়েল-টাইম Steadfast API কল এখনো যুক্ত করা হয়নি। নিচের তথ্য দিয়ে অর্ডারে কুরিয়ার রেফারেন্স যুক্ত করতে পারো — পরে লাইভ API চালু হলে এখান থেকেই সরাসরি কুরিয়ার বুকিং হবে।</p>
      <div class="form-group"><label>কনসাইনমেন্ট আইডি (ঐচ্ছিক)</label><input type="text" id="consignId" placeholder="যেমন: SF123456"></div>
      <div class="form-group"><label>নোট</label><input type="text" id="courierNote" placeholder="যেমন: পিকআপ আজ বিকেলে"></div>
      <button class="btn btn-primary" id="confirmSendCourier">✅ সংরক্ষণ করো</button>
    </div>`;
  document.getElementById('closeSendCourier').addEventListener('click', ()=>document.getElementById('orderDetailOverlay').classList.remove('show'));
  document.getElementById('confirmSendCourier').addEventListener('click', ()=>{
    updateOrderCourier(orderId, {consignmentId: document.getElementById('consignId').value.trim()||'—', note: document.getElementById('courierNote').value.trim()});
    updateOrderStatus(orderId, 'shipped');
    document.getElementById('orderDetailOverlay').classList.remove('show');
    renderOrdersTable();
    showToast('কুরিয়ার তথ্য সংরক্ষণ হয়েছে 🚚');
  });
  document.getElementById('orderDetailOverlay').classList.add('show');
}

/* Excel export: orders */
function exportOrdersToExcel(){
  const orders = getOrders();
  if(orders.length===0){ showToast('এক্সপোর্ট করার মতো কোনো অর্ডার নেই', true); return; }
  const rows = orders.map(o=>({
    'অর্ডার আইডি': o.id,
    'তারিখ': fmtDate(o.createdAt),
    'কাস্টমার নাম': o.customer.name,
    'ফোন': o.customer.phone,
    'ঠিকানা': o.customer.address,
    'প্রোডাক্টসমূহ': o.items.map(it=>`${it.name} x${it.qty}`).join(', '),
    'সাবটোটাল': o.subtotal,
    'ডেলিভারি চার্জ': o.deliveryFee,
    'সর্বমোট': o.total,
    'পেমেন্ট পদ্ধতি': o.paymentMethod==='cod'?'COD':'বিকাশ/নগদ',
    'স্ট্যাটাস': statusLabel(o.status),
    'সোর্স': o.source==='pos'?'POS (ম্যানুয়াল)':'ওয়েবসাইট',
    'কুরিয়ার কনসাইনমেন্ট': o.courier ? o.courier.consignmentId : '',
    'নোট': o.note||'',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Orders');
  XLSX.writeFile(wb, `NINI-SO-Orders-${Date.now()}.xlsx`);
  showToast('এক্সেল ফাইল ডাউনলোড হচ্ছে 📥');
}
document.getElementById('exportOrdersBtn').addEventListener('click', exportOrdersToExcel);
document.getElementById('exportAllOrdersBtn2').addEventListener('click', exportOrdersToExcel);

/* =========================================================
   POS TAB
========================================================= */
let posCart = {};
let posSearchTerm = '';

function renderPosTab(){
  posCart = {};
  renderPosProducts();
  renderPosCart();
}
function renderPosProducts(){
  const wrap = document.getElementById('posProducts');
  let products = getProducts().filter(p=>p.active!==false);
  if(posSearchTerm){
    const q = posSearchTerm.toLowerCase();
    products = products.filter(p=>p.name.toLowerCase().includes(q));
  }
  if(products.length===0){ wrap.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="ic">🛍️</div>কোনো প্রোডাক্ট পাওয়া যায়নি</div>`; return; }
  wrap.innerHTML = products.map(p=>`
    <div class="pos-pcard ${p.stock<=0?'disabled':''}" data-pos="${p.id}">
      <div class="em">${p.emoji}</div>
      <div class="nm">${p.name}</div>
      <div class="pr">${money(p.price)}</div>
      <div class="stk">স্টক: ${p.stock}</div>
    </div>`).join('');
  wrap.querySelectorAll('.pos-pcard').forEach(el=>{
    el.addEventListener('click', ()=>{
      if(el.classList.contains('disabled')){ showToast('স্টকে নেই', true); return; }
      posAddToCart(el.dataset.pos);
    });
  });
}
document.getElementById('posSearchInput').addEventListener('input', (e)=>{ posSearchTerm = e.target.value.trim(); renderPosProducts(); });

function posAddToCart(id){
  const p = getProduct(id);
  const current = posCart[id]||0;
  if(current+1 > p.stock){ showToast(`স্টকে আছে মাত্র ${p.stock}টি`, true); return; }
  posCart[id] = current+1;
  renderPosCart();
}
function posChangeQty(id, delta){
  const p = getProduct(id);
  const next = (posCart[id]||0)+delta;
  if(next > p.stock){ showToast(`স্টকে আছে মাত্র ${p.stock}টি`, true); return; }
  if(next<=0) delete posCart[id]; else posCart[id]=next;
  renderPosCart();
}
function posSubtotal(){ return Object.entries(posCart).reduce((s,[id,q])=>{ const p=getProduct(id); return s+(p?p.price*q:0); },0); }

function renderPosCart(){
  const body = document.getElementById('posCartBody');
  const footWrap = document.getElementById('posCartFootWrap');
  const ids = Object.keys(posCart);
  if(ids.length===0){
    body.innerHTML = `<div class="pos-cart-empty">🧾 প্রোডাক্টে ক্লিক করে বিল শুরু করো</div>`;
    footWrap.innerHTML='';
    return;
  }
  body.innerHTML = ids.map(id=>{
    const p = getProduct(id); const qty = posCart[id];
    return `<div class="pos-row">
      <span class="nm">${p.name}</span>
      <button class="qty-btn" data-posdec="${id}">−</button>
      <span>${qty}</span>
      <button class="qty-btn" data-posinc="${id}">+</button>
      <span style="font-weight:700; min-width:60px; text-align:right;">${money(p.price*qty)}</span>
    </div>`;
  }).join('');
  body.querySelectorAll('[data-posinc]').forEach(el=>el.addEventListener('click', ()=>posChangeQty(el.dataset.posinc,1)));
  body.querySelectorAll('[data-posdec]').forEach(el=>el.addEventListener('click', ()=>posChangeQty(el.dataset.posdec,-1)));

  const subtotal = posSubtotal();
  footWrap.innerHTML = `
    <div class="form-group" style="margin-top:14px;"><label>কাস্টমার নাম (ঐচ্ছিক)</label><input type="text" id="posCustName" placeholder="ওয়াক-ইন কাস্টমার"></div>
    <div class="form-group"><label>ফোন (ঐচ্ছিক)</label><input type="tel" id="posCustPhone" placeholder="01XXXXXXXXX"></div>
    <div class="sum-row total"><span>সর্বমোট</span><span>${money(subtotal)}</span></div>
    <button class="checkout-btn" id="posCheckoutBtn">✅ বিক্রি সম্পন্ন করো</button>
  `;
  document.getElementById('posCheckoutBtn').addEventListener('click', posCheckout);
}

function posCheckout(){
  const ids = Object.keys(posCart);
  if(ids.length===0) return;
  const phone = document.getElementById('posCustPhone').value.trim();
  if(phone && !/^01[0-9]{9}$/.test(phone)){ showToast('সঠিক ফোন নম্বর দাও বা ফাঁকা রাখো', true); return; }
  const name = document.getElementById('posCustName').value.trim() || 'ওয়াক-ইন কাস্টমার';
  const items = ids.map(id=>{ const p=getProduct(id); const qty=posCart[id]; return {productId:id, name:p.name, sku:p.sku||'', qty, price:p.price, lineTotal:p.price*qty}; });
  const subtotal = posSubtotal();
  const order = {
    id: generateOrderId(),
    createdAt: new Date().toISOString(),
    source: 'pos',
    customer: {name, phone: phone||'—', address: 'দোকানে সরাসরি বিক্রি'},
    items, note:'', deliveryFee:0, subtotal, total: subtotal,
    paymentMethod: 'cod', status:'delivered', courier:null,
  };
  addOrder(order);
  if(phone) upsertCustomerFromOrder(order);
  items.forEach(it=>decrementStock(it.productId, it.qty));
  showToast(`✅ বিক্রি সম্পন্ন! মোট: ${money(subtotal)}`);
  posCart = {};
  renderPosProducts();
  renderPosCart();
}

/* =========================================================
   PRODUCTS TAB
========================================================= */
let productCatFilter = 'all';
let productSearchTerm = '';

function renderProductsTab(){
  const cats = [{id:'all',name:'সব',ic:'✨'}, ...DEFAULT_CATEGORIES];
  document.getElementById('productCatFilters').innerHTML = cats.map(c=>`<button class="filter-pill ${c.id===productCatFilter?'active':''}" data-cat="${c.id}">${c.ic} ${c.name}</button>`).join('');
  document.querySelectorAll('#productCatFilters .filter-pill').forEach(b=>b.addEventListener('click', ()=>{ productCatFilter=b.dataset.cat; renderProductsTab(); }));
  renderProductsTable();
}
function renderProductsTable(){
  let products = getProducts();
  if(productCatFilter!=='all') products = products.filter(p=>p.cat===productCatFilter);
  if(productSearchTerm){
    const q = productSearchTerm.toLowerCase();
    products = products.filter(p=>p.name.toLowerCase().includes(q) || (p.sku||'').toLowerCase().includes(q));
  }
  const body = document.querySelector('#productsTable tbody');
  if(products.length===0){ body.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="ic">🛍️</div>কোনো প্রোডাক্ট পাওয়া যায়নি</div></td></tr>`; return; }
  body.innerHTML = products.map(p=>{
    const profit = p.price - (p.costPrice||0);
    const stockPill = p.stock<=0 ? `<span class="pill nostock">স্টক নেই</span>` : (p.stock<=5 ? `<span class="pill lowstock">কম (${p.stock})</span>` : `<span class="pill instock">${p.stock} পিস</span>`);
    return `
    <tr>
      <td><div class="row-prod"><div class="em">${p.emoji}</div><span>${p.name}</span></div></td>
      <td style="color:#a98;">${p.sku||'—'}</td>
      <td>${categoryName(p.cat)}</td>
      <td>${money(p.costPrice||0)}</td>
      <td><b>${money(p.price)}</b>${p.oldPrice?`<br><span class="price-old">${money(p.oldPrice)}</span>`:''}</td>
      <td style="color:${profit>=0?'#1B9E6E':'var(--red)'}; font-weight:700;">${money(profit)}</td>
      <td>${stockPill}</td>
      <td><div class="toggle-switch ${p.active!==false?'on':''}" data-toggle="${p.id}"></div></td>
      <td><div class="tbl-actions"><button data-edit="${p.id}" title="এডিট">✏️</button><button class="danger" data-del="${p.id}" title="ডিলিট">🗑️</button></div></td>
    </tr>`;
  }).join('');
  body.querySelectorAll('[data-edit]').forEach(el=>el.addEventListener('click', ()=>openProductForm(el.dataset.edit)));
  body.querySelectorAll('[data-del]').forEach(el=>el.addEventListener('click', ()=>{
    if(confirm('এই প্রোডাক্টটি ডিলিট করতে চাও? এটি ফিরিয়ে আনা যাবে না।')){
      deleteProduct(el.dataset.del);
      showToast('প্রোডাক্ট ডিলিট হয়েছে');
      renderProductsTable();
    }
  }));
  body.querySelectorAll('[data-toggle]').forEach(el=>el.addEventListener('click', ()=>{
    const p = getProduct(el.dataset.toggle);
    p.active = !(p.active!==false);
    upsertProduct(p);
    renderProductsTable();
  }));
}
document.getElementById('productSearchInput').addEventListener('input', (e)=>{ productSearchTerm=e.target.value.trim(); renderProductsTable(); });
document.getElementById('addProductBtn').addEventListener('click', ()=>openProductForm(null));

function openProductForm(productId){
  const p = productId ? getProduct(productId) : {id:'', name:'', cat:'keychain', emoji:'🐱', costPrice:0, price:0, oldPrice:null, stock:0, sku:'', tag:null, tagLabel:null, desc:'', active:true};
  const isNew = !productId;
  const modal = document.getElementById('productFormModal');
  modal.innerHTML = `
    <div class="modal-head"><h3>${isNew?'➕ নতুন প্রোডাক্ট':'✏️ প্রোডাক্ট এডিট করো'}</h3><button class="close-btn" id="closeProductForm">✕</button></div>
    <div class="modal-body">
      <div class="form-row">
        <div class="form-group"><label>প্রোডাক্টের নাম</label><input type="text" id="pfName" value="${p.name.replace(/"/g,'&quot;')}" placeholder="যেমন: কিউট কিটি কিচেইন"></div>
        <div class="form-group"><label>ইমোজি/আইকন</label><input type="text" id="pfEmoji" value="${p.emoji}" maxlength="4" placeholder="🐱"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>ক্যাটাগরি</label>
          <select id="pfCat">${DEFAULT_CATEGORIES.map(c=>`<option value="${c.id}" ${p.cat===c.id?'selected':''}>${c.name}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>SKU / কোড</label><input type="text" id="pfSku" value="${p.sku||''}" placeholder="যেমন: NS-KC-001"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>ক্রয় মূল্য (৳) — কস্ট প্রাইস</label><input type="number" id="pfCost" value="${p.costPrice||0}" min="0"></div>
        <div class="form-group"><label>বিক্রয় মূল্য (৳) — সেলিং প্রাইস</label><input type="number" id="pfPrice" value="${p.price||0}" min="0"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>আগের দাম (৳) — ঐচ্ছিক, ছাড় দেখানোর জন্য</label><input type="number" id="pfOldPrice" value="${p.oldPrice||''}" min="0"></div>
        <div class="form-group"><label>স্টক পরিমাণ</label><input type="number" id="pfStock" value="${p.stock||0}" min="0"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>ট্যাগ (ঐচ্ছিক)</label>
          <select id="pfTag">
            <option value="" ${!p.tag?'selected':''}>কোনো ট্যাগ নেই</option>
            <option value="hot" ${p.tag==='hot'?'selected':''}>🔥 হট</option>
            <option value="new" ${p.tag==='new'?'selected':''}>✨ নতুন</option>
          </select>
        </div>
        <div class="form-group"><label>ট্যাগ লেবেল টেক্সট</label><input type="text" id="pfTagLabel" value="${p.tagLabel||''}" placeholder="যেমন: বেস্ট সেলার"></div>
      </div>
      <div class="form-group"><label>বিবরণ</label><textarea id="pfDesc" rows="3">${p.desc||''}</textarea></div>
      <div style="background:var(--cream); border-radius:12px; padding:14px; margin-bottom:16px; font-size:13.5px;">
        <b>লাভ হিসাব:</b> প্রতি পিসে লাভ হবে <span id="pfProfitPreview" style="font-weight:700; color:var(--pink-deep);">৳0</span>
      </div>
      <button class="btn btn-primary" id="savePfBtn" style="width:100%; justify-content:center;">💾 সংরক্ষণ করো</button>
    </div>`;
  document.getElementById('closeProductForm').addEventListener('click', ()=>document.getElementById('productFormOverlay').classList.remove('show'));

  function updateProfitPreview(){
    const cost = parseFloat(document.getElementById('pfCost').value)||0;
    const price = parseFloat(document.getElementById('pfPrice').value)||0;
    document.getElementById('pfProfitPreview').textContent = money(price-cost);
  }
  document.getElementById('pfCost').addEventListener('input', updateProfitPreview);
  document.getElementById('pfPrice').addEventListener('input', updateProfitPreview);
  updateProfitPreview();

  document.getElementById('savePfBtn').addEventListener('click', ()=>{
    const name = document.getElementById('pfName').value.trim();
    const price = parseFloat(document.getElementById('pfPrice').value);
    if(!name){ showToast('প্রোডাক্টের নাম দাও', true); return; }
    if(isNaN(price) || price<0){ showToast('সঠিক বিক্রয় মূল্য দাও', true); return; }
    const newP = {
      id: p.id || ('p' + Date.now().toString(36)),
      name,
      cat: document.getElementById('pfCat').value,
      emoji: document.getElementById('pfEmoji').value.trim() || '🎁',
      sku: document.getElementById('pfSku').value.trim(),
      costPrice: parseFloat(document.getElementById('pfCost').value)||0,
      price,
      oldPrice: document.getElementById('pfOldPrice').value ? parseFloat(document.getElementById('pfOldPrice').value) : null,
      stock: parseInt(document.getElementById('pfStock').value)||0,
      tag: document.getElementById('pfTag').value || null,
      tagLabel: document.getElementById('pfTagLabel').value.trim() || null,
      desc: document.getElementById('pfDesc').value.trim(),
      active: p.active!==false,
    };
    upsertProduct(newP);
    document.getElementById('productFormOverlay').classList.remove('show');
    showToast(isNew?'নতুন প্রোডাক্ট যুক্ত হয়েছে 🎉':'প্রোডাক্ট আপডেট হয়েছে ✅');
    renderProductsTable();
  });
  document.getElementById('productFormOverlay').classList.add('show');
}
document.getElementById('productFormOverlay').addEventListener('click', (e)=>{ if(e.target.id==='productFormOverlay') e.target.classList.remove('show'); });

function exportProductsToExcel(){
  const products = getProducts();
  if(products.length===0){ showToast('কোনো প্রোডাক্ট নেই', true); return; }
  const rows = products.map(p=>({
    'নাম': p.name, 'SKU': p.sku||'', 'ক্যাটাগরি': categoryName(p.cat),
    'ক্রয় মূল্য': p.costPrice||0, 'বিক্রয় মূল্য': p.price, 'লাভ': p.price-(p.costPrice||0),
    'স্টক': p.stock, 'স্ট্যাটাস': p.active!==false?'একটিভ':'বন্ধ',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Products');
  XLSX.writeFile(wb, `NINI-SO-Products-${Date.now()}.xlsx`);
  showToast('এক্সেল ফাইল ডাউনলোড হচ্ছে 📥');
}
document.getElementById('exportProductsBtn').addEventListener('click', exportProductsToExcel);

/* =========================================================
   CUSTOMERS TAB
========================================================= */
let customerSearchTerm = '';
function renderCustomersTab(){ renderCustomersTable(); }
function renderCustomersTable(){
  let customers = getCustomers();
  if(customerSearchTerm){
    const q = customerSearchTerm.toLowerCase();
    customers = customers.filter(c=>c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }
  customers = [...customers].sort((a,b)=> new Date(b.lastOrderDate)-new Date(a.lastOrderDate));
  const body = document.querySelector('#customersTable tbody');
  if(customers.length===0){ body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="ic">👥</div>কোনো কাস্টমার পাওয়া যায়নি</div></td></tr>`; return; }
  body.innerHTML = customers.map(c=>`
    <tr>
      <td><b>${c.name}</b></td><td>${c.phone}</td><td style="max-width:220px;">${c.address}</td>
      <td>${c.totalOrders}</td><td>${money(c.totalSpent)}</td><td style="font-size:12px; color:#a98;">${fmtDate(c.lastOrderDate)}</td>
    </tr>`).join('');
}
document.getElementById('customerSearchInput').addEventListener('input', (e)=>{ customerSearchTerm=e.target.value.trim(); renderCustomersTable(); });

function exportCustomersToExcel(){
  const customers = getCustomers();
  if(customers.length===0){ showToast('কোনো কাস্টমার ডেটা নেই', true); return; }
  const rows = customers.map(c=>({
    'নাম': c.name, 'ফোন': c.phone, 'ঠিকানা': c.address,
    'মোট অর্ডার': c.totalOrders, 'মোট খরচ': c.totalSpent,
    'প্রথম অর্ডার': fmtDate(c.firstOrderDate), 'সর্বশেষ অর্ডার': fmtDate(c.lastOrderDate),
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Customers');
  XLSX.writeFile(wb, `NINI-SO-Customers-${Date.now()}.xlsx`);
  showToast('এক্সেল ফাইল ডাউনলোড হচ্ছে 📥');
}
document.getElementById('exportCustomersBtn').addEventListener('click', exportCustomersToExcel);
document.getElementById('exportAllCustomersBtn2').addEventListener('click', exportCustomersToExcel);

/* =========================================================
   COURIER TAB
========================================================= */
function renderCourierTab(){
  const s = getSettings();
  document.getElementById('sfApiKey').value = s.steadfast.apiKey || '';
  document.getElementById('sfSecretKey').value = s.steadfast.secretKey || '';
  document.getElementById('steadfastStatusTxt').innerHTML = s.steadfast.apiKey
    ? `<span class="dot green"></span>তথ্য সংরক্ষিত আছে (লাইভ API এখনো যুক্ত হয়নি)`
    : `<span class="dot gray"></span>কানেক্ট করা নেই`;
}
document.getElementById('saveCourierBtn').addEventListener('click', ()=>{
  const s = getSettings();
  s.steadfast.apiKey = document.getElementById('sfApiKey').value.trim();
  s.steadfast.secretKey = document.getElementById('sfSecretKey').value.trim();
  s.steadfast.connected = !!s.steadfast.apiKey;
  saveSettings(s);
  showToast('কুরিয়ার তথ্য সংরক্ষণ হয়েছে 🚚');
  renderCourierTab();
});

/* =========================================================
   SETTINGS TAB
========================================================= */
function renderSettingsTab(){
  const s = getSettings();
  document.getElementById('setStoreName').value = s.storeName;
  document.getElementById('setTagline').value = s.tagline;
  document.getElementById('setPhone').value = s.phone;
  document.getElementById('setEmail').value = s.email;
  document.getElementById('setAddress').value = s.address;
  document.getElementById('setFacebook').value = s.facebook;
  document.getElementById('setInstagram').value = s.instagram;
  document.getElementById('setDhakaFee').value = s.dhakaDeliveryFee;
  document.getElementById('setOutsideFee').value = s.outsideDeliveryFee;
  document.getElementById('newPassword').value='';
  document.getElementById('confirmPassword').value='';
  document.getElementById('passChangeMsg').textContent='';
}
document.getElementById('saveSettingsBtn').addEventListener('click', ()=>{
  const s = getSettings();
  s.storeName = document.getElementById('setStoreName').value.trim() || s.storeName;
  s.tagline = document.getElementById('setTagline').value.trim();
  s.phone = document.getElementById('setPhone').value.trim();
  s.email = document.getElementById('setEmail').value.trim();
  s.address = document.getElementById('setAddress').value.trim();
  s.facebook = document.getElementById('setFacebook').value.trim();
  s.instagram = document.getElementById('setInstagram').value.trim();
  s.dhakaDeliveryFee = parseInt(document.getElementById('setDhakaFee').value)||80;
  s.outsideDeliveryFee = parseInt(document.getElementById('setOutsideFee').value)||130;
  saveSettings(s);
  document.getElementById('sbStoreName').textContent = s.storeName;
  showToast('স্টোর সেটিংস সংরক্ষণ হয়েছে ✅');
});
document.getElementById('changePasswordBtn').addEventListener('click', ()=>{
  const np = document.getElementById('newPassword').value;
  const cp = document.getElementById('confirmPassword').value;
  const msg = document.getElementById('passChangeMsg');
  if(np.length<4){ msg.textContent='পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে'; return; }
  if(np!==cp){ msg.textContent='দুটি পাসওয়ার্ড মিলছে না'; return; }
  const s = getSettings();
  s.adminPasswordHash = simpleHash(np);
  saveSettings(s);
  msg.style.color = '#1B9E6E';
  msg.textContent = 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে ✅';
  document.getElementById('newPassword').value='';
  document.getElementById('confirmPassword').value='';
});

/* =========================================================
   INIT
========================================================= */
if(isLoggedIn()) showAdminShell();
