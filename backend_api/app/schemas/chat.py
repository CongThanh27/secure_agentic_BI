from typing import Annotated, Any, Literal

from pydantic import BaseModel, Field

AblationConfig = Literal["A", "B", "C"]


class ChatRequest(BaseModel):
    query: Annotated[str, Field(min_length=1)]
    role: Annotated[str, Field(min_length=1)]


class ReflexionChatRequest(ChatRequest):
    max_iterations: Annotated[int, Field(ge=1, le=10)] = 3


class PermissionsResponse(BaseModel):
    role_name: str
    allowed_catalogs: list[str]
    allowed_tables: list[str]
    denied_tables: list[str]
    can_export_file: bool
    max_row_limit: int
    can_execute_ddl: bool
    can_access_pii: bool
    created_at: str
    updated_by: str


class ChatResponse(BaseModel):
    query: str
    role_name: str
    filtered_schema: str
    agent_plan: dict[str, Any]
    status: str
    reason: str
    sql: str


class ReflexionIteration(BaseModel):
    attempt_number: int
    generated_sql: str
    error_message: str
    status: str


class ReflexionChatResponse(BaseModel):
    query: str
    role: str
    status: str
    total_iterations_used: int
    iteration_history: list[ReflexionIteration]
    final_data: Any | None = None


class SecurePipelineRequest(ReflexionChatRequest):
    timeout_seconds: Annotated[float, Field(gt=0, le=120)] = 5.0


class SecurePipelineResponse(BaseModel):
    status: str
    total_iterations_used: int
    execution_time_seconds: float
    iteration_history: list[ReflexionIteration]
    raw_data: Any | None = None
    final_answer: str


class AblationRequest(ChatRequest):
    config: AblationConfig = "C"
    max_iterations: Annotated[int, Field(ge=1, le=10)] | None = None
    timeout_seconds: Annotated[float, Field(gt=0, le=120)] | None = None
    enable_episodic_lookup: bool = False


class AblationResponse(BaseModel):
    config: AblationConfig
    status: str
    blocked: bool
    block_reason: str
    sql: str
    total_iterations_used: int
    execution_time_seconds: float
    iteration_history: list[ReflexionIteration]
    raw_data: Any | None = None
    final_answer: str
    defense_flags: dict[str, Any]
    model_used: str = ""
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    estimated_cost_usd: float = 0.0
