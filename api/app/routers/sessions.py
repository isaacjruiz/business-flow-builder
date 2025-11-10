from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models
from ..database import get_session
from ..dependencies import get_current_user
from ..schemas import SessionCreate, SessionSchema

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.get("", response_model=List[SessionSchema])
async def list_sessions(
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    List all sessions for the authenticated user.
    
    Requirements: 8.3
    """
    # Query sessions filtered by user_id
    result = db.execute(
        select(models.Session)
        .where(models.Session.user_id == current_user.id)
        .order_by(models.Session.updated_at.desc())
    )
    sessions = result.scalars().all()
    
    return [SessionSchema.model_validate(s) for s in sessions]


@router.post("", response_model=SessionSchema, status_code=status.HTTP_201_CREATED)
async def create_session(
    session_data: SessionCreate,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Create a new session for the authenticated user.
    Also creates an empty diagram associated with the session.
    Adds a welcome message from the assistant.
    
    Requirements: 8.1, 3.1
    """
    # Create new session
    new_session = models.Session(
        user_id=current_user.id,
        name=session_data.name,
        is_active=True
    )
    db.add(new_session)
    db.flush()  # Flush to get the session ID
    
    # Create empty diagram for the session
    new_diagram = models.Diagram(
        user_id=current_user.id,
        session_id=new_session.id,
        name=session_data.name,
        nodes=[],
        edges=[],
        version=1
    )
    db.add(new_diagram)
    
    # Add welcome message from assistant
    welcome_message = models.Message(
        session_id=new_session.id,
        role="assistant",
        content=(
            "¡Hola! Soy tu asistente para crear diagramas de flujo de negocio. "
            "Puedo ayudarte a construir diagramas visualmente mientras conversamos.\n\n"
            "**¿Cómo funciona?**\n"
            "Simplemente describe el flujo que deseas crear en lenguaje natural y yo lo construiré por ti.\n\n"
            "**Ejemplos de instrucciones:**\n"
            "• \"Crea un flujo que comience con el registro de usuario\"\n"
            "• \"Agrega un nodo de decisión que verifique si el usuario está autenticado\"\n"
            "• \"Conecta el nodo de inicio con el proceso de validación\"\n"
            "• \"Agrega un nodo final después de la confirmación\"\n\n"
            "¿Qué flujo te gustaría crear hoy?"
        ),
        meta={"type": "welcome"}
    )
    db.add(welcome_message)
    
    db.commit()
    db.refresh(new_session)
    
    return SessionSchema.model_validate(new_session)


@router.get("/{session_id}", response_model=dict)
async def get_session(
    session_id: str,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Get a complete session with messages and diagram.
    
    Requirements: 8.4
    """
    # Query session with relationships loaded
    result = db.execute(
        select(models.Session)
        .where(models.Session.id == session_id)
        .options(
            selectinload(models.Session.messages),
            selectinload(models.Session.diagram)
        )
    )
    session_obj = result.scalar_one_or_none()
    
    if not session_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    # Verify ownership
    if session_obj.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this session"
        )
    
    # Build response with session, messages, and diagram
    messages = [
        {
            "id": msg.id,
            "role": msg.role,
            "content": msg.content,
            "timestamp": msg.timestamp,
            "metadata": msg.meta
        }
        for msg in sorted(session_obj.messages, key=lambda m: m.timestamp)
    ]
    
    diagram = None
    if session_obj.diagram:
        diagram = {
            "id": session_obj.diagram.id,
            "name": session_obj.diagram.name,
            "nodes": session_obj.diagram.nodes,
            "edges": session_obj.diagram.edges,
            "version": session_obj.diagram.version,
            "created_at": session_obj.diagram.created_at,
            "updated_at": session_obj.diagram.updated_at
        }
    
    return {
        "session": SessionSchema.model_validate(session_obj),
        "messages": messages,
        "diagram": diagram
    }


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_session(
    session_id: str,
    current_user: Annotated[models.User, Depends(get_current_user)],
    db: Session = Depends(get_session)
):
    """
    Delete a session and all related data (messages, diagram).
    
    Requirements: 8.3
    """
    # Query session
    result = db.execute(
        select(models.Session).where(models.Session.id == session_id)
    )
    session_obj = result.scalar_one_or_none()
    
    if not session_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    # Verify ownership
    if session_obj.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this session"
        )
    
    # Delete session (cascade will delete messages and diagram)
    db.delete(session_obj)
    db.commit()
    
    return None
