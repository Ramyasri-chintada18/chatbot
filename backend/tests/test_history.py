import pytest
from httpx import AsyncClient
from unittest.mock import AsyncMock, patch
from app.main import app

@pytest.fixture
def anyio_backend():
    return "asyncio"

@pytest.mark.anyio
@patch("app.api.routes.history.repo")
async def test_get_conversation_history(mock_repo):
    mock_conv = AsyncMock()
    mock_repo.get_conversation = AsyncMock(return_value=mock_conv)
    
    mock_msg = AsyncMock()
    mock_msg.id = "mockmsgid1"
    mock_msg.conversation_id = "mockconvid123"
    mock_msg.role = "user"
    mock_msg.content = "hello"
    mock_msg.created_at = "2026-07-07T21:52:52"
    mock_repo.get_messages = AsyncMock(return_value=[mock_msg])

    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/conversations/mockconvid123")

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == "mockmsgid1"
    assert data[0]["content"] == "hello"
