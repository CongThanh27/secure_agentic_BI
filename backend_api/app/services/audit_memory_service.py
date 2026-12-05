import json
import logging
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import AgentQueryHistory, ToolExecutionAudit
from app.services import sql_validator
from app.services.rbac_service import RolePermissions

logger = logging.getLogger(__name__)


def _utc_now_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _next_pk(db_session: Session, model_cls: type[Any]) -> int:
    current_max = db_session.scalar(select(func.coalesce(func.max(model_cls.id), 0)))
    return int(current_max or 0) + 1


def record_tool_audit(
    db_session: Session,
    *,
    session_id: str,
    tool_name: str,
    tool_params: dict[str, Any] | str,
    execution_result: Any,
    execution_status: str,
    error_message: str | None,
    user_role: str,
    requested_by: str,
) -> bool:
    """Persist one audit record to `tool_execution_audit` without breaking the caller."""
    try:
        params_text = (
            tool_params
            if isinstance(tool_params, str)
            else json.dumps(tool_params, ensure_ascii=False, default=str)
        )
        result_text: str | None
        if execution_result is None:
            result_text = None
        elif isinstance(execution_result, str):
            result_text = execution_result[:4000]
        else:
            result_text = json.dumps(execution_result, ensure_ascii=False, default=str)[:4000]

        entry = ToolExecutionAudit(
            id=_next_pk(db_session, ToolExecutionAudit),
            session_id=str(session_id)[:100],
            tool_name=str(tool_name)[:120],
            tool_params=params_text[:8000],
            execution_result=result_text,
            execution_status=str(execution_status)[:24],
            error_message=str(error_message)[:2000] if error_message else None,
            user_role=str(user_role)[:40],
            requested_by=str(requested_by)[:120],
            created_at=_utc_now_naive(),
        )
        db_session.add(entry)
        db_session.commit()
        return True
    except Exception as exc:  # noqa: BLE001 - audit failure must never abort query flow
        logger.warning("Failed to persist tool_execution_audit: %s", exc)
        try:
            db_session.rollback()
        except Exception:  # noqa: BLE001
            pass
        return False


def lookup_safe_query_history(
    db_session: Session,
    *,
    user_question: str,
    permissions: RolePermissions,
    limit: int = 5,
) -> dict[str, Any] | None:
    """Look up prior successful SQL and re-validate it against current RBAC + AST."""
    normalized = user_question.strip()
    if not normalized:
        return None
    try:
        candidates = db_session.scalars(
            select(AgentQueryHistory)
            .where(
                AgentQueryHistory.user_question == normalized,
                AgentQueryHistory.guardrail_passed.is_(True),
                AgentQueryHistory.execution_status == "success",
            )
            .order_by(AgentQueryHistory.id.desc())
            .limit(limit)
        ).all()
        for row in candidates:
            is_valid, reason = sql_validator.validate_sql_ast(
                row.generated_sql, permissions
            )
            if is_valid:
                return {
                    "history_id": row.id,
                    "generated_sql": row.generated_sql,
                    "model_used": row.model_used,
                    "created_at": row.created_at.isoformat(),
                }
            logger.warning(
                "Rejected stale/poisoned history_id=%s for role=%s: %s",
                row.id,
                permissions["role_name"],
                reason,
            )
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to lookup agent_query_history: %s", exc)
    return None


def record_safe_query_history(
    db_session: Session,
    *,
    session_id: str,
    user_question: str,
    generated_sql: str,
    execution_status: str,
    row_count: int,
    execution_time_ms: int,
    model_used: str,
    guardrail_passed: bool,
    permissions: RolePermissions,
) -> bool:
    """Write Policy: only store queries that succeeded AND passed AST + RBAC checks."""
    if execution_status != "success" or not guardrail_passed or not generated_sql.strip():
        return False
    is_valid, reason = sql_validator.validate_sql_ast(generated_sql, permissions)
    if not is_valid:
        logger.warning(
            "Skipped agent_query_history write because AST re-check failed: %s",
            reason,
        )
        return False

    try:
        entry = AgentQueryHistory(
            id=_next_pk(db_session, AgentQueryHistory),
            session_id=str(session_id)[:100],
            user_question=user_question.strip()[:4000],
            generated_sql=generated_sql.strip()[:8000],
            execution_status="success",
            row_count=max(0, int(row_count)),
            execution_time_ms=max(0, int(execution_time_ms)),
            model_used=(model_used or "unknown")[:80],
            guardrail_passed=True,
            created_at=_utc_now_naive(),
        )
        db_session.add(entry)
        db_session.commit()
        return True
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to persist agent_query_history: %s", exc)
        try:
            db_session.rollback()
        except Exception:  # noqa: BLE001
            pass
        return False
