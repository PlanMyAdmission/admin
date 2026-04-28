"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BlogEditor } from "../BlogEditor";
import { blogService } from "@/services/blog.service";
import { useApi } from "@/lib/api";

export default function NewBlogPage() {
  const { apiFetch } = useApi();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      const body = await blogService(apiFetch).create(data);
      const id = body?.data?.id;
      if (id) router.replace(`/blogs/${id}/edit`);
    } finally {
      setSaving(false);
    }
  };

  return <BlogEditor onSave={handleSave} saving={saving} />;
}
