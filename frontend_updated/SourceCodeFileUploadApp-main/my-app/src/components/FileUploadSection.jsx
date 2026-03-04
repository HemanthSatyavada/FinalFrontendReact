import { useRef, useState, useEffect } from "react";
import { useUpload } from "../context/UploadContext.jsx";
import "../styles/upload.css";

export default function FileUploadSection({ title, description, accept, contextKey }) {
  const { uploads, setUploads } = useUpload();
  const [files, setFiles] = useState(uploads[contextKey] || []);
  const inputRef = useRef();

  useEffect(() => {
    setFiles(uploads[contextKey] || []);
  }, [uploads, contextKey]);

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    setUploads({ ...uploads, [contextKey]: newFiles });
  };

  const addFiles = (fileList) => {
    const newFiles = Array.from(fileList);
    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);
    setUploads({ ...uploads, [contextKey]: updatedFiles });
  };

  const validateFiles = (files) => {
    if (contextKey === "epubZip") {
      const invalid = files.filter(
        (f) =>
          !f.name.toLowerCase().endsWith(".zip") ||
          f.size > 10 * 1024 * 1024 * 1024
      );
      return {
        message:
          invalid.length === 0
            ? "Valid ZIP files selected. Ensure they contain only EPUB files and are under 10GB each."
            : "Invalid files detected. Only ZIP files under 10GB are allowed. Ensure they contain only EPUB files.",
        isValid: invalid.length === 0,
      };
    } else if (contextKey === "epubFile") {
      const invalid = files.filter((f) => !f.name.toLowerCase().endsWith(".epub"));
      return {
        message:
          invalid.length === 0
            ? "Valid EPUB files selected."
            : "Invalid files detected. Only EPUB files are allowed.",
        isValid: invalid.length === 0,
      };
    } else if (contextKey === "cmsPdf") {
      const invalid = files.filter((f) => !f.name.toLowerCase().endsWith(".pdf"));
      return {
        message:
          invalid.length === 0
            ? "Valid PDF files selected for preflight."
            : "Invalid files detected. Only PDF files are allowed.",
        isValid: invalid.length === 0,
      };
    } else if (contextKey === "cmsCover") {
      const invalid = files.filter((f) => !f.name.toLowerCase().endsWith(".pdf"));
      return {
        message:
          invalid.length === 0
            ? "Valid PDF files selected for final covers."
            : "Invalid files detected. Only PDF files are allowed for covers.",
        isValid: invalid.length === 0,
      };
    } else if (contextKey === "nicheArtwork") {
      const invalid = files.filter(
        (f) =>
          ![".zip", ".indd", ".tiff", ".jpg"].some((ext) =>
            f.name.toLowerCase().endsWith(ext)
          ) && !f.type.startsWith("image/")
      );
      return {
        message:
          invalid.length === 0
            ? "Valid artwork files selected."
            : "Invalid files detected. Only specified file types are allowed for artwork.",
        isValid: invalid.length === 0,
      };
    } else if (contextKey === "nicheFinal") {
      const invalid = files.filter(
        (f) =>
          ![".pdf", ".jpg", ".zip"].some((ext) =>
            f.name.toLowerCase().endsWith(ext)
          ) && !f.type.startsWith("image/")
      );
      return {
        message:
          invalid.length === 0
            ? "Valid final files selected."
            : "Invalid files detected. Only specified file types are allowed.",
        isValid: invalid.length === 0,
      };
    }
    return { message: "", isValid: true };
  };

  const validation = validateFiles(files);

  return (
    <div className="upload-section">
      <p className="upload-section-description">{description}</p>

      <div
        className="drop-zone"
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
      >
        <div className="drop-zone-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 10l5-5 5 5M12 5v14" />
          </svg>
        </div>
        <p className="drop-zone-text">Click or drag files here</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="selected-files">
          <h6 className="selected-files-title">Selected Files:</h6>
          {files.map((f, i) => (
            <div key={i} className="file-item">
              <div className="file-info">
                <strong>{f.name}</strong>
                <div className="file-details">
                  Size: {(f.size / (1024 * 1024)).toFixed(2)} MB | Type:{" "}
                  {f.type || "Unknown"}
                </div>
              </div>
              <button className="btn-remove" onClick={() => removeFile(i)}>
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && validation.message && (
        <div
          className={`alert ${validation.isValid ? "alert-success" : "alert-danger"}`}
        >
          {validation.message}
        </div>
      )}

      <button
        className="btn-upload"
        disabled={!files.length || !validation.isValid}
        onClick={() => {
          alert("Success, uploaded!");
          setFiles([]);
        }}
      >
        Upload Files
      </button>
    </div>
  );
}
