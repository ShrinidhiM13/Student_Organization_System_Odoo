"use client";

import React from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MOCK_BLOG_POSTS } from "@/lib/mocks/articles.mock";
import { useAuth } from "@/lib/context/AuthContext";
import {
  Calendar,
  Clock,
  ArrowLeft,
  Lock,
  Globe,
  Share2,
  CalendarCheck,
  Tag,
  ShieldCheck,
} from "lucide-react";

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { currentRole } = useAuth();

  const post = MOCK_BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold">Article Not Found</h2>
          <Link href="/blog" className="mt-4 text-[#0879E8] font-bold hover:underline">
            ← Back to Blog Directory
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isMembersOnly = post.visibility === "MEMBERS_ONLY";
  const isGuest = currentRole === "GUEST";
  const isRestricted = isMembersOnly && isGuest;

  return (
    <div className="min-h-screen bg-[#EAF4FF] text-[#102B4C] flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 max-w-4xl mx-auto px-4 sm:px-6 w-full">
        {/* Breadcrumb Back */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0879E8] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Articles</span>
        </Link>

        {/* Article Container */}
        <article className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          {/* Cover Hero */}
          <div className="h-72 sm:h-96 w-full relative">
            <img
              src={post.coverImage}
              alt={post.altText || post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-[#102B4C] text-[#D8F36A]">
                {post.category}
              </span>
              {isMembersOnly && (
                <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500 text-white flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Members Only</span>
                </span>
              )}
            </div>
          </div>

          <div className="p-8 sm:p-12 space-y-8">
            {/* Metadata Header */}
            <div className="space-y-4 border-b border-slate-100 pb-8">
              <h1 className="text-3xl sm:text-4xl font-black text-[#102B4C] leading-tight">
                {post.title}
              </h1>
              <p className="text-base text-slate-600 font-medium leading-relaxed">
                {post.summary}
              </p>

              {/* Author & Meta Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <img
                    src={post.author.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"}
                    alt={post.author.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{post.author.name}</p>
                    <p className="text-[11px] text-slate-500">{post.author.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-semibold text-slate-500 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readingTimeMinutes} min read
                  </span>
                </div>
              </div>

              {/* Linked Event Tag */}
              {post.linkedEventTitle && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 flex items-center justify-between">
                  <span className="font-semibold">
                    Related Event Archive: <strong>{post.linkedEventTitle}</strong>
                  </span>
                  <Link href="/events" className="font-bold underline text-[#0879E8]">
                    View Event →
                  </Link>
                </div>
              )}
            </div>

            {/* Content Body */}
            {isRestricted ? (
              <div className="py-12 px-6 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-amber-950">
                    Member-Only Editorial Publication
                  </h3>
                  <p className="text-xs text-amber-800 max-w-md mx-auto mt-1">
                    This article contains internal club treasury and operational guidelines reserved for active dues-paying Skyline members.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-block px-6 py-2.5 rounded-xl bg-[#102B4C] text-[#D8F36A] font-extrabold text-xs shadow-md"
                  >
                    Sign In with Active Membership
                  </Link>
                </div>
              </div>
            ) : (
              <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-4">
                {post.content.split("\n\n").map((para, i) => {
                  if (para.startsWith("## ")) {
                    return (
                      <h2 key={i} className="text-2xl font-black text-[#102B4C] pt-4">
                        {para.replace("## ", "")}
                      </h2>
                    );
                  }
                  if (para.startsWith("### ")) {
                    return (
                      <h3 key={i} className="text-lg font-bold text-[#102B4C] pt-2">
                        {para.replace("### ", "")}
                      </h3>
                    );
                  }
                  return <p key={i}>{para}</p>;
                })}
              </div>
            )}

            {/* Tags Strip */}
            <div className="pt-8 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" />
                Tags:
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
