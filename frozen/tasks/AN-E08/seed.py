"""AN-E08 (eval): 公告完整状态机（草稿 -> 提交审核 -> 审核发布 -> 撤回回草稿）— 可合并 Django ORM 合成种子脚本。

用法:
    python manage.py shell < /path/to/frozen/tasks/AN-E08/seed.py
无硬编码数据库主键，按自然键幂等写入。

关于 AiNong@4632353f 真实代码约束（Yard/views.py:1732-1754）:
    AnnouncementViewSet._check_scope_permission 强制同级范围匹配：
    scope='depot' 的公告仅允许同库点 role.code=='depot_admin' 的账号执行 submit/approve/withdraw，
    同时 approve 校验 created_by_id != request.user.id 且需 announce:review 权限。
    因此本种子为本地 accounts.json 中的 depot_admin_creator 与 city_admin_reviewer
    创建两名独立用户，均赋予 depot_admin 角色（含 announce:manage + announce:review）
    并绑定到同一目标收储点，确保 AN-E08（及成员 A 的 AN-E14）在未修改的 AiNong@4632353f 上完整通过。
"""

import json
import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import transaction

from Account.management.commands.seed_ci_api import require_ci_database
from Account.models import Role
from Yard.models import Announcement, Depot, UserProfile

DEPOT_CODE = "V05-DEPOT-LC01"
DEPOT_NAME = "聊城东昌府实验收储点"
DEFAULT_SYNTH_PASS = os.environ.get("LLM4ST_SYNTHETIC_PASSWORD", "LocalSynthFixture-V05!")
TARGET_TITLE = "V05收储点冬季库容维护通知"


def _load_credential(role_key: str, default_phone: str) -> tuple[str, str]:
    accounts_file = os.environ.get("LLM4ST_ACCOUNTS_FILE", "").strip()
    if accounts_file and Path(accounts_file).is_file():
        data = json.loads(Path(accounts_file).read_text(encoding="utf-8"))
        entry = (data.get("ainong") or {}).get(role_key)
        if entry and entry.get("username") and entry.get("password"):
            return str(entry["username"]), str(entry["password"])
    return default_phone, DEFAULT_SYNTH_PASS


def _upsert_depot_admin(phone: str, password: str, real_name: str, role: Role, depot: Depot):
    user, _ = get_user_model().objects.get_or_create(username=phone)
    user.is_active = True
    user.is_staff = False
    user.is_superuser = False
    user.set_password(password)
    user.save()
    profile, _ = UserProfile.objects.update_or_create(
        user=user,
        defaults={
            "phone": phone,
            "real_name": real_name,
            "role": role,
            "depot": depot,
            "verified": True,
            "is_delete": False,
        },
    )
    profile.roles.set([role])
    return user


def seed() -> dict:
    require_ci_database()
    creator_phone, creator_pwd = _load_credential("depot_admin_creator", "19900050002")
    reviewer_phone, reviewer_pwd = _load_credential("city_admin_reviewer", "19900050003")
    if creator_phone == reviewer_phone:
        raise RuntimeError("AN-E08 requires distinct usernames for depot_admin_creator and city_admin_reviewer")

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
        role_depot_admin = Role.objects.get(code=UserProfile.ROLE_DEPOT_ADMIN)
        creator = _upsert_depot_admin(creator_phone, creator_pwd, "林志强", role_depot_admin, depot)
        reviewer = _upsert_depot_admin(reviewer_phone, reviewer_pwd, "周文博", role_depot_admin, depot)

        Announcement.objects.update_or_create(
            depot=depot,
            title=TARGET_TITLE,
            defaults={
                "body": "本收储点计划开展冬季库容检修，供状态机完整流转验证。",
                "category": Announcement.CATEGORY_SERVICE,
                "source_name": DEPOT_NAME,
                "status": Announcement.STATUS_DRAFT,
                "scope": Announcement.SCOPE_DEPOT,
                "city": "",
                "is_active": True,
                "sort_order": 50,
                "created_by": creator,
                "submitted_by": None,
                "submitted_at": None,
                "reviewed_by": None,
                "reviewed_at": None,
                "review_reason": "",
                "is_delete": False,
            },
        )

    result = {
        "task_id": "AN-E08",
        "depot_code": depot.code,
        "title": TARGET_TITLE,
        "creator_username": creator.username,
        "reviewer_username": reviewer.username,
    }
    print(f"[seed AN-E08] ready: {json.dumps(result, ensure_ascii=False)}")
    return result


if __name__ in ("__main__", "django.core.management.commands.shell"):
    seed()
