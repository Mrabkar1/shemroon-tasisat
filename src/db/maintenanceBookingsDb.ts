import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createRequire } from "module";

export interface MaintenanceBookingRow {
  id: string;
  tracking_code: string;
  trackingCode: string;
  full_name: string;
  fullName: string;
  phone_number: string;
  phoneNumber: string;
  city: string;
  address: string;
  equipment_type: string;
  equipmentType: string;
  equipment_model: string;
  equipmentModel: string;
  service_type: string;
  serviceType: string;
  service_type_label: string;
  serviceTypeLabel: string;
  maintenance_plan: "one_time" | "seasonal" | "annual_vip";
  maintenancePlan: "one_time" | "seasonal" | "annual_vip";
  urgency_level: "normal" | "urgent" | "emergency";
  urgencyLevel: "normal" | "urgent" | "emergency";
  preferred_date: string;
  preferredDate: string;
  preferred_time: string;
  preferredTime: string;
  description: string;
  assigned_technician?: string;
  assignedTechnician?: string;
  status: "pending" | "scheduled" | "in_progress" | "completed" | "cancelled";
  created_at: string;
  createdAt: string;
  updated_at: string;
  updatedAt: string;
}

export const MAINTENANCE_BOOKINGS_DDL = `
CREATE TABLE IF NOT EXISTS maintenance_bookings (
  id TEXT PRIMARY KEY,
  tracking_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  equipment_type TEXT NOT NULL,
  equipment_model TEXT,
  service_type TEXT NOT NULL,
  service_type_label TEXT NOT NULL,
  maintenance_plan TEXT DEFAULT 'one_time',
  urgency_level TEXT DEFAULT 'normal',
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  description TEXT,
  assigned_technician TEXT,
  status TEXT DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_maintenance_bookings_phone ON maintenance_bookings(phone_number);
CREATE INDEX IF NOT EXISTS idx_maintenance_bookings_status ON maintenance_bookings(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_bookings_city ON maintenance_bookings(city);
`.trim();

const DATA_DIR = path.join(process.cwd(), "data");
const JSON_TABLE_FILE = path.join(DATA_DIR, "maintenance_bookings.json");
const SQLITE_DB_FILE = path.join(DATA_DIR, "maintenance_bookings.sqlite");

