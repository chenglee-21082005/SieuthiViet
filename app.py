import hashlib
import hmac
import json
import mimetypes
import os
import random
import re
import secrets
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from pymongo import ASCENDING, DESCENDING

from seed_db import (
    calculate_promo_discount,
    calculate_shipping_fee,
    get_db,
    get_mongo_db_name,
    get_next_sequence,
    get_shipping_config,
    hash_password,
    init_db,
    load_dotenv,
    now_str,
)

load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

VALID_TYPES = {"MEAT", "VEGETABLE", "SPICE", "FRUIT", "OTHER", "STARCH"}
VALID_PRODUCT_STATUS = {"ACTIVE", "HIDDEN"}
VALID_ORDER_STATUS = {
    "PENDING",
    "CONFIRMED",
    "PENDING_CHECK",
    "STORE_CONFIRMED",
    "DISPATCHED_TO_CARRIER",
    "FINDING_SHIPPER",
    "SHIPPER_ASSIGNED",
    "SHIPPING",
    "DELIVERY_FAILED",
    "COMPLETED",
    "CANCELLED",
}
VALID_USER_STATUS = {"ACTIVE", "BLOCKED"}

VALID_ROLES = {
    "SUPERADMIN",
    "ADMIN",
    "BRANCH_MANAGER",
    "SHIFT_MANAGER",
    "STAFF",
    "SHIPPER",
    "USER",
    "PREMIUM_USER",
}
VALID_SHIFT_SLOTS = {"MORNING", "AFTERNOON", "EVENING"}
VALID_SHIFT_STATUS = {"SCHEDULED", "CHECKED_IN", "COMPLETED", "ABSENT"}

ROLE_PERMISSIONS = {
    "SUPERADMIN": {
        "stats.view",
        "orders.view",
        "orders.check",
        "orders.confirm",
        "orders.dispatch",
        "orders.assign_shipper",
        "orders.status",
        "orders.simulate",
        "products.view",
        "products.manage",
        "users.view",
        "users.create",
        "users.status",
        "users.assign_role",
        "shifts.view",
        "shifts.manage",
        "shipping.view",
        "shipping.manage",
        "shipper.work",
    },
    "BRANCH_MANAGER": {
        "stats.view",
        "orders.view",
        "orders.check",
        "orders.confirm",
        "orders.dispatch",
        "orders.assign_shipper",
        "orders.status",
        "products.view",
        "products.manage",
        "users.view",
        "shifts.view",
        "shifts.manage",
        "shipping.view",
    },
    "SHIFT_MANAGER": {
        "stats.view",
        "orders.view",
        "orders.check",
        "orders.confirm",
        "orders.dispatch",
        "orders.assign_shipper",
        "orders.status",
        "products.view",
        "shifts.view",
        "shifts.manage",
        "shipping.view",
    },
    "STAFF": {
        "stats.view",
        "orders.view",
        "orders.check",
        "orders.confirm",
        "products.view",
        "shifts.view",
    },
    "SHIPPER": {
        "shipper.work",
        "shifts.view",
    },
    "USER": set(),
    "PREMIUM_USER": set(),
}
ROLE_PERMISSIONS["ADMIN"] = set(ROLE_PERMISSIONS["SUPERADMIN"])

ROLE_PRIORITY = ["SUPERADMIN", "ADMIN", "BRANCH_MANAGER", "SHIFT_MANAGER", "STAFF", "SHIPPER", "PREMIUM_USER", "USER"]


def compute_user_permissions(roles: list) -> list:
    perms = set()
    for r in roles or ["USER"]:
        perms.update(ROLE_PERMISSIONS.get(str(r).upper(), set()))
    return sorted(perms)


def get_primary_role(roles: list) -> str:
    upper_roles = [str(r).upper() for r in (roles or ["USER"])]
    for candidate in ROLE_PRIORITY:
        if candidate in upper_roles:
            return candidate
    return upper_roles[0] if upper_roles else "USER"

SAMPLE_SHIPPERS = [
    {"name": "Nguyễn Văn Hùng", "phone": "0908123456", "vehicle_plate": "59X2-884.12"},
    {"name": "Trần Minh Khoa", "phone": "0934567890", "vehicle_plate": "59T1-412.66"},
    {"name": "Lê Quốc Bảo", "phone": "0978223344", "vehicle_plate": "59P2-901.05"},
    {"name": "Phạm Thanh Tùng", "phone": "0919556677", "vehicle_plate": "59L1-329.40"},
    {"name": "Đỗ Hoàng Long", "phone": "0983445511", "vehicle_plate": "59D2-776.28"},
]


def build_partner_quote(db, raw_items: list, distance_km: float, promo_code: str = ""):
    config = get_shipping_config(db)
    resolved_items = []
    warnings = []
    subtotal = 0

    for idx, entry in enumerate(raw_items or [], start=1):
        pid = entry.get("product_id")
        sku = str(entry.get("sku") or "").strip().upper()
        try:
            qty = int(entry.get("quantity", 1))
        except (TypeError, ValueError):
            qty = 0
        if qty <= 0:
            continue

        prod = None
        if pid is not None and str(pid).strip() != "":
            try:
                prod = db.products.find_one({"product_id": int(pid)}, {"_id": 0})
            except (TypeError, ValueError):
                prod = None
        if not prod and sku:
            prod = db.products.find_one({"sku": sku}, {"_id": 0})

        if not prod:
            warnings.append(f"Mục #{idx}: Không tìm thấy sản phẩm trong siêu thị.")
            continue

        avail = int(prod.get("stock", 0))
        if prod.get("status") != "ACTIVE":
            warnings.append(f"'{prod['name']}' hiện đang tạm ẩn/ngừng bán.")
        elif qty > avail:
            warnings.append(f"'{prod['name']}' đặt {qty} nhưng tồn kho hiện còn {avail}.")

        line_total = int(prod["price"]) * qty
        subtotal += line_total
        resolved_items.append({
            "order_item_id": len(resolved_items) + 1,
            "product_id": int(prod["product_id"]),
            "sku": prod.get("sku") or f"SV-{int(prod['product_id']):04d}",
            "product_name": prod["name"],
            "unit": prod["unit"],
            "unit_price": int(prod["price"]),
            "requested_qty": qty,
            "quantity": qty,
            "stock_available": avail,
            "line_total": line_total,
            "checked": False,
        })

    dist = max(0.5, float(distance_km or config.get("default_distance_km", 3.5)))
    est_ship = calculate_shipping_fee(dist, subtotal, config) if resolved_items else 0
    clean_code, discount_amt, promo_err = calculate_promo_discount(promo_code, subtotal, est_ship, config)
    if promo_err:
        warnings.append(promo_err)
    est_total = max(0, subtotal - discount_amt + est_ship)

    return {
        "items": resolved_items,
        "distance_km": dist,
        "promo_code": clean_code if not promo_err else "",
        "discount_amount": discount_amt,
        "estimated_subtotal": subtotal,
        "estimated_shipping_fee": est_ship,
        "estimated_total": est_total,
        "free_ship_threshold": int(config.get("free_ship_threshold", 300000)),
        "warnings": warnings,
    }


def verify_password(password: str, stored_hash: str) -> bool:
    if not stored_hash or not stored_hash.startswith("pbkdf2$"):
        return False
    try:
        _, salt, hex_digest = stored_hash.split("$", 2)
    except ValueError:
        return False
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000)
    return hmac.compare_digest(dk.hex(), hex_digest)


def get_user_with_roles(db, user_id: int):
    user = db.users.find_one(
        {"user_id": user_id},
        {
            "_id": 0,
            "user_id": 1,
            "email": 1,
            "full_name": 1,
            "phone": 1,
            "address": 1,
            "roles": 1,
            "branch_name": 1,
            "status": 1,
            "created_at": 1,
        },
    )
    if not user:
        return None
    roles = [str(r).upper() for r in (user.get("roles") or ["USER"])]
    permissions = compute_user_permissions(roles)
    primary_role = get_primary_role(roles)
    user["roles"] = roles
    user["primary_role"] = primary_role
    user["permissions"] = permissions
    user["branch_name"] = user.get("branch_name") or ("Toàn hệ thống" if primary_role in ("SUPERADMIN", "ADMIN") else "Chi nhánh Trung tâm")
    user["is_admin"] = any(r in ("ADMIN", "SUPERADMIN") for r in roles)
    user["can_access_admin"] = bool(permissions)
    return user


def get_cart_payload(db, user_id: int):
    cart_doc = db.carts.find_one({"user_id": user_id}, {"_id": 0})
    raw_items = (cart_doc or {}).get("items") or []
    if not raw_items:
        return {"items": [], "total_amount": 0, "total_items": 0}

    pids = [int(it["product_id"]) for it in raw_items]
    prod_map = {
        p["product_id"]: p
        for p in db.products.find({"product_id": {"$in": pids}}, {"_id": 0})
    }

    sorted_raw = sorted(
        raw_items,
        key=lambda x: (x.get("updated_at", ""), -int(x["product_id"])),
        reverse=True,
    )

    items = []
    total_amount = 0
    total_items = 0
    for entry in sorted_raw:
        pid = int(entry["product_id"])
        qty = int(entry.get("quantity", 0))
        p = prod_map.get(pid)
        if not p or qty <= 0:
            continue
        subtotal = p["price"] * qty
        total_amount += subtotal
        total_items += qty
        items.append({
            "product_id": p["product_id"],
            "quantity": qty,
            "name": p["name"],
            "type": p["type"],
            "price": p["price"],
            "original_price": p.get("original_price"),
            "unit": p["unit"],
            "stock": p["stock"],
            "status": p["status"],
            "image_url": p.get("image_url", ""),
            "subtotal": subtotal,
        })

    return {"items": items, "total_amount": total_amount, "total_items": total_items}


def upsert_cart_item(db, user_id: int, product_id: int, quantity: int):
    cart_doc = db.carts.find_one({"user_id": user_id})
    items = list((cart_doc or {}).get("items") or [])
    ts = now_str()

    if quantity <= 0:
        items = [it for it in items if int(it["product_id"]) != product_id]
    else:
        found = False
        for it in items:
            if int(it["product_id"]) == product_id:
                it["quantity"] = quantity
                it["updated_at"] = ts
                found = True
                break
        if not found:
            items.append({"product_id": product_id, "quantity": quantity, "updated_at": ts})

    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": items, "updated_at": ts}},
        upsert=True,
    )


def fetch_orders_with_items(db, user_id=None):
    query = {"user_id": user_id} if user_id is not None else {}
    orders = list(db.orders.find(query, {"_id": 0}).sort("order_id", DESCENDING))
    return orders


SELLER_INFO = {
    "name": "Siêu Thị Việt",
    "tax_code": "0109998888",
    "address": "123 Nguyễn Trãi, Thanh Xuân, Hà Nội",
    "hotline": "1900 6868",
}


