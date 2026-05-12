"""
Tests 4, 5, 6, 7 — POST /recommend and POST /generate-report
"""
import json
import pytest
from unittest.mock import patch
from tests.conftest import MOCK_GROQ_RECOMMEND, MOCK_GROQ_REPORT, MOCK_GROQ_FALLBACK


class TestRecommendEndpoint:

    def test_recommend_returns_three_recommendations(self, client):
        with patch("routes.recommend.call_groq", return_value=MOCK_GROQ_RECOMMEND):
            response = client.post(
                "/recommend",
                data=json.dumps({
                    "title": "Financial Results Not Submitted",
                    "description": "Q3 results are overdue by 10 days",
                    "compliance_status": "Non-Compliant",
                    "risk_level": "High"
                }),
                content_type="application/json",
            )

        assert response.status_code == 200
        data = response.get_json()
        assert "recommendations" in data
        assert len(data["recommendations"]) == 3
        for rec in data["recommendations"]:
            assert "action_type" in rec
            assert "title" in rec
            assert "description" in rec
            assert "priority" in rec
            assert "timeline" in rec
            assert rec["priority"] in ["Critical", "High", "Medium", "Low"]
        assert "overall_compliance_status" in data
        assert "generated_at" in data
        assert data["is_fallback"] is False

    def test_recommend_fallback_on_groq_failure(self, client):
        """Groq failure must return 200 with fallback data, never 500."""
        with patch("routes.recommend.call_groq", return_value=MOCK_GROQ_FALLBACK):
            response = client.post(
                "/recommend",
                data=json.dumps({"title": "Quarterly Shareholding Pattern"}),
                content_type="application/json",
            )
        assert response.status_code == 200
        data = response.get_json()
        assert data["is_fallback"] is True
        assert "recommendations" in data
        assert len(data["recommendations"]) >= 1


class TestGenerateReportEndpoint:

    def test_generate_report_structure(self, client):
        with patch("routes.report.call_groq", return_value=MOCK_GROQ_REPORT):
            response = client.post(
                "/generate-report",
                data=json.dumps({
                    "company_name": "Test Corp Ltd",
                    "period": "Q1 2025",
                    "compliance_items": [
                        {"title": "Financial Results", "status": "Non-Compliant", "risk_level": "High"},
                        {"title": "Board Composition",  "status": "Compliant",     "risk_level": "Low"},
                    ]
                }),
                content_type="application/json",
            )

        assert response.status_code == 200
        data = response.get_json()
        assert "title" in data
        assert "summary" in data
        assert "overview" in data
        assert "key_findings" in data
        assert "recommendations" in data
        assert "conclusion" in data
        assert "disclaimer" in data
        assert "generated_at" in data
        assert data["is_fallback"] is False
        overview = data["overview"]
        assert "total_items_reviewed" in overview
        assert "compliant_items" in overview
        assert "non_compliant_items" in overview
        assert "overall_risk" in overview

    def test_generate_report_missing_company_name(self, client):
        response = client.post(
            "/generate-report",
            data=json.dumps({"period": "Q1 2025", "compliance_items": []}),
            content_type="application/json",
        )
        assert response.status_code == 400
        data = response.get_json()
        assert "error" in data