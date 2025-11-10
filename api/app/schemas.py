from datetime import datetime
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserPublic(BaseModel):
    id: int
    email: EmailStr
    name: str
    created_at: datetime
    updated_at: datetime

    model_config = {
        "from_attributes": True
    }


class TokenResponse(BaseModel):
    token: str
    user: UserPublic


# ============================================================================
# Diagram Schemas (Task 3.1)
# ============================================================================

class NodeSchema(BaseModel):
    """Schema for a diagram node"""
    id: str
    type: Literal['start', 'end', 'action', 'decision', 'custom']
    label: str
    position: Dict[str, float] = Field(description="Position with x and y coordinates")
    data: Dict[str, Any] = Field(default_factory=dict, description="Additional node data")

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "node-1",
                "type": "start",
                "label": "Start Process",
                "position": {"x": 100, "y": 100},
                "data": {}
            }
        }
    }


class EdgeSchema(BaseModel):
    """Schema for a diagram edge/connection"""
    id: str
    source: str = Field(description="Source node ID")
    target: str = Field(description="Target node ID")
    label: Optional[str] = None
    type: Optional[str] = Field(default='default', description="Edge type (default, conditional, etc.)")

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "edge-1",
                "source": "node-1",
                "target": "node-2",
                "label": "Next",
                "type": "default"
            }
        }
    }


class DiagramSchema(BaseModel):
    """Complete diagram schema"""
    id: str
    name: str
    nodes: List[NodeSchema]
    edges: List[EdgeSchema]
    version: int
    created_at: datetime
    updated_at: datetime

    model_config = {
        "from_attributes": True
    }


class DiagramUpdateRequest(BaseModel):
    """Schema for updating a diagram"""
    nodes: List[NodeSchema]
    edges: List[EdgeSchema]
    change_description: Optional[str] = Field(default=None, description="Description of changes made")

    model_config = {
        "json_schema_extra": {
            "example": {
                "nodes": [
                    {
                        "id": "node-1",
                        "type": "start",
                        "label": "Start",
                        "position": {"x": 100, "y": 100},
                        "data": {}
                    }
                ],
                "edges": [],
                "change_description": "Added start node"
            }
        }
    }


class DiagramVersionSchema(BaseModel):
    """Schema for diagram version history"""
    id: str
    diagram_id: str
    version: int
    nodes: List[NodeSchema]
    edges: List[EdgeSchema]
    created_at: datetime
    change_description: Optional[str]

    model_config = {
        "from_attributes": True
    }


# ============================================================================
# Chat Schemas (Task 3.2)
# ============================================================================

class ChatRequest(BaseModel):
    """Request schema for chat endpoint"""
    session_id: str
    message: str = Field(min_length=1, max_length=2000)
    current_diagram: Dict[str, Any] = Field(description="Current state of the diagram")

    model_config = {
        "json_schema_extra": {
            "example": {
                "session_id": "session-123",
                "message": "Add a start node",
                "current_diagram": {
                    "nodes": [],
                    "edges": []
                }
            }
        }
    }


class DiagramUpdate(BaseModel):
    """Schema for diagram updates from LLM"""
    nodes_to_add: List[NodeSchema] = Field(default_factory=list)
    nodes_to_update: List[NodeSchema] = Field(default_factory=list)
    nodes_to_delete: List[str] = Field(default_factory=list, description="List of node IDs to delete")
    edges_to_add: List[EdgeSchema] = Field(default_factory=list)
    edges_to_update: List[EdgeSchema] = Field(default_factory=list)
    edges_to_delete: List[str] = Field(default_factory=list, description="List of edge IDs to delete")


class ChatResponse(BaseModel):
    """Response schema for chat endpoint"""
    message: str = Field(description="Assistant's response message")
    diagram_updates: DiagramUpdate
    action: Literal['create', 'update', 'delete', 'clarify'] = Field(
        description="Type of action performed"
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "message": "I've added a start node to your diagram.",
                "diagram_updates": {
                    "nodes_to_add": [
                        {
                            "id": "node-1",
                            "type": "start",
                            "label": "Start",
                            "position": {"x": 100, "y": 100},
                            "data": {}
                        }
                    ],
                    "nodes_to_update": [],
                    "nodes_to_delete": [],
                    "edges_to_add": [],
                    "edges_to_update": [],
                    "edges_to_delete": []
                },
                "action": "create"
            }
        }
    }


# ============================================================================
# Session Schemas (Task 3.3)
# ============================================================================

class SessionCreate(BaseModel):
    """Schema for creating a new session"""
    name: str = Field(min_length=1, max_length=255, description="Session name")

    model_config = {
        "json_schema_extra": {
            "example": {
                "name": "My Business Flow"
            }
        }
    }


class SessionSchema(BaseModel):
    """Complete session schema"""
    id: str
    user_id: int
    name: str
    created_at: datetime
    updated_at: datetime
    is_active: bool

    model_config = {
        "from_attributes": True
    }
