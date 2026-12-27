"""Schema introspection, YAML documentation generator, and FAISS vector store retriever."""

import json
import sqlite3
from pathlib import Path
from typing import Any

import yaml
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from langchain_openai import OpenAIEmbeddings

from app.core.config import (
    DATABASES_DIR,
    EMBEDDING_MODEL_NAME,
    FAISS_INDEX_PATH,
    INDEX_DIR,
    LLM_API_KEY,
    LLM_BASE_URL,
    METADATA_PATH,
    SCHEMA_DOCS_DIR,
    SUPPORTED_DATABASES,
)

DATABASE_DESCRIPTIONS = {
    "chinook": (
        "Chinook digital media store database containing artists, albums, tracks, genres, "
        "media types, playlists, employees, customers, invoices, and invoice line items."
    ),
    "olist_demo": (
        "Olist Brazilian e-commerce marketplace database containing orders, order items, "
        "payments, reviews, products, Portuguese-to-English category translations, sellers, "
        "customers, and geolocation coordinates."
    ),
}

_SKIP_SAMPLE_COL_TOKENS = (
    "id",
    "uuid",
    "email",
    "phone",
    "fax",
    "address",
    "zip",
    "postal",
    "comment",
    "message",
    "title",
    "timestamp",
    "date",
    "approved_at",
)

_embeddings: OpenAIEmbeddings | None = None
_vectorstore: FAISS | None = None
_chunks: list[dict[str, Any]] = []


def _should_sample_column(col_name: str, col_type: str) -> bool:
    lower_name = col_name.lower()
    if any(tok in lower_name for tok in _SKIP_SAMPLE_COL_TOKENS):
        return False
    upper_type = (col_type or "").upper()
    return "CHAR" in upper_type or "TEXT" in upper_type or "VARCHAR" in upper_type or upper_type == ""


def introspect_database_schema(database_id: str, db_path: Path) -> dict[str, Any]:
    """Extract tables, columns, foreign keys, row counts, and top categorical values."""
    uri = f"file:{db_path.resolve().as_posix()}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    try:
        conn.execute("PRAGMA query_only = ON;")
        table_names = [
            row[0]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
            ).fetchall()
        ]

        tables_doc: list[dict[str, Any]] = []
        for tbl in table_names:
            row_count = int(conn.execute(f'SELECT COUNT(*) FROM "{tbl}"').fetchone()[0])
            col_rows = conn.execute(f'PRAGMA table_info("{tbl}")').fetchall()
            fk_rows = conn.execute(f'PRAGMA foreign_key_list("{tbl}")').fetchall()

            columns: list[dict[str, Any]] = []
            sample_values: dict[str, list[str]] = {}
            for _, cname, ctype, notnull, _, pk in col_rows:
                columns.append(
                    {
                        "name": cname,
                        "type": ctype or "TEXT",
                        "primary_key": bool(pk),
                        "nullable": not bool(notnull),
                    }
                )
                if _should_sample_column(cname, ctype or ""):
                    distinct_cnt = conn.execute(
                        f'SELECT COUNT(DISTINCT "{cname}") FROM "{tbl}" WHERE "{cname}" IS NOT NULL'
                    ).fetchone()[0]
                    if 1 <= distinct_cnt <= 250:
                        top_rows = conn.execute(
                            f'SELECT "{cname}", COUNT(*) AS cnt FROM "{tbl}" '
                            f'WHERE "{cname}" IS NOT NULL '
                            f'GROUP BY "{cname}" ORDER BY cnt DESC, "{cname}" ASC LIMIT 5'
                        ).fetchall()
                        if top_rows:
                            sample_values[cname] = [str(r[0]) for r in top_rows]

            relationships = [
                {
                    "from_column": fk[3],
                    "to_table": fk[2],
                    "to_column": fk[4],
                }
                for fk in fk_rows
            ]

            tables_doc.append(
                {
                    "table_name": tbl,
                    "row_count": row_count,
                    "columns": columns,
                    "relationships": relationships,
                    "sample_values": sample_values,
                }
            )

        return {
            "database_id": database_id,
            "description": DATABASE_DESCRIPTIONS.get(database_id, ""),
            "table_count": len(tables_doc),
            "tables": tables_doc,
        }
    finally:
        conn.close()


def generate_schema_yaml_docs(
    db_dir: Path | None = None,
    out_dir: Path | None = None,
) -> dict[str, Path]:
    """Generate structured YAML schema documents for all configured databases."""
    base_db_dir = db_dir or DATABASES_DIR
    target_dir = out_dir or SCHEMA_DOCS_DIR
    target_dir.mkdir(parents=True, exist_ok=True)

    written: dict[str, Path] = {}
    for db_id, filename in SUPPORTED_DATABASES.items():
        db_path = base_db_dir / filename
        if not db_path.exists():
            continue
        doc = introspect_database_schema(db_id, db_path)
        yaml_path = target_dir / f"{db_id}.yaml"
        with yaml_path.open("w", encoding="utf-8") as fh:
            yaml.safe_dump(doc, fh, sort_keys=False, allow_unicode=True)
        written[db_id] = yaml_path
    return written


