const USERS_KEY='kos67_users', SESSION_KEY='kos67_session';
const getUsers=()=>JSON.parse(localStorage.getItem(USERS_KEY)||'[]');
const saveUsers=u=>localStorage.setItem(USERS_KEY,JSON.stringify(u));
const getSession=()=>JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
const saveSession=s=>localStorage.setItem(SESSION_KEY,JSON.stringify(s));
const clearSession=()=>localStorage.removeItem(SESSION_KEY);
const showErr=(el,msg)=>{el.textContent=msg;el.classList.add('show');};

const PKG_FEATURES={
  Basic:['Kamar 3×4m','Internet 20 Mbps','Keamanan 24 jam','Dapur bersama'],
  Pro:  ['Kamar 4×5m','Internet 100 Mbps','Keamanan 24 jam','Dapur bersama','KM dalam','Laundry 2x/bln','AC inverter'],
  Elite:['Suite 5×6m','Internet 300 Mbps','Keamanan 24 jam','Dapur bersama','KM dalam','Laundry unlimited','AC inverter','Parkir']
};

function showPage(id){
  const session=getSession();
  if(!session&&!['register','login'].includes(id)){showPage('login');return;}
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  const nav=document.getElementById('main-nav');
  if(session){
    nav.classList.remove('hidden');
    document.getElementById('nav-user-name').textContent=session.name.split(' ')[0];
    ['home','packages'].forEach(l=>{
      document.getElementById('link-'+l).classList.toggle('active-link',l===id);
    });
    if(id==='packages') renderDashboard();
  } else {
    nav.classList.add('hidden');
  }
  window.scrollTo(0,0);
}

function doRegister(){
  const name=document.getElementById('reg-name').value.trim();
  const email=document.getElementById('reg-email').value.trim().toLowerCase();
  const phone=document.getElementById('reg-phone').value.trim();
  const pass=document.getElementById('reg-pass').value;
  const pass2=document.getElementById('reg-pass2').value;
  const err=document.getElementById('reg-error');
  const ok=document.getElementById('reg-success');
  err.classList.remove('show'); ok.classList.remove('show');
  if(!name||!email||!phone||!pass||!pass2) return showErr(err,'Semua kolom wajib diisi.');
  if(!/\S+@\S+\.\S+/.test(email)) return showErr(err,'Format email tidak valid.');
  if(pass.length<6) return showErr(err,'Password minimal 6 karakter.');
  if(pass!==pass2) return showErr(err,'Password tidak cocok.');
  const users=getUsers();
  if(users.find(u=>u.email===email)) return showErr(err,'Email sudah terdaftar.');
  users.push({name,email,phone,pass,room:'K67-'+Math.floor(100+Math.random()*900),package:null});
  saveUsers(users);
  ok.textContent='Akun berhasil dibuat! Mengarahkan ke halaman login...';
  ok.classList.add('show');
  setTimeout(()=>showPage('login'),1800);
}

function doLogin(){
  const email=document.getElementById('login-email').value.trim().toLowerCase();
  const pass=document.getElementById('login-pass').value;
  const err=document.getElementById('login-error');
  err.classList.remove('show');
  if(!email||!pass) return showErr(err,'Email dan password wajib diisi.');
  const user=getUsers().find(u=>u.email===email&&u.pass===pass);
  if(!user) return showErr(err,'Email atau password salah.');
  saveSession({email:user.email,name:user.name});
  showPage('home');
}

function logout(){clearSession();showPage('login');}

function selectPackage(name,price){
  const session=getSession();
  if(!session){showPage('login');return;}
  const users=getUsers();
  const i=users.findIndex(u=>u.email===session.email);
  users[i].package={name,price};
  saveUsers(users);
  renderDashboard();
  alert('✦ Paket '+name+' berhasil dipilih!');
}

function cancelPackage(){
  if(!confirm('Batalkan paket aktif Anda?')) return;
  const session=getSession();
  const users=getUsers();
  const i=users.findIndex(u=>u.email===session.email);
  users[i].package=null;
  saveUsers(users);
  renderDashboard();
}

function renderDashboard(){
  const session=getSession();
  if(!session) return;
  const user=getUsers().find(u=>u.email===session.email);
  const hasPkg=user&&user.package;
  const pill=document.getElementById('pkg-status-pill');
  document.getElementById('dash-no-pkg').classList.toggle('hidden',!!hasPkg);
  document.getElementById('dash-pkg-detail').classList.toggle('hidden',!hasPkg);
  if(hasPkg){
    document.getElementById('dd-name').textContent=user.package.name;
    document.getElementById('dd-price').textContent=user.package.price+' / bulan';
    document.getElementById('dd-features').innerHTML=
      (PKG_FEATURES[user.package.name]||[]).map(f=>`<div class="pkg-detail-item">${f}</div>`).join('');
    pill.textContent='Paket '+user.package.name+' Aktif';
    pill.className='status-pill active';
  } else {
    pill.textContent='Belum Ada Paket';
    pill.className='status-pill inactive';
  }
  const due=new Date(); due.setMonth(due.getMonth()+1);
  document.getElementById('di-status').textContent=hasPkg?'Aktif':'—';
  document.getElementById('di-room').textContent=user.room||'—';
  document.getElementById('di-bill').textContent=hasPkg?user.package.price:'—';
  document.getElementById('di-due').textContent=hasPkg?due.toLocaleDateString('id-ID'):'—';
}

(function(){showPage(getSession()?'home':'register');})();
