import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Edit, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProjectItem } from "@/pages/Projects";
import ConfirmDialog from "./ConfirmDialog";

const emptyProjectForm: Partial<ProjectItem> = {
  title: "",
  description: "",
  role: "",
  outcomes: [],
  tech: [],
  link: "",
  type: "web",
  featured: false,
  order: 0,
};

const ProjectsTab = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [projectForm, setProjectForm] = useState<Partial<ProjectItem>>(emptyProjectForm);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [techInput, setTechInput] = useState("");
  const [outcomeInput, setOutcomeInput] = useState("");
  const [projectToDelete, setProjectToDelete] = useState<ProjectItem | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);

  const { data: projects, isLoading } = useQuery<ProjectItem[]>({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("order", { ascending: true });
      if (error) throw error;
      return data as ProjectItem[];
    },
  });

  const resetProjectForm = () => {
    setProjectForm(emptyProjectForm);
    setTechInput("");
    setOutcomeInput("");
    setEditingProjectId(null);
    setShowProjectForm(false);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: projectForm.title,
        description: projectForm.description,
        role: projectForm.role,
        outcomes: projectForm.outcomes,
        tech: projectForm.tech,
        link: projectForm.link || null,
        type: projectForm.type,
        featured: projectForm.featured,
        order: Number(projectForm.order),
      };

      if (editingProjectId) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingProjectId);
        if (error) throw error;
        toast({ title: "Project updated successfully!" });
      } else {
        const { error } = await supabase.from("projects").insert([payload]);
        if (error) throw error;
        toast({ title: "Project created successfully!" });
      }

      resetProjectForm();
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Failed to save project",
        description: errorMsg,
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async (id: string) => {
    setDeletingProject(true);
    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Project deleted." });
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Failed to delete project",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setDeletingProject(false);
    }
  };

  const addTechTags = () => {
    if (!techInput.trim()) return;
    const items = techInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    setProjectForm({ ...projectForm, tech: [...(projectForm.tech || []), ...items] });
    setTechInput("");
  };

  const addOutcome = () => {
    if (!outcomeInput.trim()) return;
    setProjectForm({
      ...projectForm,
      outcomes: [...(projectForm.outcomes || []), outcomeInput.trim()],
    });
    setOutcomeInput("");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-muted-foreground" /> Projects Portfolio
        </h2>
        {!showProjectForm && (
          <Button
            size="sm"
            onClick={() => {
              resetProjectForm();
              setShowProjectForm(true);
            }}
            className="flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> Add Project
          </Button>
        )}
      </div>

      {showProjectForm && (
        <form
          onSubmit={handleSaveProject}
          className="p-6 bg-secondary/20 border border-border rounded-lg space-y-4 relative"
        >
          <button
            type="button"
            onClick={resetProjectForm}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Close project form"
          >
            <X className="h-5 w-5" />
          </button>
          <h3 className="font-bold text-sm">
            {editingProjectId ? "Edit Project" : "New Project Details"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                Title
              </label>
              <Input
                placeholder="Project Name"
                value={projectForm.title || ""}
                onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                Role
              </label>
              <Input
                placeholder="Developer, Founder, etc."
                value={projectForm.role || ""}
                onChange={(e) => setProjectForm({ ...projectForm, role: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              Description
            </label>
            <Textarea
              placeholder="Brief overview..."
              value={projectForm.description || ""}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                Type
              </label>
              <select
                value={projectForm.type || "web"}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setProjectForm({ ...projectForm, type: e.target.value as "web" | "mobile" })
                }
                className="bg-background text-foreground w-full border border-border rounded-md px-3 py-2 text-sm outline-none"
              >
                <option value="web">Web</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                Order Position
              </label>
              <Input
                type="number"
                value={projectForm.order ?? 0}
                onChange={(e) => setProjectForm({ ...projectForm, order: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                URL Link
              </label>
              <Input
                placeholder="https://example.com"
                value={projectForm.link || ""}
                onChange={(e) => setProjectForm({ ...projectForm, link: e.target.value })}
              />
            </div>
          </div>

          {/* Add Tech Tags */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              Tech Stack (comma separated or enter to add)
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="React.js, Supabase, Tailwind"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTechTags();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addTechTags}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {projectForm.tech?.map((tag) => (
                <Badge key={tag} variant="secondary" className="flex items-center gap-1 text-xs">
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setProjectForm({
                        ...projectForm,
                        tech: projectForm.tech?.filter((t) => t !== tag),
                      })
                    }
                    className="hover:text-destructive text-[10px]"
                    aria-label={`Remove ${tag}`}
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Add Outcomes */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              Project Outcomes (bullet points)
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Delivered 40% performance gain..."
                value={outcomeInput}
                onChange={(e) => setOutcomeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addOutcome();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addOutcome}>
                Add
              </Button>
            </div>
            <ul className="list-disc list-inside space-y-1 mt-2 text-xs text-muted-foreground">
              {projectForm.outcomes?.map((outcome, idx) => (
                <li
                  key={idx}
                  className="flex justify-between items-center gap-2 p-1.5 bg-background/50 rounded border border-border"
                >
                  <span>{outcome}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setProjectForm({
                        ...projectForm,
                        outcomes: projectForm.outcomes?.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-destructive hover:text-destructive/80 font-bold"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 py-2">
            <input
              type="checkbox"
              id="featured"
              checked={projectForm.featured ?? false}
              onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
              className="rounded border-border bg-background h-4 w-4"
            />
            <label
              htmlFor="featured"
              className="text-xs font-semibold text-muted-foreground cursor-pointer"
            >
              Featured Project (Appears on Home preview)
            </label>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={resetProjectForm}>
              Cancel
            </Button>
            <Button type="submit">
              {editingProjectId ? "Update Project" : "Create Project"}
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden bg-secondary/10 overflow-x-auto scrollbar-none">
          <table className="w-full min-w-[500px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-secondary/40 border-b border-border text-muted-foreground text-xs font-semibold">
                <th className="p-3">Pos</th>
                <th className="p-3">Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Featured</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {projects?.map((proj) => (
                <tr key={proj.id ?? proj.title} className="hover:bg-secondary/10 transition-colors">
                  <td className="p-3 font-mono text-xs">{proj.order}</td>
                  <td className="p-3 font-semibold">{proj.title}</td>
                  <td className="p-3 capitalize">{proj.type}</td>
                  <td className="p-3">{proj.featured ? "⭐️ Yes" : "No"}</td>
                  <td className="p-3 text-right flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Edit ${proj.title}`}
                      onClick={() => {
                        setProjectForm(proj);
                        setEditingProjectId(proj.id!);
                        setShowProjectForm(true);
                      }}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Delete ${proj.title}`}
                      onClick={() => setProjectToDelete(proj)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!projectToDelete}
        onOpenChange={(open) => {
          if (!open) setProjectToDelete(null);
        }}
        title="Delete project?"
        description={
          projectToDelete
            ? `This will permanently delete "${projectToDelete.title}" from your portfolio.`
            : "This action cannot be undone."
        }
        isConfirming={deletingProject}
        onConfirm={async () => {
          if (projectToDelete?.id) {
            await handleDeleteProject(projectToDelete.id);
          }
        }}
      />
    </div>
  );
};

export default ProjectsTab;