const INITIAL_SEED_ROWS: MaintenanceBookingRow[] = [
  {
    id: "mb-1001",
    tracking_code: "BF-554422",
    trackingCode: "BF-554422",
    full_name: "مهندس مهدی ابکار",
    fullName: "مهندس مهدی ابکار",
    phone_number: "09121234567",
    phoneNumber: "09121234567",
    city: "تهران",
    address: "تهران، خیابان ولیعصر، برج ونک، طبقه ۴",
    equipment_type: "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
    equipmentType: "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
    equipment_model: "زنت افقی ۸۰۰۰ CFM کوپل مستقیم",
    equipmentModel: "زنت افقی ۸۰۰۰ CFM کوپل مستقیم",
    service_type: "maintenance",
    serviceType: "maintenance",
    service_type_label: "سرویس دوره‌ای و شستشوی پد سلولزی زنت",
    serviceTypeLabel: "سرویس دوره‌ای و شستشوی پد سلولزی زنت",
    maintenance_plan: "seasonal",
    maintenancePlan: "seasonal",
    urgency_level: "normal",
    urgencyLevel: "normal",
    preferred_date: "1405/07/10",
    preferredDate: "1405/07/10",
    preferredTime: "صبح (8 الی 12)",
    preferred_time: "صبح (8 الی 12)",
    description: "بازدید فصلی، تست ترموستات لمسی وای‌فای و بررسی کویل آبگرم پیش از فصل سرما",
    assigned_technician: "مهندس مهران کریمی",
    assignedTechnician: "مهندس مهران کریمی",
    status: "scheduled",
    created_at: "1405/07/06",
    createdAt: "1405/07/06",
    updated_at: "1405/07/06",
    updatedAt: "1405/07/06",
  },
  {
    id: "mb-1002",
    tracking_code: "BF-782910",
    trackingCode: "BF-782910",
    full_name: "دکتر سهیلا شریفی",
    fullName: "دکتر سهیلا شریفی",
    phone_number: "09128884411",
    phoneNumber: "09128884411",
    city: "تهران",
    address: "شمیرانات، زعفرانیه، خیابان مقدس اردبیلی، پلاک ۲۸",
    equipment_type: "مینی چیلر و فن‌کویل شمرون تاسیسات",
    equipmentType: "مینی چیلر و فن‌کویل شمرون تاسیسات",
    equipment_model: "مینی چیلر ۵ تن اینورتر + ۶ عدد فن‌کویل سقفی",
    equipmentModel: "مینی چیلر ۵ تن اینورتر + ۶ عدد فن‌کویل سقفی",
    service_type: "acid-wash",
    serviceType: "acid-wash",
    service_type_label: "اسیدشویی مبدل، هواگیری مدار و تنظیم فشار گاز",
    serviceTypeLabel: "اسیدشویی مبدل، هواگیری مدار و تنظیم فشار گاز",
    maintenance_plan: "annual_vip",
    maintenancePlan: "annual_vip",
    urgency_level: "urgent",
    urgencyLevel: "urgent",
    preferred_date: "1405/07/08",
    preferredDate: "1405/07/08",
    preferred_time: "ظهر (12 الی 16)",
    preferredTime: "ظهر (12 الی 16)",
    description: "سرویس کامل سالیانه مینی‌چیلر و تعویض فیلترهای دستگاه تصفیه آب ۶ مرحله‌ای",
    assigned_technician: "تکنسین کاظمی",
    assignedTechnician: "تکنسین کاظمی",
    status: "pending",
    created_at: "1405/07/06",
    createdAt: "1405/07/06",
    updated_at: "1405/07/06",
    updatedAt: "1405/07/06",
  },
  {
    id: "mb-1003",
    tracking_code: "BF-910344",
    trackingCode: "BF-910344",
    full_name: "مهندس مهدی ابکار",
    fullName: "مهندس مهدی ابکار",
    phone_number: "09121234567",
    phoneNumber: "09121234567",
    city: "تهران",
    address: "تهران، شهرک غرب، بلوار فرحزادی، برج افق، واحد ۱۲",
    equipment_type: "دستگاه تصفیه آب ۶ مرحله‌ای تایوانی (ANMAX / AQUA-e)",
    equipmentType: "دستگاه تصفیه آب ۶ مرحله‌ای تایوانی (ANMAX / AQUA-e)",
    equipment_model: "مدل ۶ مرحله‌ای زیرسینکی تایوانی با ممبران فیلمتک",
    equipmentModel: "مدل ۶ مرحله‌ای زیرسینکی تایوانی با ممبران فیلمتک",
    service_type: "repair",
    serviceType: "repair",
    service_type_label: "تعویض فیلترهای ۶ مرحله‌ای، تست TDS و تنظیم سوئیچ High Pressure",
    serviceTypeLabel: "تعویض فیلترهای ۶ مرحله‌ای، تست TDS و تنظیم سوئیچ High Pressure",
    maintenance_plan: "seasonal",
    maintenancePlan: "seasonal",
    urgency_level: "urgent",
    urgencyLevel: "urgent",
    preferred_date: "1405/07/06",
    preferredDate: "1405/07/06",
    preferred_time: "صبح (8 الی 12)",
    preferredTime: "صبح (8 الی 12)",
    description: "تکنسین در محل حضور دارد و در حال تعویض ممبران ۱۳ لایه فیلمتک و تست فشار مخزن است.",
    assigned_technician: "مهندس رضا محمدی",
    assignedTechnician: "مهندس رضا محمدی",
    status: "in_progress",
    created_at: "1405/07/05",
    createdAt: "1405/07/05",
    updated_at: "1405/07/06",
    updatedAt: "1405/07/06",
  },
  {
    id: "mb-1004",
    tracking_code: "BF-339120",
    trackingCode: "BF-339120",
    full_name: "مهندس مهدی ابکار",
    fullName: "مهندس مهدی ابکار",
    phone_number: "09121234567",
    phoneNumber: "09121234567",
    city: "تهران",
    address: "تهران، نیاوران، خیابان باهنر، مجتمع کوهستان",
    equipment_type: "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
    equipmentType: "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
    equipment_model: "زنت ۵۰۰۰ CFM سقفی کم‌صدا",
    equipmentModel: "زنت ۵۰۰۰ CFM سقفی کم‌صدا",
    service_type: "installation",
    serviceType: "installation",
    service_type_label: "نصب، راه‌اندازی اولیه و بالانس دمپرهای هواساز زنت",
    serviceTypeLabel: "نصب، راه‌اندازی اولیه و بالانس دمپرهای هواساز زنت",
    maintenance_plan: "annual_vip",
    maintenancePlan: "annual_vip",
    urgency_level: "normal",
    urgencyLevel: "normal",
    preferred_date: "1405/06/28",
    preferredDate: "1405/06/28",
    preferred_time: "عصر (16 الی 20)",
    preferredTime: "عصر (16 الی 20)",
    description: "نصب کامل دستگاه، تست اینورتر، آب‌بندی تشتک استیل و تحویل برگ گارانتی ۲۴ ماهه انجام شد.",
    assigned_technician: "مهندس مهران کریمی",
    assignedTechnician: "مهندس مهران کریمی",
    status: "completed",
    created_at: "1405/06/25",
    createdAt: "1405/06/25",
    updated_at: "1405/06/28",
    updatedAt: "1405/06/28",
  },
];

