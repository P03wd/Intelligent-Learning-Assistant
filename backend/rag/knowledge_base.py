
from config import VECTOR_DB_PATH
from database import SessionLocal
from embeddings.generator import EmbeddingGenerator
from models import Document, DocumentChunk
from rag.pipeline import build_document_chunks
from rag.vector_store import VectorStore

_embedding_generator = None
_vector_store = None

RESTORE_BATCH_SIZE = 32

def _restore_knowledge_base(
    vector_store,
    embedding_generator,
    db=None
):
    """
    Rebuild the FAISS index from persistent PostgreSQL chunks.

    Restores chunks in batches to reduce peak memory usage.
    Uses the supplied database session when available.
    Otherwise, creates and closes its own session.
    """
    own_session = db is None

    if own_session:
        db = SessionLocal()

    try:
        stored_chunks = (
            db.query(DocumentChunk, Document)
            .join(
                Document,
                DocumentChunk.document_id == Document.id
            )
            .order_by(
                DocumentChunk.document_id,
                DocumentChunk.chunk_index
            )
            .yield_per(RESTORE_BATCH_SIZE)
        )

        batch = []
        total_restored = 0

        def process_batch(chunks):
            if not chunks:
                return

            texts = [chunk["content"] for chunk in chunks]

            embeddings = embedding_generator.generate_embeddings(texts)

            if len(embeddings) != len(chunks):
                raise ValueError(
                    "Embedding count does not match restored chunk count."
                )

            vector_store.add_documents(embeddings, chunks)

        for chunk_record, document in stored_chunks:
            batch.append({
                "document_id": chunk_record.document_id,
                "user_id": chunk_record.user_id,
                "filename": document.filename,
                "file_type": document.file_type,
                "chunk_index": chunk_record.chunk_index,
                "content": chunk_record.content
            })

            if len(batch) >= RESTORE_BATCH_SIZE:
                process_batch(batch)
                total_restored += len(batch)
                batch = []

        if batch:
            process_batch(batch)
            total_restored += len(batch)

        if total_restored == 0:
            print("No persistent document chunks found.")
            return

        vector_store.save("learning_assistant")

        print(
            f"Knowledge base restored from PostgreSQL: "
            f"{total_restored} chunks loaded."
        )

    finally:
        if own_session:
            db.close()


def get_knowledge_base(db=None):
    global _embedding_generator, _vector_store

    if _embedding_generator is None:
        _embedding_generator = EmbeddingGenerator()

    if _vector_store is None:
        dimension = _embedding_generator.get_embedding_dimension()
        vector_store = VectorStore(dimension)

        # Rebuild FAISS from PostgreSQL
        _restore_knowledge_base(
            vector_store,
            _embedding_generator,
            db
        )

        _vector_store = vector_store

    return _embedding_generator, _vector_store


def ingest_document(
    file_path: str,
    document_id: str,
    user_id: int,
    db=None
) -> dict:

    embedding_generator, vector_store = get_knowledge_base(db)

    document_data = build_document_chunks(
        file_path=file_path,
        document_id=document_id,
        user_id=user_id
    )

    chunks = document_data["chunks"]

    texts = [chunk["content"] for chunk in chunks]

    embeddings = embedding_generator.generate_embeddings(texts)

    added_count = len(chunks)

    vectors_added = False

    try:
        if db is not None and chunks:
            persistent_chunks = [
                DocumentChunk(
                    document_id=chunk["document_id"],
                    user_id=chunk["user_id"],
                    chunk_index=chunk["chunk_index"],
                    content=chunk["content"]
                )
                for chunk in chunks
            ]

            db.add_all(persistent_chunks)
            db.flush()

        vector_store.add_documents(embeddings, chunks)
        vectors_added = True

        vector_store.save("learning_assistant")

    except Exception:
        if vectors_added and added_count > 0:
            vector_store.remove_last_documents(added_count)
        raise
    return {
        "document_id": document_id,
        "user_id": user_id,
        "filename": document_data["filename"],
        "total_chunks": document_data["total_chunks"],
        "total_vectors": vector_store.index.ntotal,
        "status": "indexed successfully"
    }


def search_knowledge_base(
    question: str,
    top_k: int = 3,
    user_id: int | None = None,
    db=None,
    document_id: str | None = None
) -> list[dict]:

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    if top_k < 1:
        raise ValueError("top_k must be greater than zero.")

    if user_id is None:
        raise ValueError("User ID is required for document retrieval.")

    embedding_generator, vector_store = get_knowledge_base(db)

    query_embedding = embedding_generator.generate_embeddings(
        [question.strip()]
    )

    return vector_store.search(
    query_embedding,
    top_k=top_k,
    user_id=user_id,
    document_id=document_id
)
