window.products = [
  {id:1,name:'Laptop Pro',price:1299.99,cost:800.00,rating:4.8,image:'images/Laptop.webp',category:'Electronics'},
  {id:2,name:'Smartphone X',price:899.99,cost:560.00,rating:4.7,image:'images/Smartphone.webp',category:'Electronics'},
  {id:3,name:'Smart Watch',price:199.99,cost:90.00,rating:4.5,image:'images/Smartwatch.webp',category:'Watches'},
  {id:4,name:'Headphones',price:149.99,cost:60.00,rating:4.6,image:'images/Headphones.webp',category:'Audio'},
  {id:5,name:'Mechanical Keyboard',price:119.99,cost:45.00,rating:4.4,image:'images/Keyboard.webp',category:'Accessories'},
  {id:6,name:'Bluetooth Speaker',price:79.99,cost:28.00,rating:4.3,image:'images/Speaker.webp',category:'Audio'}
];

let currentFilters = {q:'',category:'all',min:0,max:Infinity,sort:'newest'};

function renderProducts(list = window.products){
  const container = document.getElementById('products');
  if(!container) return;
  container.innerHTML = '';
  list.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <h4>${p.name}</h4>
      <div class="product-meta">
        <div class="rating">⭐ ${p.rating}</div>
        <div>
          <div class="price">$${p.price.toFixed(2)}</div>
          <div class="cost">Cost: $${p.cost.toFixed(2)}</div>
          <div class="margin">Profit: $${(p.price - p.cost).toFixed(2)} (${Math.round(((p.price-p.cost)/p.price)*100)}%)</div>
        </div>
      </div>
      <div style="margin-top:10px;display:flex;gap:8px">
        <button class="btn ghost" onclick="viewDetails(${p.id})">View</button>
        <button class="btn primary" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    `;
    container.appendChild(card);
  })
}

// Theme (dark mode) toggle
function applyTheme(name){
  document.documentElement.classList.toggle('dark', name==='dark');
  localStorage.setItem('theme', name);
  const btn = document.getElementById('theme-toggle');
  if(btn) btn.textContent = name==='dark' ? '☀️' : '🌙';
}

function toggleTheme(){
  const current = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(current==='dark' ? 'light' : 'dark');
}

function applyFilters(){
  const q = currentFilters.q.toLowerCase();
  let list = window.products.filter(p=>{
    const matchesQ = !q || p.name.toLowerCase().includes(q);
    const matchesCategory = currentFilters.category==='all' || (p.category||'').toLowerCase()===currentFilters.category.toLowerCase();
    const matchesMin = p.price >= (currentFilters.min||0);
    const matchesMax = p.price <= (currentFilters.max||Infinity);
    return matchesQ && matchesCategory && matchesMin && matchesMax;
  });
  // sort
  if(currentFilters.sort==='price-asc') list.sort((a,b)=>a.price-b.price);
  else if(currentFilters.sort==='price-desc') list.sort((a,b)=>b.price-a.price);
  else if(currentFilters.sort==='rating') list.sort((a,b)=>b.rating-a.rating);
  // newest - keep original order
  renderProducts(list);
}

function clearFilters(){
  currentFilters = {q:'',category:'all',min:0,max:Infinity,sort:'newest'};
  const sb = document.getElementById('search-box'); if(sb) sb.value='';
  const cf = document.getElementById('category-filter'); if(cf) cf.value='all';
  const pm = document.getElementById('price-min'); if(pm) pm.value='';
  const px = document.getElementById('price-max'); if(px) px.value='';
  const so = document.getElementById('sort-by'); if(so) so.value='newest';
  applyFilters();
}

function viewDetails(id){
  // placeholder for product details
  showToast('View details coming soon');
}

function getCart(){
  return JSON.parse(localStorage.getItem('cart')||'[]');
}

function saveCart(cart){
  localStorage.setItem('cart',JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(item) item.qty += 1; else cart.push({id,qty:1});
  saveCart(cart);
  showToast('Product added to cart');
}

function updateCartCount(){
  const countEl = document.getElementById('cart-count');
  if(!countEl) return;
  const count = getCart().reduce((s,i)=>s+i.qty,0);
  countEl.textContent = count;
}

function showToast(msg,ms=2200){
  const t = document.getElementById('toast');
  if(!t) return alert(msg);
  t.textContent = msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),ms);
}

// Cart helpers and cart page rendering
function findProduct(id){
  return (window.products||[]).find(p=>p.id===id) || {name:'Product',price:0,image:''};
}

function renderCartPage(){
  const list = document.getElementById('cart-items');
  if(!list) return;
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  list.innerHTML = '';
  let total = 0;
  cart.forEach(item=>{
    const p = findProduct(item.id);
    const row = document.createElement('div');
    row.className = 'cart-row glass';
    row.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center">
        <img src="${p.image}" style="width:72px;height:72px;object-fit:contain">
        <div>
          <div>${p.name}</div>
          <div class="price">$${p.price.toFixed(2)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn ghost" onclick="changeQty(${item.id},-1)">-</button>
        <div>${item.qty}</div>
        <button class="btn ghost" onclick="changeQty(${item.id},1)">+</button>
        <button class="btn" onclick="removeItem(${item.id})">Remove</button>
      </div>
    `;
    list.appendChild(row);
    total += p.price * item.qty;
  });
  const totalEl = document.getElementById('cart-total');
  if(totalEl) totalEl.textContent = '$' + total.toFixed(2);
}

function changeQty(id,delta){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty<=0) {
    const idx = cart.indexOf(item); if(idx>=0) cart.splice(idx,1);
  }
  localStorage.setItem('cart',JSON.stringify(cart));
  renderCartPage(); updateCartCount();
}

function removeItem(id){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]').filter(i=>i.id!==id);
  localStorage.setItem('cart',JSON.stringify(cart)); renderCartPage(); updateCartCount();
}

document.addEventListener('DOMContentLoaded',()=>{renderProducts();updateCartCount();
  const form = document.getElementById('newsletter-form');
  if(form) form.addEventListener('submit',e=>{e.preventDefault();showToast('Subscribed');form.reset()});

  // wire up product filters when present
  const sb = document.getElementById('search-box'); if(sb){sb.addEventListener('input',e=>{currentFilters.q = e.target.value;applyFilters()})}
  const cf = document.getElementById('category-filter'); if(cf){cf.addEventListener('change',e=>{currentFilters.category = e.target.value;applyFilters()})}
  const pm = document.getElementById('price-min'); if(pm){pm.addEventListener('input',e=>{currentFilters.min = Number(e.target.value)||0;applyFilters()})}
  const px = document.getElementById('price-max'); if(px){px.addEventListener('input',e=>{currentFilters.max = Number(e.target.value)||Infinity;applyFilters()})}
  const so = document.getElementById('sort-by'); if(so){so.addEventListener('change',e=>{currentFilters.sort = e.target.value;applyFilters()})}
  const clearBtn = document.getElementById('clear-filters'); if(clearBtn) clearBtn.addEventListener('click',clearFilters);
  // apply theme (saved or system preference)
  const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(savedTheme);
});
