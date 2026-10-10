"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BlogPost } from "@/types";
import { MOCK_BLOG_POSTS } from "@/lib/mocks/articles.mock";
import { BlogEditorModal } from "@/components/special-features/BlogEditorModal";
import { formatDate } from "@/lib/utils/formatters";
import { useAuth } from "@/lib/context/AuthContext";
import {
  BookOpen,
  Plus,
  Lock,
  Globe,
  Clock,
  Edit,
  Eye,
  History,
  CheckCircle2,
  Calendar,
  Sparkles,
  Trash2,
  AlertTriangle,
} from "lucide-react";

export default function EditorialStudioPage() {
  const { currentRole } = useAuth();

  const canManageArticles =
    currentRole === "ADMIN" ||
    currentRole === "PRESIDENT" ||
    currentRole === "SECRETARY" ||
    currentRole === "EVENT_MANAGER";
  const canDeleteArticles = currentRole === "ADMIN" || currentRole === "PRESIDENT";

  const [posts, setPosts] = useState<BlogPost[]>(MOCK_BLOG_POSTS);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);
  const [filter, setFilter] = useState<string>("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateNew = () => {
    setSelectedPost(null);
    setEditorOpen(true);
  };

  const handleEdit = (p: BlogPost) => {
    setSelectedPost(p);
    setEditorOpen(true);
  };

  const handleOpenDelete = (p: BlogPost) => {
    setDeletingPost(p);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingPost) return;
    setPosts((prev) => prev.filter((p) => p.id !== deletingPost.id));
    setDeleteDialogOpen(false);
    showToast(`Article "${deletingPost.title}" deleted.`);
  };

  const handleSave = (updated: Partial<BlogPost>) => {
    if (selectedPost) {
      setPosts((prev) =>
        prev.map((item) => (item.id === updated.id ? ({ ...item, ...updated } as BlogPost) : item))
      );
      showToast(`Article "${updated.title}" updated with new revision!`);
    } else {
      setPosts([updated as BlogPost, ...posts]);
      showToast(`Article "${updated.title}" created successfully!`);
    }
  };

  const filteredPosts = posts.filter((p) => {
    if (filter === "PUBLISHED") return p.status === "PUBLISHED";
    if (filter === "DRAFT") return p.status === "DRAFT";
    if (filter === "MEMBERS_ONLY") return p.visibility === "MEMBERS_ONLY";
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-purple-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-900">
              Special Feature 3
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Content & Historical Documentation
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#102B4C] mt-1">
            Editorial Studio & Archives
          </h1>
          <p className="text-xs text-slate-600">
            Publish stories, retrospective event archives, member-only guidelines, and version-tracked articles.
          </p>
        </div>

        {canManageArticles && (
          <button
            onClick={handleCreateNew}
            className="px-4 py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Article or Archive</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {(["ALL", "PUBLISHED", "DRAFT", "MEMBERS_ONLY"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filter === tab
                ? "bg-[#102B4C] text-[#D8F36A] shadow-sm"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab === "ALL" ? "All Content" : tab.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Articles Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-16 h-16 rounded-2xl object-cover flex-shrink-0 shadow-sm"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#102B4C] text-[#D8F36A]">
                      {post.category}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      post.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {post.status}
                    </span>
                    {post.visibility === "MEMBERS_ONLY" ? (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Members Only
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        Public
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 hover:text-[#0879E8]">
                    <button
                      onClick={() => (canManageArticles ? handleEdit(post) : null)}
                      className="text-left font-bold"
                    >
                      {post.title}
                    </button>
                  </h3>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 font-semibold">
                    <span>By {post.author.name}</span>
                    <span>•</span>
                    <span>{post.readingTimeMinutes} min read</span>
                    {post.versions && post.versions.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-purple-700">
                          <History className="w-3 h-3" />
                          v{post.versions.length + 1}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Link
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Public View</span>
                </Link>
                {canManageArticles && (
                  <button
                    onClick={() => handleEdit(post)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                {canDeleteArticles && (
                  <button
                    onClick={() => handleOpenDelete(post)}
                    title="Delete Article"
                    className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Modal */}
      <BlogEditorModal
        post={selectedPost}
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />

      {/* Delete Article Dialog */}
      {deleteDialogOpen && deletingPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Article?</h3>
            <p className="text-xs text-slate-600 mb-6">
              Are you sure you want to delete <strong>"{deletingPost.title}"</strong>? This will remove all revision history and archives.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all"
              >
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