class MaintenanceBookingsDatabase {
  private rows: MaintenanceBookingRow[] = [];
  private sqliteDb: any = null;
  private storageEngine: "node:sqlite + json_mirror" | "persistent_json_table" = "persistent_json_table";

  constructor() {
    this.initStorage();
  }

  private initStorage() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch {
      // Ignore directory creation errors in restricted environments
    }

    // 1. Load existing rows from persistent JSON table file or seed initial data
    try {
      if (fs.existsSync(JSON_TABLE_FILE)) {
        const raw = fs.readFileSync(JSON_TABLE_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.rows = parsed;
          let addedMissingSeed = false;
          for (const seedRow of INITIAL_SEED_ROWS) {
            if (!this.rows.some((r) => r.id === seedRow.id || r.tracking_code === seedRow.tracking_code)) {
              this.rows.push(seedRow);
              addedMissingSeed = true;
            }
          }
          if (addedMissingSeed) {
            this.persistJsonMirror();
          }
        } else {
          this.rows = [...INITIAL_SEED_ROWS];
          this.persistJsonMirror();
        }
      } else {
        this.rows = [...INITIAL_SEED_ROWS];
        this.persistJsonMirror();
      }
    } catch {
      this.rows = [...INITIAL_SEED_ROWS];
    }

