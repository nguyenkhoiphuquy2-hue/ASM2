// ======================= HEADER =======================
let hienheader = () => {
    let str = `
        <div class="chao d-flex justify-content-between align-items-center p-3 bg-light border-bottom shadow-sm">
            <div id="logo">
                <a href="index.html" class="text-decoration-none">
                    <img src="img/logo_main_c2c0f308b2.webp" alt="logo" width="80">
                </a>
            </div>

            <div id="info" class="text-center">
                <p class="m-0 fw-bold text-primary fs-4">a7 Store</p>
                <small class="text-muted fst-italic">Điện thoại chính hãng - Uy tín - Chất lượng</small>
            </div>

            <div id="hgiohang" class="d-flex align-items-center gap-3">
                <a href="/lab3/bai3/dky.html" class="btn btn-outline-primary btn-sm d-flex align-items-center gap-2">
                    <img src="img/images.jfif" width="25" class="rounded-circle">
                    <span>Đăng ký</span>
                </a>

                <a href="giohang.html" class="btn btn-outline-success btn-sm d-flex align-items-center gap-2">
                    <img src="img/tải xuống (3).jfif" width="25">
                    <span>Giỏ hàng</span>
                </a>

                <a href="admin/admin.html" class="btn btn-outline-warning btn-sm">⚙️ Trang Admin</a>
            </div>
        </div>
    `;
    document.querySelector("header").innerHTML = str;
};

// ======================= SẢN PHẨM =======================
const hien1sp = (sp) => {
    return `
    <div class='sp shadow-sm p-2 rounded border'>
        <h3>${sp.ten_sp}</h3>
        <img src="${sp.hinh}" onclick="xemchitiet(${sp.id})" style="cursor:pointer;">
        <h4>Giá: ${Number(sp.gia).toLocaleString('vi')} VNĐ</h4>
        <button class="btn btn-sm btn-success" onclick="addtocart(${sp.id})">🛒 Thêm vào giỏ</button>
    </div>`;
};

// ✅ Hiển thị danh sách sản phẩm mới (ở index)
const hienspmoi = async () => {
    let res = await fetch("http://localhost:3000/san_pham");
    let sp_arr = await res.json();

    let str = "";
    sp_arr.forEach(sp => str += hien1sp(sp));

    document.querySelector("main").innerHTML = `
      <div class='listsp'>
        <h2 class="text-primary mb-3">📱 Sản phẩm mới</h2>
        <div id='data' class="d-flex flex-wrap gap-3">${str}</div>
      </div>`;
};

// ✅ Hiển thị sản phẩm theo loại
const hiensptheoloai = async (id_loai) => {
    let res = await fetch(`http://localhost:3000/san_pham?id_loai=${id_loai}`);
    let sp_arr = await res.json();

    if (sp_arr.length === 0) {
        document.querySelector("main").innerHTML = `<h4 class="text-danger text-center mt-4">Không có sản phẩm nào!</h4>`;
        return;
    }

    let str = "";
    sp_arr.forEach(sp => str += hien1sp(sp));

    document.querySelector("main").innerHTML = `
      <div class='listsp'>
        <h2 class="text-primary mb-3">📂 Sản phẩm theo loại</h2>
        <div id='data' class="d-flex flex-wrap gap-3">${str}</div>
      </div>`;
};

// ======================= MENU LOẠI =======================
const hienmenu = async () => {
    let res = await fetch("http://localhost:3000/loai");
    let loai_arr = await res.json();
    let str = `<a href="index.html">Trang chủ</a>`;
    loai_arr.forEach(loai => {
        str += `<a href="#" onclick="hiensptheoloai(${loai.id})">${loai.ten_loai}</a>`;
    });
    document.querySelector("nav").innerHTML = str;
};

