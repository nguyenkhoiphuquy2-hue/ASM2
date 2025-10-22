// ===============================
// 🧩 BÀI 1: HIỂN THỊ SẢN PHẨM GIẢM GIÁ VỚI PROMISE
// ===============================

// Hàm hiển thị từng sản phẩm
const hiensp = sp => `
  <div>
    <img src="${sp.hinh}" alt="">
    <h4>${sp.ten_sp || sp.ten}</h4>
    <p>Giá: ${sp.gia_sp || sp.gia}đ</p>
    <p>Giảm: ${sp.giam_gia ?? sp.giamgia ?? 0}%</p>
  </div>`;



const hienspgiagia = (phantram) => {
  let layspgiagia = new Promise((hienketqua, loi) => {
   
    let url = phantram == 0 
      ? "http://localhost:3000/san_pham"
      : `http://localhost:3000/san_pham?giam_gia=${phantram}`;

    fetch(url)
      .then(res => res.json())
      .then(kq => hienketqua(kq))
      .catch(err => loi(err));
  });

  layspgiagia
    .then(sp_arr => {
      let str = '';
      sp_arr.forEach(sp => str += hiensp(sp));
      document.querySelector("main").innerHTML = `
        <div class='listsp'>
          <h2>Sản phẩm giảm giá ${phantram}%</h2>
          <div class="sp-list">${str}</div>
        </div>`;
    })
    .catch(err => alert("Lỗi khi tìm kiếm: " + err));
};


const hienselectgiamgia = () => {
  let str = `
    <select onchange='dentranggiamgia(this.value)'>
      <option value='0'>Tất cả sản phẩm</option>
      <option value='5'>Giảm 5%</option>
      <option value='10'>Giảm 10%</option>
      <option value='20'>Giảm 20%</option>
    </select>`;
  document.querySelector("#dmenu").innerHTML = str;
};


const dentranggiamgia = (phantram) => {
  hienspgiagia(phantram);
};


const hienformthanhtoan = () => {
  let str = `
  <div id='frmtt'>
    <h2>THANH TOÁN ĐƠN HÀNG</h2>
    <form>
      <p>Họ tên: <input type='text' id='ho_ten'></p>
      <p>Địa chỉ: <input type='text' id='dia_chi'></p>
      <p>Email: <input type='text' id='email'></p>
      <button type='button' onclick='guithanhtoan()'>Gửi thanh toán</button>
    </form>
  </div>`;
  document.querySelector("main").innerHTML = str;
};


const guithanhtoan = () => {
  let luudonhang = new Promise((luuthanhcong, loi) => {
    let data = {
      ho_ten: document.getElementById('ho_ten').value,
      dia_chi: document.getElementById('dia_chi').value,
      email: document.getElementById('email').value
    };

    if (!data.ho_ten || !data.dia_chi || !data.email) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    fetch('http://localhost:3000/don_hang', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    })
      .then(res => res.json())
      .then(don_hang => luuthanhcong(don_hang))
      .catch(err => loi(err));
  });

  luudonhang
    .then(don_hang => {
      alert("✅ Đã lưu đơn hàng ID: " + don_hang.id);
      luuchitietdonhang(don_hang.id);
    })
    .catch(err => alert("❌ Lỗi khi lưu đơn hàng: " + err));
};



const luuchitietdonhang = (id_dh) => {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart.length == 0) {
    alert("Giỏ hàng trống, không thể thanh toán!");
    return;
  }

  cart.forEach(sp => {
    let opt = {
      method: 'POST',
      body: JSON.stringify({
        id_dh: id_dh,
        id_sp: sp.id,
        so_luong: sp.so_luong,
        gia_sp: sp.gia_sp
      }),
      headers: { 'Content-Type': 'application/json' }
    };

    fetch('http://localhost:3000/don_hang_chi_tiet', opt)
      .then(res => res.json())
      .then(kq => console.log("Đã lưu chi tiết:", kq))
      .catch(err => console.log("Lỗi lưu chi tiết:", err));
  });

  localStorage.removeItem("cart");
  alert("🎉 Đã thanh toán và lưu đơn hàng thành công!");
};


hienselectgiamgia();
hienspgiagia(0); 
