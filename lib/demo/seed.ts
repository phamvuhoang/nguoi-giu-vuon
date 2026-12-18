// Dữ liệu THỬ, tên bịa, số điện thoại bắt đầu bằng 00 để nút "Gọi" không quay trúng ai.
// Xoá cả thư mục này khi nối Supabase.
import type { DB, User } from "../domain/types.ts";

const user = (id: string, n: string, phone: string, x: Partial<User> = {}): User => ({
  id, n, phone, area: "td", ver: "approved", caps: ["work"], skill: ["Hái cà phê"], on: true, jobs: 0, ...x,
});

export const DB_VERSION = 1;

export function seed(): DB {
  return {
    v: DB_VERSION,
    seq: 100,
    users: [
      user("u_coord", "Đỗ Thị Hạnh", "0000000009", { staff: "coord", caps: [], skill: [] }),
      user("u_owner", "Ngô Văn Phú", "0000000001", { caps: ["hire"], skill: [] }),
      user("u_farmer", "Mai Văn Lộc", "0000000002", { caps: ["hire"], skill: [] }),
      user("u_new", "Trần Thị Mây", "0000000003", { ver: "none", caps: ["hire"], skill: [] }),
      user("u_carer", "Hồ Văn Đạt", "0000000004", { skill: ["Hái cà phê", "Thăm vườn định kỳ"], jobs: 12 }),
      user("u_picker", "Lò Thị Xuân", "0000000005", { jobs: 9 }),
      user("u_leader", "Ya Thoan", "0000000006", { caps: ["work", "team"], jobs: 7 }),
      user("u_m1", "Ya Ngân", "0000000007", { jobs: 4 }),
      user("u_m2", "K'Duyên", "0000000008", { jobs: 3, area: "pt" }),
    ],
    teams: [{ id: "T-1", n: "Đội Ya Thoan", lead: "u_leader", members: [{ u: "u_m1", st: "ok" }, { u: "u_m2", st: "ok" }] }],
    props: [
      { id: "V-1", n: "Vườn cà phê Suối Nhỏ", owner: "u_owner", area: "td", m2: 8000, trees: "Cà phê, sầu riêng", road: "Qua cầu treo 300 m, rẽ trái đường đất, cổng gỗ.", notes: "Cổng khoá móc, chìa gửi nhà bên.", care: null },
      { id: "V-2", n: "Rẫy Đồi Thông", owner: "u_farmer", area: "td", m2: 12000, trees: "Cà phê", road: "Từ chợ đi 2 km, rẫy có hàng thông bên phải.", notes: "", care: null },
    ],
    mreq: [], subs: [], visits: [], incidents: [], jobs: [],
    mpay: {}, mhelp: [], verifs: [], avail: {}, notifs: [], audit: [],
  };
}
