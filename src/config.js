// ---- Service definitions ----
// Add a service by adding an entry here — the kiosk grid, staff dropdowns,
// display board, and ticket numbering all derive from this array.
export const SERVICES = [
  { id: "license", prefix: "A", name: "New License / ID", color: "#38bdf8" },
  { id: "renewal", prefix: "B", name: "Renewal", color: "#34d399" },
  { id: "register", prefix: "C", name: "Vehicle Registration", color: "#fbbf24" },
  { id: "testing", prefix: "D", name: "Written / Road Test", color: "#f472b6" },
  { id: "titles", prefix: "E", name: "Titles & Transfers", color: "#a78bfa" },
  { id: "other", prefix: "F", name: "Other Services", color: "#fb923c" },
];

export const COUNTERS = [1, 2, 3, 4];

export const STORAGE_KEY = "dmv_queue_state_v1";
export const THEME_KEY = "dmv_theme";
export const CHANNEL_NAME = "dmv_queue";
export const BOARD_LAYOUT_KEY = "dmv_board_layout"; // "grid" | "list"

export const svcByPrefix = (p) => SERVICES.find((s) => s.prefix === p);
export const svcById = (id) => SERVICES.find((s) => s.id === id);
