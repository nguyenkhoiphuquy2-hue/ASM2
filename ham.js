
class SanPham {
  constructor(ten_sp, gia, giam_gia, id_loai, hinh, ngay, mau = "", xem = 0, hot = 0, an = 0) {
    this.ten_sp = ten_sp;
    this.gia = Number(gia) || 0;
    this.giam_gia = Number(giam_gia) || 0;
    this.id_loai = id_loai;
    this.hinh = hinh;
    this.ngay = ngay;
    this.mau = mau;
    this.xem = xem;
    this.hot = hot;
    this.an = an;
  }

  set gangia(newval) {
    this.gia = newval >= 0 ? Number(newval) : 0;
  }

  get layngay() {
    const n = Math.floor((new Date() - new Date(this.ngay)) / (1000 * 60 * 60 * 24));
    return n === 0 ? "Hôm nay" : `${n} ngày`;
  }

  ten_hoa() {
    return (this.ten_sp || "").toUpperCase();
  }

  gia_vnd() {
    return Number(this.gia).toLocaleString("vi-VN") + "₫";
  }
}


function hien_ds_san_pham() {
  fetch("http://localhost:3000/san_pham")
    .then(res => {
      if (!res.ok) throw new Error("Không thể tải danh sách sản phẩm");
      return res.json();
    })
    .then(listsp => {
      let html = `
        <div class="sanpham_ds">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4>Danh sách sản phẩm</h4>
            <button class="btn btn-primary" onclick="hien_form_them_sp()">+ Thêm sản phẩm</button>
          </div>
      `;

      if (!Array.isArray(listsp) || listsp.length === 0) {
        html += `<p>Chưa có sản phẩm nào.</p>`;
      } else {
        listsp.forEach(sp => {
          const obj = new SanPham(sp.ten_sp, sp.gia, sp.giam_gia, sp.id_loai, sp.hinh, sp.ngay, sp.mau_sac, sp.xem, sp.hot);
          html += hien_mot_sp(obj, sp.id);
        });
      }

      html += `</div>`;
      document.querySelector("main").innerHTML = html;
    })
    .catch(err => {
      console.error(err);
      document.querySelector("main").innerHTML = `<p class="text-danger">❌ Không thể tải dữ liệu sản phẩm (${err.message}).</p>`;
    });
}

// ========================
// 🧾 HIỂN THỊ 1 SẢN PHẨM
// ========================
function hien_mot_sp(sp, id) {
  const src = sp.hinh || "img/no-image.png";
  const id_str = typeof id === "string" ? `'${id}'` : id; // ✅ xử lý id chuỗi hoặc số
  return `
    <p class="d-flex justify-content-between align-items-center border-bottom py-2">
      <span style="display:flex; align-items:center; gap:10px;">
        <img src="${src}" width="60" height="60" style="object-fit:cover; border-radius:8px;">
        <strong>${sp.ten_hoa()}</strong>
      </span>
      <span>${sp.gia_vnd()}</span>
      <span>${sp.layngay}</span>
      <span>${sp.hot == 1 ? "🔥 Nổi bật" : "Thường"}</span>
      <span>
        <button class="btn btn-warning btn-sm" onclick="hien_form_sua_sp(${id_str})">Sửa</button>
        <button class="btn btn-danger btn-sm" onclick="xoasp(${id_str})">Xóa</button>
      </span>
    </p>
  `;
}

// ========================
// 🧱 FORM THÊM
// ========================
async function hien_form_them_sp() {
  // ✅ đổi categories -> loai (phù hợp db.json của bạn)
  const loai = await fetch("http://localhost:3000/loai").then(r => r.json()).catch(() => []);
  const opt = loai.map(c => `<option value="${c.id}">${c.ten_loai || c.name}</option>`).join("");

  const str = `
  <div class="formthemsp bg-white p-4 rounded shadow mx-auto">
    <h2 class="text-center mb-3">THÊM SẢN PHẨM</h2>
    <div class="mb-3">
      <label class="form-label">Tên sản phẩm</label>
      <input type="text" id="ten_sp" class="form-control" placeholder="Nhập tên sản phẩm">
    </div>

    <div class="mb-3">
      <label class="form-label">Giá (VNĐ)</label>
      <input type="number" id="gia" class="form-control" value="0">
    </div>

    <div class="mb-3">
      <label class="form-label">Giảm giá (%)</label>
      <input type="number" id="giam_gia" class="form-control" value="0">
    </div>

    <div class="mb-3">
      <label class="form-label">Loại sản phẩm</label>
      <select id="id_loai" class="form-select">${opt}</select>
    </div>

    <div class="mb-3">
      <label class="form-label">Hình ảnh</label>
      <input type="file" id="hinh_file" class="form-control" accept="image/*" onchange="xemtruocAnh(event)">
      <div class="text-center mt-3">
        <img id="preview" src="" style="max-width:200px; display:none; border-radius:8px; object-fit:cover;">
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label">Ngày nhập</label>
      <input type="date" id="ngay" class="form-control" value="${new Date().toISOString().split('T')[0]}">
    </div>

    <div class="d-grid gap-2">
      <button class="btn btn-success" onclick="guip_sp()">Lưu sản phẩm</button>
      <button class="btn btn-secondary" onclick="hien_ds_san_pham()">Hủy</button>
    </div>
  </div>
  `;
  document.querySelector("main").innerHTML = str;
}

