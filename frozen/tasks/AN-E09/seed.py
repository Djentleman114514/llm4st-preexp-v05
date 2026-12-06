"""AN-E09 (eval): 排队调度叫号与过号计数递增 + 同队隔离 — 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-E09/seed.py
无硬编码数据库主键，按 Depot.code / Vehicle.plate_no / BookingOrder.order_no 自然键幂等写入。
"""

from datetime import datetime, timedelta
from decimal import Decimal
import json
import os
from pathlib import Path
from zoneinfo import ZoneInfo

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Permission, Role, RolePermission
from Booking.models import BookingOrder, QueueConfig
from Yard.models import Depot, UserProfile, Vehicle

DEPOT_CODE = "V05-DEPOT-LC01"
DEPOT_NAME = "聊城东昌府实验收储点"
DEFAULT_SYNTH_PASS = os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")


def _load_credential(role_key: str, default_phone: str) -> tuple[str, str]:
    accounts_file = os.environ.get("LLM4ST_ACCOUNTS_FILE", "").strip()
    if accounts_file and Path(accounts_file).is_file():
        data = json.loads(Path(accounts_file).read_text(encoding="utf-8"))
        entry = (data.get("ainong") or {}).get(role_key)
        if entry and entry.get("username") and entry.get("password"):
            return str(entry["username"]), str(entry["password"])
    return default_phone, DEFAULT_SYNTH_PASS


def seed() -> dict:
    require_ci_database()
    reg_phone, reg_pwd = _load_credential("staff_register", "19900050004")
    now = datetime.now(ZoneInfo("Asia/Shanghai")).replace(tzinfo=None)
    today = now.date()

    with transaction.atomic():
        depot, _ = Depot.objects.update_or_create(
            code=DEPOT_CODE,
            defaults={
                "name": DEPOT_NAME,
                "city": "聊城市",
                "district": "东昌府区",
                "address": "聊城市东昌府区实验路1号",
                "is_purchase_station": True,
                "booking_enabled": True,
                "camera_checkin_mode": Depot.CAMERA_CHECKIN_BOOKED_ONLY,
                "daily_vehicle_quota_limit": 30,
                "daily_online_quota_limit": 25,
                "daily_onsite_quota_limit": 5,
                "is_delete": False,
            },
        )
        role_register = Role.objects.get(code=UserProfile.ROLE_STAFF_REGISTER)
        # AiNong@4632353f 已知路由回归：登录落地页 / 重定向至 /analysis/screen（需 depot:view_stats），
        # 无该权限的账号登录 /#/login 后会在路由守卫中循环跳转回 /。
        # 为使 shared/fixture.mjs 正常完成登录并跳转 /#/booking/queue，在不修改被测源码前提下补充读权限 depot:view_stats。
        view_stats_perm = Permission.objects.get(code="depot:view_stats", is_delete=False)
        RolePermission.objects.get_or_create(role=role_register, permission=view_stats_perm)
        reg_user, _ = get_user_model().objects.get_or_create(username=reg_phone)
        reg_user.is_active = True
        reg_user.is_staff = False
        reg_user.is_superuser = False
        reg_user.set_password(reg_pwd)
        reg_user.save()
        profile, _ = UserProfile.objects.update_or_create(
            user=reg_user,
            defaults={
                "phone": reg_phone,
                "real_name": "孙立军",
                "role": role_register,
                "depot": depot,
                "verified": True,
                "is_delete": False,
            },
        )
        profile.roles.set([role_register])

        QueueConfig.objects.update_or_create(
            depot=depot,
            defaults={
                "priority_ratio": Decimal("0.80"),
                "walkin_ratio": Decimal("0.20"),
                "max_pass_count": 3,
                "is_delete": False,
            },
        )

        # 2 辆排队中车辆 V1 与 V2（pass_count=0 < max_pass_count=3）
        orders = [
            {
                "order_no": "V05-QUEUE-001",
                "plate_no": "鲁PB0901",
                "queue_no": "A001",
                "farmer_name": "赵建军",
                "driver_name": "赵建军",
                "signed_in_at": now - timedelta(minutes=20),
                "queue_sort_at": now - timedelta(minutes=20),
            },
            {
                "order_no": "V05-QUEUE-002",
                "plate_no": "鲁PB0902",
                "queue_no": "A002",
                "farmer_name": "钱胜利",
                "driver_name": "钱胜利",
                "signed_in_at": now - timedelta(minutes=10),
                "queue_sort_at": now - timedelta(minutes=10),
            },
        ]
        for item in orders:
            vehicle, _ = Vehicle.objects.get_or_create(plate_no=item["plate_no"])
            BookingOrder.objects.update_or_create(
                order_no=item["order_no"],
                defaults={
                    "depot": depot,
                    "vehicle": vehicle,
                    "source": BookingOrder.SOURCE_ONLINE,
                    "status": BookingOrder.STATUS_QUEUING,
                    "current_state_key": "queuing",
                    "queue_kind": BookingOrder.QUEUE_PRIORITY,
                    "queue_no": item["queue_no"],
                    "pass_count": 0,
                    "appointment_date": today,
                    "grain_type": "小麦",
                    "farmer_name": item["farmer_name"],
                    "driver_name": item["driver_name"],
                    "signed_in_at": item["signed_in_at"],
                    "queue_sort_at": item["queue_sort_at"],
                    "called_at": None,
                    "is_delete": False,
                },
            )

    result = {
        "task_id": "AN-E09",
        "depot_code": depot.code,
        "staff_register_username": reg_phone,
        "vehicles": [o["plate_no"] for o in orders],
    }
    print(f"[seed AN-E09] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
