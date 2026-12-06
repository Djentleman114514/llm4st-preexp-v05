"""V0.5 齐爱农合成种子（A 组本地版）。

覆盖到 AN-D02 为止的最小数据：登录账号、省级管理员、收购网点。
用法（Backend 目录、CI 设置、MySQL 已迁移）：
  python .tmp_seed_ainong_v05.py
随后用 docker exec mysqldump --routines 导出 baseline。
"""
import json
import os
import sys
from datetime import date, time, timedelta

import django

sys.path.insert(0, os.getcwd())
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "Backend.settings.ci")
django.setup()

from django.contrib.auth import get_user_model  # noqa: E402

from Account.models import Permission, Role, RolePermission  # noqa: E402
from Booking.models import BookingOrder, DailyQuota, DailyQuotaSlot  # noqa: E402
from Yard.models import Announcement, Depot, UserProfile, Vehicle  # noqa: E402

PASSWORD = os.environ.get("LLM4ST_AINONG_SEED_PASSWORD", "Llm4st#2026")  # 仅本地合成账号

ROLES = {
    "depot_admin": ("库点管理员", Role.CATEGORY_STAFF),
    "province_admin": ("省级管理员", Role.CATEGORY_STAFF),
    "city_admin": ("市级管理员", Role.CATEGORY_STAFF),
    "disabled_user": ("停用账号", Role.CATEGORY_STAFF),
    "staff_register": ("登记员", Role.CATEGORY_STAFF),
    "staff_weigh": ("计量员", Role.CATEGORY_STAFF),
    "staff_checkin": ("打卡员", Role.CATEGORY_STAFF),
}

ACCOUNTS = [
    {"role": "depot_admin", "phone": "13900000001", "real_name": "测试库点管理员", "active": True},
    {"role": "disabled_user", "phone": "13900000002", "real_name": "测试停用账号", "active": False},
    {"role": "province_admin", "phone": "13900000003", "real_name": "测试省级管理员", "active": True},
    {"key": "depot_admin_creator", "role": "depot_admin", "phone": "13900000005", "real_name": "测试公告创建人", "active": True},
    {"key": "city_admin_reviewer", "role": "depot_admin", "phone": "13900000006", "real_name": "测试公告审核人", "active": True},
]

# AN-D02：目标网点 1 个 + 三类干扰（同城异区、同区异关键字、异城同关键字）
DEPOTS = [
    {
        "code": "3715001",
        "name": "东昌府区运河粮库",
        "city": "聊城市",
        "district": "东昌府区",
        "address": "聊城市东昌府区运河路 1 号",
        "contact_person": "运河值班室",
        "is_headquarters": True,
    },
    {
        "code": "3715002",
        "name": "东昌府区胜利粮库",
        "city": "聊城市",
        "district": "东昌府区",
        "address": "聊城市东昌府区胜利路 8 号",
        "contact_person": "胜利值班室",
    },
    {
        "code": "3715003",
        "name": "临清市运河粮库",
        "city": "聊城市",
        "district": "临清市",
        "address": "聊城市临清市运河路 9 号",
        "contact_person": "临清值班室",
    },
    {
        "code": "3701001",
        "name": "历下区运河粮库",
        "city": "济南市",
        "district": "历下区",
        "address": "济南市历下区运河路 3 号",
        "contact_person": "历下值班室",
    },
    {
        "code": "3715004",
        "name": "阳谷县中心粮库",
        "city": "聊城市",
        "district": "阳谷县",
        "address": "聊城市阳谷县中心路 5 号",
        "contact_person": "阳谷值班室",
    },
    {
        "code": "3701002",
        "name": "济南市历城区粮库",
        "city": "济南市",
        "district": "历城区",
        "address": "济南市历城区工业北路 77 号",
        "contact_person": "历城值班室",
    },
]


def grant_permissions(role_code, codes):
    role = Role.objects.get(code=role_code)
    for code in codes:
        resource, action = code.split(":", 1)
        permission, _ = Permission.objects.update_or_create(
            code=code,
            defaults={
                "name": code,
                "resource": resource,
                "action": action,
                "is_active": True,
                "is_delete": False,
            },
        )
        RolePermission.objects.get_or_create(role=role, permission=permission)


def ensure_role(code):
    name, category = ROLES[code]
    role, _ = Role.objects.update_or_create(
        code=code,
        defaults={"name": name, "category": category, "is_active": True},
    )
    return role


def ensure_account(spec):
    user_model = get_user_model()
    role = ensure_role(spec["role"])
    user, _ = user_model.objects.get_or_create(username=spec["phone"])
    user.is_active = spec["active"]
    user.set_password(PASSWORD)
    user.save()
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={"phone": spec["phone"], "real_name": spec["real_name"]},
    )
    profile.phone = spec["phone"]
    profile.real_name = spec["real_name"]
    profile.verified = True
    profile.role = role
    profile.save()
    profile.roles.set([role])
    return user


def ensure_depot(spec):
    depot, _ = Depot.objects.update_or_create(
        code=spec["code"],
        defaults={
            "name": spec["name"],
            "city": spec["city"],
            "district": spec["district"],
            "address": spec["address"],
            "contact_person": spec["contact_person"],
            "contact_phone": "0531-8800-0000",
            "capacity": 12000,
            "status": Depot.STATUS_OPEN,
            "ownership_type": Depot.OWNERSHIP_INTERNAL,
            "is_headquarters": spec.get("is_headquarters", False),
        },
    )
    return depot


def ensure_vehicle(plate, owner):
    vehicle, _ = Vehicle.objects.update_or_create(
        plate_no=plate,
        defaults={"owner_name": owner, "load_tons": 30},
    )
    return vehicle