// ======================= CHI TIẾT SẢN PHẨM =======================
const xemchitiet = async (id) => {
    let res = await fetch(`http://localhost:3000/san_pham/${id}`);
    let sp = await res.json();

    if (!sp || !sp.ten_sp) {
        document.querySelector("main").innerHTML = `<h3 class="text-danger">Không tìm thấy sản phẩm!</h3>`;
        return;
    }

    let str = `
      <div id='left'> 
          <img src='${sp.hinh}' alt='${sp.ten_sp}' width="250" class="rounded shadow-sm"> 
      </div>
      <div id='right'>
          <h3>${sp.ten_sp}</h3> 
          <p>Giá: ${Number(sp.gia).toLocaleString('vi')} VNĐ</p>
          <p>Ngày: ${sp.ngay}</p>
          <input type='number' id='soluong' value='1' min='1' class="form-control w-25 d-inline">
          <button class="btn btn-success mt-2" onclick="addtocart(${sp.id}, Number(document.getElementById('soluong').value))">🛒 Thêm vào giỏ</button>
          <a href="index.html" class="btn btn-secondary mt-2">⬅ Quay lại</a>
      </div>`;

    document.querySelector("main").innerHTML = `
      <div class='detail d-flex gap-4 p-4'>
        ${str}
      </div>`;
};

// ======================= GIỎ HÀNG =======================
const addtocart = async (id, so_luong = 1) => {
    let res = await fetch(`http://localhost:3000/san_pham/${id}`);
    let sp = await res.json();

    if (!sp) {
        alert("Không tìm thấy sản phẩm!");
        return;
    }

    sp.so_luong = so_luong;
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    let index = cart.findIndex(item => item.id == id);
    if (index >= 0) cart[index].so_luong += so_luong;
    else cart.push(sp);

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("✅ Đã thêm vào giỏ: " + sp.ten_sp);
};

// ✅ Giỏ hàng hiển thị đẹp
const hiengiohang = () => {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        document.querySelector("main").innerHTML = `
          <div class="text-center p-5">
            <h2 class='text-danger'>🛒 Giỏ hàng trống!</h2>
            <a href="index.html" class="btn btn-primary mt-3">Tiếp tục mua hàng</a>
          </div>`;
        return;
    }

    let tong_sl = 0, tong_tien = 0;
    let rows = cart.map(sp => {
        let tien = sp.gia * sp.so_luong;
        tong_sl += sp.so_luong;
        tong_tien += tien;
        return `
          <tr>
            <td><img src="${sp.hinh}" width="80" class="rounded"></td>
            <td>${sp.ten_sp}</td>
            <td>${Number(sp.gia).toLocaleString('vi')}</td>
            <td>${sp.so_luong}</td>
            <td class="text-danger">${tien.toLocaleString('vi')}</td>
            <td><button class="btn btn-sm btn-danger" onclick="removeFromCart(${sp.id})">Xóa</button></td>
          </tr>`;
    }).join("");

    document.querySelector("main").innerHTML = `
      <div class="p-4 bg-white shadow rounded">
        <h3 class="text-primary mb-3">Giỏ hàng của bạn</h3>
        <table class="table table-bordered text-center align-middle">
          <thead class="table-dark">
            <tr>
              <th>Hình</th><th>Tên SP</th><th>Giá</th><th>SL</th><th>Thành tiền</th><th>Xóa</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="text-end mt-3">
          <h5>Tổng số lượng: ${tong_sl}</h5>
          <h4 class="text-success">Tổng cộng: ${tong_tien.toLocaleString('vi')} VNĐ</h4>
        </div>
        <div class="d-flex justify-content-between mt-3">
          <a href="index.html" class="btn btn-info">⬅ Tiếp tục mua hàng</a>
          <button class="btn btn-danger" onclick="clearCart()">🗑 Xóa giỏ hàng</button>
        </div>
      </div>`;
};

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart = cart.filter(item => item.id != id);
    localStorage.setItem("cart", JSON.stringify(cart));
    hiengiohang();
}

function clearCart() {
    localStorage.removeItem("cart");
    hiengiohang();
}
