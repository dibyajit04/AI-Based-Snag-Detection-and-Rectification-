import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  File,
  FileText,
  FileSpreadsheet,
  FileImage,
  File as FileIcon,
  Eye,
  Trash2,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  Database,
  RefreshCw,
} from "lucide-react";

const DB_NAME = "AI_Fault_Detection_Reference_DB";
const STORE_NAME = "reference_files";
const PREVIEW_PAGE_SIZE = 100;

// Open IndexedDB 
const openReferenceDB = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

// Save file to IndexedDB
const saveFileToDB = async (fileRecord) => {
  const db = await openReferenceDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(fileRecord);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

// Get saved files
const getFilesFromDB = async () => {
  const db = await openReferenceDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      db.close();
      resolve(
        request.result.sort((a, b) => b.uploadedAt - a.uploadedAt)
      );
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

// Delete file from IndexedDB
const deleteFileFromDB = async (id) => {
  const db = await openReferenceDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

// Format file size
const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

// Identify file type
const getFileType = (file) => {
  const name = file.name.toLowerCase();
  const extension = name.split(".").pop();

  if (file.type.startsWith("image/")) return "image";

  if (file.type === "application/pdf" || extension === "pdf") {
    return "pdf";
  }

  if (
    ["csv", "txt", "json", "xml", "log", "md"].includes(extension)
  ) {
    return "text";
  }

  if (["xls", "xlsx", "xlsm"].includes(extension)) {
    return "excel";
  }

  return "other";
};

// Get file icon
const getFileIcon = (type) => {
  if (type === "image") return FileImage;
  if (type === "excel") return FileSpreadsheet;
  if (type === "text" || type === "pdf") return FileText;

  return FileIcon;
};

// CSV parser supporting quoted values and commas inside quoted fields.
const parseCSV = (text) => {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && next === "\n") {
        i++;
      }

      row.push(value);

      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);

  if (row.some((cell) => cell.trim() !== "")) {
    rows.push(row);
  }

  // Remove a UTF-8 BOM from the first column header if present.
  if (rows.length > 0 && rows[0].length > 0) {
    rows[0][0] = rows[0][0].replace(/^\uFEFF/, "");
  }

  return rows;
};

export default function ReferenceData() {
  const fileInputRef = useRef(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewContent, setPreviewContent] = useState(null);

  const [previewPage, setPreviewPage] = useState(0);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load saved files
  const loadFiles = async () => {
    setLoading(true);
    setError("");

    try {
      const files = await getFilesFromDB();
      setUploadedFiles(files);
    } catch (err) {
      setError("Unable to load saved reference files.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  // Select files
  const handleFileSelection = (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length) {
      setSelectedFiles((previous) => [...previous, ...files]);
      setError("");
      setSuccess("");
    }

    event.target.value = "";
  };

  // Remove selected file
  const removeSelectedFile = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Upload files
  const handleUpload = async () => {
    if (!selectedFiles.length) {
      setError("Please select at least one file before uploading.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      for (const file of selectedFiles) {
        const record = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          size: file.size,
          type: file.type || "Unknown",
          category: getFileType(file),
          uploadedAt: Date.now(),
          blob: file,
        };

        await saveFileToDB(record);
      }

      setSelectedFiles([]);
      setSuccess("Reference files uploaded and saved successfully.");

      await loadFiles();
    } catch (err) {
      setError(
        "Unable to save the files. Check available browser storage space."
      );
    } finally {
      setUploading(false);
    }
  };

  // Preview selected file
  const handlePreview = async (fileRecord) => {
    setPreviewFile(fileRecord);
    setPreviewContent(null);
    setPreviewPage(0);
    setError("");

    try {
      const file = fileRecord.blob;
      const type = fileRecord.category;

      if (type === "image" || type === "pdf") {
        const url = URL.createObjectURL(file);

        setPreviewContent({
          kind: type,
          url,
        });

        return;
      }

      if (type === "text") {
        const text = await file.text();

        if (fileRecord.name.toLowerCase().endsWith(".csv")) {
          const rows = parseCSV(text);

          setPreviewContent({
            kind: "csv",
            rows,
          });
        } else {
          setPreviewContent({
            kind: "text",
            text: text.slice(0, 50000),
          });
        }

        return;
      }

      if (type === "excel") {
        setPreviewContent({
          kind: "unsupported",
          message:
            "Excel preview will be enabled after adding the spreadsheet-reading library.",
        });

        return;
      }

      setPreviewContent({
        kind: "unsupported",
        message:
          "This format is saved successfully, but an appropriate preview processor is not configured yet.",
      });
    } catch (err) {
      setPreviewContent({
        kind: "unsupported",
        message: "Unable to preview this file.",
      });
    }
  };

  // Close preview
  const closePreview = () => {
    if (
      previewContent?.url &&
      (previewContent.kind === "image" ||
        previewContent.kind === "pdf")
    ) {
      URL.revokeObjectURL(previewContent.url);
    }

    setPreviewFile(null);
    setPreviewContent(null);
    setPreviewPage(0);
  };

  // Delete uploaded file
  const handleDelete = async (fileRecord) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${fileRecord.name}" from reference data?`
    );

    if (!confirmed) return;

    try {
      await deleteFileFromDB(fileRecord.id);

      if (previewFile?.id === fileRecord.id) {
        closePreview();
      }

      setSuccess("Reference file deleted successfully.");

      await loadFiles();
    } catch (err) {
      setError("Unable to delete the selected file.");
    }
  };

  // Download file
  const handleDownload = (fileRecord) => {
    const url = URL.createObjectURL(fileRecord.blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileRecord.name;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Total uploaded storage
  const totalSize = uploadedFiles.reduce(
    (total, file) => total + file.size,
    0
  );

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Reference Data
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Upload and manage baseline files used for future fault analysis.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Database size={17} />
          <span>Reference File Storage</span>
        </div>
      </div>

      {/* Status messages */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Upload section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

        <div className="flex items-center gap-2 mb-4">
          <UploadCloud size={20} className="text-blue-600" />

          <h2 className="font-semibold text-gray-900">
            Upload Reference Files
          </h2>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();

            const files = Array.from(event.dataTransfer.files || []);

            if (files.length) {
              setSelectedFiles((previous) => [...previous, ...files]);
              setError("");
              setSuccess("");
            }
          }}
          className="border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50/40 rounded-xl p-8 text-center cursor-pointer transition"
        >
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
            <UploadCloud size={28} className="text-blue-600" />
          </div>

          <p className="text-sm font-semibold text-gray-800">
            Click to select files or drag and drop here
          </p>

          <p className="text-xs text-gray-500 mt-2">
            Multiple files and different file formats are accepted.
          </p>

          <p className="text-xs text-gray-400 mt-1">
            CSV, Excel, PDF, images, text files and more
          </p>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileSelection}
          />
        </div>

        {/* Selected files */}
        {selectedFiles.length > 0 && (
          <div className="mt-5">

            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">
                Selected Files ({selectedFiles.length})
              </h3>

              <button
                onClick={() => setSelectedFiles([])}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-2">
              {selectedFiles.map((file, index) => {
                const Icon = getFileIcon(getFileType(file));

                return (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 border border-gray-100 rounded-lg p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        size={20}
                        className="text-blue-600 shrink-0"
                      />

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {file.name}
                        </p>

                        <p className="text-xs text-gray-500">
                          {formatSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeSelectedFile(index)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                      title="Remove file"
                    >
                      <X size={17} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60"
              >
                {uploading ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <UploadCloud size={17} />
                )}

                {uploading ? "Uploading..." : "Upload Reference Data"}
              </button>
            </div>

          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Total Reference Files
          </p>

          <p className="text-2xl font-bold text-gray-900 mt-2">
            {uploadedFiles.length}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Total Storage Used
          </p>

          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatSize(totalSize)}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Reference Status
          </p>

          <p className="text-lg font-semibold text-green-600 mt-2">
            {uploadedFiles.length > 0
              ? "Files Available"
              : "No Files Yet"}
          </p>
        </div>

      </div>

      {/* Uploaded files */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

        <div className="flex items-center justify-between p-5 border-b border-gray-100">

          <div>
            <h2 className="font-semibold text-gray-900">
              Uploaded Reference Files
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Files saved for future reference and analysis
            </p>
          </div>

          <button
            onClick={loadFiles}
            className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>

        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading reference files...
          </div>
        ) : uploadedFiles.length === 0 ? (
          <div className="p-10 text-center">

            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <File size={25} className="text-gray-400" />
            </div>

            <p className="text-sm font-medium text-gray-700">
              No reference files uploaded yet
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Select files above and click Upload to save your reference data.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">
                    File Name
                  </th>

                  <th className="text-left px-5 py-3 font-medium">
                    Format
                  </th>

                  <th className="text-left px-5 py-3 font-medium">
                    Size
                  </th>

                  <th className="text-left px-5 py-3 font-medium">
                    Uploaded
                  </th>

                  <th className="text-right px-5 py-3 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {uploadedFiles.map((fileRecord) => {
                  const Icon = getFileIcon(fileRecord.category);

                  return (
                    <tr
                      key={fileRecord.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3 min-w-0">

                          <Icon
                            size={20}
                            className="text-blue-600 shrink-0"
                          />

                          <span className="font-medium text-gray-800 truncate max-w-[220px]">
                            {fileRecord.name}
                          </span>

                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-500 uppercase text-xs">
                        {fileRecord.name.split(".").pop()}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {formatSize(fileRecord.size)}
                      </td>

                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                        {new Date(fileRecord.uploadedAt).toLocaleString()}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">

                          <button
                            onClick={() => handlePreview(fileRecord)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-blue-600 hover:bg-blue-50 text-xs font-medium"
                          >
                            <Eye size={15} />
                            Preview Data
                          </button>

                          <button
                            onClick={() => handleDownload(fileRecord)}
                            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                            title="Download"
                          >
                            <Download size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(fileRecord)}
                            className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CSV / File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-6">

          <div className="bg-white w-full max-w-[95vw] max-h-[92vh] rounded-xl shadow-xl flex flex-col overflow-hidden">

            {/* Modal header */}
            <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-200 shrink-0">

              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">
                  {previewFile.name}
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  File Preview · {formatSize(previewFile.size)}
                </p>
              </div>

              <button
                onClick={closePreview}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 shrink-0"
              >
                <X size={20} />
              </button>

            </div>

            {/* Modal body */}
            <div className="flex-1 min-h-0 overflow-auto p-4 bg-gray-50">

              {!previewContent ? (
                <p className="text-center text-gray-500 py-10">
                  Preparing preview...
                </p>

              ) : previewContent.kind === "image" ? (

                <div className="flex justify-center">
                  <img
                    src={previewContent.url}
                    alt={previewFile.name}
                    className="max-w-full max-h-[65vh] object-contain rounded-lg"
                  />
                </div>

              ) : previewContent.kind === "pdf" ? (

                <iframe
                  src={previewContent.url}
                  title={previewFile.name}
                  className="w-full h-[65vh] bg-white rounded-lg"
                />

              ) : previewContent.kind === "csv" ? (

                (() => {
                  const rows = previewContent.rows;
                  const headers = rows[0] || [];

                  // Total records excluding header
                  const totalRecords = Math.max(0, rows.length - 1);

                  const totalPages = Math.ceil(
                    totalRecords / PREVIEW_PAGE_SIZE
                  );

                  // Current page starting row
                  const startIndex =
                    1 + previewPage * PREVIEW_PAGE_SIZE;

                  // Records for current page
                  const currentRows = rows.slice(
                    startIndex,
                    startIndex + PREVIEW_PAGE_SIZE
                  );

                  const firstRecord =
                    totalRecords === 0 ? 0 : startIndex;

                  const lastRecord = Math.min(
                    startIndex + currentRows.length - 1,
                    totalRecords
                  );

                  return (
                    <div className="w-full min-w-0 bg-white rounded-lg border border-gray-200 overflow-hidden">

                      {/* CSV information */}
                      <div className="flex flex-wrap items-center justify-between gap-2 p-3 border-b border-gray-200">

                        <p className="text-xs text-gray-600">
                          Total Records:{" "}
                          <strong>
                            {totalRecords.toLocaleString()}
                          </strong>
                        </p>

                        <p className="text-xs text-gray-600">
                          Showing {firstRecord.toLocaleString()} -{" "}
                          {lastRecord.toLocaleString()} of{" "}
                          {totalRecords.toLocaleString()}
                        </p>

                      </div>

                      {/* Scrollable CSV table */}
                      <div className="w-full max-w-full overflow-x-auto overflow-y-auto max-h-[60vh]">

                        <table className="min-w-max w-full text-xs whitespace-nowrap">

                          {/* Table headers */}
                          <thead className="sticky top-0 z-10 bg-blue-50">

                            <tr>
                              {headers.map((header, index) => (
                                <th
                                  key={index}
                                  className="px-4 py-3 text-left font-semibold text-gray-800 border-b border-r border-gray-200"
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>

                          </thead>

                          {/* Table records */}
                          <tbody>

                            {currentRows.map((row, rowIndex) => (
                              <tr
                                key={startIndex + rowIndex}
                                className="border-b border-gray-100 hover:bg-blue-50/40"
                              >

                                {headers.map((_, cellIndex) => (
                                  <td
                                    key={cellIndex}
                                    className="px-4 py-2.5 border-r border-gray-100 text-gray-700"
                                  >
                                    {row[cellIndex] ?? ""}
                                  </td>
                                ))}

                              </tr>
                            ))}

                            {currentRows.length === 0 && (
                              <tr>
                                <td
                                  colSpan={Math.max(headers.length, 1)}
                                  className="p-8 text-center text-gray-500"
                                >
                                  No records available.
                                </td>
                              </tr>
                            )}

                          </tbody>

                        </table>

                      </div>

                      {/* Pagination controls */}
                      <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-t border-gray-200">

                        <p className="text-xs text-gray-500">
                          Page{" "}
                          {totalPages === 0 ? 0 : previewPage + 1}{" "}
                          of {totalPages.toLocaleString()}
                        </p>

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() =>
                              setPreviewPage((page) =>
                                Math.max(0, page - 1)
                              )
                            }
                            disabled={previewPage === 0}
                            className="px-3 py-2 text-xs rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>

                          <button
                            onClick={() =>
                              setPreviewPage((page) =>
                                Math.min(totalPages - 1, page + 1)
                              )
                            }
                            disabled={
                              totalPages === 0 ||
                              previewPage >= totalPages - 1
                            }
                            className="px-3 py-2 text-xs rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>

                        </div>

                      </div>

                      <p className="px-3 pb-3 text-xs text-gray-400">
                        Scroll horizontally to view all columns.
                      </p>

                    </div>
                  );
                })()

              ) : previewContent.kind === "text" ? (

                <pre className="bg-white border border-gray-200 rounded-lg p-4 text-xs text-gray-700 whitespace-pre-wrap break-words">
                  {previewContent.text}
                </pre>

              ) : (

                <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">

                  <FileText
                    size={35}
                    className="mx-auto text-gray-400 mb-3"
                  />

                  <p className="text-sm font-medium text-gray-800">
                    Preview not available yet
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    {previewContent.message}
                  </p>

                  <button
                    onClick={() => handleDownload(previewFile)}
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                  >
                    <Download size={16} />
                    Download File
                  </button>

                </div>
              )}

            </div>

            {/* Modal footer */}
            <div className="flex justify-end p-3 border-t border-gray-200 shrink-0">

              <button
                onClick={closePreview}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
              >
                Close Preview
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
