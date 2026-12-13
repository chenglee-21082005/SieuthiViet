import hashlib
import os
import re
import secrets
from datetime import datetime, timedelta

from pymongo import ASCENDING, MongoClient, ReturnDocument

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_SQL_PATH = os.path.join(BASE_DIR, "Data.sql")
ENV_PATH = os.path.join(BASE_DIR, ".env")


def load_dotenv(path: str = ENV_PATH):
    """Load simple KEY=VALUE pairs from .env without overriding existing env vars."""
    if not os.path.isfile(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        for raw_line in f:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


load_dotenv()

_MONGO_CLIENT = None


def get_mongo_uri() -> str:
    load_dotenv()
    return os.environ.get("MONGODB_URI", "").strip()


def get_mongo_db_name() -> str:
    load_dotenv()
    return os.environ.get("MONGODB_DB", "sieuthiviet").strip() or "sieuthiviet"


def get_db():
    global _MONGO_CLIENT
    uri = get_mongo_uri()
    if not uri:
        raise RuntimeError(
            "Chưa cấu hình MONGODB_URI. Vui lòng tạo file .env với MONGODB_URI=<link_mongodb>."
        )
    if _MONGO_CLIENT is None:
        _MONGO_CLIENT = MongoClient(uri, serverSelectionTimeoutMS=8000)
    return _MONGO_CLIENT[get_mongo_db_name()]


def get_next_sequence(db, name: str) -> int:
    doc = db.counters.find_one_and_update(
        {"_id": name},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return int(doc["seq"])


def now_str(offset_hours: int = 0) -> str:
    dt = datetime.now() + timedelta(hours=offset_hours)
    return dt.strftime("%Y-%m-%d %H:%M:%S")


# Các mặt hàng trùng lặp trong Data.sql sẽ được gộp vào mặt hàng chuẩn của Siêu Thị Việt
# (từ khóa của mặt hàng bị gộp sẽ được cộng dồn vào mặt hàng chính để tìm kiếm vẫn ra đủ)
MERGE_DUPLICATES = {
    "ức gà": "Thịt gà ức",
    "thịt bò": "Thịt bò nạc",
    "thịt lợn": "Thịt heo ba chỉ",
    "tôm": "Tôm sú",
    "súp lơ": "Súp lơ xanh",
    "rau xà lách": "Xà lách",
    "trứng": "Trứng gà",
}

# Các mục không phải mặt hàng nguyên liệu siêu thị sẽ không đưa vào cửa hàng
EXCLUDE_NON_SUPERMARKET = {
    "cơm",
    "cháo",
    "rau củ",
}

# Bảng giá, đơn vị tính, tồn kho và mô tả chuẩn siêu thị Việt Nam (VNĐ)
PRICE_CATALOG = {
    # MEAT - Thịt & Hải sản
    "Thịt gà ức": (45000, "500g", 40, "Ức gà phi lê tươi sạch, giàu đạm, thích hợp ăn kiêng và chế biến món healthy."),
    "Thịt gà": (68000, "500g", 30, "Thịt gà ta chặt sẵn tươi ngon mỗi ngày."),
    "Thịt bò nạc": (135000, "500g", 28, "Thịt bò thăn nạc mềm, tươi ngon, giàu sắt và protein, thích hợp xào và hầm."),
    "Thịt heo ba chỉ": (72000, "500g", 40, "Ba chỉ heo tươi sạch kiểm dịch mỗi sáng, tỷ lệ nạc mỡ cân đối."),
    "Thịt xông khói": (65000, "200g", 22, "Ba chỉ xông khói đậm đà hương vị châu Âu."),
    "Thịt viên": (52000, "300g", 30, "Thịt viên tẩm ướp sẵn tiện lợi."),
    "Giăm bông": (58000, "200g", 24, "Giăm bông thái lát dùng ngay hoặc kẹp bánh mì."),
    "Xúc xích": (42000, "250g", 45, "Xúc xích tiệt trùng thơm ngon cho bữa sáng."),
    "Xúc xích xông khói": (59000, "250g", 25, "Xúc xích xông khói vỏ giòn đậm vị."),
    "Cá hồi": (195000, "300g", 18, "Phi lê cá hồi tươi giàu Omega-3, thích hợp áp chảo hoặc nấu canh."),
    "Cá hồi đóng hộp": (78000, "1 hộp 185g", 20, "Cá hồi ngâm dầu đóng hộp tiện lợi."),
    "Cá thu": (95000, "500g", 22, "Cá thu cắt khúc tươi ngon từ biển."),
    "Cá": (75000, "500g", 26, "Cá tươi làm sạch sẵn sàng chế biến các món kho, rán, nấu canh."),
    "Tôm sú": (145000, "500g", 28, "Tôm sú tươi sống size vừa, thịt chắc ngọt tự nhiên."),
    "Mực": (138000, "500g", 20, "Mực ống tươi giòn ngọt tự nhiên."),
    "Hàu": (65000, "500g", 18, "Hàu sữa tách vỏ tươi mỗi ngày."),
    "Cua ghẹ": (245000, "500g", 16, "Cua ghẹ biển tươi sống chắc thịt, ngọt tự nhiên, giàu canxi."),
    "Ngao sò": (55000, "1kg", 30, "Ngao sò tươi sạch cát, thịt béo ngọt thích hợp hấp sả và nấu canh chua."),

    # VEGETABLE - Rau củ
    "Khoai tây": (24000, "1kg", 50, "Khoai tây vàng bùi dẻo, ít sượng."),
    "Khoai lang": (28000, "1kg", 45, "Khoai lang mật ngọt tự nhiên."),
    "Cà rốt": (22000, "500g", 60, "Cà rốt tươi giòn ngọt giàu vitamin A."),
    "Cà chua": (20000, "500g", 55, "Cà chua chín đỏ mọng, canh tác an toàn."),
    "Rau muống": (14000, "1 bó 400g", 50, "Rau muống non xanh mướt hái trong ngày."),
    "Súp lơ xanh": (29000, "1 cây ~400g", 35, "Bông cải xanh tươi giòn giàu chất xơ, không dập nát."),
    "Súp lơ trắng": (27000, "1 cây ~400g", 32, "Bông cải trắng tươi giòn, ngọt thanh, thích hợp xào và nấu canh."),
    "Cải thìa": (16000, "400g", 45, "Cải thìa non ngọt, thích hợp xào hoặc nấu canh."),
    "Cải thảo": (19000, "1 cây ~700g", 45, "Cải thảo Đà Lạt lá non ngọt mát, phù hợp ăn lẩu, xào và muối kim chi."),
    "Hành tây": (19000, "500g", 55, "Hành tây củ chắc, thơm ngọt khi xào nấu."),
    "Hành lá": (9000, "100g", 70, "Hành lá tươi xanh dùng nêm canh và làm mỡ hành."),
    "Giá đỗ": (12000, "300g", 50, "Giá đỗ sạch không chất kích thích."),
    "Mướp đắng": (21000, "500g", 35, "Khổ qua tươi xanh thanh nhiệt."),
    "Mướp hương": (18000, "500g", 38, "Mướp hương non thơm dịu, nấu canh cua hoặc xào rất ngọt nước."),
    "Nấm kim châm": (16000, "150g", 48, "Nấm kim châm trắng giòn ngọt ăn lẩu và xào."),
    "Nấm hương": (36000, "200g", 35, "Nấm hương (đông cô) tươi thịt dày thơm đậm vị tự nhiên."),
    "Nấm": (28000, "250g", 35, "Nấm tươi hỗn hợp sạch sẽ."),
    "Đậu xanh": (26000, "500g", 40, "Đậu xanh hạt mẩy đều, nấu chè hoặc xôi."),
    "Đậu cô ve": (22000, "400g", 40, "Đậu cô ve non xanh giòn ngọt, không xơ, tuyển chọn mỗi ngày."),
    "Cần tây": (24000, "300g", 32, "Cần tây tươi giòn phù hợp ép nước và xào bò."),
    "Măng tây": (55000, "250g", 20, "Măng tây xanh non giòn cao cấp."),
    "Ớt chuông": (34000, "400g", 35, "Ớt chuông nhiều màu giòn ngọt giàu vitamin C."),
    "Ớt đỏ": (12000, "100g", 40, "Ớt đỏ tươi cay thơm."),
    "Ớt xanh": (12000, "100g", 35, "Ớt xanh tươi giòn cay nhẹ."),
    "Bắp cải": (18000, "1 bắp ~800g", 40, "Bắp cải trắng cuộn chặt lá non."),
    "Dưa chuột": (18000, "500g", 50, "Dưa leo tươi giòn mát."),
    "Cà tím": (19000, "500g", 35, "Cà tím bóng mượt ít hạt."),
    "Đậu bắp": (18000, "300g", 38, "Đậu bắp non giòn thích hợp luộc và nướng."),
    "Tỏi tây": (22000, "250g", 28, "Hành boa-rô thơm dịu cho các món xào."),
    "Xà lách": (19000, "300g", 45, "Xà lách thủy canh giòn tươi, sạch sẽ dùng làm salad."),
    "Bí ngô": (22000, "1kg", 35, "Bí đỏ dẻo ngọt giàu dinh dưỡng."),
    "Củ cải": (18000, "500g", 40, "Củ cải trắng giòn ngọt nấu canh hoặc kho."),
    "Rau chân vịt": (29000, "300g", 28, "Cải bó xôi giàu sắt, tươi non."),
    "Bí xanh": (17000, "500g", 42, "Bí đao xanh mát nấu canh thanh nhiệt."),
    "Rau dền": (14000, "400g", 40, "Rau dền đỏ tươi non nấu canh ngọt."),
    "Rau mồng tơi": (13000, "400g", 45, "Rau mồng tơi non sạch."),
    "Su hào": (16000, "500g", 35, "Su hào non giòn ngọt."),
    "Măng tươi": (28000, "500g", 25, "Măng tươi sơ chế sạch sẵn sàng chế biến."),

    # FRUIT - Trái cây
    "Táo": (48000, "500g", 40, "Táo giòn ngọt nhập khẩu tuyển chọn."),
    "Chuối": (24000, "1 nải ~1kg", 45, "Chuối chín vàng tự nhiên giàu kali."),
    "Cam": (36000, "1kg", 50, "Cam sành mọng nước giàu vitamin C."),
    "Bơ": (52000, "500g", 28, "Bơ sáp dẻo béo thơm ngậy."),
    "Quả mơ": (65000, "500g", 18, "Mơ tươi chín vàng thơm dịu."),
    "Quả việt quất": (79000, "125g", 20, "Việt quất tươi nhập khẩu giàu chất chống oxy hóa."),
    "Dứa đóng hộp": (35000, "1 hộp 565g", 30, "Dứa khoanh ngâm đường tiện lợi."),
    "Quả cherry": (165000, "250g", 15, "Cherry đỏ mọng giòn ngọt."),
    "Dừa": (22000, "1 quả", 40, "Dừa xiêm tươi gọt sẵn mát lành."),
    "Bưởi": (45000, "1 quả ~1.2kg", 30, "Bưởi da xanh múi mọng ngọt thanh."),
    "Nho": (85000, "500g", 26, "Nho không hạt giòn ngọt."),
    "Kiwi": (68000, "4 quả", 24, "Kiwi xanh/vàng giàu vitamin C."),
    "Xoài": (38000, "1kg", 40, "Xoài cát chín thơm ngọt."),
    "Dưa gang": (25000, "1kg", 25, "Dưa gang mát lành thanh nhiệt."),
    "Đu đủ": (26000, "1kg", 30, "Đu đủ chín cây ngọt dịu."),
    "Đào": (55000, "500g", 22, "Đào tươi giòn thơm."),
    "Lê": (49000, "500g", 30, "Lê đường giòn mọng nước."),
    "Dứa": (22000, "1 quả", 40, "Dứa mật gọt sẵn hoặc nguyên quả."),
    "Dâu tây": (89000, "250g", 20, "Dâu tây Đà Lạt chín mọng."),
    "Dưa hấu": (29000, "1 quả ~2kg", 35, "Dưa hấu đỏ không hạt ngọt mát."),
    "Thanh long": (32000, "1kg", 42, "Thanh long ruột đỏ/trắng chín cây ngọt mát, mọng nước."),

    # SPICE - Gia vị
    "Tỏi": (15000, "200g", 80, "Tỏi ta tép nhỏ thơm nồng."),
    "Hành tím": (24000, "250g", 70, "Hành tím củ chắc, phi thơm vàng giòn chuẩn vị Việt."),
    "Ớt": (10000, "100g", 70, "Ớt hiểm tươi cay nồng."),
    "Gừng": (14000, "200g", 65, "Gừng ta già thơm ấm bụng."),
    "Nghệ": (16000, "200g", 55, "Nghệ tươi ruột vàng đậm, thơm nồng cho các món kho và rang."),
    "Muối": (8000, "500g", 100, "Muối tinh sạch i-ốt."),
    "Đường": (24000, "1kg", 80, "Đường tinh luyện trắng mịn."),
    "Nước mắm": (45000, "1 chai 500ml", 55, "Nước mắm cốt nhĩ truyền thống đậm đà."),
    "Dầu hào": (29000, "1 chai 350g", 50, "Dầu hào đậm đặc giúp món xào bóng đẹp."),
    "Sả tươi": (10000, "5 cây", 65, "Sả tươi thơm dịu khử mùi tanh hiệu quả."),
    "Mắm tôm": (25000, "1 hũ 200g", 40, "Mắm tôm đặc sản thơm chuẩn vị bún đậu."),
    "Tương ớt": (19000, "1 chai 250g", 60, "Tương ớt cay dịu sánh mịn."),
    "Chanh": (14000, "300g", 75, "Chanh tươi nhiều nước vỏ mỏng."),
    "Nước sốt": (32000, "1 chai 250ml", 35, "Sốt ướp đa năng tiện lợi."),
    "Thì là": (9000, "100g", 45, "Rau thì là tươi nấu canh cá."),
    "Rau mùi": (8000, "100g", 65, "Rau mùi (ngò rí) tươi xanh thơm mát dùng nêm canh và ăn sống."),
    "Tiêu": (38000, "100g", 55, "Tiêu đen xay/hạt thơm nồng."),

    # STARCH - Tinh bột & Bánh
    "Gạo tẻ": (26000, "1kg", 90, "Gạo tẻ thơm dẻo đặc sản."),
    "Gạo lứt": (39000, "1kg", 45, "Gạo lứt đỏ giàu chất xơ cho người ăn kiêng."),
    "Gạo nếp": (35000, "1kg", 50, "Gạo nếp cái hoa vàng dẻo thơm."),
    "Yến mạch": (68000, "500g", 35, "Yến mạch cán dẹt nhập khẩu cho bữa sáng healthy."),
    "Bún tươi": (18000, "500g", 50, "Bún tươi sợi nhỏ sạch không hàn the."),
    "Bánh mì": (16000, "1 túi 3 ổ", 40, "Bánh mì giòn rụm nướng mới mỗi ngày."),
    "Bánh ngọt": (28000, "1 hộp", 30, "Bánh ngọt mềm xốp thơm bơ."),
    "Bánh kếp": (35000, "1 gói 200g", 25, "Vỏ bánh kếp tiện lợi."),
    "Bánh kem": (145000, "1 chiếc nhỏ", 15, "Bánh kem tươi vani mịn màng."),
    "Bánh cuộn": (39000, "1 hộp", 25, "Bánh cuộn kem trứng thơm ngon."),
    "Bánh quy": (32000, "1 hộp 200g", 40, "Bánh quy bơ giòn tan."),
    "Ngô đóng hộp": (29000, "1 hộp 400g", 35, "Ngô ngọt tách hạt đóng hộp."),
    "Ngô": (18000, "2 bắp", 45, "Ngô ngọt tươi hạt mẩy."),
    "Bột mì": (25000, "500g", 50, "Bột mì đa dụng làm bánh và chiên giòn."),
    "Mì": (24000, "300g", 55, "Mì sợi dai ngon nấu hoặc xào."),

    # OTHER - Trứng, Sữa, Đậu & Khác
    "Trứng gà": (35000, "1 vỉ 10 quả", 65, "Trứng gà tươi sạch lòng đỏ đậm, chọn lọc mỗi ngày."),
    "Đậu phụ": (12000, "2 bìa", 65, "Đậu phụ non mềm béo làm từ đậu nành nguyên chất."),
    "Dầu ăn": (54000, "1 chai 1L", 60, "Dầu thực vật tinh luyện tốt cho tim mạch."),
    "Hạt chia": (75000, "250g", 30, "Hạt chia hữu cơ giàu Omega-3 và chất xơ."),
    "Bơ hộp": (49000, "1 hộp 200g", 32, "Bơ lạt/mặn cao cấp dùng nấu ăn và làm bánh."),
    "Kẹo": (22000, "1 gói 150g", 50, "Kẹo trái cây tổng hợp ngọt dịu."),
    "Hạt điều": (89000, "250g", 28, "Hạt điều rang muối giòn bùi."),
    "Phô mai": (56000, "1 hộp 8 miếng", 40, "Phô mai béo ngậy giàu canxi."),
    "Sô cô la": (48000, "1 thanh 100g", 35, "Sô cô la đen/sữa nguyên chất."),
    "Cà phê": (65000, "250g", 35, "Cà phê rang xay đậm đà hương vị Việt."),
    "Sữa đặc": (26000, "1 lon 380g", 60, "Sữa đặc có đường sánh mịn."),
    "Phô mai tươi": (64000, "200g", 22, "Phô mai tươi mềm mịn."),
    "Kem": (45000, "1 hộp 250ml", 30, "Kem tươi mát lạnh."),
    "Mứt": (42000, "1 hũ 250g", 28, "Mứt trái cây dùng phết bánh mì."),
    "Sốt mayonnaise": (36000, "1 chai 230g", 40, "Sốt mayonnaise béo dịu trộn salad."),
    "Sữa": (34000, "1 hộp 1L", 55, "Sữa tươi tiệt trùng nguyên chất."),
    "Phô mai mozzarella": (78000, "200g", 28, "Phô mai kéo sợi mozzarella thơm béo."),
    "Nước lọc": (10000, "1 chai 1.5L", 100, "Nước tinh khiết đóng chai."),
    "Lạc": (28000, "500g", 45, "Lạc nhân đỏ mẩy đều."),
    "Trứng cá muối đỏ": (245000, "100g", 12, "Trứng cá hồi đỏ cao cấp."),
    "Sữa chua": (32000, "1 lốc 4 hộp", 50, "Sữa chua lên men tự nhiên tốt cho tiêu hóa."),
}

CATEGORY_DEFAULT_PRICES = {
    "MEAT": (85000, "500g", 25),
    "VEGETABLE": (20000, "500g", 40),
    "FRUIT": (42000, "500g", 30),
    "SPICE": (18000, "200g", 50),
    "STARCH": (28000, "500g", 45),
    "OTHER": (35000, "1 phần", 40),
}

SAMPLE_USER_PROFILES = {
    "hoa@gmail.com": ("0901122334", "12 Nguyễn Huệ, Quận 1, TP.HCM"),
    "nam@gmail.com": ("0912345678", "45 Lê Lợi, Quận 1, TP.HCM"),
    "lan@gmail.com": ("0987654321", "88 Cầu Giấy, Quận Cầu Giấy, Hà Nội"),
    "hung@gmail.com": ("0909887766", "120 Võ Văn Tần, Quận 3, TP.HCM"),
    "mai@gmail.com": ("0933445566", "25 Phan Đình Phùng, Quận Ba Đình, Hà Nội"),
    "tuan@gmail.com": ("0977112233", "64 Nguyễn Văn Linh, Quận Hải Châu, Đà Nẵng"),
}


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000)
    return f"pbkdf2${salt}${dk.hex()}"


def merge_keywords(existing_kw: str, extra_kw: str) -> str:
    parts = []
    seen = set()
    for raw in f"{existing_kw},{extra_kw}".split(","):
        cleaned = raw.strip()
        low = cleaned.lower()
        if cleaned and low not in seen:
            seen.add(low)
            parts.append(cleaned)
    return ", ".join(parts)


def parse_data_sql():
    """Đọc dữ liệu gốc từ Data.sql (không sửa file gốc) và chuẩn hóa riêng cho Siêu Thị Việt."""
    with open(DATA_SQL_PATH, "r", encoding="utf-8") as f:
        sql = f.read()

    # 1. Parse app_user
    users_match = re.search(
        r"INSERT INTO app_user\s*\([^)]+\)\s*VALUES\s*(.*?);",
        sql,
        re.IGNORECASE | re.DOTALL,
    )
    users = []
    if users_match:
        tuples = re.findall(
            r"\(\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*\)",
            users_match.group(1),
        )
        for idx, (email, pwd, full_name, status) in enumerate(tuples, start=1):
            users.append({
                "user_id": idx,
                "email": email.strip().lower(),
                "password": pwd.strip(),
                "full_name": full_name.strip(),
                "status": status.strip().upper(),
            })

    # 2. Parse role
    roles_match = re.search(
        r"INSERT INTO role\s*\([^)]+\)\s*VALUES\s*(.*?);",
        sql,
        re.IGNORECASE | re.DOTALL,
    )
    roles = {}
    if roles_match:
        role_names = re.findall(r"\(\s*'([^']*)'\s*\)", roles_match.group(1))
        for idx, name in enumerate(role_names, start=1):
            roles[idx] = name.strip().upper()

    # 3. Parse user_role
    ur_match = re.search(
        r"INSERT INTO user_role\s*\([^)]+\)\s*VALUES\s*(.*?);",
        sql,
        re.IGNORECASE | re.DOTALL,
    )
    user_roles = []
    if ur_match:
        pairs = re.findall(r"\(\s*(\d+)\s*,\s*(\d+)\s*\)", ur_match.group(1))
        for uid, rid in pairs:
            user_roles.append((int(uid), int(rid)))

    # 4. Parse all ingredient blocks
    raw_items = []
    for ing1_match in re.finditer(
        r"INSERT INTO ingredient\s*\(name,\s*type,\s*is_common\)\s*VALUES\s*(.*?);",
        sql,
        re.IGNORECASE | re.DOTALL,
    ):
        rows = re.findall(
            r"\(\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*(true|false)\s*\)",
            ing1_match.group(1),
            re.IGNORECASE,
        )
        for name, itype, is_common in rows:
            raw_items.append({
                "name": name.strip(),
                "type": itype.strip().upper(),
                "is_common": is_common.lower() == "true",
                "status": "ACTIVE",
                "keywords": name.strip().lower(),
            })

    for ing2_match in re.finditer(
        r"INSERT INTO ingredient\s*\(name,\s*type,\s*is_common,\s*status,\s*keywords\)\s*SELECT\b.*?FROM\s*\(\s*VALUES\s*(.*?)\)\s*AS\s*v\s*\(name,\s*type,\s*is_common,\s*keywords\)",
        sql,
        re.IGNORECASE | re.DOTALL,
    ):
        rows2 = re.findall(
            r"\(\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*(true|false)\s*,\s*'([^']*)'\s*\)",
            ing2_match.group(1),
            re.IGNORECASE,
        )
        for name, itype, is_common, keywords in rows2:
            raw_items.append({
                "name": name.strip(),
                "type": itype.strip().upper(),
                "is_common": is_common.lower() == "true",
                "status": "ACTIVE",
                "keywords": keywords.strip(),
            })

    # 5. Làm sạch riêng cho Siêu Thị Việt: loại mục không hợp siêu thị & gộp trùng lặp kèm keywords
    products_by_key = {}
    ordered_keys = []

    for item in raw_items:
        low_name = item["name"].lower()
        if low_name in EXCLUDE_NON_SUPERMARKET:
            continue

        canonical_name = MERGE_DUPLICATES.get(low_name, item["name"])
        canonical_key = canonical_name.lower()

        if canonical_key in products_by_key:
            target = products_by_key[canonical_key]
            target["keywords"] = merge_keywords(target["keywords"], f"{item['name'].lower()}, {item['keywords']}")
            target["is_common"] = target["is_common"] or item["is_common"]
            continue

        item_copy = {
            "name": canonical_name,
            "type": item["type"],
            "is_common": item["is_common"],
            "status": item["status"],
            "keywords": merge_keywords(canonical_name.lower(), f"{item['name'].lower()}, {item['keywords']}"),
        }
        products_by_key[canonical_key] = item_copy
        ordered_keys.append(canonical_key)

    cleaned_products = [products_by_key[k] for k in ordered_keys]
    return users, roles, user_roles, cleaned_products


DEFAULT_SHIPPING_CONFIG = {
    "_id": "shipping_config",
    "base_fee": 15000,
    "per_km_fee": 4500,
    "free_ship_threshold": 300000,
    "default_distance_km": 3.5,
    "carriers": [
        {"code": "GHN", "name": "Giao Hàng Nhanh (GHN)", "base_fee": 20000, "per_km_fee": 4500},
        {"code": "AHAMOVE", "name": "Ahamove Siêu Tốc", "base_fee": 16000, "per_km_fee": 4500},
        {"code": "GRABEXPRESS", "name": "GrabExpress 2H", "base_fee": 18000, "per_km_fee": 5000},
        {"code": "LALAMOVE", "name": "Lalamove Giao Lạnh", "base_fee": 20000, "per_km_fee": 5500},
        {"code": "INTERNAL", "name": "Đội giao Siêu Thị Việt", "base_fee": 12000, "per_km_fee": 3500},
    ],
    "promo_codes": {
        "NUTRI10": {"type": "PERCENT", "value": 10, "max_discount": 35000, "min_order": 100000, "label": "Giảm 10% tối đa 35.000₫ (NutriChef)"},
        "FREESHIP": {"type": "SHIPPING", "value": 25000, "max_discount": 25000, "min_order": 150000, "label": "Hỗ trợ 25.000₫ phí vận chuyển"},
        "SIEUTHI20K": {"type": "FIXED", "value": 20000, "max_discount": 20000, "min_order": 120000, "label": "Giảm thẳng 20.000₫ cho đơn từ 120.000₫"},
    },
}


def get_shipping_config(db) -> dict:
    doc = db.settings.find_one({"_id": "shipping_config"})
    if not doc:
        db.settings.replace_one({"_id": "shipping_config"}, dict(DEFAULT_SHIPPING_CONFIG), upsert=True)
        return dict(DEFAULT_SHIPPING_CONFIG)
    merged = dict(DEFAULT_SHIPPING_CONFIG)
    merged.update(doc)
    return merged


def calculate_shipping_fee(distance_km: float, subtotal: int, config: dict, carrier_code: str = "") -> int:
    dist = max(0.5, float(distance_km or config.get("default_distance_km", 3.5)))
    free_threshold = int(config.get("free_ship_threshold", 300000))
    if not carrier_code and subtotal >= free_threshold:
        return 0

    base_fee = int(config.get("base_fee", 15000))
    per_km = int(config.get("per_km_fee", 4500))
    if carrier_code:
        for c in config.get("carriers") or []:
            if c.get("code") == carrier_code:
                base_fee = int(c.get("base_fee", base_fee))
                per_km = int(c.get("per_km_fee", per_km))
                break

    raw = base_fee + max(0.0, dist - 2.0) * per_km
    return int(round(raw / 1000) * 1000)


def calculate_promo_discount(promo_code: str, subtotal: int, shipping_fee: int, config: dict):
    code = str(promo_code or "").strip().upper()
    if not code:
        return "", 0, ""
    promos = config.get("promo_codes") or {}
    rule = promos.get(code)
    if not rule:
        return code, 0, "Mã ưu đãi không tồn tại hoặc đã hết hạn."
    min_order = int(rule.get("min_order", 0))
    if subtotal < min_order:
        return code, 0, f"Mã {code} áp dụng cho đơn từ {min_order:,}₫."
    ptype = rule.get("type", "FIXED")
    val = int(rule.get("value", 0))
    max_d = int(rule.get("max_discount", val))
    if ptype == "PERCENT":
        disc = min(max_d, int(round(subtotal * val / 100 / 1000) * 1000))
    elif ptype == "SHIPPING":
        disc = min(shipping_fee, max_d)
    else:
        disc = min(subtotal, max_d)
    return code, max(0, disc), ""


def ensure_indexes(db):
    db.users.create_index([("user_id", ASCENDING)], unique=True)
    db.users.create_index([("email", ASCENDING)], unique=True)
    db.sessions.create_index([("token", ASCENDING)], unique=True)
    db.sessions.create_index([("user_id", ASCENDING)])
    db.products.create_index([("product_id", ASCENDING)], unique=True)
    db.products.create_index([("status", ASCENDING), ("type", ASCENDING), ("is_common", ASCENDING)])
    db.carts.create_index([("user_id", ASCENDING)], unique=True)
    db.orders.create_index([("order_id", ASCENDING)], unique=True)
    db.orders.create_index([("user_id", ASCENDING)])
    db.orders.create_index([("status", ASCENDING)])
    db.invoices.create_index([("invoice_id", ASCENDING)], unique=True)
    db.invoices.create_index([("invoice_code", ASCENDING)], unique=True)
    db.invoices.create_index([("order_id", ASCENDING)], unique=True)
    db.shifts.create_index([("shift_id", ASCENDING)], unique=True)
    db.shifts.create_index([("work_date", ASCENDING), ("staff_user_id", ASCENDING)])


def ensure_product_skus(db):
    """Bổ sung SKU cho các sản phẩm chưa có trường sku."""
    for p in db.products.find({"$or": [{"sku": {"$exists": False}}, {"sku": ""}]}, {"product_id": 1}):
        pid = int(p["product_id"])
        db.products.update_one({"product_id": pid}, {"$set": {"sku": f"SV-{pid:04d}"}})


def build_sample_orders(users_by_email: dict, products_by_name: dict):
    """Tạo các đơn hàng mẫu thể hiện đầy đủ luồng NutriChef -> Siêu Thị Việt -> Vận chuyển -> Shipper."""
    specs = [
        {
            "email": "nam@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-001",
            "status": "COMPLETED",
            "offset_h": -48,
            "distance_km": 3.2,
            "promo_code": "NUTRI10",
            "note": "Thực đơn ăn kiêng tuần này từ NutriChef, chọn thịt bò nạc mềm giúp mình.",
            "store_note": "Đã cân đủ, đóng gói túi giữ lạnh.",
            "carrier_code": "AHAMOVE",
            "carrier_name": "Ahamove Siêu Tốc",
            "actual_shipping_fee": 22000,
            "shipper": {"name": "Nguyễn Văn Hùng", "phone": "0908123456", "vehicle_plate": "59X2-884.12"},
            "stock_deducted": True,
            "items": [("Thịt bò nạc", 1), ("Súp lơ xanh", 2), ("Cà rốt", 1), ("Hành tím", 1)],
        },
        {
            "email": "lan@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-002",
            "status": "SHIPPING",
            "offset_h": -5,
            "distance_km": 4.8,
            "promo_code": "",
            "note": "Để trước sảnh chung cư giúp mình, gọi trước 10 phút.",
            "store_note": "Cá hồi cắt phi lê tươi, kèm đá gel.",
            "carrier_code": "GRABEXPRESS",
            "carrier_name": "GrabExpress 2H",
            "actual_shipping_fee": 32000,
            "shipper": {"name": "Trần Minh Khoa", "phone": "0934567890", "vehicle_plate": "59T1-412.66"},
            "stock_deducted": True,
            "items": [("Cá hồi", 1), ("Măng tây", 1), ("Chanh", 1), ("Bơ", 1)],
        },
        {
            "email": "hung@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-003",
            "status": "SHIPPER_ASSIGNED",
            "offset_h": -3,
            "distance_km": 2.6,
            "promo_code": "FREESHIP",
            "note": "Chọn cua ghẹ chắc thịt nhé shop.",
            "store_note": "Đã kiểm kho hải sản sống, sẵn sàng bàn giao shipper.",
            "carrier_code": "LALAMOVE",
            "carrier_name": "Lalamove Giao Lạnh",
            "actual_shipping_fee": 23000,
            "shipper": {"name": "Lê Quốc Bảo", "phone": "0978223344", "vehicle_plate": "59P2-901.05"},
            "stock_deducted": True,
            "items": [("Cua ghẹ", 1), ("Ngao sò", 1), ("Sả tươi", 1), ("Rau mùi", 1)],
        },
        {
            "email": "nam@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-004",
            "status": "FINDING_SHIPPER",
            "offset_h": -2,
            "distance_km": 5.5,
            "promo_code": "",
            "note": "Giao buổi chiều sau 17h.",
            "store_note": "Đã chốt đơn và chuyển Ahamove tìm tài xế.",
            "carrier_code": "AHAMOVE",
            "carrier_name": "Ahamove Siêu Tốc",
            "actual_shipping_fee": 32000,
            "shipper": None,
            "stock_deducted": True,
            "items": [("Thịt gà ức", 2), ("Trứng gà", 1), ("Xà lách", 2), ("Thanh long", 1)],
        },
        {
            "email": "mai@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-005",
            "status": "STORE_CONFIRMED",
            "offset_h": -1,
            "distance_km": 3.0,
            "promo_code": "SIEUTHI20K",
            "note": "Chọn rau non tươi giúp mình.",
            "store_note": "Đã kiểm đủ 4 mặt hàng và trừ tồn kho, chờ đẩy vận chuyển.",
            "carrier_code": "",
            "carrier_name": "",
            "actual_shipping_fee": None,
            "shipper": None,
            "stock_deducted": True,
            "items": [("Thịt heo ba chỉ", 1), ("Rau muống", 2), ("Mướp hương", 1), ("Đậu phụ", 2)],
        },
        {
            "email": "tuan@gmail.com",
            "source": "NUTRICHEF",
            "ext_code": "NC-261211-006",
            "status": "PENDING_CHECK",
            "offset_h": 0,
            "distance_km": 4.2,
            "promo_code": "NUTRI10",
            "note": "Đơn đi chợ hộ cho thực đơn Lẩu nấm hải sản trên NutriChef.",
            "store_note": "",
            "carrier_code": "",
            "carrier_name": "",
            "actual_shipping_fee": None,
            "shipper": None,
            "stock_deducted": False,
            "items": [("Tôm sú", 1), ("Cải thảo", 1), ("Nấm hương", 1), ("Nước mắm", 1)],
        },
    ]

    order_docs = []
    for order_idx, spec in enumerate(specs, start=1):
        user = users_by_email.get(spec["email"])
        if not user:
            continue
        items = []
        est_subtotal = 0
        for item_idx, (pname, qty) in enumerate(spec["items"], start=1):
            prod = products_by_name.get(pname)
            if not prod:
                continue
            items.append({
                "order_item_id": item_idx,
                "product_id": prod["product_id"],
                "sku": prod.get("sku") or f"SV-{prod['product_id']:04d}",
                "product_name": prod["name"],
                "unit": prod["unit"],
                "unit_price": prod["price"],
                "requested_qty": qty,
                "quantity": qty,
                "checked": spec["status"] != "PENDING_CHECK",
            })
            est_subtotal += prod["price"] * qty

        if not items:
            continue

        est_ship = calculate_shipping_fee(spec["distance_km"], est_subtotal, DEFAULT_SHIPPING_CONFIG)
        promo_code, discount_amt, _ = calculate_promo_discount(
            spec["promo_code"], est_subtotal, est_ship, DEFAULT_SHIPPING_CONFIG
        )
        est_total = max(0, est_subtotal - discount_amt + est_ship)
        actual_ship = spec["actual_shipping_fee"]
        ship_for_final = actual_ship if actual_ship is not None else est_ship
        final_total = max(0, est_subtotal - discount_amt + ship_for_final)

        created_at = now_str(spec["offset_h"])
        timeline = [
            {
                "step": "PENDING_CHECK",
                "label": f"Nhận đơn đi chợ hộ từ {spec['source']} ({spec['ext_code']})",
                "at": created_at,
                "note": f"Giá dự kiến {est_total:,}₫ (SP {est_subtotal:,}₫ + ship dự kiến {est_ship:,}₫)",
            }
        ]
        if spec["status"] in ("STORE_CONFIRMED", "DISPATCHED_TO_CARRIER", "FINDING_SHIPPER", "SHIPPER_ASSIGNED", "SHIPPING", "COMPLETED"):
            timeline.append({
                "step": "STORE_CONFIRMED",
                "label": "Siêu thị đã kiểm tra số lượng, giá, mã SP & xác nhận đơn",
                "at": created_at,
                "note": spec["store_note"] or "Đã đối chiếu đủ hàng và trừ kho.",
            })
        if spec["status"] in ("DISPATCHED_TO_CARRIER", "FINDING_SHIPPER", "SHIPPER_ASSIGNED", "SHIPPING", "COMPLETED"):
            timeline.append({
                "step": "DISPATCHED_TO_CARRIER",
                "label": f"Chuyển đơn qua {spec['carrier_name']}",
                "at": created_at,
                "note": f"Phí vận chuyển thực tế: {actual_ship:,}₫",
            })
        if spec["status"] in ("FINDING_SHIPPER", "SHIPPER_ASSIGNED", "SHIPPING", "COMPLETED"):
            timeline.append({
                "step": "FINDING_SHIPPER",
                "label": "Đang điều phối tìm shipper nhận đơn",
                "at": created_at,
                "note": "",
            })
        if spec["status"] in ("SHIPPER_ASSIGNED", "SHIPPING", "COMPLETED") and spec["shipper"]:
            sh = spec["shipper"]
            timeline.append({
                "step": "SHIPPER_ASSIGNED",
                "label": f"Shipper {sh['name']} ({sh['phone']}) đã nhận đơn",
                "at": created_at,
                "note": f"Biển số: {sh['vehicle_plate']}",
            })
        if spec["status"] in ("SHIPPING", "COMPLETED"):
            timeline.append({
                "step": "SHIPPING",
                "label": "Shipper đã lấy hàng và đang giao đến khách",
                "at": created_at,
                "note": "",
            })
        if spec["status"] == "COMPLETED":
            timeline.append({
                "step": "COMPLETED",
                "label": "Giao hàng thành công",
                "at": created_at,
                "note": "",
            })

        order_docs.append({
            "order_id": order_idx,
            "source": spec["source"],
            "external_order_code": spec["ext_code"],
            "user_id": user["user_id"],
            "user_email": user["email"],
            "user_full_name": user["full_name"],
            "recipient_name": user["full_name"],
            "phone": user["phone"] or "0912345678",
            "shipping_address": user["address"] or "Quận 1, TP.HCM",
            "distance_km": spec["distance_km"],
            "promo_code": promo_code,
            "discount_amount": discount_amt,
            "note": spec["note"],
            "store_note": spec["store_note"],
            "items": items,
            "estimated_subtotal": est_subtotal,
            "estimated_shipping_fee": est_ship,
            "estimated_total": est_total,
            "confirmed_subtotal": est_subtotal,
            "actual_shipping_fee": actual_ship,
            "total_amount": final_total,
            "carrier_code": spec["carrier_code"],
            "carrier_name": spec["carrier_name"],
            "shipper": spec["shipper"],
            "stock_deducted": spec["stock_deducted"],
            "status": spec["status"],
            "timeline": timeline,
            "created_at": created_at,
        })

    return order_docs


def ensure_rbac_demo_accounts(db):
    demo_accounts = [
        {
            "email": "branch@sieuthiviet.vn",
            "full_name": "Lê Minh Quân (QL Chi nhánh)",
            "phone": "0901112233",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["BRANCH_MANAGER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shift@sieuthiviet.vn",
            "full_name": "Phạm Thu Hà (QL Ca)",
            "phone": "0902223344",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["SHIFT_MANAGER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff@sieuthiviet.vn",
            "full_name": "Trần Bảo Ngọc (Nhân viên quầy)",
            "phone": "0903334455",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shipper@sieuthiviet.vn",
            "full_name": "Nguyễn Văn Hùng (Shipper nội bộ)",
            "phone": "0908123456",
            "address": "Đội giao Siêu Thị Việt - Q1",
            "roles": ["SHIPPER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shift2@sieuthiviet.vn",
            "full_name": "Đỗ Minh Tuấn (QL Ca Chiều)",
            "phone": "0902223355",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["SHIFT_MANAGER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shift3@sieuthiviet.vn",
            "full_name": "Vũ Hoàng Yến (QL Ca Tối)",
            "phone": "0902223366",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["SHIFT_MANAGER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff2@sieuthiviet.vn",
            "full_name": "Nguyễn Lan Anh (NV Kiểm đơn)",
            "phone": "0903334466",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff3@sieuthiviet.vn",
            "full_name": "Lê Hoàng Nam (NV Đóng gói)",
            "phone": "0903334477",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff4@sieuthiviet.vn",
            "full_name": "Phạm Thị Mai (Nhân viên quầy)",
            "phone": "0903334488",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff5@sieuthiviet.vn",
            "full_name": "Bùi Quang Huy (Nhân viên kho)",
            "phone": "0903334499",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "staff6@sieuthiviet.vn",
            "full_name": "Đặng Thùy Linh (NV Kiểm đơn)",
            "phone": "0903334400",
            "address": "Chi nhánh Quận 1, TP.HCM",
            "roles": ["STAFF"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shipper2@sieuthiviet.vn",
            "full_name": "Trần Quốc Việt (Shipper nội bộ)",
            "phone": "0908123457",
            "address": "Đội giao Siêu Thị Việt - Q1",
            "roles": ["SHIPPER"],
            "branch_name": "Chi nhánh Quận 1",
        },
        {
            "email": "shipper3@sieuthiviet.vn",
            "full_name": "Hoàng Văn Đức (Shipper nội bộ)",
            "phone": "0908123458",
            "address": "Đội giao Siêu Thị Việt - Q1",
            "roles": ["SHIPPER"],
            "branch_name": "Chi nhánh Quận 1",
        },
    ]
    max_uid = max((int(u.get("user_id") or 0) for u in db.users.find({}, {"user_id": 1, "_id": 0})), default=0)
    db.counters.update_one({"_id": "user_id"}, {"$max": {"seq": max_uid}}, upsert=True)
    ts = now_str()
    for acc in demo_accounts:
        if db.users.find_one({"email": acc["email"]}, {"_id": 1}):
            continue
        uid = get_next_sequence(db, "user_id")
        db.users.insert_one({
            "user_id": uid,
            "email": acc["email"],
            "password_hash": hash_password("Abc@123"),
            "full_name": acc["full_name"],
            "phone": acc["phone"],
            "address": acc["address"],
            "roles": acc["roles"],
            "branch_name": acc["branch_name"],
            "status": "ACTIVE",
            "created_at": ts,
        })


def build_product_doc(pid: int, item: dict, created_now: str) -> dict:
    """Build a normalized MongoDB product document from a parsed Data.sql item."""
    name = item["name"]
    itype = item["type"]
    if name in PRICE_CATALOG:
        price, unit, stock, desc = PRICE_CATALOG[name]
    else:
        base_price, unit, stock = CATEGORY_DEFAULT_PRICES.get(itype, (30000, "1 phần", 30))
        price = base_price
        desc = f"{name} tươi sạch chọn lọc, nguồn gốc rõ ràng."

    original_price = None
    if item["is_common"] and (pid - 1) % 4 == 0:
        original_price = int(round(price * 1.15 / 1000) * 1000)

    return {
        "product_id": pid,
        "sku": f"SV-{pid:04d}",
        "name": name,
        "type": itype,
        "price": price,
        "original_price": original_price,
        "unit": unit,
        "stock": stock,
        "is_common": bool(item["is_common"]),
        "status": item["status"],
        "keywords": item["keywords"],
        "description": desc,
        "image_url": "",
        "created_at": created_now,
    }


def sync_products_from_data_sql(db) -> int:
    """Insert any new products from Data.sql into db.products without touching existing items."""
    _, _, _, cleaned_products = parse_data_sql()
    existing_docs = list(db.products.find({}, {"name": 1, "product_id": 1, "_id": 0}))
    existing_names = {str(p.get("name") or "").strip().lower() for p in existing_docs}
    max_pid = max((int(p.get("product_id") or 0) for p in existing_docs), default=0)
    db.counters.update_one({"_id": "product_id"}, {"$max": {"seq": max_pid}}, upsert=True)

    created_now = now_str()
    new_docs = []
    for item in cleaned_products:
        key = item["name"].strip().lower()
        if not key or key in existing_names:
            continue
        existing_names.add(key)
        pid = get_next_sequence(db, "product_id")
        new_docs.append(build_product_doc(pid, item, created_now))

    if new_docs:
        db.products.insert_many(new_docs)
    return len(new_docs)


def ensure_sample_shifts(db):
    """Seed initial shifts once if the database has never had any shifts."""
    if db.shifts.count_documents({}) > 0:
        return
    if db.counters.find_one({"_id": "shift_id"}) is not None:
        return

    staff_users = list(
        db.users.find(
            {"status": "ACTIVE", "roles": {"$in": ["STAFF"]}},
            {"_id": 0, "user_id": 1, "full_name": 1, "email": 1, "roles": 1, "branch_name": 1},
        ).sort("user_id", ASCENDING)
    )
    if not staff_users:
        return

    from datetime import datetime, timedelta
    today = datetime.now()
    d0 = today.strftime("%Y-%m-%d")
    d1 = (today + timedelta(days=1)).strftime("%Y-%m-%d")
    ts = now_str()

    slot_defs = [
        ("MORNING", "Ca Sáng (06:00 - 14:00)", "Quầy kiểm đơn NutriChef"),
        ("AFTERNOON", "Ca Chiều (14:00 - 22:00)", "Quầy đóng gói & xuất kho"),
    ]
    sample_dates = [d0, d1]
    for idx, su in enumerate(staff_users[:3]):
        for d_idx, work_date in enumerate(sample_dates):
            slot_key, slot_label, station = slot_defs[(idx + d_idx) % len(slot_defs)]
            sid = get_next_sequence(db, "shift_id")
            db.shifts.insert_one({
                "shift_id": sid,
                "staff_user_id": su["user_id"],
                "staff_name": su.get("full_name") or "",
                "staff_email": su.get("email") or "",
                "staff_role": "STAFF",
                "branch_name": su.get("branch_name") or "Chi nhánh Quận 1",
                "work_date": work_date,
                "shift_slot": slot_key,
                "shift_label": slot_label,
                "station": station,
                "note": "Lịch trực mặc định",
                "status": "SCHEDULED",
                "assigned_by": "Quản lý ca",
                "created_at": ts,
                "updated_at": ts,
            })


def init_db(force_reseed: bool = False):
    db = get_db()
    ensure_indexes(db)
    get_shipping_config(db)

    if force_reseed:
        for col in ("users", "sessions", "products", "carts", "orders", "invoices", "shifts", "counters"):
            db[col].delete_many({})

    if db.products.count_documents({}) > 0:
        ensure_product_skus(db)
        ensure_rbac_demo_accounts(db)
        ensure_sample_shifts(db)
        added = sync_products_from_data_sql(db)
        return {
            "seeded": False,
            "added_products": added,
            "products": db.products.count_documents({}),
            "users": db.users.count_documents({}),
            "orders": db.orders.count_documents({}),
        }

    users, roles, user_roles, cleaned_products = parse_data_sql()

    # Map user_id -> list of role names
    roles_by_user = {}
    for uid, rid in user_roles:
        rname = roles.get(rid)
        if rname:
            roles_by_user.setdefault(uid, [])
            if rname not in roles_by_user[uid]:
                roles_by_user[uid].append(rname)

    user_docs = []
    users_by_email = {}
    created_now = now_str()
    for u in users:
        phone, addr = SAMPLE_USER_PROFILES.get(u["email"], ("", ""))
        u_roles = roles_by_user.get(u["user_id"]) or ["USER"]
        doc = {
            "user_id": u["user_id"],
            "email": u["email"],
            "password_hash": hash_password(u["password"]),
            "full_name": u["full_name"],
            "phone": phone,
            "address": addr,
            "roles": u_roles,
            "status": u["status"],
            "created_at": created_now,
        }
        user_docs.append(doc)
        users_by_email[u["email"]] = doc

    if user_docs:
        db.users.insert_many(user_docs)

    product_docs = []
    products_by_name = {}
    for pid, item in enumerate(cleaned_products, start=1):
        pdoc = build_product_doc(pid, item, created_now)
        product_docs.append(pdoc)
        products_by_name[item["name"]] = pdoc

    if product_docs:
        db.products.insert_many(product_docs)

    order_docs = build_sample_orders(users_by_email, products_by_name)
    if order_docs:
        db.orders.insert_many(order_docs)

    # Khởi tạo bộ đếm auto-increment cho MongoDB
    db.counters.replace_one({"_id": "user_id"}, {"_id": "user_id", "seq": len(user_docs)}, upsert=True)
    db.counters.replace_one({"_id": "product_id"}, {"_id": "product_id", "seq": len(product_docs)}, upsert=True)
    db.counters.replace_one({"_id": "order_id"}, {"_id": "order_id", "seq": len(order_docs)}, upsert=True)
    ensure_rbac_demo_accounts(db)

    return {
        "seeded": True,
        "products": len(product_docs),
        "users": len(user_docs),
        "orders": len(order_docs),
    }


if __name__ == "__main__":
    summary = init_db(force_reseed=True)
    print(
        f"Seeded MongoDB ({get_mongo_db_name()}) successfully: "
        f"{summary['products']} products, {summary['users']} users, {summary['orders']} sample orders."
    )
