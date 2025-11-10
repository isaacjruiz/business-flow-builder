"""Chat endpoint for processing user messages and generating diagram updates"""

from typing import Annotated
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from ..database import get_session
from ..dependencies import get_current_user
from ..schemas import ChatRequest, ChatResponse
from ..services.llm_service import LLMService
from ..exceptions import LLMServiceError
from ..config import settings

router = APIRouter(prefix="/api/chat", tags=["chat"])


def get_llm_service() -> LLMService:
    """Dependency to get LLM service instance"""
    return LLMService(api_key=settings.openai_api_key)


@router.post("", response_model=ChatResponse)
async def process_chat_message(
    chat_request: ChatRequest,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session),
    llm_service: LLMService = Depends(get_llm_service)
):
    """
    Process a chat message and generate diagram updates.
    
    This endpoint:
    1. Validates the user has access to the session
    2. Retrieves conversation history
    3. Calls LLM service to process the message
    4. Saves user message and assistant response
    5. Updates the diagram with LLM-generated changes
    6. Creates a version history entry
    
    Requirements: 3.3, 4.1, 4.3, 11.4, 3.2, 9.1, 4.4, 7.1, 7.4
    """
    # Subtask 6.1: Verify authentication and validate request
    # Get the session and verify ownership
    result = db.execute(
        select(models.Session).where(models.Session.id == chat_request.session_id)
    )
    session_obj = result.scalar_one_or_none()
    
    if not session_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    if session_obj.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this session"
        )
    
    # Get conversation history (messages from this session)
    messages_result = db.execute(
        select(models.Message)
        .where(models.Message.session_id == chat_request.session_id)
        .order_by(models.Message.timestamp)
    )
    conversation_history = messages_result.scalars().all()
    
    # Get the diagram associated with this session
    diagram_result = db.execute(
        select(models.Diagram).where(models.Diagram.session_id == chat_request.session_id)
    )
    diagram_obj = diagram_result.scalar_one_or_none()
    
    if not diagram_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagram not found for this session"
        )
    
    # Subtask 6.2: Integrate LLMService
    try:
        # Call LLM service with full context
        llm_response = await llm_service.process_user_message(
            user_message=chat_request.message,
            conversation_history=conversation_history,
            current_diagram=chat_request.current_diagram
        )
    except LLMServiceError as e:
        # Handle LLM errors with fallback response
        llm_response = llm_service.get_fallback_response(str(e))
    
    # Subtask 6.3: Save user message and assistant response
    # Create user message record
    user_message = models.Message(
        session_id=chat_request.session_id,
        role="user",
        content=chat_request.message,
        timestamp=datetime.utcnow()
    )
    db.add(user_message)
    
    # Create assistant message record
    assistant_message = models.Message(
        session_id=chat_request.session_id,
        role="assistant",
        content=llm_response.message,
        timestamp=datetime.utcnow(),
        meta={
            "action": llm_response.action,
            "nodes_added": len(llm_response.diagram_updates.nodes_to_add),
            "nodes_updated": len(llm_response.diagram_updates.nodes_to_update),
            "nodes_deleted": len(llm_response.diagram_updates.nodes_to_delete),
            "edges_added": len(llm_response.diagram_updates.edges_to_add),
            "edges_updated": len(llm_response.diagram_updates.edges_to_update),
            "edges_deleted": len(llm_response.diagram_updates.edges_to_delete)
        }
    )
    db.add(assistant_message)
    
    # Update session timestamp
    session_obj.updated_at = datetime.utcnow()
    
    # Subtask 6.4: Update diagram with LLM changes
    # Apply diagram updates to the current diagram
    current_nodes = diagram_obj.nodes.copy() if diagram_obj.nodes else []
    current_edges = diagram_obj.edges.copy() if diagram_obj.edges else []
    
    # Apply node updates
    # 1. Add new nodes
    for node in llm_response.diagram_updates.nodes_to_add:
        current_nodes.append(node.model_dump())
    
    # 2. Update existing nodes
    for updated_node in llm_response.diagram_updates.nodes_to_update:
        for i, node in enumerate(current_nodes):
            if node.get("id") == updated_node.id:
                # Merge updates into existing node
                current_nodes[i] = {**node, **updated_node.model_dump(exclude_unset=True)}
                break
    
    # 3. Delete nodes
    if llm_response.diagram_updates.nodes_to_delete:
        current_nodes = [
            node for node in current_nodes 
            if node.get("id") not in llm_response.diagram_updates.nodes_to_delete
        ]
        # Also delete edges connected to deleted nodes
        deleted_node_ids = set(llm_response.diagram_updates.nodes_to_delete)
        current_edges = [
            edge for edge in current_edges
            if edge.get("source") not in deleted_node_ids 
            and edge.get("target") not in deleted_node_ids
        ]
    
    # Apply edge updates
    # 1. Add new edges
    for edge in llm_response.diagram_updates.edges_to_add:
        current_edges.append(edge.model_dump())
    
    # 2. Update existing edges
    for updated_edge in llm_response.diagram_updates.edges_to_update:
        for i, edge in enumerate(current_edges):
            if edge.get("id") == updated_edge.id:
                # Merge updates into existing edge
                current_edges[i] = {**edge, **updated_edge.model_dump(exclude_unset=True)}
                break
    
    # 3. Delete edges
    if llm_response.diagram_updates.edges_to_delete:
        current_edges = [
            edge for edge in current_edges
            if edge.get("id") not in llm_response.diagram_updates.edges_to_delete
        ]
    
    # Update diagram with new state
    old_version = diagram_obj.version
    diagram_obj.nodes = current_nodes
    diagram_obj.edges = current_edges
    diagram_obj.version = old_version + 1
    diagram_obj.updated_at = datetime.utcnow()
    
    # Create version history entry
    version_entry = models.DiagramVersion(
        diagram_id=diagram_obj.id,
        version=diagram_obj.version,
        nodes=current_nodes,
        edges=current_edges,
        created_at=datetime.utcnow(),
        change_description=f"User: {chat_request.message[:100]}"
    )
    db.add(version_entry)
    
    # Commit all changes
    db.commit()
    
    # Return the response
    return llm_response
