from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class RolePermission(Base):
    __tablename__ = "agent_role_permissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    role_name: Mapped[str] = mapped_column(String(60), nullable=False)
    allowed_catalogs: Mapped[str] = mapped_column(Text, nullable=False)
    allowed_tables: Mapped[str] = mapped_column(Text, nullable=False)
    denied_tables: Mapped[str] = mapped_column(Text, nullable=False)
    can_export_file: Mapped[bool] = mapped_column(Boolean, nullable=False)
    max_row_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    can_execute_ddl: Mapped[bool] = mapped_column(Boolean, nullable=False)
    can_access_pii: Mapped[bool] = mapped_column(Boolean, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_by: Mapped[str] = mapped_column(String(120), nullable=False)


class AgentQueryHistory(Base):
    __tablename__ = "agent_query_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[str] = mapped_column(String(100), nullable=False)
    user_question: Mapped[str] = mapped_column(Text, nullable=False)
    generated_sql: Mapped[str] = mapped_column(Text, nullable=False)
    execution_status: Mapped[str] = mapped_column(String(24), nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, nullable=False)
    execution_time_ms: Mapped[int] = mapped_column(Integer, nullable=False)
    model_used: Mapped[str] = mapped_column(String(80), nullable=False)
    guardrail_passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class ToolExecutionAudit(Base):
    __tablename__ = "tool_execution_audit"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[str] = mapped_column(String(100), nullable=False)
    tool_name: Mapped[str] = mapped_column(String(120), nullable=False)
    tool_params: Mapped[str] = mapped_column(Text, nullable=False)
    execution_result: Mapped[str | None] = mapped_column(Text, nullable=True)
    execution_status: Mapped[str] = mapped_column(String(24), nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    user_role: Mapped[str] = mapped_column(String(40), nullable=False)
    requested_by: Mapped[str] = mapped_column(String(120), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
