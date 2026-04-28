"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { blogService } from "@/services/blog.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const WEBSITE = process.env.NEXT_PUBLIC_WEBSITE_URL ?? "";

export default function BlogsPage() {
  const { apiFetch } = useApi();
  const [blogs, setBlogs] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef(null);

  const load = useCallback(
    (offsetId, append = false) => {
      setLoading(true);
      const params = { limit: 25 };
      if (offsetId) params.offset_id = offsetId;
      blogService(apiFetch)
        .list(params)
        .then((body) => {
          const d = body?.data;
          if (!d) return;
          setBlogs((prev) => (append ? [...prev, ...d.blogs] : d.blogs));
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [apiFetch],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(null, false);
  }, [load]);

  const handleIntersect = useCallback(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loading) {
        load(nextOffsetId, true);
      }
    },
    [hasMore, loading, nextOffsetId, load],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div className={s.page}>
      <div className={s.listTopbar}>
        <Link href="/blogs/new" className={s.newBtn}>
          <Plus size={14} />
          New Blog
        </Link>
      </div>
      <div className={s.tableCard}>
        <div className={s.tableScroll}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Keywords</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading && blogs.length === 0 ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    {[110, 280, 160, 70].map((w, j) => (
                      <td key={j}>
                        <div className={s.skeleton} style={{ width: w }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className={s.empty}>
                    No blogs found
                  </td>
                </tr>
              ) : (
                blogs.map((b) => (
                  <tr
                    key={b.id}
                    className={s.clickableRow}
                    onClick={() =>
                      window.location.assign(`/blogs/${b.id}/edit`)
                    }
                  >
                    <td className={s.dateCell}>{fmtDateTime(b.createdAt)}</td>
                    <td className={s.titleCell}>
                      {b.title_as_url ? (
                        <a
                          href={`${WEBSITE}/blogs/${b.title_as_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={s.titleLink}
                          title={b.title}
                        >
                          {b.title}
                        </a>
                      ) : (
                        <span className={s.titleLink} title={b.title}>
                          {b.title}
                        </span>
                      )}
                    </td>
                    <td className={s.keywordsCell}>
                      {b.keywords?.length ? (
                        <div className={s.keywords}>
                          {b.keywords.slice(0, 3).map((k) => (
                            <span key={k} className={s.keyword}>
                              {k}
                            </span>
                          ))}
                          {b.keywords.length > 3 && (
                            <span className={s.keyword}>
                              +{b.keywords.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className={s.textMuted}>—</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`${s.badge} ${b.published ? s.published : s.draft}`}
                      >
                        {b.published ? "Published" : "Draft"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {loading && blogs.length > 0 && (
          <div className={s.loadingMore}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={s.skeletonRow}>
                {[110, 280, 160, 70].map((w, j) => (
                  <div key={j} className={s.skeleton} style={{ width: w }} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {hasMore && <div ref={sentinelRef} style={{ height: 1 }} />}
    </div>
  );
}