def _table_to_chunk_text(db_id: str, db_desc: str, table_doc: dict[str, Any]) -> str:
    cols_text = ", ".join(
        f"{c['name']} ({c['type']}{' PK' if c['primary_key'] else ''})"
        for c in table_doc["columns"]
    )
    rels = table_doc.get("relationships", [])
    rels_text = (
        "; ".join(f"{r['from_column']} -> {r['to_table']}.{r['to_column']}" for r in rels)
        if rels
        else "none"
    )
    samples = table_doc.get("sample_values", {})
    samples_text = (
        "; ".join(f"{k}: {', '.join(v)}" for k, v in samples.items())
        if samples
        else "none"
    )
    return (
        f"Database: {db_id} ({db_desc})\n"
        f"Table: {table_doc['table_name']} ({table_doc['row_count']} rows)\n"
        f"Columns: {cols_text}\n"
        f"Foreign Keys: {rels_text}\n"
        f"Top Categorical Values: {samples_text}"
    )


def get_embeddings() -> OpenAIEmbeddings:
    """Return the shared OpenAIEmbeddings client configured via .env."""
    global _embeddings
    if _embeddings is None:
        _embeddings = OpenAIEmbeddings(
            model=EMBEDDING_MODEL_NAME,
            api_key=LLM_API_KEY,
            base_url=LLM_BASE_URL,
        )
    return _embeddings


def build_schema_index(rebuild_yaml: bool = False) -> int:
    """Build or rebuild the LangChain FAISS index from schema YAML files."""
    global _vectorstore, _chunks

    if rebuild_yaml or not list(SCHEMA_DOCS_DIR.glob("*.yaml")):
        generate_schema_yaml_docs(out_dir=SCHEMA_DOCS_DIR)

    chunks: list[dict[str, Any]] = []
    docs: list[Document] = []
    for yaml_file in sorted(SCHEMA_DOCS_DIR.glob("*.yaml")):
        with yaml_file.open("r", encoding="utf-8") as fh:
            doc = yaml.safe_load(fh)
        db_id = doc["database_id"]
        db_desc = doc.get("description", "")
        for tbl in doc["tables"]:
            chunk_text = _table_to_chunk_text(db_id, db_desc, tbl)
            meta = {
                "database_id": db_id,
                "table_name": tbl["table_name"],
                "row_count": tbl["row_count"],
                "columns": tbl["columns"],
                "relationships": tbl.get("relationships", []),
                "sample_values": tbl.get("sample_values", {}),
                "chunk_text": chunk_text,
            }
            chunks.append(meta)
            docs.append(Document(page_content=chunk_text, metadata=meta))

    vectorstore = FAISS.from_documents(documents=docs, embedding=get_embeddings())
    INDEX_DIR.mkdir(parents=True, exist_ok=True)
    vectorstore.save_local(str(INDEX_DIR), index_name=FAISS_INDEX_PATH.stem)
    with METADATA_PATH.open("w", encoding="utf-8") as fh:
        json.dump(chunks, fh, indent=2)

    _vectorstore = vectorstore
    _chunks = chunks
    return len(chunks)


def ensure_index_loaded() -> None:
    """Load the FAISS index and metadata JSON from disk, building if missing."""
    global _vectorstore, _chunks

    if _vectorstore is not None and _chunks:
        return

    pkl_path = FAISS_INDEX_PATH.with_suffix(".pkl")
    if not FAISS_INDEX_PATH.exists() or not pkl_path.exists() or not METADATA_PATH.exists():
        build_schema_index(rebuild_yaml=True)
        return

    _vectorstore = FAISS.load_local(
        str(INDEX_DIR),
        get_embeddings(),
        index_name=FAISS_INDEX_PATH.stem,
        allow_dangerous_deserialization=True,
    )
    with METADATA_PATH.open("r", encoding="utf-8") as fh:
        _chunks = json.load(fh)


def get_indexed_table_count() -> int:
    """Return the total number of indexed table chunks."""
    ensure_index_loaded()
    return len(_chunks)


def retrieve_schema(query: str, database_id: str, top_k: int = 5) -> list[dict[str, Any]]:
    """Retrieve top-k schema table chunks for the target database_id."""
    ensure_index_loaded()
    assert _vectorstore is not None

    similarity_results = _vectorstore.similarity_search(
        query=query,
        k=top_k,
        filter={"database_id": database_id},
        fetch_k=max(len(_chunks), 50),
    )
    return [dict(doc.metadata) for doc in similarity_results]


def get_database_schema(database_id: str) -> dict[str, Any]:
    """Return the full YAML schema document for a database."""
    yaml_path = SCHEMA_DOCS_DIR / f"{database_id}.yaml"
    if not yaml_path.exists():
        generate_schema_yaml_docs(out_dir=SCHEMA_DOCS_DIR)
    if not yaml_path.exists():
        raise FileNotFoundError(f"Schema documentation not found for '{database_id}'.")
    with yaml_path.open("r", encoding="utf-8") as fh:
        return yaml.safe_load(fh)


if __name__ == "__main__":
    written = generate_schema_yaml_docs()
    print("Generated schema YAML docs:", {k: str(v) for k, v in written.items()})
    n_indexed = build_schema_index(rebuild_yaml=False)
    print(f"Built FAISS index ({EMBEDDING_MODEL_NAME}) with {n_indexed} table chunks -> {FAISS_INDEX_PATH}")
    for db_id, sample_q in [
        ("chinook", "Which rock artists generated the highest invoice revenue?"),
        ("olist_demo", "Which product categories have the longest delivery delays and lowest review scores?"),
    ]:
        hits = retrieve_schema(sample_q, database_id=db_id, top_k=4)
        print(f"Top hits for {db_id}:", [h["table_name"] for h in hits])