    // 2. Initialize native SQLite table (`maintenance_bookings`) if node:sqlite is available
    try {
      const req = createRequire(import.meta.url);
      const sqliteModule = req("node:sqlite");
      if (sqliteModule && sqliteModule.DatabaseSync) {
        this.sqliteDb = new sqliteModule.DatabaseSync(SQLITE_DB_FILE);
        this.sqliteDb.exec(MAINTENANCE_BOOKINGS_DDL);
        this.storageEngine = "node:sqlite + json_mirror";

        // Load existing SQLite rows if present so newer SQLite writes are never overwritten by a stale JSON mirror
        const existingCountRow = this.sqliteDb.prepare(`SELECT COUNT(*) as cnt FROM maintenance_bookings`).get();
        const existingCount = Number(existingCountRow?.cnt || 0);

        const upsertStmt = this.sqliteDb.prepare(`
          INSERT OR IGNORE INTO maintenance_bookings (
            id, tracking_code, full_name, phone_number, city, address,
            equipment_type, equipment_model, service_type, service_type_label,
            maintenance_plan, urgency_level, preferred_date, preferred_time,
            description, assigned_technician, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const r of this.rows) {
          upsertStmt.run(
            r.id,
            r.tracking_code,
            r.full_name,
            r.phone_number,
            r.city,
            r.address,
            r.equipment_type,
            r.equipment_model || "",
            r.service_type,
            r.service_type_label,
            r.maintenance_plan,
            r.urgency_level,
            r.preferred_date,
            r.preferred_time,
            r.description || "",
            r.assigned_technician || null,
            r.status,
            r.created_at,
            r.updated_at
          );
        }

        if (existingCount > 0) {
          const dbRows = this.sqliteDb.prepare(`SELECT * FROM maintenance_bookings ORDER BY rowid DESC`).all() as any[];
          if (Array.isArray(dbRows) && dbRows.length > 0) {
            this.rows = dbRows.map((d) => ({
              id: d.id,
              tracking_code: d.tracking_code,
              trackingCode: d.tracking_code,
              full_name: d.full_name,
              fullName: d.full_name,
              phone_number: d.phone_number,
              phoneNumber: d.phone_number,
              city: d.city,
              address: d.address,
              equipment_type: d.equipment_type,
              equipmentType: d.equipment_type,
              equipment_model: d.equipment_model || "",
              equipmentModel: d.equipment_model || "",
              service_type: d.service_type,
              serviceType: d.service_type,
              service_type_label: d.service_type_label,
              serviceTypeLabel: d.service_type_label,
              maintenance_plan: d.maintenance_plan,
              maintenancePlan: d.maintenance_plan,
              urgency_level: d.urgency_level,
              urgencyLevel: d.urgency_level,
              preferred_date: d.preferred_date,
              preferredDate: d.preferred_date,
              preferred_time: d.preferred_time,
              preferredTime: d.preferred_time,
              description: d.description || "",
              assigned_technician: d.assigned_technician || undefined,
              assignedTechnician: d.assigned_technician || undefined,
              status: d.status,
              created_at: d.created_at,
              createdAt: d.created_at,
              updated_at: d.updated_at,
              updatedAt: d.updated_at,
            }));
            this.persistJsonMirror();
          }
        }
      }
    } catch {
      // Fallback to persistent JSON table smoothly
      this.storageEngine = "persistent_json_table";
    }
  }

  private persistJsonMirror() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(JSON_TABLE_FILE, JSON.stringify(this.rows, null, 2), "utf-8");
    } catch {
      // Ignore write error in read-only containers
    }
  }

  public getTableMetadata() {
    return {
      tableName: "maintenance_bookings",
      storageEngine: this.storageEngine,
      ddl: MAINTENANCE_BOOKINGS_DDL,
      totalRows: this.rows.length,
      columns: [
        "id",
        "tracking_code",
        "full_name",
        "phone_number",
        "city",
        "address",
        "equipment_type",
        "equipment_model",
        "service_type",
        "service_type_label",
        "maintenance_plan",
        "urgency_level",
        "preferred_date",
        "preferred_time",
        "description",
        "assigned_technician",
        "status",
        "created_at",
        "updated_at",
      ],
    };
  }

  public getAll(filters?: { phone?: string; status?: string; city?: string }): MaintenanceBookingRow[] {
    let result = [...this.rows];
    if (filters?.phone) {
      const q = filters.phone.trim();
      result = result.filter((r) => r.phone_number.includes(q));
    }
    if (filters?.status && filters.status !== "all") {
      result = result.filter((r) => r.status === filters.status);
    }
    if (filters?.city && filters.city !== "all") {
      result = result.filter((r) => r.city === filters.city);
    }
    return result;
  }

  public findByCodeOrId(codeOrId: string): MaintenanceBookingRow | null {
    const clean = codeOrId.trim().toLowerCase();
    const found = this.rows.find(
      (r) => r.tracking_code.toLowerCase() === clean || r.id.toLowerCase() === clean
    );
    return found || null;
  }

  public insert(input: {
    fullName: string;
    phoneNumber: string;
    city: string;
    address: string;
    equipmentType?: string;
    equipmentModel?: string;
    serviceType: string;
    serviceTypeLabel: string;
    maintenancePlan?: "one_time" | "seasonal" | "annual_vip";
    urgencyLevel?: "normal" | "urgent" | "emergency";
    preferredDate: string;
    preferredTime: string;
    description?: string;
    assignedTechnician?: string;
    status?: "pending" | "scheduled" | "in_progress" | "completed" | "cancelled";
  }): MaintenanceBookingRow {
    const id = "mb-" + Date.now().toString(36) + "-" + crypto.randomBytes(3).toString("hex");
    let trackingCode = `BF-${crypto.randomInt(100000, 1000000)}`;
    let attempts = 0;
    while (this.rows.some((r) => r.tracking_code === trackingCode) && attempts < 20) {
      trackingCode = `BF-${crypto.randomInt(100000, 1000000)}`;
      attempts++;
    }
    const nowFa = new Date().toLocaleDateString("fa-IR-u-nu-latn");

    const equipmentType = (input.equipmentType || "دستگاه زنت / سیستم تهویه مطبوع").trim();
    const equipmentModel = (input.equipmentModel || "").trim();
    const maintenancePlan = input.maintenancePlan || "one_time";
    const urgencyLevel = input.urgencyLevel || "normal";
    const status = input.status || (input.assignedTechnician ? "scheduled" : "pending");

    const newRow: MaintenanceBookingRow = {
      id,
      tracking_code: trackingCode,
      trackingCode,
      full_name: input.fullName.trim(),
      fullName: input.fullName.trim(),
      phone_number: input.phoneNumber.trim(),
      phoneNumber: input.phoneNumber.trim(),
      city: (input.city || "تهران").trim(),
      address: input.address.trim(),
      equipment_type: equipmentType,
      equipmentType,
      equipment_model: equipmentModel,
      equipmentModel,
      service_type: input.serviceType.trim(),
      serviceType: input.serviceType.trim(),
      service_type_label: input.serviceTypeLabel.trim(),
      serviceTypeLabel: input.serviceTypeLabel.trim(),
      maintenance_plan: maintenancePlan,
      maintenancePlan,
      urgency_level: urgencyLevel,
      urgencyLevel,
      preferred_date: input.preferredDate.trim(),
      preferredDate: input.preferredDate.trim(),
      preferred_time: input.preferredTime.trim(),
      preferredTime: input.preferredTime.trim(),
      description: (input.description || "").trim(),
      assigned_technician: input.assignedTechnician,
      assignedTechnician: input.assignedTechnician,
      status,
      created_at: nowFa,
      createdAt: nowFa,
      updated_at: nowFa,
      updatedAt: nowFa,
    };

    this.rows.unshift(newRow);
    this.persistJsonMirror();

    if (this.sqliteDb) {
      try {
        const stmt = this.sqliteDb.prepare(`
          INSERT INTO maintenance_bookings (
            id, tracking_code, full_name, phone_number, city, address,
            equipment_type, equipment_model, service_type, service_type_label,
            maintenance_plan, urgency_level, preferred_date, preferred_time,
            description, assigned_technician, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          newRow.id,
          newRow.tracking_code,
          newRow.full_name,
          newRow.phone_number,
          newRow.city,
          newRow.address,
          newRow.equipment_type,
          newRow.equipment_model,
          newRow.service_type,
          newRow.service_type_label,
          newRow.maintenance_plan,
          newRow.urgency_level,
          newRow.preferred_date,
          newRow.preferred_time,
          newRow.description,
          newRow.assigned_technician || null,
          newRow.status,
          newRow.created_at,
          newRow.updated_at
        );
      } catch (e) {
        console.error("[SQLite maintenance_bookings insert error]", e);
      }
    }

    return newRow;
  }