def ensure_order(order_no, depot, plate, farmer, driver, gross, tare):
    vehicle = Vehicle.objects.get(plate_no=plate)
    order, _ = BookingOrder.objects.update_or_create(
        order_no=order_no,
        defaults={
            "depot": depot,
            "vehicle": vehicle,
            "farmer_name": farmer,
            "driver_name": driver,
            "farmer_phone": "13900009999",
            "driver_phone": "13900008888",
            "grain_type": "小麦",
            "source": BookingOrder.SOURCE_ONLINE,
            "status": BookingOrder.STATUS_COMPLETED,
            "appointment_date": "2026-12-06",
            "gross_weight": gross,
            "tare_weight": tare,
            "net_weight": gross - tare,
        },
    )
    return order



def ensure_quota(depot, offset_days, capacity, slots):
    """slots: [(batch, 'HH:MM', 'HH:MM', online, onsite), ...]"""
    day = date.today() + timedelta(days=offset_days)
    online = sum(item[3] for item in slots)
    onsite = sum(item[4] for item in slots)
    quota, _ = DailyQuota.objects.update_or_create(
        depot=depot,
        date=day,
        defaults={
            "capacity_limit_snapshot": capacity,
            "online_quota": online,
            "onsite_quota": onsite,
            "is_active": True,
        },
    )
    DailyQuotaSlot.objects.filter(quota=quota).delete()
    for index, (batch, start, end, slot_online, slot_onsite) in enumerate(slots):
        DailyQuotaSlot.objects.create(
            quota=quota,
            batch=batch,
            start_time=time.fromisoformat(start),
            end_time=time.fromisoformat(end),
            online_quota=slot_online,
            onsite_quota=slot_onsite,
            sort_order=index,
            is_enabled=True,
        )
    print(f"quota {day}: online={online} onsite={onsite} capacity={capacity}")
    return quota


def main():
    for spec in ACCOUNTS:
        user = ensure_account(spec)
        label = spec.get("key") or spec["role"]
        print(f'account {label}: id={user.id} phone={spec["phone"]} active={user.is_active}')

    for spec in DEPOTS:
        depot = ensure_depot(spec)
        print(f'depot {depot.code}: {depot.name} ({depot.city}/{depot.district})')

    # 岗位下拉：至少要有若干员工类岗位可选
    for code in ("staff_register", "staff_weigh", "staff_checkin"):
        ensure_role(code)
    # 库点管理员需要员工管理权限（迁移 0004 只给已存在的角色补齐，新建角色要自己给）
    grant_permissions("depot_admin", ["user:manage", "depot:manage", "station:manage", "announce:manage", "announce:review"])
    grant_permissions("city_admin", ["announce:manage", "announce:review"])

    # 库点管理员归属首个网点，承运单列表按 profile.depot 收窄
    home = Depot.objects.get(code="3715001")
    profile = UserProfile.objects.get(user__username="13900000001")
    profile.depot = home
    profile.save(update_fields=["depot"])

    ensure_vehicle("鲁P12345", "张农场")
    ensure_vehicle("鲁P67890", "孙农户")
    target = ensure_order("V05-E02-0001", home, "鲁P12345", "张农场", "李司机", 28560, 10000)
    other = ensure_order("V05-E02-0002", home, "鲁P67890", "孙农户", "王司机", 15980, 6000)
    print(f"order {target.order_no}: plate=鲁P12345 farmer={target.farmer_name} net={target.net_weight}")
    print(f"order {other.order_no}: plate=鲁P67890 farmer={other.farmer_name} net={other.net_weight}")

    # AN-E14：创建人自己的草稿公告（创建人同时具备审核权限）
    for phone in ("13900000005", "13900000006"):
        p = UserProfile.objects.get(user__username=phone)
        p.depot = home
        p.admin_city = ""
        p.save(update_fields=["depot", "admin_city"])

    creator = get_user_model().objects.get(username="13900000005")
    ann, _ = Announcement.objects.update_or_create(
        title="V05-E14 测试公告",
        defaults={
            "body": "用于验证创建人不能自审、以及跨角色审批的合成公告。",
            "category": Announcement.CATEGORY_PURCHASE,
            "status": Announcement.STATUS_DRAFT,
            "scope": Announcement.SCOPE_DEPOT,
            "depot": home,
            "created_by": creator,
        },
    )
    print(f"announcement {ann.id}: {ann.title} status={ann.status}")

    # 放号种子：D1=today+2（6/2，两段）、D2=today+3（5/1，一段），供 E04/E05 使用
    ensure_quota(home, 2, 11, [
        ("morning", "08:00", "10:00", 4, 1),
        ("afternoon", "14:00", "16:00", 2, 1),
    ])
    ensure_quota(home, 3, 11, [
        ("morning", "08:00", "10:00", 5, 1),
    ])


    accounts = {
        "ainong": {
            "depot_admin": {"username": "13900000001", "password": PASSWORD},
            "disabled_user": {"username": "13900000002", "password": PASSWORD},
            "province_admin": {"username": "13900000003", "password": PASSWORD},
            "city_admin": {"username": "13900000004", "password": PASSWORD},
            "depot_admin_creator": {"username": "13900000005", "password": PASSWORD},
            "city_admin_reviewer": {"username": "13900000006", "password": PASSWORD},
        }
    }
    out = r"C:\Users\24883\AINong\.tmp_ainong_accounts.json"
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(accounts, fh, ensure_ascii=False, indent=2)
    print(f"accounts file: {out}")


if __name__ == "__main__":
    main()