// ========================
// 🖼️ XEM TRƯỚC ẢNH
// ========================
function xemtruocAnh(event) {
  const file = event.target.files && event.target.files[0];
  const preview = document.getElementById("preview");
  if (file && preview) {
    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  } else if (preview) {
    preview.src = "";
    preview.style.display = "none";
  }
}

// ========================
// 🚀 THÊM SẢN PHẨM
// ========================
function guip_sp() {
  const ten = document.getElementById("ten_sp").value.trim();
  const gia = document.getElementById("gia").value;
  const giam_gia = document.getElementById("giam_gia").value;
  const id_loai = document.getElementById("id_loai").value;
  const ngay = document.getElementById("ngay").value;
  const fileInput = document.getElementById("hinh_file");

  if (!ten) return alert("⚠️ Nhập tên sản phẩm!");

  const sendData = (hinhBase64 = "") => {
    const payload = { ten_sp: ten, gia: Number(gia), giam_gia: Number(giam_gia), id_loai, hinh: hinhBase64, ngay, hot: 0 };
    fetch("http://localhost:3000/san_pham", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(r => r.json())
      .then(() => {
        alert("✅ Đã thêm sản phẩm.");
        hien_ds_san_pham();
      })
      .catch(err => alert("❌ Lỗi khi thêm: " + err));
  };

  if (fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = e => sendData(e.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else sendData("");
}

function xoasp(id) {
  if (!confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
  fetch(`http://localhost:3000/san_pham/${id}`, { method: "DELETE" })
    .then(() => {
      alert("🗑️ Đã xóa sản phẩm!");
      hien_ds_san_pham();
    })
    .catch(err => alert("❌ Lỗi khi xóa: " + err));
}


function hien_form_sua_sp(id) {
  Promise.all([
    fetch(`http://localhost:3000/san_pham/${id}`).then(r => r.ok ? r.json() : null),
    fetch("http://localhost:3000/loai").then(r => r.json()).catch(() => []),
  ])
    .then(([sp, loai]) => {
      if (!sp) return alert("Không tìm thấy sản phẩm.");

      const opt = loai.map(c => `
        <option value="${c.id}" ${sp.id_loai == c.id ? "selected" : ""}>${c.ten_loai || c.name}</option>
      `).join("");

      const ngayValue = sp.ngay ? new Date(sp.ngay).toISOString().split("T")[0] : "";

      const form = `
        <div class="formthemsp bg-white p-4 rounded shadow mx-auto">
          <h2 class="text-center mb-3">✏️ SỬA SẢN PHẨM</h2>

          <div class="mb-3">
            <label class="form-label">Tên sản phẩm</label>
            <input type="text" id="ten_sp" class="form-control" value="${sp.ten_sp || ""}">
          </div>

          <div class="mb-3">
            <label class="form-label">Giá (VNĐ)</label>
            <input type="number" id="gia" class="form-control" value="${sp.gia || 0}">
          </div>

          <div class="mb-3">
            <label class="form-label">Giảm giá (%)</label>
            <input type="number" id="giam_gia" class="form-control" value="${sp.giam_gia || 0}">
          </div>

          <div class="mb-3">
            <label class="form-label">Loại sản phẩm</label>
            <select id="id_loai" class="form-select">${opt}</select>
          </div>

          <div class="mb-3">
            <label class="form-label">Hình ảnh (chọn file mới nếu muốn đổi)</label>
            <input type="file" id="hinh_file" class="form-control" accept="image/*" onchange="xemtruocAnh(event)">
            <div class="text-center mt-3">
              <img id="preview" src="${sp.hinh || "img/no-image.png"}" data-old="${sp.hinh || ""}" style="max-width:200px; border-radius:8px; object-fit:cover;">
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label">Ngày nhập</label>
            <input type="date" id="ngay" class="form-control" value="${ngayValue}">
          </div>

          <div class="d-grid gap-2">
            <button class="btn btn-success" onclick="capnhat_sp('${sp.id}')">💾 Cập nhật</button>
            <button class="btn btn-secondary" onclick="hien_ds_san_pham()">Hủy</button>
          </div>
        </div>
      `;
      document.querySelector("main").innerHTML = form;
    })
    .catch(err => alert("❌ Lỗi khi tải sản phẩm: " + err));
}

// ========================
// 💾 CẬP NHẬT SẢN PHẨM
// ========================
function capnhat_sp(id) {
  const ten = document.getElementById("ten_sp").value.trim();
  const gia = document.getElementById("gia").value;
  const giam_gia = document.getElementById("giam_gia").value;
  const id_loai = document.getElementById("id_loai").value;
  const ngay = document.getElementById("ngay").value;
  const fileInput = document.getElementById("hinh_file");
  const preview = document.getElementById("preview");
  const oldHinh = preview?.dataset.old || "";

  if (!ten) return alert("⚠️ Vui lòng nhập tên sản phẩm!");

  const sendData = (hinhBase64 = oldHinh) => {
    const payload = { ten_sp: ten, gia: Number(gia), giam_gia: Number(giam_gia), id_loai, ngay, hinh: hinhBase64 };
    fetch(`http://localhost:3000/san_pham/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(r => {
        if (!r.ok) throw new Error("Cập nhật thất bại");
        return r.json();
      })
      .then(() => {
        alert("✅ Cập nhật thành công!");
        hien_ds_san_pham();
      })
      .catch(err => alert("❌ Lỗi khi cập nhật: " + err));
  };

  if (fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = e => sendData(e.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else sendData(oldHinh);
}

// ========================
// 🚀 KHỞI ĐỘNG
// ========================
document.addEventListener("DOMContentLoaded", hien_ds_san_pham);