  public update(
    idOrCode: string,
    updates: Partial<{
      status: "pending" | "scheduled" | "in_progress" | "completed" | "cancelled";
      assignedTechnician: string;
      preferredDate: string;
      preferredTime: string;
      maintenancePlan: "one_time" | "seasonal" | "annual_vip";
      urgencyLevel: "normal" | "urgent" | "emergency";
      description: string;
    }>
  ): MaintenanceBookingRow | null {
    const row = this.findByCodeOrId(idOrCode);
    if (!row) return null;

    if (updates.status) row.status = updates.status;
    if (updates.assignedTechnician !== undefined) {
      row.assigned_technician = updates.assignedTechnician;
      row.assignedTechnician = updates.assignedTechnician;
    }
    if (updates.preferredDate) {
      row.preferred_date = updates.preferredDate;
      row.preferredDate = updates.preferredDate;
    }
    if (updates.preferredTime) {
      row.preferred_time = updates.preferredTime;
      row.preferredTime = updates.preferredTime;
    }
    if (updates.maintenancePlan) {
      row.maintenance_plan = updates.maintenancePlan;
      row.maintenancePlan = updates.maintenancePlan;
    }
    if (updates.urgencyLevel) {
      row.urgency_level = updates.urgencyLevel;
      row.urgencyLevel = updates.urgencyLevel;
    }
    if (updates.description !== undefined) {
      row.description = updates.description;
    }

    const nowFa = new Date().toLocaleDateString("fa-IR-u-nu-latn");
    row.updated_at = nowFa;
    row.updatedAt = nowFa;

    this.persistJsonMirror();

    if (this.sqliteDb) {
      try {
        const stmt = this.sqliteDb.prepare(`
          UPDATE maintenance_bookings
          SET status = ?, assigned_technician = ?, preferred_date = ?, preferred_time = ?,
              maintenance_plan = ?, urgency_level = ?, description = ?, updated_at = ?
          WHERE id = ?
        `);
        stmt.run(
          row.status,
          row.assigned_technician || null,
          row.preferred_date,
          row.preferred_time,
          row.maintenance_plan,
          row.urgency_level,
          row.description,
          row.updated_at,
          row.id
        );
      } catch (e) {
        console.error("[SQLite maintenance_bookings update error]", e);
      }
    }

    return row;
  }

  public delete(idOrCode: string): boolean {
    const clean = idOrCode.trim().toLowerCase();
    const idx = this.rows.findIndex(
      (r) => r.id.toLowerCase() === clean || r.tracking_code.toLowerCase() === clean
    );
    if (idx === -1) return false;
    const removed = this.rows[idx];
    this.rows.splice(idx, 1);
    this.persistJsonMirror();

    if (this.sqliteDb) {
      try {
        const stmt = this.sqliteDb.prepare(`DELETE FROM maintenance_bookings WHERE id = ?`);
        stmt.run(removed.id);
      } catch (e) {
        console.error("[SQLite maintenance_bookings delete error]", e);
      }
    }
    return true;
  }
}

export const maintenanceBookingsDb = new MaintenanceBookingsDatabase();
