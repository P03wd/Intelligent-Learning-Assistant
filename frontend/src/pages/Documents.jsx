
import { useEffect, useState } from "react";
import api from "../services/api";
import mammoth from "mammoth/mammoth.browser";
import DOMPurify from "dompurify";

function Documents() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [previewingId, setPreviewingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  // Stores the converted DOCX content shown in the preview modal.
  const [docxPreview, setDocxPreview] = useState(null);

  async function fetchDocuments() {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await api.get("/documents/");
      setDocuments(response.data);
    } catch (err) {
      setHistoryError(
        err.response?.data?.detail ||
          "Unable to load document history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setError("Please select a document.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post(
        "/documents/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setMessage(
        response.data.message ||
          "Document uploaded and processed successfully."
      );

      setFile(null);
      event.target.reset();

      await fetchDocuments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Document upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handlePreview(doc) {
    const isDocx =
      (doc.file_type || "").toLowerCase() === "docx" ||
      doc.filename?.toLowerCase().endsWith(".docx");

    // DOCX files are converted and displayed inside the application.
    // PDF and TXT retain their existing browser preview behaviour.
    let previewWindow = null;

    if (!isDocx) {
      previewWindow = window.open("", "_blank");

      if (!previewWindow) {
        setError("Please allow pop-ups to preview documents.");
        return;
      }
    }

    setPreviewingId(doc.document_id);
    setMessage("");
    setError("");

    try {
      const response = await api.get(
        `/documents/${doc.document_id}/preview`,
        { responseType: "blob" }
      );

      if (isDocx) {
        const arrayBuffer = await response.data.arrayBuffer();

        const result = await mammoth.convertToHtml({
          arrayBuffer,
        });

        const sanitizedHtml = DOMPurify.sanitize(
          result.value,
          {
            USE_PROFILES: {
              html: true,
            },
          }
        );

        setDocxPreview({
          filename: doc.filename,
          html: sanitizedHtml,
        });
      } else {
        const fileUrl = URL.createObjectURL(response.data);
        previewWindow.location.href = fileUrl;

        setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
      }
    } catch (err) {
      if (previewWindow) {
        previewWindow.close();
      }

      setError(
        err.response?.data?.detail ||
          "Unable to preview document. Please try again."
      );
    } finally {
      setPreviewingId(null);
    }
  }

  function closeDocxPreview() {
    setDocxPreview(null);
  }

  async function handleDownload(doc) {
    setDownloadingId(doc.document_id);
    setMessage("");
    setError("");

    try {
      const response = await api.get(
        `/documents/${doc.document_id}/download`,
        { responseType: "blob" }
      );

      const fileUrl = URL.createObjectURL(response.data);
      const link = window.document.createElement("a");

      link.href = fileUrl;
      link.download = doc.filename;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);

      setMessage("Document downloaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to download document. Please try again."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete(doc) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${doc.filename}"? This will remove the document and its indexed content.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(doc.document_id);
    setMessage("");
    setError("");

    try {
      const response = await api.delete(
        `/documents/${doc.document_id}`
      );

      setMessage(
        response.data.file_cleanup_pending
          ? "Document deleted, but its uploaded file could not be removed from storage."
          : "Document deleted successfully."
      );

      await fetchDocuments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete document. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const buttonStyle = {
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    color: "#ffffff",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.12)",
  };

  const disabledButtonStyle = {
    opacity: 0.6,
    cursor: "not-allowed",
  };

  return (
    <div>
      <h1>Learning Materials</h1>

      <p>
        Upload PDF, DOCX or TXT files to build your learning knowledge base.
      </p>

      <form onSubmit={handleUpload} className="upload-form">
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(event) =>
            setFile(event.target.files[0] || null)
          }
        />

        <button type="submit" disabled={loading || !file}>
          {loading ? "Uploading..." : "Upload Document"}
        </button>
      </form>

      {file && <p>Selected file: {file.name}</p>}

      {message && (
        <p className="success-message">{message}</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      <hr />

      <h2>Uploaded Documents</h2>

      {historyLoading && (
        <p>Loading document history...</p>
      )}

      {historyError && (
        <p className="error-message">{historyError}</p>
      )}

      {!historyLoading &&
        !historyError &&
        documents.length === 0 && (
          <p>No documents uploaded yet.</p>
        )}

      {!historyLoading &&
        !historyError &&
        documents.length > 0 && (
          <div>
            {documents.map((doc) => (
              <div
                key={doc.document_id}
                className="document-card"
              >
                <h3>{doc.filename}</h3>

                <p>File type: {doc.file_type}</p>
                <p>Characters: {doc.character_count}</p>
                <p>Chunks: {doc.total_chunks}</p>

                <p>
                  Uploaded:{" "}
                  {new Date(doc.uploaded_at).toLocaleString()}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginTop: "15px",
                    marginBottom: "20px",
                  }}
                >
                  {/* Preview Button */}
                  <button
                    type="button"
                    onClick={() => handlePreview(doc)}
                    disabled={
                      previewingId !== null ||
                      downloadingId !== null ||
                      deletingId !== null ||
                      loading
                    }
                    style={{
                      ...buttonStyle,
                      backgroundColor: "#2563eb",
                      ...(previewingId !== null ||
                      downloadingId !== null ||
                      deletingId !== null ||
                      loading
                        ? disabledButtonStyle
                        : {}),
                    }}
                    onMouseEnter={(event) => {
                      if (
                        previewingId === null &&
                        downloadingId === null &&
                        deletingId === null &&
                        !loading
                      ) {
                        event.currentTarget.style.backgroundColor =
                          "#1d4ed8";
                        event.currentTarget.style.transform =
                          "translateY(-2px)";
                      }
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.backgroundColor =
                        "#2563eb";
                      event.currentTarget.style.transform = "none";
                    }}
                  >
                    {previewingId === doc.document_id
                      ? "Opening..."
                      : "Preview"}
                  </button>

                  {/* Download Button */}
                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    disabled={
                      downloadingId !== null ||
                      previewingId !== null ||
                      deletingId !== null ||
                      loading
                    }
                    style={{
                      ...buttonStyle,
                      backgroundColor: "#059669",
                      ...(downloadingId !== null ||
                      previewingId !== null ||
                      deletingId !== null ||
                      loading
                        ? disabledButtonStyle
                        : {}),
                    }}
                    onMouseEnter={(event) => {
                      if (
                        downloadingId === null &&
                        previewingId === null &&
                        deletingId === null &&
                        !loading
                      ) {
                        event.currentTarget.style.backgroundColor =
                          "#047857";
                        event.currentTarget.style.transform =
                          "translateY(-2px)";
                      }
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.backgroundColor =
                        "#059669";
                      event.currentTarget.style.transform = "none";
                    }}
                  >
                    {downloadingId === doc.document_id
                      ? "Downloading..."
                      : "Download"}
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => handleDelete(doc)}
                    disabled={
                      deletingId !== null ||
                      previewingId !== null ||
                      downloadingId !== null ||
                      loading
                    }
                    style={{
                      ...buttonStyle,
                      backgroundColor: "#dc2626",
                      ...(deletingId !== null ||
                      previewingId !== null ||
                      downloadingId !== null ||
                      loading
                        ? disabledButtonStyle
                        : {}),
                    }}
                    onMouseEnter={(event) => {
                      if (
                        deletingId === null &&
                        previewingId === null &&
                        downloadingId === null &&
                        !loading
                      ) {
                        event.currentTarget.style.backgroundColor =
                          "#b91c1c";
                        event.currentTarget.style.transform =
                          "translateY(-2px)";
                      }
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.backgroundColor =
                        "#dc2626";
                      event.currentTarget.style.transform = "none";
                    }}
                  >
                    {deletingId === doc.document_id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {/* DOCX Preview Modal */}
      {docxPreview && (
        <div
          role="presentation"
          onClick={closeDocxPreview}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            backgroundColor: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview of ${docxPreview.filename}`}
            onClick={(event) => event.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              color: "#1f2937",
              width: "100%",
              maxWidth: "950px",
              maxHeight: "90vh",
              borderRadius: "12px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "15px",
                padding: "16px 22px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h2
                style={{
                  fontSize: "18px",
                  margin: 0,
                  overflowWrap: "anywhere",
                }}
              >
                {docxPreview.filename}
              </h2>

              <button
                type="button"
                onClick={closeDocxPreview}
                aria-label="Close document preview"
                style={{
                  border: "none",
                  background: "#e5e7eb",
                  color: "#111827",
                  borderRadius: "6px",
                  padding: "8px 13px",
                  cursor: "pointer",
                  fontWeight: "600",
                  flexShrink: 0,
                }}
              >
                Close
              </button>
            </div>

            <div
              style={{
                padding: "28px",
                overflowY: "auto",
                lineHeight: "1.7",
                fontSize: "15px",
                overflowWrap: "break-word",
              }}
            >
              <div
                className="docx-preview-content"
                dangerouslySetInnerHTML={{
                  __html: docxPreview.html,
                }}
              />
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .docx-preview-content {
            color: #1f2937;
            line-height: 1.7;
          }

          .docx-preview-content h1,
          .docx-preview-content h2,
          .docx-preview-content h3,
          .docx-preview-content h4 {
            color: #111827;
            margin-top: 1.4em;
            margin-bottom: 0.6em;
          }

          .docx-preview-content p {
            margin: 0.8em 0;
          }

          .docx-preview-content table {
            border-collapse: collapse;
            width: 100%;
            margin: 16px 0;
          }

          .docx-preview-content th,
          .docx-preview-content td {
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
          }

          .docx-preview-content img {
            max-width: 100%;
            height: auto;
          }

          .docx-preview-content pre {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
          }

          .docx-preview-content blockquote {
            border-left: 4px solid #d1d5db;
            margin-left: 0;
            padding-left: 16px;
            color: #4b5563;
          }
        `}
      </style>
    </div>
  );
}

export default Documents;
