"""
seed_chroma.py
Run once to populate ChromaDB with 10 SEBI LODR domain knowledge documents.
Usage:
    python seed_chroma.py
Can also be called programmatically from app startup.
"""
import logging
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.chroma_service import get_collection, add_documents

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

# ------------------------------------------------------------------ #
#  10 SEBI LODR Domain Knowledge Documents                             #
# ------------------------------------------------------------------ #
SEBI_LODR_DOCUMENTS = [
    {
        "id": "lodr_001",
        "text": (
            "SEBI LODR Regulation 17 — Board of Directors: Every listed entity shall have an "
            "optimum combination of executive and non-executive directors with at least one woman "
            "director. The board shall have at least 50% non-executive directors. The chairperson "
            "of the board shall be a non-executive director. The board shall meet at least four "
            "times a year with a maximum gap of 120 days between two consecutive meetings. "
            "Independent directors shall not be less than one-third of the total strength of the board."
        ),
        "metadata": {
            "regulation": "Regulation 17",
            "category":   "Board Governance",
            "topic":      "Board Composition",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_002",
        "text": (
            "SEBI LODR Regulation 23 — Related Party Transactions: All related party transactions "
            "shall require prior approval of the audit committee. Material related party transactions "
            "shall require approval of shareholders by resolution, with related parties abstaining "
            "from voting. A transaction is material if it exceeds 10% of annual consolidated turnover "
            "or Rs. 1000 crore, whichever is lower. Listed entities shall formulate a policy on "
            "materiality of related party transactions and dealings. All related party transactions "
            "must be disclosed in the corporate governance report."
        ),
        "metadata": {
            "regulation": "Regulation 23",
            "category":   "Related Party",
            "topic":      "Related Party Transactions",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_003",
        "text": (
            "SEBI LODR Regulation 27 — Corporate Governance Report: Every listed entity shall "
            "submit a quarterly compliance report on corporate governance within 21 days from the "
            "end of each quarter to the stock exchange. The annual report shall contain a separate "
            "section on corporate governance with a detailed compliance report. A compliance "
            "certificate from a practicing company secretary or statutory auditor is mandatory. "
            "Non-compliance must be explained with reasons in the corporate governance report."
        ),
        "metadata": {
            "regulation": "Regulation 27",
            "category":   "Disclosure",
            "topic":      "Corporate Governance Report",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_004",
        "text": (
            "SEBI LODR Regulation 29 — Prior Intimation to Stock Exchange: Listed entities shall "
            "give prior intimation of at least 2 working days to stock exchanges before board "
            "meetings where financial results are to be approved, or where dividends, rights issues, "
            "bonus issues, buybacks, or stock splits are to be considered. For financial results "
            "approval, intimation must be at least 5 days in advance. The intimation shall include "
            "date, time, and agenda items to be discussed in the board meeting."
        ),
        "metadata": {
            "regulation": "Regulation 29",
            "category":   "Disclosure",
            "topic":      "Prior Intimation",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_005",
        "text": (
            "SEBI LODR Regulation 33 — Financial Results: Every listed entity shall submit "
            "quarterly and annual financial results to the stock exchange within 45 days from the "
            "end of each quarter (60 days for annual results). Financial results must be approved "
            "by the board of directors and signed by the managing director or whole-time director. "
            "Results must be published in at least one English national daily and one regional "
            "language newspaper. Results must be submitted in XBRL format as specified by SEBI."
        ),
        "metadata": {
            "regulation": "Regulation 33",
            "category":   "Financial Reporting",
            "topic":      "Financial Results",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_006",
        "text": (
            "SEBI LODR Regulation 46 — Website: Every listed entity shall maintain a functional "
            "website containing basic information about the entity. The website must include details "
            "of business, financial information, shareholding pattern, compliance reports, contact "
            "information for grievance redressal, and names and contact details of key managerial "
            "personnel. The website content must be updated within 2 working days of any change. "
            "Financial results, annual reports, and notices must be hosted on the website."
        ),
        "metadata": {
            "regulation": "Regulation 46",
            "category":   "Disclosure",
            "topic":      "Website Disclosures",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_007",
        "text": (
            "SEBI LODR Regulation 31 — Shareholding Pattern: Every listed entity shall submit "
            "its shareholding pattern to the stock exchange within 21 days from the end of each "
            "quarter. The shareholding pattern shall include promoter holding, public holding, "
            "and details of shares pledged or encumbered by promoters. Any change in promoter "
            "shareholding exceeding 2% in any quarter must be disclosed immediately. The entity "
            "must ensure that shareholding of promoters is dematerialized."
        ),
        "metadata": {
            "regulation": "Regulation 31",
            "category":   "Shareholding",
            "topic":      "Shareholding Pattern",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_008",
        "text": (
            "SEBI LODR Regulation 18 — Audit Committee: Every listed entity shall have a "
            "qualified and independent audit committee with minimum three directors, majority "
            "being independent directors. The chairperson must be an independent director. "
            "At least two-thirds of members shall be independent directors. The audit committee "
            "shall meet at least four times a year with a gap of not more than 120 days. "
            "Powers include investigating any activity, seeking information from employees, "
            "and obtaining legal or professional advice."
        ),
        "metadata": {
            "regulation": "Regulation 18",
            "category":   "Board Governance",
            "topic":      "Audit Committee",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_009",
        "text": (
            "SEBI LODR Regulation 30 — Disclosure of Events and Information: Every listed entity "
            "shall disclose to the stock exchange all events or information which in its opinion "
            "are material. Disclosure must be made within 24 hours for events in Part A of "
            "Schedule III, and within 30 minutes for trading halts, circuit breakers, and "
            "material price movements. Material events include mergers, acquisitions, joint "
            "ventures, restructuring, agreements, insolvency proceedings, and regulatory orders. "
            "The policy on determination of materiality must be approved by the board."
        ),
        "metadata": {
            "regulation": "Regulation 30",
            "category":   "Disclosure",
            "topic":      "Material Events Disclosure",
            "source":     "SEBI LODR 2015",
        },
    },
    {
        "id": "lodr_010",
        "text": (
            "SEBI LODR Regulation 25 — Obligations with Respect to Independent Directors: "
            "Independent directors shall hold at least one meeting per year without non-independent "
            "directors and management. The term of an independent director shall not exceed five "
            "consecutive years, renewable for another five years with shareholder approval. "
            "An independent director shall not hold more than seven listed entity directorships. "
            "Familiarisation programmes for independent directors must be conducted and details "
            "must be disclosed on the company website. Independent directors must confirm their "
            "independence annually."
        ),
        "metadata": {
            "regulation": "Regulation 25",
            "category":   "Board Governance",
            "topic":      "Independent Directors",
            "source":     "SEBI LODR 2015",
        },
    },
]


def seed():
    """Seed ChromaDB with all 10 SEBI LODR documents."""
    logger.info("🌱 Starting ChromaDB seeding...")

    collection = get_collection()
    existing_count = collection.count()

    if existing_count >= len(SEBI_LODR_DOCUMENTS):
        logger.info(f"✅ ChromaDB already has {existing_count} documents — skipping seed")
        return True

    success = add_documents(SEBI_LODR_DOCUMENTS)

    if success:
        total = get_collection().count()
        logger.info(f"✅ ChromaDB seeded successfully — {total} documents total")
    else:
        logger.error("❌ ChromaDB seeding failed")

    return success


if __name__ == "__main__":
    seed()