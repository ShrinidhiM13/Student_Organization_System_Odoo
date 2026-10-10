"use client";

import React, { useState } from "react";
import { BlogPost, ContentVisibility, ArticleStatus } from "@/types";
import { useAuth } from "@/lib/context/AuthContext";
import { 
  X, 
  BookOpen, 
  Save, 
  History, 
  Eye, 
  Lock, 
  Globe, 
  Sparkles,
  Calendar,
  Image as ImageIcon,
  Tag,
  Link as LinkIcon
} from "lucide-react";

interface BlogEditorModalProps {
  post?: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (post: Partial<BlogPost>) => void;
}

export const BlogEditorModal: React.FC<BlogEditorModalProps> = ({
  post,
  isOpen,
  onClose,
  onSave,
}) => {
  const { user } = useAuth();
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [summary, setSummary] = useState(post?.summary || "");
  const [content, setContent] = useState(post?.content || "");
  const [coverImage, setCoverImage] = useState(post?.coverImage || "");
  const [category, setCategory] = useState<BlogPost["category"]>(post?.category || "Stories");
  const [tags, setTags] = useState(post?.tags?.join(", ") || "Community, Events");
  const [visibility, setVisibility] = useState<ContentVisibility>(post?.visibility || "PUBLIC");
  const [status, setStatus] = useState<ArticleStatus>(post?.status || "DRAFT");
  const [linkedEventTitle, setLinkedEventTitle] = useState(post?.linkedEventTitle || "");
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(post?.seoDescription || "");
  const [changeNote, setChangeNote] = useState("");
  const [activeTab, setActiveTab] = useState<"EDIT" | "VERSIONS" | "SEO">("EDIT");

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!post) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "")
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const updatedVersions = post?.versions ? [...post.versions] : [];
    if (changeNote) {
      updatedVersions.unshift({
        versionNumber: updatedVersions.length + 1,
        title,
        content,
        savedAt: new Date().toISOString(),
        authorName: user?.name || "Marcus Thorne",
        changeNote,
      });
    }

    onSave({
      id: post?.id || `art-${Date.now()}`,
      title,
      slug: slug || "untitled-article",
      summary,
      content,
      coverImage: coverImage || "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80",
      category,
      tags: tagArray,
      visibility,
      status,
      linkedEventTitle,
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || summary,
      author: post?.author || {
        id: user?.id || "usr-me",
        name: user?.name || "Marcus Thorne",
        role: user?.roles?.[0] || "PRESIDENT",
      },
      readingTimeMinutes: Math.max(1, Math.ceil(content.split(" ").length / 200)),
      updatedAt: new Date().toISOString(),
      versions: updatedVersions,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102B4C]/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#102B4C] p-5 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-400/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                {post ? "Edit Article & Publication Lifecycle" : "Create New Article / Archive Post"}
              </h3>
              <p className="text-[11px] text-slate-300">
                Rich-text content, audience access restrictions, SEO metadata, and version preservation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="px-6 border-b border-slate-200 flex gap-4 bg-slate-50 text-xs font-bold">
          <button
            onClick={() => setActiveTab("EDIT")}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === "EDIT"
                ? "border-[#0879E8] text-[#0879E8]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Article Editor
          </button>
          <button
            onClick={() => setActiveTab("SEO")}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === "SEO"
                ? "border-[#0879E8] text-[#0879E8]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            SEO & Discovery
          </button>
          <button
            onClick={() => setActiveTab("VERSIONS")}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "VERSIONS"
                ? "border-[#0879E8] text-[#0879E8]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Version History ({post?.versions?.length || 0})</span>
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === "EDIT" && (
            <>
              {/* Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Article Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Planning the Annual Spring Gala: Capacity & Budget Lessons"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
              </div>

              {/* Status & Visibility Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Publication State
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="PUBLISHED">Published (Live)</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    {visibility === "PUBLIC" ? (
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    <span>Audience Access</span>
                  </label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  >
                    <option value="PUBLIC">Public (Everyone on Web)</option>
                    <option value="MEMBERS_ONLY">Members Only (Requires Dues)</option>
                    <option value="INTERNAL">Internal Officers Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  >
                    <option value="Stories">Stories</option>
                    <option value="Event Recap">Event Recap</option>
                    <option value="Finance & Budgets">Finance & Budgets</option>
                    <option value="Leadership">Leadership</option>
                    <option value="Announcements">Announcements</option>
                  </select>
                </div>
              </div>

              {/* Cover Image & Linked Event */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Cover Photo URL</span>
                  </label>
                  <input
                    type="url"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Link to Event Archive (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={linkedEventTitle}
                    onChange={(e) => setLinkedEventTitle(e.target.value)}
                    placeholder="e.g. Skyline Annual Spring Gala 2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Article Lead Summary
                </label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Concise 1-2 sentence hook explaining what this article covers..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>

              {/* Body Content */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Rich Text & Markdown Body
                </label>
                <textarea
                  rows={8}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write in Markdown or rich text. Use ## for headings, - for lists, etc."
                  className="w-full p-3.5 rounded-xl border border-slate-200 text-xs font-mono focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none leading-relaxed"
                />
              </div>

              {/* Revision note */}
              {post && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Version Change Log Note (Preserves audit history)
                  </label>
                  <input
                    type="text"
                    value={changeNote}
                    onChange={(e) => setChangeNote(e.target.value)}
                    placeholder="e.g. Updated catering figures after final invoice approval"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                  />
                </div>
              )}
            </>
          )}

          {activeTab === "SEO" && (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs">
                Search Engine Optimization & OpenGraph Preview for campus and public indexing.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meta Title Tag
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Behind the Curtain: Organizing the Skyline Spring Gala | Skyline"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Concise 150-character summary for Google and social previews..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0879E8]/20 focus:border-[#0879E8] outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === "VERSIONS" && (
            <div className="space-y-3 py-2">
              <div className="text-xs font-bold text-slate-700 mb-2">
                Published & Draft Audit Revisions
              </div>
              {post?.versions && post.versions.length > 0 ? (
                post.versions.map((v, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-slate-500 font-semibold">
                      <span>Version #{v.versionNumber} by {v.authorName}</span>
                      <span>{new Date(v.savedAt).toLocaleString()}</span>
                    </div>
                    <p className="font-bold text-slate-900">{v.title}</p>
                    {v.changeNote && (
                      <p className="text-[11px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md inline-block">
                        Note: {v.changeNote}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No previous revisions recorded yet.</p>
              )}
            </div>
          )}

          {/* Action Row */}
          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0879E8] hover:bg-[#025ec4] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save & Update Lifecycle</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
