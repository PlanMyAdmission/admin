"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ImageIcon } from "lucide-react";
import { useUpload } from "@/hooks/useUpload";
import s from "./editor.module.css";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export function BlogEditor({ initial, onSave, onDelete, saving, deleting }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [blog, setBlog] = useState(initial?.blog ?? "");
  const [metaTitle, setMetaTitle] = useState(initial?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initial?.meta_description ?? "",
  );
  const [keywords, setKeywords] = useState(
    (initial?.keywords ?? []).join(", "),
  );
  const [published, setPublished] = useState(initial?.published ?? false);
  const [bannerId, setBannerId] = useState(initial?.banner_id ?? null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const blogId = initial?.id ?? null;
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const fileRef = useRef(null);
  const { upload, uploading, progress, error: uploadError } = useUpload();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    const localUrl = URL.createObjectURL(file);
    try {
      const id = await upload(file);
      setBannerId(id);
      setBannerPreview(localUrl);
    } catch (err) {
      URL.revokeObjectURL(localUrl);
      setSaveError(err?.message ?? "Upload failed");
    }
  };

  const handleSave = async () => {
    setSaveError("");
    setSaveSuccess("");
    try {
      await onSave({
        title: title.trim(),
        blog: blog.trim(),
        meta_title: metaTitle.trim() || null,
        meta_description: metaDescription.trim() || null,
        keywords: keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        banner_id: bannerId,
        published,
      });
      setSaveSuccess("Saved.");
      setTimeout(() => setSaveSuccess(""), 3000);
    } catch (err) {
      setSaveError(err?.message ?? "Save failed.");
    }
  };

  const bannerSrc =
    bannerPreview ??
    (bannerId && blogId ? `${BASE}/blog/image/${blogId}` : null);

  return (
    <div className={s.page}>
      <div className={s.topbar}>
        <Link href="/blogs" className={s.backBtn}>
          <ArrowLeft size={14} />
          Blogs
        </Link>
        <div className={s.actions}>
          {onDelete && (
            <button
              className={s.deleteBtn}
              disabled={deleting || saving}
              onClick={() => setShowConfirm(true)}
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          )}
          <button
            className={s.saveBtn}
            disabled={saving || uploading}
            onClick={handleSave}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {saveError && <div className={s.errorMsg}>{saveError}</div>}
      {saveSuccess && <div className={s.successMsg}>{saveSuccess}</div>}

      <div className={s.card}>
        <div className={s.cardTitle}>Content</div>

        <div className={s.field}>
          <label className={s.label}>Title</label>
          <input
            className={s.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Blog title"
          />
        </div>

        <div className={s.field}>
          <label className={s.label}>Body</label>
          <textarea
            className={s.textarea}
            value={blog}
            onChange={(e) => setBlog(e.target.value)}
            placeholder="Write your blog content here…"
          />
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>SEO</div>
        <div className={s.row}>
          <div className={s.field}>
            <label className={s.label}>Meta Title</label>
            <input
              className={s.input}
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder="SEO title"
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Keywords</label>
            <input
              className={s.input}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="comma, separated, keywords"
            />
          </div>
        </div>
        <div className={s.field}>
          <label className={s.label}>Meta Description</label>
          <input
            className={s.input}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="SEO description"
          />
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>Banner Image</div>
        <div className={s.bannerWrap}>
          {bannerSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bannerSrc} alt="Banner" className={s.bannerPreview} />
          ) : (
            <div className={s.bannerPlaceholder}>
              <ImageIcon size={16} />
              No image
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <button
            className={s.uploadBtn}
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            <ImageIcon size={13} />
            {uploading ? `Uploading ${progress}%` : "Upload image"}
          </button>
          {uploading && (
            <div className={s.progressBar}>
              <div
                className={s.progressFill}
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          {uploadError && <div className={s.errorMsg}>{uploadError}</div>}
        </div>
      </div>

      <div className={s.card}>
        <div className={s.cardTitle}>Publishing</div>
        <div className={s.publishRow}>
          <label className={s.toggle}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            <span className={s.toggleSlider} />
          </label>
          <span
            className={s.toggleLabel}
            onClick={() => setPublished((v) => !v)}
          >
            {published ? <b>Published</b> : "Draft"}
          </span>
        </div>
      </div>

      {showConfirm && (
        <div
          className={s.confirmOverlay}
          role="presentation"
          onClick={() => setShowConfirm(false)}
        >
          <div
            className={s.confirmModal}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.confirmTitle}>Delete blog?</div>
            <div className={s.confirmText}>
              This will permanently delete the blog and remove it from search.
              This cannot be undone.
            </div>
            <div className={s.confirmActions}>
              <button
                className={s.cancelBtn}
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
              <button
                className={s.confirmDeleteBtn}
                onClick={() => {
                  setShowConfirm(false);
                  onDelete();
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
