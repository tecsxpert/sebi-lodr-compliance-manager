"""
Tests 1, 2, 3 — POST /describe endpoint
Covers: valid input, missing required field, fallback on Groq failure
"""
import json
import pytest
from unittest.mock import patch
from tests.conftest import MOCK_GROQ_DESCRIBE, MOCK_GROQ_FALLBACK


class TestDescribeEndpoint:

    def test_describe_valid_input(self, client):
        with patch("routes.describe.call_groq", return_value=MOCK_GROQ_DESCRIBE):
            response = client.post(
                "/describe",
                data=json.dumps({
                    "title": "Quarterly Financial Results Submission",
                    "description": "Listed entity must submit quarterly results within 45 days",
                    "regulation_type": "Financial Reporting"
                }),
                content_type="application/json",
            )

        assert response.status_code == 200
        data = response.get_json()
        assert "description" in data
        assert "regulation_reference" in data
        assert "compliance_category" in data
        assert "risk_level" in data
        assert "risk_justification" in data
        assert "key_obligations" in data
        assert "generated_at" in data
        assert data["is_fallback"] is False
        assert data["compliance_category"] == "Financial Reporting"
        assert data["risk_level"] == "High"
        assert isinstance(data["key_obligations"], list)

    def test_describe_missing_title_returns_400(self, client):
        response = client.post(
            "/describe",
            data=json.dumps({"description": "Some description without a title"}),
            content_type="application/json",
        )
        assert response.status_code == 400
        data = response.get_json()
        assert "error" in data
        assert "title" in data["error"].lower()

    def test_describe_fallback_on_groq_failure(self, client):
        """Groq failure must return 200 with is_fallback=True, never 500."""
        with patch("routes.describe.call_groq", return_value=MOCK_GROQ_FALLBACK):
            response = client.post(
                "/describe",
                data=json.dumps({"title": "Financial Disclosure Requirements"}),
                content_type="application/json",
            )
        assert response.status_code == 200
        data = response.get_json()
        assert data["is_fallback"] is True
        assert "generated_at" in data