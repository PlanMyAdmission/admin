"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { BlogEditor } from "../../BlogEditor";
import { blogService } from "@/services/blog.service";
import { useApi } from "@/lib/api";

export default function EditBlogPage() {
  const { apiFetch } = useApi();
  const router = useRouter();
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    blogService(apiFetch)
      .getById(id)
      .then((body) => setBlog(body?.data ?? null))
      .catch(() => {});
  }, [id, apiFetch]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      const body = await blogService(apiFetch).update(id, data);
      setBlog(body?.data ?? blog);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await blogService(apiFetch).remove(id);
      router.replace("/blogs");
    } finally {
      setDeleting(false);
    }
  };

  if (!blog) return null;

  return (
    <BlogEditor
      initial={blog}
      onSave={handleSave}
      onDelete={handleDelete}
      saving={saving}
      deleting={deleting}
    />
  );
}
