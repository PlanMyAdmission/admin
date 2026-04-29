"use client";

import { useState, useCallback } from "react";
import { useApi } from "@/lib/api";

export function useUpload() {
  const { apiFetch } = useApi();
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const upload = useCallback(
    async (file) => {
      setError(null);
      setProgress(0);
      setUploading(true);

      try {
        const ext = file.name.includes(".")
          ? file.name.slice(file.name.lastIndexOf("."))
          : "";
        const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
        const initiateRes = await apiFetch("/storage/file/initiate", {
          method: "POST",
          body: JSON.stringify({
            filename: uniqueName,
            size: file.size,
            mime_type: file.type,
          }),
        });
        const initiateBody = await initiateRes.json();
        if (!initiateRes.ok)
          throw new Error(initiateBody?.message ?? "Upload initiation failed");
        const { file_id } = initiateBody.data;

        const partsRes = await apiFetch(`/storage/file/${file_id}/parts`);
        const partsBody = await partsRes.json();
        if (!partsRes.ok)
          throw new Error(partsBody?.message ?? "Failed to get upload parts");
        const parts = partsBody.data;

        const uploadedParts = [];
        for (let i = 0; i < parts.length; i++) {
          const { partNumber, url } = parts[i];
          const partSize = Math.ceil(file.size / parts.length);
          const start = (partNumber - 1) * partSize;
          const end = Math.min(start + partSize, file.size);
          const chunk = file.slice(start, end);

          const s3Res = await fetch(url, {
            method: "PUT",
            body: chunk,
            headers: { "Content-Type": file.type },
          });
          if (!s3Res.ok) throw new Error(`Part ${partNumber} upload failed`);

          const etag = s3Res.headers.get("ETag");
          if (!etag) throw new Error(`Missing ETag for part ${partNumber}`);
          uploadedParts.push({ PartNumber: partNumber, ETag: etag });

          setProgress(Math.round(((i + 1) / parts.length) * 100));
        }

        const completeRes = await apiFetch(
          `/storage/file/${file_id}/complete`,
          {
            method: "POST",
            body: JSON.stringify({ parts: uploadedParts }),
          },
        );
        const completeBody = await completeRes.json();
        if (!completeRes.ok)
          throw new Error(completeBody?.message ?? "Upload completion failed");

        setProgress(100);
        return file_id;
      } catch (err) {
        setError(err.message ?? "Upload failed");
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [apiFetch],
  );

  return { upload, uploading, progress, error };
}
