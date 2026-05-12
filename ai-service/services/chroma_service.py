import os
import logging
import chromadb
from chromadb.config import Settings

logger = logging.getLogger(__name__)

_client = None
_collection = None

COLLECTION_NAME = "sebi_lodr_knowledge"
CHROMA_DB_PATH  = os.getenv("CHROMA_DB_PATH", "./chroma_data")


def get_client() -> chromadb.Client:
    global _client
    if _client is not None:
        return _client
    try:
        _client = chromadb.PersistentClient(
            path=CHROMA_DB_PATH,
            settings=Settings(anonymized_telemetry=False),
        )
        logger.info(f"✅ ChromaDB connected — path: {CHROMA_DB_PATH}")
    except Exception as e:
        logger.error(f"❌ ChromaDB connection failed: {e}")
        raise
    return _client


def get_collection() -> chromadb.Collection:
    global _collection
    if _collection is not None:
        return _collection
    client = get_client()
    _collection = client.get_or_create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},
    )
    logger.info(f"✅ ChromaDB collection ready: '{COLLECTION_NAME}' — {_collection.count()} docs")
    return _collection


def query_knowledge(query_text: str, n_results: int = 3) -> list[dict]:
    """
    Semantic search over seeded SEBI LODR knowledge documents.
    Returns list of { id, document, metadata, distance }.
    Falls back gracefully if ChromaDB is unavailable.
    """
    try:
        collection = get_collection()
        if collection.count() == 0:
            logger.warning("ChromaDB collection is empty — skipping knowledge query")
            return []

        results = collection.query(
            query_texts=[query_text],
            n_results=min(n_results, collection.count()),
            include=["documents", "metadatas", "distances"],
        )

        docs = []
        for i, doc in enumerate(results["documents"][0]):
            docs.append({
                "id":       results["ids"][0][i],
                "document": doc,
                "metadata": results["metadatas"][0][i],
                "distance": round(results["distances"][0][i], 4),
            })
        return docs

    except Exception as e:
        logger.warning(f"ChromaDB query failed (non-fatal): {e}")
        return []


def add_documents(documents: list[dict]) -> bool:
    """
    Add documents to the collection.
    Each document: { id, text, metadata }
    """
    try:
        collection = get_collection()
        collection.upsert(
            ids=[d["id"] for d in documents],
            documents=[d["text"] for d in documents],
            metadatas=[d.get("metadata", {}) for d in documents],
        )
        logger.info(f"✅ Upserted {len(documents)} documents into ChromaDB")
        return True
    except Exception as e:
        logger.error(f"ChromaDB upsert failed: {e}")
        return False