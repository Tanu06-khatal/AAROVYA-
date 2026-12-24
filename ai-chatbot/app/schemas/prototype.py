from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10_000)
    conversationId: str | None = None


class RenameRequest(BaseModel):
    title: str = Field(min_length=1, max_length=100)


class ChatResponse(BaseModel):
    conversationId: str
    reply: str
    route: Literal["personal", "knowledge", "combined", "general"]
    mode: Literal["gemini", "local", "mock"]
    citations: list[dict]
