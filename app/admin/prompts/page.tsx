"use client";

import { useEffect, useState, useRef } from "react";
import { FileText, Search, Trash2, ShieldAlert, CheckCircle, ExternalLink, Upload, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Prompt {
  id: string;
  title: string;
  authorName: string;
  category: string;
  isOfficial: boolean;
  isPublic: boolean;
  likes: number;
  copyCount: number;
}

interface Category {
  id: string;
  value: string;
  label: string;
}

export default function AdminPromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);

  // Official Prompt Upload State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [uploadContent, setUploadContent] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit Prompt State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editPromptId, setEditPromptId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("general");
  const [editContent, setEditContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isFetchingEditData, setIsFetchingEditData] = useState(false);

  const fetchPrompts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/prompts?page=${page}&search=${search}&tab=${tab}`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts);
        setTotal(data.total);
      }
    } catch (err) {
      console.error("Failed to fetch prompts:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, [page, search, tab]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete the prompt "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/prompts/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPrompts();
      } else {
        const data = await res.json();
        alert(`Failed to delete prompt: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while deleting the prompt.");
    }
  };

  const toggleOfficial = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/prompts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOfficial: !currentStatus }),
      });
      if (res.ok) {
        fetchPrompts();
      } else {
        const data = await res.json();
        alert(`Failed to update prompt: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating the prompt.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setUploadContent(content);
      if (!uploadTitle) {
        setUploadTitle(file.name.replace(/\.md$/, ""));
      }
    };
    reader.readAsText(file);
  };

  const handleCreateOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle || !uploadContent) {
      alert("Title and content are required.");
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch("/api/admin/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadTitle,
          description: uploadDesc,
          category: uploadCategory,
          content: uploadContent,
        }),
      });

      if (res.ok) {
        setIsUploadModalOpen(false);
        setUploadTitle("");
        setUploadDesc("");
        setUploadContent("");
        fetchPrompts();
      } else {
        const data = await res.json();
        alert(`Failed to create official prompt: ${data.error}`);
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while creating the official prompt.");
    } finally {
      setIsUploading(false);
    }
  };

  const openEditModal = async (id: string) => {
    setIsEditModalOpen(true);
    setEditPromptId(id);
    setIsFetchingEditData(true);

    try {
      const res = await fetch(`/api/prompts/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEditTitle(data.title);
        setEditDesc(data.description);
        setEditCategory(data.category);
        setEditContent(data.content);
      } else {
        alert("Failed to load prompt details.");
        setIsEditModalOpen(false);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred loading prompt data.");
      setIsEditModalOpen(false);
    } finally {
      setIsFetchingEditData(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle || !editContent || !editPromptId) {
      alert("Title and content are required.");
      return;
    }

    setIsEditing(true);
    try {
      const res = await fetch(`/api/admin/prompts/${editPromptId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          description: editDesc,
          category: editCategory,
          content: editContent,
        }),
      });

      if (res.ok) {
        setIsEditModalOpen(false);
        fetchPrompts();
      } else {
        const data = await res.json();
        alert(`Failed to update prompt: ${data.error}`);
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while updating the prompt.");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prompt Management</h1>
          <p className="text-muted-foreground mt-2">
            Curate official prompts and moderate community content.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogTrigger asChild>
              <Button variant="default">
                <Upload className="h-4 w-4 mr-2" />
                Upload Official
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[90vw] md:max-w-[1000px] lg:max-w-[1200px] h-[90vh] flex flex-col p-6">
              <DialogHeader>
                <DialogTitle>Upload Official Prompt</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateOfficial} className="flex-1 flex flex-col overflow-hidden pt-4">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
                  {/* Left Column */}
                  <div className="md:col-span-1 space-y-4 overflow-y-auto pr-2 pb-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Upload .md File</label>
                      <Input 
                        type="file" 
                        accept=".md,.txt" 
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                      />
                      <p className="text-xs text-muted-foreground">Or paste the content directly.</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Title *</label>
                      <Input 
                        value={uploadTitle} 
                        onChange={e => setUploadTitle(e.target.value)} 
                        required 
                        placeholder="E.g. Senior React Developer"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Description</label>
                      <Input 
                        value={uploadDesc} 
                        onChange={e => setUploadDesc(e.target.value)} 
                        placeholder="Brief summary of what this agent does..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Category</label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {categories.map(c => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="md:col-span-2 flex flex-col h-full space-y-2 overflow-hidden">
                    <label className="text-sm font-medium">System Prompt Content *</label>
                    <textarea 
                      value={uploadContent}
                      onChange={e => setUploadContent(e.target.value)}
                      className="flex-1 resize-none font-mono text-sm h-full w-full rounded-md border border-input bg-transparent px-3 py-2 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-y-auto"
                      required
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 pt-4 mt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsUploadModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isUploading || !uploadContent}>
                    {isUploading ? "Saving..." : "Publish Official Prompt"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Button variant="outline" asChild>
            <Link href="/chat">
              + Chat Studio
            </Link>
          </Button>
        </div>
      </div>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[90vw] md:max-w-[1000px] lg:max-w-[1200px] h-[90vh] flex flex-col p-6">
          <DialogHeader>
            <DialogTitle>Edit Prompt</DialogTitle>
          </DialogHeader>
          {isFetchingEditData ? (
            <div className="py-12 flex justify-center flex-1 items-center text-muted-foreground">Loading prompt details...</div>
          ) : (
            <form onSubmit={handleEditSubmit} className="flex-1 flex flex-col overflow-hidden pt-4">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
                {/* Left Column */}
                <div className="md:col-span-1 space-y-4 overflow-y-auto pr-2 pb-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Title *</label>
                    <Input 
                      value={editTitle} 
                      onChange={e => setEditTitle(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <Input 
                      value={editDesc} 
                      onChange={e => setEditDesc(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {categories.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Right Column */}
                <div className="md:col-span-2 flex flex-col h-full space-y-2 overflow-hidden">
                  <label className="text-sm font-medium">System Prompt Content *</label>
                  <textarea 
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    className="flex-1 resize-none font-mono text-sm h-full w-full rounded-md border border-input bg-transparent px-3 py-2 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-y-auto"
                    required
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-2 pt-4 mt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isEditing || !editContent}>
                  {isEditing ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search prompts..."
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        
        <select
          value={tab}
          onChange={(e) => {
            setTab(e.target.value);
            setPage(1);
          }}
          className="flex h-9 w-[180px] items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="all">All Prompts</option>
          <option value="official">Official Only</option>
          <option value="community">Community Public</option>
          <option value="private">Private Drafts</option>
        </select>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle>System Prompts</CardTitle>
          <CardDescription>
            Total: {total} items
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-6 py-3 font-medium">Title & Category</th>
                  <th className="px-6 py-3 font-medium">Author</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Metrics</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                      Loading prompts...
                    </td>
                  </tr>
                ) : prompts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                      No prompts found.
                    </td>
                  </tr>
                ) : (
                  prompts.map((prompt) => (
                    <tr key={prompt.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-foreground line-clamp-1">
                            {prompt.title}
                          </span>
                          <span className="text-xs text-muted-foreground capitalize">
                            {categories.find(c => c.value === prompt.category)?.label || prompt.category.replace("-", " ")}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm">
                          {prompt.isOfficial ? "SYMDOC" : prompt.authorName || "Anonymous"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {prompt.isOfficial && (
                            <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">Official</Badge>
                          )}
                          {!prompt.isOfficial && prompt.isPublic && (
                            <Badge variant="secondary">Public</Badge>
                          )}
                          {!prompt.isOfficial && !prompt.isPublic && (
                            <Badge variant="outline">Private Draft</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        <div className="text-xs">
                          {prompt.likes} Likes<br/>
                          {prompt.copyCount} Copies
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            title="View in Chat"
                          >
                            <Link href={`/chat?promptId=${prompt.id}`}>
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditModal(prompt.id)}
                            title="Edit Prompt"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleOfficial(prompt.id, prompt.isOfficial)}
                            title={prompt.isOfficial ? "Remove Official Status" : "Make Official"}
                          >
                            {prompt.isOfficial ? (
                              <ShieldAlert className="h-4 w-4 text-yellow-600" />
                            ) : (
                              <CheckCircle className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-100/50"
                            onClick={() => handleDelete(prompt.id, prompt.title)}
                            title="Delete Prompt"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={prompts.length < 20}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}