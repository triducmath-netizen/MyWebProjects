// Gọi hàm máy chủ trả về danh sách và đọc hết mọi dòng.
// Máy chủ chỉ trả tối đa 1000 dòng mỗi lần đọc; phần sau bị cắt mà không báo lỗi.
// Hàm được gọi phải có thứ tự sắp xếp cố định (order by đến cột không trùng).
const PAGE = 1000;

export async function rpcAll(sb, name) {
  const out = [];
  for (;;) {
    const { data, error } = await sb.rpc(name).range(out.length, out.length + PAGE - 1);
    if (error) return { data: null, error };
    out.push(...(data || []));
    if ((data || []).length < PAGE) return { data: out, error: null };
  }
}