def upsert_invoice_for_order(db, order_doc: dict, issued_by: str = "Hệ thống") -> dict:
    """Tạo mới hoặc đồng bộ hóa đơn trong MongoDB (db.invoices) từ đơn hàng."""
    oid = int(order_doc["order_id"])
    existing = db.invoices.find_one({"order_id": oid}, {"_id": 0})
    ts = now_str()

    if existing:
        invoice_id = int(existing["invoice_id"])
        invoice_code = existing["invoice_code"]
        created_at = existing["created_at"]
    else:
        invoice_id = get_next_sequence(db, "invoice_id")
        ymd = (order_doc.get("created_at") or ts)[2:10].replace("-", "")
        invoice_code = f"HD-{ymd}-{invoice_id:04d}"
        created_at = order_doc.get("created_at") or ts

    inv_items = []
    items_subtotal = 0
    for it in order_doc.get("items") or []:
        qty = int(it.get("quantity", 0))
        if qty <= 0:
            continue
        unit_price = int(it.get("unit_price", 0))
        line_total = unit_price * qty
        items_subtotal += line_total
        inv_items.append({
            "product_id": int(it.get("product_id", 0)),
            "sku": it.get("sku", ""),
            "product_name": it.get("product_name", ""),
            "unit": it.get("unit", ""),
            "quantity": qty,
            "unit_price": unit_price,
            "line_total": line_total,
        })

    subtotal = int(order_doc.get("confirmed_subtotal") or order_doc.get("estimated_subtotal") or items_subtotal)
    ship_fee = order_doc.get("actual_shipping_fee")
    if ship_fee is None:
        ship_fee = int(order_doc.get("estimated_shipping_fee") or 0)
    else:
        ship_fee = int(ship_fee)
    discount_amount = int(order_doc.get("discount_amount") or 0)
    total_amount = int(order_doc.get("total_amount") if order_doc.get("total_amount") is not None else max(0, subtotal - discount_amount + ship_fee))

    order_status = str(order_doc.get("status", "PENDING")).upper()
    if order_status == "CANCELLED":
        invoice_status = "CANCELLED"
        payment_status = "CANCELLED"
    elif order_status == "COMPLETED":
        invoice_status = "FINALIZED"
        payment_status = "PAID"
    elif order_status == "DELIVERY_FAILED":
        invoice_status = "FINALIZED"
        payment_status = "UNPAID"
    elif order_status in ("STORE_CONFIRMED", "CONFIRMED", "DISPATCHED_TO_CARRIER", "FINDING_SHIPPER", "SHIPPER_ASSIGNED", "SHIPPING"):
        invoice_status = "FINALIZED"
        payment_status = "UNPAID"
    else:
        invoice_status = "PROVISIONAL"
        payment_status = "UNPAID"

    invoice_doc = {
        "invoice_id": invoice_id,
        "invoice_code": invoice_code,
        "order_id": oid,
        "external_order_code": order_doc.get("external_order_code", ""),
        "source": order_doc.get("source", "WEB"),
        "order_status": order_status,
        "invoice_status": invoice_status,
        "payment_status": payment_status,
        "payment_method": order_doc.get("payment_method", "COD"),
        "seller": dict(SELLER_INFO),
        "buyer": {
            "name": order_doc.get("recipient_name") or order_doc.get("user_full_name") or "Khách lẻ",
            "phone": order_doc.get("phone", ""),
            "address": order_doc.get("shipping_address", ""),
            "email": order_doc.get("user_email", ""),
        },
        "items": inv_items,
        "subtotal": subtotal,
        "shipping_fee": ship_fee,
        "discount_amount": discount_amount,
        "promo_code": order_doc.get("promo_code", ""),
        "total_amount": total_amount,
        "note": order_doc.get("store_note") or order_doc.get("note") or "",
        "issued_by": issued_by or (existing.get("issued_by") if existing else "Hệ thống"),
        "created_at": created_at,
        "updated_at": ts,
    }

    db.invoices.replace_one({"order_id": oid}, dict(invoice_doc), upsert=True)
    db.orders.update_one(
        {"order_id": oid},
        {"$set": {"invoice_id": invoice_id, "invoice_code": invoice_code}},
    )
    order_doc["invoice_id"] = invoice_id
    order_doc["invoice_code"] = invoice_code
    return invoice_doc


class SupermarketHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        pass

    def send_cors_headers(self):
        origin = os.environ.get("CORS_ORIGIN", "*")
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")

    def send_json(self, status_code: int, payload):
        body = json.dumps(payload, ensure_ascii=False, default=str).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, "Invalid Content-Length"
        if length <= 0:
            return {}, None
        if length > 1_048_576:
            return None, "Request body too large"
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            if not isinstance(data, dict):
                return None, "JSON body must be an object"
            return data, None
        except Exception:
            return None, "Invalid JSON payload"

    def authenticate(self, db):
        auth_header = self.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None
        token = auth_header[7:].strip()
        if not token:
            return None
        sess = db.sessions.find_one({"token": token}, {"_id": 0, "user_id": 1})
        if not sess:
            return None
        user = get_user_with_roles(db, int(sess["user_id"]))
        if not user or user["status"] != "ACTIVE":
            return None
        user["token"] = token
        return user

    def require_auth(self, db):
        user = self.authenticate(db)
        if not user:
            self.send_json(401, {"error": "Vui lòng đăng nhập để tiếp tục."})
            return None
        return user

    def require_permission(self, db, permission: str):
        user = self.require_auth(db)
        if not user:
            return None
        if permission not in (user.get("permissions") or []):
            self.send_json(403, {"error": f"Bạn không có quyền thực hiện chức năng này ({permission})."})
            return None
        return user

    def require_admin(self, db):
        user = self.require_auth(db)
        if not user:
            return None
        if not user["is_admin"]:
            self.send_json(403, {"error": "Bạn không có quyền truy cập chức năng SuperAdmin."})
            return None
        return user

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path.startswith("/api/"):
            try:
                self.handle_api_get(path, query)
            except Exception as exc:
                traceback.print_exc()
                self.send_json(500, {"error": f"Lỗi xử lý API: {exc}"})
            return

        self.serve_static(path)

    def do_POST(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_json(404, {"error": "Not found"})
            return
        self.handle_api_post(parsed.path)

    def do_PUT(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_json(404, {"error": "Not found"})
            return
        self.handle_api_put(parsed.path)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_json(404, {"error": "Not found"})
            return
        self.handle_api_put(parsed.path)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            self.send_json(404, {"error": "Not found"})
            return
        self.handle_api_delete(parsed.path)

    def serve_static(self, path: str):
        rel = "index.html" if path in ("", "/") else path.lstrip("/")
        candidate = os.path.realpath(os.path.join(STATIC_DIR, rel))
        static_real = os.path.realpath(STATIC_DIR)
        if not candidate.startswith(static_real):
            self.send_json(403, {"error": "Forbidden"})
            return
        if not os.path.isfile(candidate):
            candidate = os.path.join(static_real, "index.html")
        ctype, _ = mimetypes.guess_type(candidate)
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype == "application/javascript":
            ctype += "; charset=utf-8"
        with open(candidate, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    # ---------- API GET ----------
    def handle_api_get(self, path: str, query: dict):
        try:
            db = get_db()
        except Exception as exc:
            self.send_json(500, {"error": f"Lỗi kết nối MongoDB: {exc}"})
            return

        if path == "/api/health":
            try:
                db.command("ping")
                self.send_json(200, {"status": "ok", "db": "mongodb", "database": get_mongo_db_name()})
            except Exception as exc:
                self.send_json(503, {"status": "error", "error": str(exc)})
            return

        m_partner_inv = re.fullmatch(r"/api/partner/orders/(\d+)/invoice", path)
        if m_partner_inv:
            oid = int(m_partner_inv.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            invoice = db.invoices.find_one({"order_id": oid}, {"_id": 0})
            if not invoice:
                invoice = upsert_invoice_for_order(db, order)
            self.send_json(200, {"invoice": invoice})
            return

        m_partner_ord = re.fullmatch(r"/api/partner/orders/(\d+)", path)
        if m_partner_ord:
            oid = int(m_partner_ord.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            self.send_json(200, {"order": order})
            return

        if path == "/api/auth/me":
            user = self.require_auth(db)
            if user:
                self.send_json(200, {"user": user})
            return

        if path == "/api/products":
            q = (query.get("q", [""])[0] or "").strip()
            ptype = (query.get("type", [""])[0] or "").strip().upper()
            common_only = query.get("common", [""])[0] == "1"
            sort = query.get("sort", ["featured"])[0]

            mongo_filter = {"status": "ACTIVE"}
            if ptype and ptype in VALID_TYPES:
                mongo_filter["type"] = ptype
            if common_only:
                mongo_filter["is_common"] = True
            if q:
                pattern = re.escape(q)
                mongo_filter["$or"] = [
                    {"name": {"$regex": pattern, "$options": "i"}},
                    {"keywords": {"$regex": pattern, "$options": "i"}},
                    {"description": {"$regex": pattern, "$options": "i"}},
                ]

            if sort == "price_asc":
                sort_spec = [("price", ASCENDING), ("product_id", ASCENDING)]
            elif sort == "price_desc":
                sort_spec = [("price", DESCENDING), ("product_id", ASCENDING)]
            elif sort == "name_asc":
                sort_spec = [("name", ASCENDING)]
            else:
                sort_spec = [("is_common", DESCENDING), ("product_id", ASCENDING)]

            rows = list(db.products.find(mongo_filter, {"_id": 0}).sort(sort_spec))
            if sort == "name_asc":
                rows.sort(key=lambda r: (r.get("name") or "").lower())
            self.send_json(200, {"products": rows})
            return

        if path == "/api/cart":
            user = self.require_auth(db)
            if user:
                self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        m_user_inv = re.fullmatch(r"/api/orders/(\d+)/invoice", path)
        if m_user_inv:
            user = self.require_auth(db)
            if not user:
                return
            oid = int(m_user_inv.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order.get("user_id") != user["user_id"] and not user.get("is_admin"):
                self.send_json(403, {"error": "Bạn không có quyền xem hóa đơn của đơn hàng này."})
                return
            invoice = db.invoices.find_one({"order_id": oid}, {"_id": 0})
            if not invoice:
                invoice = upsert_invoice_for_order(db, order)
            self.send_json(200, {"invoice": invoice})
            return

        if path == "/api/orders":
            user = self.require_auth(db)
            if user:
                orders = fetch_orders_with_items(db, user["user_id"])
                self.send_json(200, {"orders": orders})
            return

        if path == "/api/admin/stats":
            admin = self.require_permission(db, "stats.view")
            if not admin:
                return
            total_products = db.products.count_documents({})
            active_products = db.products.count_documents({"status": "ACTIVE"})
            low_stock = db.products.count_documents({"status": "ACTIVE", "stock": {"$lte": 10}})
            total_users = db.users.count_documents({"status": {"$ne": "DELETED"}})
            total_orders = db.orders.count_documents({})
            pending_check = db.orders.count_documents({"status": {"$in": ["PENDING_CHECK", "PENDING"]}})
            store_confirmed = db.orders.count_documents({"status": {"$in": ["STORE_CONFIRMED", "CONFIRMED"]}})
            finding_shipper = db.orders.count_documents({"status": {"$in": ["DISPATCHED_TO_CARRIER", "FINDING_SHIPPER"]}})
            in_delivery = db.orders.count_documents({"status": {"$in": ["SHIPPER_ASSIGNED", "SHIPPING"]}})
            completed_orders = db.orders.count_documents({"status": "COMPLETED"})
            rev_agg = list(
                db.orders.aggregate([
                    {"$match": {"status": {"$ne": "CANCELLED"}}},
                    {"$group": {"_id": None, "total": {"$sum": "$total_amount"}}},
                ])
            )
            revenue = int(rev_agg[0]["total"]) if rev_agg else 0
            self.send_json(
                200,
                {
                    "stats": {
                        "total_products": total_products,
                        "active_products": active_products,
                        "low_stock": low_stock,
                        "total_users": total_users,
                        "total_orders": total_orders,
                        "pending_orders": pending_check,
                        "pending_check": pending_check,
                        "store_confirmed": store_confirmed,
                        "finding_shipper": finding_shipper,
                        "in_delivery": in_delivery,
                        "completed_orders": completed_orders,
                        "revenue": revenue,
                    }
                },
            )
            return

        if path == "/api/admin/shipping-config":
            admin = self.require_permission(db, "shipping.view")
            if not admin:
                return
            cfg = get_shipping_config(db)
            cfg.pop("_id", None)
            self.send_json(200, {"config": cfg})
            return

        if path == "/api/admin/users":
            admin = self.require_permission(db, "users.create")
            if not admin:
                return
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            full_name = str(body.get("full_name", "")).strip()
            phone = str(body.get("phone", "")).strip()
            address = str(body.get("address", "")).strip()
            branch_name = str(body.get("branch_name", "")).strip() or "Chi nhánh Trung tâm"
            role = str(body.get("role", "STAFF")).strip().upper()

            if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
                self.send_json(400, {"error": "Email không hợp lệ."})
                return
            if len(password) < 6:
                self.send_json(400, {"error": "Mật khẩu phải có ít nhất 6 ký tự."})
                return
            if len(full_name) < 2:
                self.send_json(400, {"error": "Vui lòng nhập họ tên hợp lệ."})
                return
            if role not in VALID_ROLES:
                self.send_json(400, {"error": "Vai trò phân quyền không hợp lệ."})
                return
            if db.users.find_one({"email": email}, {"_id": 1}):
                self.send_json(409, {"error": "Email này đã tồn tại trong hệ thống."})
                return

            uid = get_next_sequence(db, "user_id")
            db.users.insert_one({
                "user_id": uid,
                "email": email,
                "password_hash": hash_password(password),
                "full_name": full_name,
                "phone": phone,
                "address": address,
                "roles": [role],
                "branch_name": branch_name,
                "status": "ACTIVE",
                "created_at": now_str(),
            })
            created = get_user_with_roles(db, uid)
            self.send_json(201, {"user": created})
            return

        if path == "/api/admin/shifts":
            manager = self.require_permission(db, "shifts.manage")
            if not manager:
                return
            try:
                staff_uid = int(body.get("staff_user_id"))
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Vui lòng chọn nhân viên cần phân ca."})
                return
            work_date = str(body.get("work_date", "")).strip()
            shift_slot = str(body.get("shift_slot", "MORNING")).strip().upper()
            station = str(body.get("station", "")).strip() or "Quầy chuẩn bị đơn"
            note = str(body.get("note", "")).strip()

            if not re.match(r"^\d{4}-\d{2}-\d{2}$", work_date):
                self.send_json(400, {"error": "Ngày làm việc không hợp lệ (YYYY-MM-DD)."})
                return
            if shift_slot not in VALID_SHIFT_SLOTS:
                self.send_json(400, {"error": "Ca làm việc không hợp lệ (MORNING, AFTERNOON, EVENING)."})
                return
            staff_user = get_user_with_roles(db, staff_uid)
            if not staff_user or staff_user["status"] != "ACTIVE":
                self.send_json(404, {"error": "Không tìm thấy nhân viên đang hoạt động."})
                return

            slot_labels = {
                "MORNING": "Ca Sáng (06:00 - 14:00)",
                "AFTERNOON": "Ca Chiều (14:00 - 22:00)",
                "EVENING": "Ca Tối (18:00 - 23:00)",
            }
            sid = get_next_sequence(db, "shift_id")
            ts = now_str()
            shift_doc = {
                "shift_id": sid,
                "staff_user_id": staff_uid,
                "staff_name": staff_user["full_name"],
                "staff_email": staff_user["email"],
                "staff_role": staff_user["primary_role"],
                "branch_name": staff_user.get("branch_name") or "Chi nhánh Trung tâm",
                "work_date": work_date,
                "shift_slot": shift_slot,
                "shift_label": slot_labels[shift_slot],
                "station": station,
                "note": note,
                "status": "SCHEDULED",
                "assigned_by": manager["full_name"],
                "created_at": ts,
                "updated_at": ts,
            }
            db.shifts.insert_one(dict(shift_doc))
            self.send_json(201, {"shift": shift_doc})
            return

        if path == "/api/admin/products":
            admin = self.require_permission(db, "products.view")
            if not admin:
                return
            rows = list(db.products.find({}, {"_id": 0}).sort("product_id", DESCENDING))
            self.send_json(200, {"products": rows})
            return

        if path == "/api/admin/orders":
            admin = self.require_permission(db, "orders.view")
            if not admin:
                return
            orders = fetch_orders_with_items(db)
            self.send_json(200, {"orders": orders})
            return

        if path == "/api/admin/invoices":
            admin = self.require_permission(db, "orders.view")
            if not admin:
                return
            invoices = list(db.invoices.find({}, {"_id": 0}).sort("invoice_id", DESCENDING))
            self.send_json(200, {"invoices": invoices})
            return

        m_admin_inv = re.fullmatch(r"/api/admin/orders/(\d+)/invoice", path)
        if m_admin_inv:
            admin = self.require_permission(db, "orders.view")
            if not admin:
                return
            oid = int(m_admin_inv.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            invoice = db.invoices.find_one({"order_id": oid}, {"_id": 0})
            if not invoice:
                invoice = upsert_invoice_for_order(db, order)
            self.send_json(200, {"invoice": invoice})
            return

        if path == "/api/admin/shippers":
            admin = self.require_permission(db, "orders.assign_shipper")
            if not admin:
                return
            db_shippers = list(
                db.users.find(
                    {"roles": "SHIPPER", "status": "ACTIVE"},
                    {"_id": 0, "user_id": 1, "full_name": 1, "phone": 1, "email": 1, "branch_name": 1},
                ).sort("user_id", ASCENDING)
            )
            shippers = [
                {
                    "user_id": s["user_id"],
                    "name": s["full_name"],
                    "phone": s.get("phone") or "0900000000",
                    "vehicle_plate": "Nội bộ Siêu Thị",
                    "branch_name": s.get("branch_name") or "Chi nhánh Trung tâm",
                    "is_staff_account": True,
                }
                for s in db_shippers
            ]
            for sp in SAMPLE_SHIPPERS:
                shippers.append(dict(sp, is_staff_account=False))
            self.send_json(200, {"shippers": shippers})
            return

        if path == "/api/shipper/orders":
            shipper_user = self.require_permission(db, "shipper.work")
            if not shipper_user:
                return
            uid = shipper_user["user_id"]
            all_orders = list(db.orders.find({}, {"_id": 0}).sort("order_id", DESCENDING))
            my_orders = []
            available_orders = []
            for o in all_orders:
                sp = o.get("shipper") or {}
                is_mine = sp.get("user_id") == uid or (
                    shipper_user.get("phone") and sp.get("phone") == shipper_user.get("phone")
                )
                if is_mine:
                    my_orders.append(o)
                elif o.get("status") == "FINDING_SHIPPER" and (o.get("carrier_code") or "INTERNAL") == "INTERNAL":
                    available_orders.append(o)
            self.send_json(200, {"my_orders": my_orders, "available_orders": available_orders})
            return

        if path == "/api/admin/users":
            admin = self.require_permission(db, "users.view")
            if not admin:
                return
            raw_users = list(
                db.users.find(
                    {},
                    {
                        "_id": 0,
                        "user_id": 1,
                        "email": 1,
                        "full_name": 1,
                        "phone": 1,
                        "address": 1,
                        "roles": 1,
                        "branch_name": 1,
                        "status": 1,
                        "created_at": 1,
                    },
                ).sort("user_id", ASCENDING)
            )
            formatted = []
            for u in raw_users:
                roles_list = [str(r).upper() for r in (u.get("roles") or ["USER"])]
                u["roles_list"] = roles_list
                u["primary_role"] = get_primary_role(roles_list)
                u["roles"] = ", ".join(roles_list)
                u["branch_name"] = u.get("branch_name") or (
                    "Toàn hệ thống" if u["primary_role"] in ("SUPERADMIN", "ADMIN") else "Chi nhánh Trung tâm"
                )
                formatted.append(u)
            self.send_json(200, {"users": formatted})
            return

        if path == "/api/admin/shifts":
            actor = self.require_permission(db, "shifts.view")
            if not actor:
                return
            can_manage = "shifts.manage" in (actor.get("permissions") or [])
            work_date = (query.get("date", [""])[0] or "").strip()
            mongo_q = {}
            if work_date:
                mongo_q["work_date"] = work_date
            if not can_manage:
                mongo_q["staff_user_id"] = actor["user_id"]
            shifts = list(
                db.shifts.find(mongo_q, {"_id": 0}).sort([("work_date", DESCENDING), ("shift_id", DESCENDING)])
            )
            staff_list = []
            if can_manage:
                raw_staff = list(
                    db.users.find(
                        {
                            "status": "ACTIVE",
                            "roles": {"$in": ["STAFF", "SHIPPER", "SHIFT_MANAGER", "BRANCH_MANAGER"]},
                        },
                        {"_id": 0, "user_id": 1, "full_name": 1, "email": 1, "roles": 1, "branch_name": 1, "phone": 1},
                    ).sort("user_id", ASCENDING)
                )
                for s in raw_staff:
                    roles_list = [str(r).upper() for r in (s.get("roles") or [])]
                    staff_list.append({
                        "user_id": s.get("user_id"),
                        "full_name": s.get("full_name") or "",
                        "email": s.get("email") or "",
                        "phone": s.get("phone", ""),
                        "primary_role": get_primary_role(roles_list),
                        "branch_name": s.get("branch_name") or "Chi nhánh Trung tâm",
                    })
            self.send_json(200, {"shifts": shifts, "staff": staff_list, "can_manage": can_manage})
            return

        self.send_json(404, {"error": "API endpoint not found"})

    # ---------- API POST ----------
    def handle_api_post(self, path: str):
        body, err = self.read_json_body()
        if err:
            self.send_json(400, {"error": err})
            return

        try:
            db = get_db()
        except Exception as exc:
            self.send_json(500, {"error": f"Lỗi kết nối MongoDB: {exc}"})
            return

        if path == "/api/auth/register":
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            full_name = str(body.get("full_name", "")).strip()
            phone = str(body.get("phone", "")).strip()
            address = str(body.get("address", "")).strip()

            if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
                self.send_json(400, {"error": "Email không hợp lệ."})
                return
            if len(password) < 6:
                self.send_json(400, {"error": "Mật khẩu phải có ít nhất 6 ký tự."})
                return
            if len(full_name) < 2:
                self.send_json(400, {"error": "Vui lòng nhập họ tên hợp lệ."})
                return

            if db.users.find_one({"email": email}, {"_id": 1}):
                self.send_json(409, {"error": "Email này đã được đăng ký."})
                return

            uid = get_next_sequence(db, "user_id")
            db.users.insert_one({
                "user_id": uid,
                "email": email,
                "password_hash": hash_password(password),
                "full_name": full_name,
                "phone": phone,
                "address": address,
                "roles": ["USER"],
                "status": "ACTIVE",
                "created_at": now_str(),
            })

            token = secrets.token_urlsafe(32)
            db.sessions.insert_one({"token": token, "user_id": uid, "created_at": now_str()})
            user = get_user_with_roles(db, uid)
            self.send_json(201, {"token": token, "user": user})
            return

        if path == "/api/auth/login":
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            if not email or not password:
                self.send_json(400, {"error": "Vui lòng nhập email và mật khẩu."})
                return

            row = db.users.find_one(
                {"email": email},
                {"_id": 0, "user_id": 1, "password_hash": 1, "status": 1},
            )
            if not row or not verify_password(password, row.get("password_hash", "")):
                self.send_json(401, {"error": "Email hoặc mật khẩu không đúng."})
                return
            if row["status"] == "BLOCKED":
                self.send_json(403, {"error": "Tài khoản này đã bị khóa bởi quản trị viên."})
                return
            if row["status"] == "DELETED":
                self.send_json(403, {"error": "Tài khoản này đã bị xóa khỏi hệ thống."})
                return

            token = secrets.token_urlsafe(32)
            db.sessions.insert_one({"token": token, "user_id": row["user_id"], "created_at": now_str()})
            user = get_user_with_roles(db, row["user_id"])
            self.send_json(200, {"token": token, "user": user})
            return

        if path == "/api/auth/logout":
            user = self.authenticate(db)
            if user:
                db.sessions.delete_one({"token": user["token"]})
            self.send_json(200, {"ok": True})
            return

        if path == "/api/cart":
            user = self.require_auth(db)
            if not user:
                return
            try:
                product_id = int(body.get("product_id"))
                qty = int(body.get("quantity", 1))
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Dữ liệu sản phẩm không hợp lệ."})
                return
            if qty <= 0:
                self.send_json(400, {"error": "Số lượng phải lớn hơn 0."})
                return

            product = db.products.find_one(
                {"product_id": product_id},
                {"_id": 0, "product_id": 1, "name": 1, "stock": 1, "status": 1},
            )
            if not product or product["status"] != "ACTIVE":
                self.send_json(404, {"error": "Sản phẩm không tồn tại hoặc đang ngừng bán."})
                return

            cart_doc = db.carts.find_one({"user_id": user["user_id"]}, {"_id": 0})
            existing_qty = 0
            for it in (cart_doc or {}).get("items") or []:
                if int(it["product_id"]) == product_id:
                    existing_qty = int(it["quantity"])
                    break

            new_qty = existing_qty + qty
            if new_qty > product["stock"]:
                self.send_json(400, {"error": f"'{product['name']}' chỉ còn {product['stock']} sản phẩm trong kho."})
                return

            upsert_cart_item(db, user["user_id"], product_id, new_qty)
            self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        if path == "/api/cart/merge":
            user = self.require_auth(db)
            if not user:
                return
            items = body.get("items", [])
            if not isinstance(items, list):
                self.send_json(400, {"error": "Danh sách giỏ hàng không hợp lệ."})
                return

            cart_doc = db.carts.find_one({"user_id": user["user_id"]}, {"_id": 0})
            current_map = {
                int(it["product_id"]): int(it["quantity"])
                for it in ((cart_doc or {}).get("items") or [])
            }

            for entry in items:
                try:
                    pid = int(entry.get("product_id"))
                    qty = int(entry.get("quantity", 1))
                except (TypeError, ValueError):
                    continue
                if qty <= 0:
                    continue
                product = db.products.find_one({"product_id": pid}, {"_id": 0, "stock": 1, "status": 1})
                if not product or product["status"] != "ACTIVE" or product["stock"] <= 0:
                    continue
                merged_qty = min(int(product["stock"]), current_map.get(pid, 0) + qty)
                current_map[pid] = merged_qty
                upsert_cart_item(db, user["user_id"], pid, merged_qty)

            self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        m_user_inv = re.fullmatch(r"/api/orders/(\d+)/invoice", path)
        if m_user_inv:
            user = self.require_auth(db)
            if not user:
                return
            oid = int(m_user_inv.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order.get("user_id") != user["user_id"] and not user.get("is_admin"):
                self.send_json(403, {"error": "Bạn không có quyền xem hóa đơn của đơn hàng này."})
                return
            invoice = db.invoices.find_one({"order_id": oid}, {"_id": 0})
            if not invoice:
                invoice = upsert_invoice_for_order(db, order)
            self.send_json(200, {"invoice": invoice})
            return

        if path == "/api/orders":
            user = self.require_auth(db)
            if not user:
                return
            recipient_name = str(body.get("recipient_name", user["full_name"])).strip()
            phone = str(body.get("phone", "")).strip()
            shipping_address = str(body.get("shipping_address", "")).strip()
            note = str(body.get("note", "")).strip()

            if len(recipient_name) < 2 or len(phone) < 8 or len(shipping_address) < 5:
                self.send_json(400, {"error": "Vui lòng nhập đầy đủ tên người nhận, số điện thoại và địa chỉ giao hàng."})
                return

            cart_payload = get_cart_payload(db, user["user_id"])
            cart_items = cart_payload["items"]
            if not cart_items:
                self.send_json(400, {"error": "Giỏ hàng của bạn đang trống."})
                return

            # Kiểm tra và trừ tồn kho có điều kiện; hoàn tác nếu món sau không đủ hàng
            decremented = []
            order_items = []
            total_amount = 0

            try:
                for idx, item in enumerate(cart_items, start=1):
                    if item["status"] != "ACTIVE":
                        raise ValueError(f"Sản phẩm '{item['name']}' hiện đã ngừng bán.")

                    res = db.products.update_one(
                        {
                            "product_id": item["product_id"],
                            "status": "ACTIVE",
                            "stock": {"$gte": item["quantity"]},
                        },
                        {"$inc": {"stock": -item["quantity"]}},
                    )
                    if res.modified_count == 0:
                        latest = db.products.find_one({"product_id": item["product_id"]}, {"_id": 0, "stock": 1})
                        avail = latest["stock"] if latest else 0
                        raise ValueError(f"Sản phẩm '{item['name']}' chỉ còn {avail} trong kho.")

                    decremented.append((item["product_id"], item["quantity"]))
                    order_items.append({
                        "order_item_id": idx,
                        "product_id": item["product_id"],
                        "product_name": item["name"],
                        "unit": item["unit"],
                        "unit_price": item["price"],
                        "quantity": item["quantity"],
                    })
                    total_amount += item["price"] * item["quantity"]
            except ValueError as ve:
                for pid, qty in decremented:
                    db.products.update_one({"product_id": pid}, {"$inc": {"stock": qty}})
                self.send_json(400, {"error": str(ve)})
                return

            order_id = get_next_sequence(db, "order_id")
            order_doc = {
                "order_id": order_id,
                "user_id": user["user_id"],
                "user_email": user["email"],
                "user_full_name": user["full_name"],
                "recipient_name": recipient_name,
                "phone": phone,
                "shipping_address": shipping_address,
                "note": note,
                "items": order_items,
                "total_amount": total_amount,
                "status": "PENDING",
                "created_at": now_str(),
            }
            db.orders.insert_one(dict(order_doc))
            invoice_doc = upsert_invoice_for_order(db, order_doc, issued_by=user["full_name"])
            db.carts.delete_one({"user_id": user["user_id"]})
            db.users.update_one(
                {"user_id": user["user_id"]},
                {"$set": {"phone": phone, "address": shipping_address}},
            )

            self.send_json(201, {"order": order_doc, "invoice": invoice_doc, "cart": get_cart_payload(db, user["user_id"])})
            return

        # ---------- PARTNER API (NUTRICHEF -> SIEUTHIVIET) ----------
        if path == "/api/partner/quote":
            raw_items = body.get("items") or []
            if not isinstance(raw_items, list) or not raw_items:
                self.send_json(400, {"error": "Vui lòng truyền danh sách sản phẩm (items) để tính giá dự kiến."})
                return
            try:
                distance_km = float(body.get("distance_km", 3.5))
            except (TypeError, ValueError):
                distance_km = 3.5
            promo_code = str(body.get("promo_code", "")).strip()
            quote = build_partner_quote(db, raw_items, distance_km, promo_code)
            if not quote["items"]:
                self.send_json(400, {"error": "Không tìm thấy sản phẩm hợp lệ nào trong danh sách.", "warnings": quote["warnings"]})
                return
            self.send_json(200, {"quote": quote})
            return

        if path == "/api/partner/orders":
            raw_items = body.get("items") or []
            recipient_name = str(body.get("recipient_name", "")).strip()
            phone = str(body.get("phone", "")).strip()
            shipping_address = str(body.get("shipping_address", "")).strip()
            note = str(body.get("note", "")).strip()
            source = str(body.get("source", "NUTRICHEF")).strip().upper() or "NUTRICHEF"
            user_email = str(body.get("user_email", "nutrichef-guest@app.local")).strip().lower()
            try:
                distance_km = float(body.get("distance_km", 3.5))
            except (TypeError, ValueError):
                distance_km = 3.5
            promo_code = str(body.get("promo_code", "")).strip()

            if len(recipient_name) < 2 or len(phone) < 8 or len(shipping_address) < 5:
                self.send_json(400, {"error": "Thiếu thông tin người nhận (recipient_name, phone, shipping_address)."})
                return

            quote = build_partner_quote(db, raw_items, distance_km, promo_code)
            if not quote["items"]:
                self.send_json(400, {"error": "Danh sách sản phẩm không hợp lệ.", "warnings": quote["warnings"]})
                return

            order_id = get_next_sequence(db, "order_id")
            ext_code = str(body.get("external_order_code", "")).strip() or f"NC-{now_str()[2:10].replace('-', '')}-{order_id:03d}"
            ts = now_str()
            clean_items = []
            for it in quote["items"]:
                clean_items.append({
                    "order_item_id": it["order_item_id"],
                    "product_id": it["product_id"],
                    "sku": it["sku"],
                    "product_name": it["product_name"],
                    "unit": it["unit"],
                    "unit_price": it["unit_price"],
                    "requested_qty": it["requested_qty"],
                    "quantity": it["quantity"],
                    "checked": False,
                })

            order_doc = {
                "order_id": order_id,
                "source": source,
                "external_order_code": ext_code,
                "user_id": 0,
                "user_email": user_email,
                "user_full_name": recipient_name,
                "recipient_name": recipient_name,
                "phone": phone,
                "shipping_address": shipping_address,
                "distance_km": quote["distance_km"],
                "promo_code": quote["promo_code"],
                "discount_amount": quote["discount_amount"],
                "note": note,
                "store_note": "",
                "items": clean_items,
                "estimated_subtotal": quote["estimated_subtotal"],
                "estimated_shipping_fee": quote["estimated_shipping_fee"],
                "estimated_total": quote["estimated_total"],
                "confirmed_subtotal": quote["estimated_subtotal"],
                "actual_shipping_fee": None,
                "total_amount": quote["estimated_total"],
                "carrier_code": "",
                "carrier_name": "",
                "tracking_code": "",
                "shipper": None,
                "stock_deducted": False,
                "status": "PENDING_CHECK",
                "timeline": [
                    {
                        "step": "PENDING_CHECK",
                        "label": f"Nhận đơn đi chợ hộ từ {source} ({ext_code})",
                        "at": ts,
                        "note": f"Giá dự kiến {quote['estimated_total']:,}₫ (SP {quote['estimated_subtotal']:,}₫ + ship dự kiến {quote['estimated_shipping_fee']:,}₫)",
                    }
                ],
                "created_at": ts,
            }
            db.orders.insert_one(dict(order_doc))
            invoice_doc = upsert_invoice_for_order(db, order_doc, issued_by=f"Đối tác {source}")
            self.send_json(201, {"order": order_doc, "invoice": invoice_doc, "warnings": quote["warnings"]})
            return

        if path == "/api/admin/orders/simulate-nutrichef":
            admin = self.require_permission(db, "orders.simulate")
            if not admin:
                return
            active_prods = list(db.products.find({"status": "ACTIVE", "stock": {"$gt": 2}}, {"_id": 0}).limit(40))
            if not active_prods:
                self.send_json(400, {"error": "Không đủ sản phẩm đang hoạt động để mô phỏng đơn."})
                return
            picked = random.sample(active_prods, k=min(4, len(active_prods)))
            raw_items = [{"product_id": p["product_id"], "quantity": random.choice([1, 1, 2])} for p in picked]
            sample_customers = [
                ("Trần Ngọc Anh", "0918223344", "18 Nguyễn Thị Minh Khai, Quận 1, TP.HCM", "ngocanh@nutrichef.vn", 2.8, "NUTRI10", "Đơn thực đơn Eat Clean 3 ngày từ app NutriChef."),
                ("Phạm Gia Huy", "0903778899", "142 Lê Văn Sỹ, Quận Phú Nhuận, TP.HCM", "giahuy@nutrichef.vn", 4.5, "", "Nhờ siêu thị chọn rau tươi và thịt cắt sẵn giúp mình."),
                ("Lê Thảo Vy", "0936112233", "88 Võ Văn Tần, Quận 3, TP.HCM", "thaovy@nutrichef.vn", 3.4, "SIEUTHI20K", "Giao trước 18h để kịp nấu bữa tối theo gợi ý NutriChef."),
            ]
            cust_name, cust_phone, cust_addr, cust_email, dist_km, promo, note = random.choice(sample_customers)
            quote = build_partner_quote(db, raw_items, dist_km, promo)
            order_id = get_next_sequence(db, "order_id")
            ext_code = f"NC-{now_str()[2:10].replace('-', '')}-{order_id:03d}"
            ts = now_str()
            clean_items = [
                {
                    "order_item_id": it["order_item_id"],
                    "product_id": it["product_id"],
                    "sku": it["sku"],
                    "product_name": it["product_name"],
                    "unit": it["unit"],
                    "unit_price": it["unit_price"],
                    "requested_qty": it["requested_qty"],
                    "quantity": it["quantity"],
                    "checked": False,
                }
                for it in quote["items"]
            ]
            order_doc = {
                "order_id": order_id,
                "source": "NUTRICHEF",
                "external_order_code": ext_code,
                "user_id": 0,
                "user_email": cust_email,
                "user_full_name": cust_name,
                "recipient_name": cust_name,
                "phone": cust_phone,
                "shipping_address": cust_addr,
                "distance_km": quote["distance_km"],
                "promo_code": quote["promo_code"],
                "discount_amount": quote["discount_amount"],
                "note": note,
                "store_note": "",
                "items": clean_items,
                "estimated_subtotal": quote["estimated_subtotal"],
                "estimated_shipping_fee": quote["estimated_shipping_fee"],
                "estimated_total": quote["estimated_total"],
                "confirmed_subtotal": quote["estimated_subtotal"],
                "actual_shipping_fee": None,
                "total_amount": quote["estimated_total"],
                "carrier_code": "",
                "carrier_name": "",
                "tracking_code": "",
                "shipper": None,
                "stock_deducted": False,
                "status": "PENDING_CHECK",
                "timeline": [
                    {
                        "step": "PENDING_CHECK",
                        "label": f"Nhận đơn đi chợ hộ từ NUTRICHEF ({ext_code})",
                        "at": ts,
                        "note": f"Giá dự kiến {quote['estimated_total']:,}₫ (SP {quote['estimated_subtotal']:,}₫ + ship dự kiến {quote['estimated_shipping_fee']:,}₫)",
                    }
                ],
                "created_at": ts,
            }
            db.orders.insert_one(dict(order_doc))
            invoice_doc = upsert_invoice_for_order(db, order_doc, issued_by=admin["full_name"])
            self.send_json(201, {"order": order_doc, "invoice": invoice_doc})
            return

        m_confirm = re.fullmatch(r"/api/admin/orders/(\d+)/confirm", path)
        if m_confirm:
            admin = self.require_permission(db, "orders.confirm")
            if not admin:
                return
            oid = int(m_confirm.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order["status"] not in ("PENDING_CHECK", "PENDING"):
                self.send_json(400, {"error": "Chỉ xác nhận được đơn đang ở bước Chờ siêu thị kiểm tra."})
                return

            active_items = [it for it in (order.get("items") or []) if int(it.get("quantity", 0)) > 0]
            if not active_items:
                self.send_json(400, {"error": "Đơn hàng không còn sản phẩm nào có số lượng > 0 để xác nhận."})
                return

            decremented = []
            if not order.get("stock_deducted"):
                try:
                    for it in active_items:
                        qty = int(it["quantity"])
                        res = db.products.update_one(
                            {"product_id": int(it["product_id"]), "stock": {"$gte": qty}},
                            {"$inc": {"stock": -qty}},
                        )
                        if res.modified_count == 0:
                            latest = db.products.find_one({"product_id": int(it["product_id"])}, {"_id": 0, "stock": 1})
                            avail = latest["stock"] if latest else 0
                            raise ValueError(f"Sản phẩm '{it['product_name']}' ({it.get('sku', '')}) chỉ còn {avail} trong kho, vui lòng chỉnh lại số lượng trước khi xác nhận.")
                        decremented.append((int(it["product_id"]), qty))
                except ValueError as ve:
                    for pid, qty in decremented:
                        db.products.update_one({"product_id": pid}, {"$inc": {"stock": qty}})
                    self.send_json(400, {"error": str(ve)})
                    return

            config = get_shipping_config(db)
            confirmed_subtotal = sum(int(it["unit_price"]) * int(it["quantity"]) for it in active_items)
            for it in active_items:
                it["checked"] = True
            ship_fee = order.get("actual_shipping_fee")
            if ship_fee is None:
                ship_fee = int(order.get("estimated_shipping_fee") or 0)
            _, discount_amt, _ = calculate_promo_discount(order.get("promo_code", ""), confirmed_subtotal, ship_fee, config)
            final_total = max(0, confirmed_subtotal - discount_amt + ship_fee)
            store_note = str(body.get("store_note", order.get("store_note", ""))).strip()
            ts = now_str()

            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "STORE_CONFIRMED",
                "label": f"Siêu thị xác nhận đơn ({admin['full_name']})",
                "at": ts,
                "note": store_note or f"Đã kiểm tra {len(active_items)} mặt hàng & trừ kho. Tiền hàng chốt: {confirmed_subtotal:,}₫.",
            })

            db.orders.update_one(
                {"order_id": oid},
                {
                    "$set": {
                        "items": active_items,
                        "confirmed_subtotal": confirmed_subtotal,
                        "discount_amount": discount_amt,
                        "total_amount": final_total,
                        "store_note": store_note,
                        "stock_deducted": True,
                        "status": "STORE_CONFIRMED",
                        "timeline": timeline,
                    }
                },
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            upsert_invoice_for_order(db, updated, issued_by=admin["full_name"])
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_dispatch = re.fullmatch(r"/api/admin/orders/(\d+)/dispatch", path)
        if m_dispatch:
            admin = self.require_permission(db, "orders.dispatch")
            if not admin:
                return
            oid = int(m_dispatch.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order["status"] not in ("STORE_CONFIRMED", "CONFIRMED", "DISPATCHED_TO_CARRIER"):
                self.send_json(400, {"error": "Cần xác nhận đơn tại siêu thị trước khi chuyển qua bên vận chuyển."})
                return

            config = get_shipping_config(db)
            carrier_code = str(body.get("carrier_code", "AHAMOVE")).strip().upper()
            carrier_name = carrier_code
            for c in config.get("carriers") or []:
                if c.get("code") == carrier_code:
                    carrier_name = c.get("name") or carrier_code
                    break
            try:
                distance_km = float(body.get("distance_km", order.get("distance_km", 3.5)))
            except (TypeError, ValueError):
                distance_km = float(order.get("distance_km", 3.5))

            confirmed_subtotal = int(order.get("confirmed_subtotal") or order.get("estimated_subtotal") or order.get("total_amount") or 0)
            custom_fee = body.get("actual_shipping_fee")
            if custom_fee not in (None, ""):
                try:
                    actual_ship = max(0, int(custom_fee))
                except (TypeError, ValueError):
                    actual_ship = calculate_shipping_fee(distance_km, confirmed_subtotal, config, carrier_code)
            else:
                actual_ship = calculate_shipping_fee(distance_km, confirmed_subtotal, config, carrier_code)

            _, discount_amt, _ = calculate_promo_discount(order.get("promo_code", ""), confirmed_subtotal, actual_ship, config)
            final_total = max(0, confirmed_subtotal - discount_amt + actual_ship)
            start_finding = bool(body.get("start_finding_shipper", True))
            next_status = "FINDING_SHIPPER" if start_finding else "DISPATCHED_TO_CARRIER"
            ts = now_str()

            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "DISPATCHED_TO_CARRIER",
                "label": f"Chuyển đơn qua đơn vị vận chuyển: {carrier_name}",
                "at": ts,
                "note": f"Khoảng cách {distance_km} km — Phí ship thực tế: {actual_ship:,}₫",
            })
            if start_finding:
                timeline.append({
                    "step": "FINDING_SHIPPER",
                    "label": f"Đang tìm shipper nhận đơn trên {carrier_name}",
                    "at": ts,
                    "note": "Hệ thống vận chuyển đang phát đơn tới tài xế gần siêu thị.",
                })

            db.orders.update_one(
                {"order_id": oid},
                {
                    "$set": {
                        "carrier_code": carrier_code,
                        "carrier_name": carrier_name,
                        "distance_km": distance_km,
                        "actual_shipping_fee": actual_ship,
                        "discount_amount": discount_amt,
                        "total_amount": final_total,
                        "status": next_status,
                        "timeline": timeline,
                    }
                },
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            upsert_invoice_for_order(db, updated, issued_by=admin["full_name"])
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_find = re.fullmatch(r"/api/admin/orders/(\d+)/find-shipper", path)
        if m_find:
            admin = self.require_permission(db, "orders.assign_shipper")
            if not admin:
                return
            oid = int(m_find.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            ts = now_str()
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "FINDING_SHIPPER",
                "label": f"Đang tìm shipper nhận đơn ({order.get('carrier_name') or 'Đối tác vận chuyển'})",
                "at": ts,
                "note": "",
            })
            db.orders.update_one(
                {"order_id": oid},
                {"$set": {"status": "FINDING_SHIPPER", "timeline": timeline}},
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_assign = re.fullmatch(r"/api/admin/orders/(\d+)/assign-shipper", path)
        if m_assign:
            admin = self.require_permission(db, "orders.assign_shipper")
            if not admin:
                return
            oid = int(m_assign.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order["status"] not in ("DISPATCHED_TO_CARRIER", "FINDING_SHIPPER", "SHIPPER_ASSIGNED"):
                self.send_json(400, {"error": "Đơn cần được chuyển qua vận chuyển trước khi gán shipper."})
                return

            shipper_uid = body.get("shipper_user_id")
            if shipper_uid not in (None, ""):
                try:
                    suid = int(shipper_uid)
                except (TypeError, ValueError):
                    self.send_json(400, {"error": "ID nhân viên giao hàng không hợp lệ."})
                    return
                s_user = db.users.find_one({"user_id": suid, "status": "ACTIVE", "roles": "SHIPPER"}, {"_id": 0})
                if not s_user:
                    self.send_json(404, {"error": "Không tìm thấy nhân viên giao hàng hợp lệ."})
                    return
                picked = {
                    "user_id": s_user["user_id"],
                    "name": s_user["full_name"],
                    "phone": s_user.get("phone") or "0900000000",
                    "vehicle_plate": "Nội bộ Siêu Thị",
                }
            elif body.get("auto_assign"):
                db_shippers = list(db.users.find({"roles": "SHIPPER", "status": "ACTIVE"}, {"_id": 0}))
                if db_shippers:
                    chosen = random.choice(db_shippers)
                    picked = {
                        "user_id": chosen["user_id"],
                        "name": chosen["full_name"],
                        "phone": chosen.get("phone") or "0900000000",
                        "vehicle_plate": "Nội bộ Siêu Thị",
                    }
                else:
                    picked = dict(random.choice(SAMPLE_SHIPPERS))
            else:
                sname = str(body.get("name", "")).strip()
                sphone = str(body.get("phone", "")).strip()
                splate = str(body.get("vehicle_plate", "")).strip()
                if len(sname) < 2 or len(sphone) < 8:
                    self.send_json(400, {"error": "Vui lòng nhập đầy đủ tên và số điện thoại shipper."})
                    return
                picked = {"name": sname, "phone": sphone, "vehicle_plate": splate or "Chưa cập nhật"}

            ts = now_str()
            picked["assigned_at"] = ts
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "SHIPPER_ASSIGNED",
                "label": f"Shipper {picked['name']} ({picked['phone']}) đã nhận đơn",
                "at": ts,
                "note": f"Biển số: {picked['vehicle_plate']}",
            })
            db.orders.update_one(
                {"order_id": oid},
                {"$set": {"shipper": picked, "status": "SHIPPER_ASSIGNED", "timeline": timeline}},
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        if path == "/api/admin/users":
            admin = self.require_permission(db, "users.create")
            if not admin:
                return
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            full_name = str(body.get("full_name", "")).strip()
            phone = str(body.get("phone", "")).strip()
            address = str(body.get("address", "")).strip()
            branch_name = str(body.get("branch_name", "")).strip() or "Chi nhánh Trung tâm"
            role = str(body.get("role", "STAFF")).strip().upper()

            if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
                self.send_json(400, {"error": "Email không hợp lệ."})
                return
            if len(password) < 6:
                self.send_json(400, {"error": "Mật khẩu phải có ít nhất 6 ký tự."})
                return
            if len(full_name) < 2:
                self.send_json(400, {"error": "Vui lòng nhập họ tên hợp lệ."})
                return
            if role not in VALID_ROLES:
                self.send_json(400, {"error": "Vai trò phân quyền không hợp lệ."})
                return
            if db.users.find_one({"email": email}, {"_id": 1}):
                self.send_json(409, {"error": "Email này đã tồn tại trong hệ thống."})
                return

            uid = get_next_sequence(db, "user_id")
            db.users.insert_one({
                "user_id": uid,
                "email": email,
                "password_hash": hash_password(password),
                "full_name": full_name,
                "phone": phone,
                "address": address,
                "roles": [role],
                "branch_name": branch_name,
                "status": "ACTIVE",
                "created_at": now_str(),
            })
            created = get_user_with_roles(db, uid)
            self.send_json(201, {"user": created})
            return

        if path == "/api/admin/shifts":
            manager = self.require_permission(db, "shifts.manage")
            if not manager:
                return
            try:
                staff_uid = int(body.get("staff_user_id"))
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Vui lòng chọn nhân viên cần phân ca."})
                return
            work_date = str(body.get("work_date", "")).strip()
            shift_slot = str(body.get("shift_slot", "MORNING")).strip().upper()
            station = str(body.get("station", "")).strip() or "Quầy chuẩn bị đơn"
            note = str(body.get("note", "")).strip()

            if not re.match(r"^\d{4}-\d{2}-\d{2}$", work_date):
                self.send_json(400, {"error": "Ngày làm việc không hợp lệ (YYYY-MM-DD)."})
                return
            if shift_slot not in VALID_SHIFT_SLOTS:
                self.send_json(400, {"error": "Ca làm việc không hợp lệ (MORNING, AFTERNOON, EVENING)."})
                return
            staff_user = get_user_with_roles(db, staff_uid)
            if not staff_user or staff_user["status"] != "ACTIVE":
                self.send_json(404, {"error": "Không tìm thấy nhân viên đang hoạt động."})
                return

            slot_labels = {
                "MORNING": "Ca Sáng (06:00 - 14:00)",
                "AFTERNOON": "Ca Chiều (14:00 - 22:00)",
                "EVENING": "Ca Tối (18:00 - 23:00)",
            }
            sid = get_next_sequence(db, "shift_id")
            ts = now_str()
            shift_doc = {
                "shift_id": sid,
                "staff_user_id": staff_uid,
                "staff_name": staff_user["full_name"],
                "staff_email": staff_user["email"],
                "staff_role": staff_user["primary_role"],
                "branch_name": staff_user.get("branch_name") or "Chi nhánh Trung tâm",
                "work_date": work_date,
                "shift_slot": shift_slot,
                "shift_label": slot_labels[shift_slot],
                "station": station,
                "note": note,
                "status": "SCHEDULED",
                "assigned_by": manager["full_name"],
                "created_at": ts,
                "updated_at": ts,
            }
            db.shifts.insert_one(dict(shift_doc))
            self.send_json(201, {"shift": shift_doc})
            return

        if path == "/api/admin/products":
            admin = self.require_permission(db, "products.manage")
            if not admin:
                return
            name = str(body.get("name", "")).strip()
            ptype = str(body.get("type", "OTHER")).strip().upper()
            unit = str(body.get("unit", "500g")).strip() or "500g"
            keywords = str(body.get("keywords", name.lower())).strip()
            description = str(body.get("description", "")).strip()
            image_url = str(body.get("image_url", "")).strip()
            is_common = bool(body.get("is_common"))
            status = str(body.get("status", "ACTIVE")).strip().upper()

            try:
                price = int(body.get("price"))
                stock = int(body.get("stock", 50))
                orig = body.get("original_price")
                original_price = int(orig) if orig not in (None, "", 0) else None
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Giá và tồn kho phải là số nguyên hợp lệ."})
                return

            if not name or ptype not in VALID_TYPES or price < 0 or stock < 0 or status not in VALID_PRODUCT_STATUS:
                self.send_json(400, {"error": "Thông tin sản phẩm không hợp lệ."})
                return

            pid = get_next_sequence(db, "product_id")
            sku = str(body.get("sku", "")).strip().upper() or f"SV-{pid:04d}"
            product = {
                "product_id": pid,
                "sku": sku,
                "name": name,
                "type": ptype,
                "price": price,
                "original_price": original_price,
                "unit": unit,
                "stock": stock,
                "is_common": is_common,
                "status": status,
                "keywords": keywords,
                "description": description,
                "image_url": image_url,
                "created_at": now_str(),
            }
            db.products.insert_one(dict(product))
            self.send_json(201, {"product": product})
            return

        # --- SHIPPER ENDPOINTS ---
        m_claim = re.fullmatch(r"/api/shipper/orders/(\d+)/claim", path)
        if m_claim:
            shipper_user = self.require_permission(db, "shipper.work")
            if not shipper_user:
                return
            oid = int(m_claim.group(1))
            ts = now_str()
            picked = {
                "user_id": shipper_user["user_id"],
                "name": shipper_user["full_name"],
                "phone": shipper_user.get("phone") or "0900000000",
                "vehicle_plate": "Nội bộ Siêu Thị",
                "assigned_at": ts,
            }
            updated = db.orders.find_one_and_update(
                {
                    "order_id": oid,
                    "status": "FINDING_SHIPPER",
                    "$or": [{"carrier_code": "INTERNAL"}, {"carrier_code": {"$exists": False}}],
                },
                {
                    "$set": {"shipper": picked, "status": "SHIPPER_ASSIGNED"},
                    "$push": {
                        "timeline": {
                            "step": "SHIPPER_ASSIGNED",
                            "label": f"Nhân viên giao hàng {picked['name']} đã nhận đơn",
                            "at": ts,
                            "note": f"SĐT: {picked['phone']}",
                        }
                    },
                },
                projection={"_id": 0},
                return_document=True,
            )
            if not updated:
                self.send_json(409, {"error": "Đơn hàng không còn ở trạng thái chờ nhận hoặc đã có người nhận."})
                return
            self.send_json(200, {"order": updated})
            return

        m_pickup = re.fullmatch(r"/api/shipper/orders/(\d+)/pickup", path)
        if m_pickup:
            shipper_user = self.require_permission(db, "shipper.work")
            if not shipper_user:
                return
            oid = int(m_pickup.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            sp = order.get("shipper") or {}
            is_mine = sp.get("user_id") == shipper_user["user_id"] or (
                shipper_user.get("phone") and sp.get("phone") == shipper_user.get("phone")
            )
            if not is_mine and not shipper_user["is_admin"]:
                self.send_json(403, {"error": "Đơn hàng này không được phân công cho bạn."})
                return
            if order["status"] != "SHIPPER_ASSIGNED":
                self.send_json(400, {"error": "Đơn hàng phải ở trạng thái Đã có shipper mới có thể lấy hàng."})
                return

            scanned_code = str(body.get("order_code", "")).strip().upper()
            expected_code = str(order.get("order_code") or f"SV-{oid}").strip().upper()
            if scanned_code and scanned_code != expected_code and scanned_code != str(oid):
                self.send_json(400, {"error": f"Mã đơn quét ({scanned_code}) không khớp với mã đơn {expected_code}."})
                return

            ts = now_str()
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "SHIPPING",
                "label": f"Shipper {shipper_user['full_name']} đã lấy hàng tại quầy xuất kho",
                "at": ts,
                "note": f"Đối chiếu mã đơn: {expected_code}",
            })
            db.orders.update_one(
                {"order_id": oid},
                {"$set": {"status": "SHIPPING", "picked_up_at": ts, "timeline": timeline}},
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_complete = re.fullmatch(r"/api/shipper/orders/(\d+)/complete", path)
        if m_complete:
            shipper_user = self.require_permission(db, "shipper.work")
            if not shipper_user:
                return
            oid = int(m_complete.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            sp = order.get("shipper") or {}
            is_mine = sp.get("user_id") == shipper_user["user_id"] or (
                shipper_user.get("phone") and sp.get("phone") == shipper_user.get("phone")
            )
            if not is_mine and not shipper_user["is_admin"]:
                self.send_json(403, {"error": "Đơn hàng này không được phân công cho bạn."})
                return
            if order["status"] != "SHIPPING":
                self.send_json(400, {"error": "Chỉ có thể hoàn tất đơn đang ở trạng thái Đang giao."})
                return

            try:
                cod_collected = int(body.get("cod_collected", order.get("total_amount", 0)))
            except (TypeError, ValueError):
                cod_collected = int(order.get("total_amount", 0))
            proof_url = str(body.get("proof_image_url", "")).strip()
            note = str(body.get("note", "")).strip()
            ts = now_str()
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "COMPLETED",
                "label": f"Giao hàng thành công ({shipper_user['full_name']})",
                "at": ts,
                "note": note or f"Đã thu COD: {cod_collected:,}₫",
            })
            db.orders.update_one(
                {"order_id": oid},
                {
                    "$set": {
                        "status": "COMPLETED",
                        "completed_at": ts,
                        "cod_collected": max(0, cod_collected),
                        "delivery_proof_url": proof_url,
                        "timeline": timeline,
                    }
                },
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            upsert_invoice_for_order(db, updated, issued_by=shipper_user["full_name"])
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_fail = re.fullmatch(r"/api/shipper/orders/(\d+)/fail", path)
        if m_fail:
            shipper_user = self.require_permission(db, "shipper.work")
            if not shipper_user:
                return
            oid = int(m_fail.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            sp = order.get("shipper") or {}
            is_mine = sp.get("user_id") == shipper_user["user_id"] or (
                shipper_user.get("phone") and sp.get("phone") == shipper_user.get("phone")
            )
            if not is_mine and not shipper_user["is_admin"]:
                self.send_json(403, {"error": "Đơn hàng này không được phân công cho bạn."})
                return
            if order["status"] != "SHIPPING":
                self.send_json(400, {"error": "Chỉ có thể báo giao thất bại khi đơn đang giao."})
                return

            reason = str(body.get("reason", "")).strip()
            if len(reason) < 3:
                self.send_json(400, {"error": "Vui lòng nhập lý do giao thất bại."})
                return
            proof_url = str(body.get("proof_image_url", "")).strip()
            note = str(body.get("note", "")).strip()
            ts = now_str()
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": "DELIVERY_FAILED",
                "label": f"Giao hàng thất bại: {reason}",
                "at": ts,
                "note": note or ("Có ảnh minh chứng" if proof_url else "Chờ hoàn hàng về siêu thị"),
            })
            db.orders.update_one(
                {"order_id": oid},
                {
                    "$set": {
                        "status": "DELIVERY_FAILED",
                        "failure_reason": reason,
                        "failure_proof_url": proof_url,
                        "failed_at": ts,
                        "timeline": timeline,
                    }
                },
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        self.send_json(404, {"error": "API endpoint not found"})

    # ---------- API PUT ----------
    def handle_api_put(self, path: str):
        body, err = self.read_json_body()
        if err:
            self.send_json(400, {"error": err})
            return

        try:
            db = get_db()
        except Exception as exc:
            self.send_json(500, {"error": f"Lỗi kết nối MongoDB: {exc}"})
            return

        m_partner_ship = re.fullmatch(r"/api/partner/orders/(\d+)/shipping", path)
        if m_partner_ship:
            oid = int(m_partner_ship.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return

            old_status = str(order.get("status") or "PENDING_CHECK").upper()
            if old_status == "CANCELLED":
                self.send_json(400, {"error": "Đơn hàng đã bị hủy, không thể cập nhật vận chuyển."})
                return

            has_tracking = "tracking_code" in body
            has_carrier_code = "carrier_code" in body
            has_carrier_name = "carrier_name" in body
            has_fee = "actual_shipping_fee" in body and body.get("actual_shipping_fee") not in (None, "")
            has_status = "status" in body and bool(str(body.get("status") or "").strip())
            has_shipper = "shipper" in body and isinstance(body.get("shipper"), dict)
            note = str(body.get("note") or "").strip()

            if not any([has_tracking, has_carrier_code, has_carrier_name, has_fee, has_status, has_shipper, note]):
                self.send_json(400, {"error": "Không có thông tin vận chuyển nào để cập nhật."})
                return

            new_status = old_status
            if has_status:
                req_status = str(body.get("status") or "").strip().upper()
                if req_status not in VALID_ORDER_STATUS:
                    self.send_json(400, {"error": "Trạng thái đơn hàng không hợp lệ."})
                    return
                if old_status == "PENDING_CHECK" and req_status != "CANCELLED":
                    self.send_json(400, {"error": "Cần xác nhận đơn tại siêu thị trước khi cập nhật trạng thái vận chuyển."})
                    return
                new_status = req_status
            elif old_status == "PENDING_CHECK" and (has_tracking or has_carrier_code or has_carrier_name or has_shipper):
                self.send_json(400, {"error": "Cần xác nhận đơn tại siêu thị trước khi gắn mã vận đơn."})
                return
            elif (has_tracking or has_carrier_code) and old_status in ("STORE_CONFIRMED", "CONFIRMED"):
                new_status = "DISPATCHED_TO_CARRIER"

            updates = {}
            tracking_code = str(order.get("tracking_code") or "").strip()
            if has_tracking:
                tracking_code = str(body.get("tracking_code") or "").strip()
                updates["tracking_code"] = tracking_code

            config = get_shipping_config(db)
            carrier_code = str(order.get("carrier_code") or "").strip().upper()
            if has_carrier_code:
                carrier_code = str(body.get("carrier_code") or "").strip().upper()
                updates["carrier_code"] = carrier_code

            carrier_name = str(order.get("carrier_name") or "").strip()
            if has_carrier_name:
                carrier_name = str(body.get("carrier_name") or "").strip()
                updates["carrier_name"] = carrier_name
            elif has_carrier_code and carrier_code:
                matched_name = ""
                for c in config.get("carriers") or []:
                    if c.get("code") == carrier_code:
                        matched_name = c.get("name") or ""
                        break
                if not matched_name and carrier_code == "GHN":
                    matched_name = "Giao Hàng Nhanh (GHN)"
                carrier_name = matched_name or carrier_code
                updates["carrier_name"] = carrier_name

            if has_fee:
                try:
                    actual_ship = max(0, int(body.get("actual_shipping_fee")))
                except (TypeError, ValueError):
                    self.send_json(400, {"error": "actual_shipping_fee không hợp lệ."})
                    return
                confirmed_subtotal = int(order.get("confirmed_subtotal") or order.get("estimated_subtotal") or order.get("total_amount") or 0)
                _, discount_amt, _ = calculate_promo_discount(order.get("promo_code", ""), confirmed_subtotal, actual_ship, config)
                updates["actual_shipping_fee"] = actual_ship
                updates["discount_amount"] = discount_amt
                updates["total_amount"] = max(0, confirmed_subtotal - discount_amt + actual_ship)

            if has_shipper:
                raw_shipper = body.get("shipper") or {}
                updates["shipper"] = {
                    "name": str(raw_shipper.get("name") or "").strip(),
                    "phone": str(raw_shipper.get("phone") or "").strip(),
                    "vehicle_plate": str(raw_shipper.get("vehicle_plate") or "").strip(),
                }

            was_deducted = bool(order.get("stock_deducted", old_status not in ("PENDING_CHECK", "CANCELLED")))
            stock_deducted_after = was_deducted
            if old_status != "CANCELLED" and new_status == "CANCELLED" and was_deducted:
                for it in order.get("items") or []:
                    db.products.update_one(
                        {"product_id": int(it["product_id"])},
                        {"$inc": {"stock": int(it["quantity"])}},
                    )
                stock_deducted_after = False

            ts = now_str()
            if new_status == "COMPLETED":
                if not order.get("completed_at"):
                    updates["completed_at"] = ts
                if "cod_collected" in body and body.get("cod_collected") not in (None, ""):
                    try:
                        updates["cod_collected"] = max(0, int(body.get("cod_collected")))
                    except (TypeError, ValueError):
                        pass
                if "delivery_proof_url" in body:
                    updates["delivery_proof_url"] = str(body.get("delivery_proof_url") or "").strip()

            updates["status"] = new_status
            updates["stock_deducted"] = stock_deducted_after

            timeline = list(order.get("timeline") or [])
            carrier_display = carrier_name or carrier_code or "đơn vị vận chuyển"
            if has_tracking and tracking_code:
                label = f"Cập nhật vận đơn {carrier_display}: {tracking_code}"
            elif new_status != old_status:
                status_labels = {
                    "DISPATCHED_TO_CARRIER": f"Chuyển đơn qua đơn vị vận chuyển: {carrier_display}",
                    "FINDING_SHIPPER": f"Đang tìm tài xế trên {carrier_display}",
                    "SHIPPER_ASSIGNED": f"Đã có tài xế nhận đơn ({carrier_display})",
                    "SHIPPING": "Đơn hàng đang được giao đến khách",
                    "COMPLETED": "Đơn hàng đã giao hoàn tất",
                    "DELIVERY_FAILED": "Giao hàng thất bại",
                    "CANCELLED": "Đơn hàng đã bị hủy từ đối tác",
                }
                label = status_labels.get(new_status, f"Cập nhật trạng thái vận chuyển: {new_status}")
            else:
                label = f"Cập nhật thông tin vận chuyển ({carrier_display})"

            note_parts = []
            if tracking_code and not has_tracking:
                note_parts.append(f"Mã vận đơn: {tracking_code}")
            if has_fee:
                note_parts.append(f"Phí ship thực tế: {updates['actual_shipping_fee']:,}₫")
            if note:
                note_parts.append(note)

            timeline.append({
                "step": new_status,
                "label": label,
                "at": ts,
                "note": " — ".join(note_parts),
            })
            updates["timeline"] = timeline

            db.orders.update_one({"order_id": oid}, {"$set": updates})
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            upsert_invoice_for_order(db, updated, issued_by=f"Đối tác {updated.get('source', 'NUTRICHEF')}")
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_cart = re.fullmatch(r"/api/cart/(\d+)", path)
        if m_cart:
            user = self.require_auth(db)
            if not user:
                return
            pid = int(m_cart.group(1))
            try:
                qty = int(body.get("quantity"))
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Số lượng không hợp lệ."})
                return

            if qty <= 0:
                upsert_cart_item(db, user["user_id"], pid, 0)
                self.send_json(200, get_cart_payload(db, user["user_id"]))
                return

            product = db.products.find_one({"product_id": pid}, {"_id": 0, "name": 1, "stock": 1, "status": 1})
            if not product or product["status"] != "ACTIVE":
                self.send_json(404, {"error": "Sản phẩm không khả dụng."})
                return
            if qty > product["stock"]:
                self.send_json(400, {"error": f"'{product['name']}' chỉ còn {product['stock']} sản phẩm."})
                return

            upsert_cart_item(db, user["user_id"], pid, qty)
            self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        m_prod = re.fullmatch(r"/api/admin/products/(\d+)", path)
        if m_prod:
            admin = self.require_permission(db, "products.manage")
            if not admin:
                return
            pid = int(m_prod.group(1))
            existing = db.products.find_one({"product_id": pid}, {"_id": 0})
            if not existing:
                self.send_json(404, {"error": "Không tìm thấy sản phẩm."})
                return

            name = str(body.get("name", existing["name"])).strip()
            ptype = str(body.get("type", existing["type"])).strip().upper()
            unit = str(body.get("unit", existing["unit"])).strip()
            keywords = str(body.get("keywords", existing.get("keywords", ""))).strip()
            description = str(body.get("description", existing.get("description", ""))).strip()
            image_url = str(body.get("image_url", existing.get("image_url", ""))).strip()
            is_common = bool(body.get("is_common", existing.get("is_common", False)))
            status = str(body.get("status", existing["status"])).strip().upper()

            try:
                price = int(body.get("price", existing["price"]))
                stock = int(body.get("stock", existing["stock"]))
                orig = body.get("original_price", existing.get("original_price"))
                original_price = int(orig) if orig not in (None, "", 0) else None
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Giá và tồn kho phải là số nguyên hợp lệ."})
                return

            if not name or ptype not in VALID_TYPES or price < 0 or stock < 0 or status not in VALID_PRODUCT_STATUS:
                self.send_json(400, {"error": "Thông tin cập nhật không hợp lệ."})
                return

            update_fields = {
                "sku": str(body.get("sku", existing.get("sku") or f"SV-{pid:04d}")).strip().upper() or f"SV-{pid:04d}",
                "name": name,
                "type": ptype,
                "price": price,
                "original_price": original_price,
                "unit": unit,
                "stock": stock,
                "is_common": is_common,
                "status": status,
                "keywords": keywords,
                "description": description,
                "image_url": image_url,
            }
            db.products.update_one({"product_id": pid}, {"$set": update_fields})
            updated = db.products.find_one({"product_id": pid}, {"_id": 0})
            self.send_json(200, {"product": updated})
            return

        if path == "/api/admin/shipping-config":
            admin = self.require_permission(db, "shipping.manage")
            if not admin:
                return
            current = get_shipping_config(db)
            try:
                base_fee = max(0, int(body.get("base_fee", current["base_fee"])))
                per_km_fee = max(0, int(body.get("per_km_fee", current["per_km_fee"])))
                free_ship_threshold = max(0, int(body.get("free_ship_threshold", current["free_ship_threshold"])))
                default_distance_km = max(0.5, float(body.get("default_distance_km", current["default_distance_km"])))
            except (TypeError, ValueError):
                self.send_json(400, {"error": "Thông số phí vận chuyển không hợp lệ."})
                return
            current["base_fee"] = base_fee
            current["per_km_fee"] = per_km_fee
            current["free_ship_threshold"] = free_ship_threshold
            current["default_distance_km"] = default_distance_km
            db.settings.replace_one({"_id": "shipping_config"}, current, upsert=True)
            out = dict(current)
            out.pop("_id", None)
            self.send_json(200, {"config": out})
            return

        m_chk = re.fullmatch(r"/api/admin/orders/(\d+)/check", path)
        if m_chk:
            admin = self.require_permission(db, "orders.check")
            if not admin:
                return
            oid = int(m_chk.group(1))
            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return
            if order["status"] not in ("PENDING_CHECK", "PENDING"):
                self.send_json(400, {"error": "Chỉ chỉnh sửa kiểm tra được đơn ở trạng thái Chờ siêu thị kiểm tra."})
                return

            incoming_items = body.get("items")
            items = list(order.get("items") or [])
            if isinstance(incoming_items, list):
                by_pid = {int(x["product_id"]): x for x in incoming_items if "product_id" in x}
                for it in items:
                    upd = by_pid.get(int(it["product_id"]))
                    if not upd:
                        continue
                    try:
                        it["quantity"] = max(0, int(upd.get("quantity", it["quantity"])))
                        it["unit_price"] = max(0, int(upd.get("unit_price", it["unit_price"])))
                    except (TypeError, ValueError):
                        pass
                    it["checked"] = bool(upd.get("checked", it.get("checked", False)))

            config = get_shipping_config(db)
            confirmed_subtotal = sum(int(it["unit_price"]) * int(it["quantity"]) for it in items)
            promo_code = str(body.get("promo_code", order.get("promo_code", ""))).strip()
            ship_fee = order.get("actual_shipping_fee")
            if ship_fee is None:
                ship_fee = calculate_shipping_fee(order.get("distance_km", 3.5), confirmed_subtotal, config)
            clean_code, discount_amt, promo_err = calculate_promo_discount(promo_code, confirmed_subtotal, ship_fee, config)
            if promo_err:
                self.send_json(400, {"error": promo_err})
                return
            final_total = max(0, confirmed_subtotal - discount_amt + ship_fee)
            store_note = str(body.get("store_note", order.get("store_note", ""))).strip()

            db.orders.update_one(
                {"order_id": oid},
                {
                    "$set": {
                        "items": items,
                        "promo_code": clean_code,
                        "discount_amount": discount_amt,
                        "confirmed_subtotal": confirmed_subtotal,
                        "estimated_shipping_fee": ship_fee if order.get("actual_shipping_fee") is None else order.get("estimated_shipping_fee", ship_fee),
                        "total_amount": final_total,
                        "store_note": store_note,
                    }
                },
            )
            updated = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated})
            return

        m_ord = re.fullmatch(r"/api/admin/orders/(\d+)/status", path)
        if m_ord:
            admin = self.require_permission(db, "orders.status")
            if not admin:
                return
            oid = int(m_ord.group(1))
            new_status = str(body.get("status", "")).strip().upper()
            if new_status not in VALID_ORDER_STATUS:
                self.send_json(400, {"error": "Trạng thái đơn hàng không hợp lệ."})
                return

            order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            if not order:
                self.send_json(404, {"error": "Không tìm thấy đơn hàng."})
                return

            old_status = order["status"]
            was_deducted = bool(order.get("stock_deducted", old_status not in ("PENDING_CHECK", "CANCELLED")))
            stock_deducted_after = was_deducted
            if old_status != "CANCELLED" and new_status == "CANCELLED" and was_deducted:
                for it in order.get("items") or []:
                    db.products.update_one(
                        {"product_id": int(it["product_id"])},
                        {"$inc": {"stock": int(it["quantity"])}},
                    )
                stock_deducted_after = False

            ts = now_str()
            label_map = {
                "SHIPPING": "Shipper đã lấy hàng và đang giao đến khách",
                "COMPLETED": "Đơn hàng đã giao hoàn tất",
                "CANCELLED": f"Đơn hàng đã bị hủy ({admin['full_name']})",
            }
            timeline = list(order.get("timeline") or [])
            timeline.append({
                "step": new_status,
                "label": label_map.get(new_status, f"Chuyển trạng thái sang {new_status}"),
                "at": ts,
                "note": str(body.get("note", "")).strip(),
            })

            db.orders.update_one(
                {"order_id": oid},
                {"$set": {"status": new_status, "stock_deducted": stock_deducted_after, "timeline": timeline}},
            )
            updated_order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            upsert_invoice_for_order(db, updated_order, issued_by=admin["full_name"])
            updated_order = db.orders.find_one({"order_id": oid}, {"_id": 0})
            self.send_json(200, {"order": updated_order})
            return

        m_usr = re.fullmatch(r"/api/admin/users/(\d+)/status", path)
        if m_usr:
            admin = self.require_permission(db, "users.status")
            if not admin:
                return
            uid = int(m_usr.group(1))
            if uid == admin["user_id"]:
                self.send_json(400, {"error": "Không thể tự khóa tài khoản Admin đang đăng nhập."})
                return
            new_status = str(body.get("status", "")).strip().upper()
            if new_status not in VALID_USER_STATUS:
                self.send_json(400, {"error": "Trạng thái tài khoản không hợp lệ."})
                return

            target = db.users.find_one({"user_id": uid}, {"_id": 1})
            if not target:
                self.send_json(404, {"error": "Không tìm thấy người dùng."})
                return

            db.users.update_one({"user_id": uid}, {"$set": {"status": new_status}})
            if new_status == "BLOCKED":
                db.sessions.delete_many({"user_id": uid})
            self.send_json(200, {"ok": True, "user_id": uid, "status": new_status})
            return

        m_roles = re.fullmatch(r"/api/admin/users/(\d+)/roles", path)
        if m_roles:
            admin = self.require_permission(db, "users.assign_role")
            if not admin:
                return
            uid = int(m_roles.group(1))
            target = db.users.find_one({"user_id": uid}, {"_id": 0, "user_id": 1, "roles": 1})
            if not target:
                self.send_json(404, {"error": "Không tìm thấy người dùng."})
                return

            raw_roles = body.get("roles")
            if isinstance(raw_roles, str):
                raw_roles = [r.strip().upper() for r in raw_roles.split(",") if r.strip()]
            elif isinstance(raw_roles, list):
                raw_roles = [str(r).strip().upper() for r in raw_roles if str(r).strip()]
            else:
                self.send_json(400, {"error": "Danh sách vai trò không hợp lệ."})
                return

            clean_roles = []
            for r in raw_roles:
                if r not in VALID_ROLES:
                    self.send_json(400, {"error": f"Vai trò không hợp lệ: {r}"})
                    return
                if r not in clean_roles:
                    clean_roles.append(r)

            if not clean_roles:
                clean_roles = ["USER"]

            if uid == admin["user_id"] and not any(r in ("SUPERADMIN", "ADMIN") for r in clean_roles):
                self.send_json(400, {"error": "Không thể tự gỡ quyền SUPERADMIN của chính mình."})
                return

            branch_name = str(body.get("branch_name", "")).strip()
            update_doc = {"roles": clean_roles}
            if branch_name:
                update_doc["branch_name"] = branch_name

            db.users.update_one({"user_id": uid}, {"$set": update_doc})
            updated_user = get_user_with_roles(db, uid)
            self.send_json(200, {"ok": True, "user": updated_user})
            return

        m_shift = re.fullmatch(r"/api/admin/shifts/(\d+)/status", path)
        if m_shift:
            actor = self.require_permission(db, "shifts.view")
            if not actor:
                return
            sid = int(m_shift.group(1))
            shift = db.shifts.find_one({"shift_id": sid}, {"_id": 0})
            if not shift:
                self.send_json(404, {"error": "Không tìm thấy ca làm việc."})
                return
            can_manage = "shifts.manage" in (actor.get("permissions") or [])
            if not can_manage and shift["staff_user_id"] != actor["user_id"]:
                self.send_json(403, {"error": "Bạn chỉ có thể cập nhật trạng thái ca của chính mình."})
                return
            new_status = str(body.get("status", "")).strip().upper()
            if new_status not in VALID_SHIFT_STATUS:
                self.send_json(400, {"error": "Trạng thái ca không hợp lệ."})
                return
            if not can_manage and new_status not in ("CHECKED_IN", "COMPLETED"):
                self.send_json(403, {"error": "Nhân viên chỉ được chấm công Nhận ca hoặc Hoàn thành ca."})
                return
            db.shifts.update_one(
                {"shift_id": sid},
                {"$set": {"status": new_status, "updated_at": now_str()}},
            )
            updated_shift = db.shifts.find_one({"shift_id": sid}, {"_id": 0})
            self.send_json(200, {"shift": updated_shift})
            return

        self.send_json(404, {"error": "API endpoint not found"})

    # ---------- API DELETE ----------
    def handle_api_delete(self, path: str):
        try:
            db = get_db()
        except Exception as exc:
            self.send_json(500, {"error": f"Lỗi kết nối MongoDB: {exc}"})
            return

        m_cart = re.fullmatch(r"/api/cart/(\d+)", path)
        if m_cart:
            user = self.require_auth(db)
            if not user:
                return
            pid = int(m_cart.group(1))
            upsert_cart_item(db, user["user_id"], pid, 0)
            self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        if path == "/api/cart":
            user = self.require_auth(db)
            if not user:
                return
            db.carts.delete_one({"user_id": user["user_id"]})
            self.send_json(200, get_cart_payload(db, user["user_id"]))
            return

        m_prod = re.fullmatch(r"/api/admin/products/(\d+)", path)
        if m_prod:
            admin = self.require_permission(db, "products.manage")
            if not admin:
                return
            pid = int(m_prod.group(1))
            used_in_order = db.orders.find_one({"items.product_id": pid}, {"_id": 1})
            if used_in_order:
                db.products.update_one({"product_id": pid}, {"$set": {"status": "HIDDEN"}})
                self.send_json(200, {"ok": True, "mode": "hidden"})
                return
            db.products.delete_one({"product_id": pid})
            self.send_json(200, {"ok": True, "mode": "deleted"})
            return

        m_shift_del = re.fullmatch(r"/api/admin/shifts/(\d+)", path)
        if m_shift_del:
            manager = self.require_permission(db, "shifts.manage")
            if not manager:
                return
            sid = int(m_shift_del.group(1))
            res = db.shifts.delete_one({"shift_id": sid})
            if res.deleted_count == 0:
                self.send_json(404, {"error": "Không tìm thấy ca làm việc."})
                return
            self.send_json(200, {"ok": True})
            return

        self.send_json(404, {"error": "API endpoint not found"})


def run_server(port: int = 8000, host: str = "0.0.0.0"):
    summary = init_db(force_reseed=False)
    print(
        f"MongoDB connected ({get_mongo_db_name()}): "
        f"{summary['products']} products, {summary['users']} users, {summary['orders']} orders"
    )
    server = ThreadingHTTPServer((host, port), SupermarketHandler)
    print(f"SieuthiViet Supermarket Server running at http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    env_host = os.environ.get("HOST", "0.0.0.0")
    env_port = int(os.environ.get("PORT", "8000"))
    run_server(env_port, env_host)
