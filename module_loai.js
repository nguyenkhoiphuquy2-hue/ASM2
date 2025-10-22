let title_ds = "Quản trị loại sản phẩm";
let title_them = "Thêm loại sản phẩm";

/**
 * 🧩 Hàm tiện ích: đọc JSON an toàn
 * Tránh lỗi khi server trả về "Not Found" hoặc 204 No Content
 */
async function safeJson(res) {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

/**
 * 📦 Lấy danh sách loại sản phẩm
 */
const laydsloai = async () => {
  const res = await fetch("http://localhost:3000/loai");
  if (!res.ok) throw new Error("Không thể tải danh sách loại!");
  return safeJson(res);
};

/**
 * 🔍 Lấy thông tin 1 loại theo id
 */
const layloai = async (id) => {
  const res = await fetch(`http://localhost:3000/loai/${id}`);
  if (!res.ok) throw new Error("Không tìm thấy loại này!");
  return safeJson(res);
};

/**
 * ➕ Thêm loại mới
 */
const themloai = async (data) => {
  const res = await fetch("http://localhost:3000/loai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Không thể thêm loại mới!");
  return safeJson(res);
};

/**
 * ✏️ Sửa loại
 */
const sualoai = async (id, data) => {
  const res = await fetch(`http://localhost:3000/loai/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Không thể sửa loại!");
  return safeJson(res);
};

/**
 * 🗑️ Xóa loại
 */
const xoaloai = async (id) => {
  const res = await fetch(`http://localhost:3000/loai/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Không thể xóa loại!");
  return safeJson(res);
};

export { title_ds, title_them, laydsloai, layloai, themloai, sualoai, xoaloai };
