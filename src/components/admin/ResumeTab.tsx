import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Award,
  Briefcase,
  Edit,
  FileUp,
  GraduationCap,
  Loader2,
  PlusCircle,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConfirmDialog from "./ConfirmDialog";

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  duration: string;
  order: number;
}

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  duration: string;
  highlights: string[];
  order: number;
}

interface CertificationItem {
  id: string;
  name: string;
  order: number;
}

type DeleteTarget =
  | { type: "education"; item: EducationItem }
  | { type: "experience"; item: ExperienceItem }
  | { type: "certification"; item: CertificationItem };

const ResumeTab = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: education } = useQuery<EducationItem[]>({
    queryKey: ["admin-education"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("order", { ascending: true });
      if (error) throw error;
      return data as EducationItem[];
    },
  });

  const { data: experience } = useQuery<ExperienceItem[]>({
    queryKey: ["admin-experience"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("experience")
        .select("*")
        .order("order", { ascending: true });
      if (error) throw error;
      return data as ExperienceItem[];
    },
  });

  const { data: certifications } = useQuery<CertificationItem[]>({
    queryKey: ["admin-certifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .order("order", { ascending: true });
      if (error) throw error;
      return data as CertificationItem[];
    },
  });

  // Education state
  const [eduForm, setEduForm] = useState({ degree: "", institution: "", duration: "", order: 0 });
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [showEduForm, setShowEduForm] = useState(false);

  const resetEduForm = () => {
    setEduForm({ degree: "", institution: "", duration: "", order: 0 });
    setEditingEduId(null);
    setShowEduForm(false);
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEduId) {
        const { error } = await supabase.from("education").update(eduForm).eq("id", editingEduId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("education").insert([eduForm]);
        if (error) throw error;
      }
      resetEduForm();
      queryClient.invalidateQueries({ queryKey: ["admin-education"] });
      queryClient.invalidateQueries({ queryKey: ["education"] });
      toast({ title: "Education entry saved." });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({ title: "Error saving education", description: errorMsg, variant: "destructive" });
    }
  };

  // Experience state
  const [expForm, setExpForm] = useState({
    role: "",
    company: "",
    duration: "",
    highlights: [] as string[],
    order: 0,
  });
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [showExpForm, setShowExpForm] = useState(false);
  const [highlightInput, setHighlightInput] = useState("");

  const resetExpForm = () => {
    setExpForm({ role: "", company: "", duration: "", highlights: [], order: 0 });
    setEditingExpId(null);
    setShowExpForm(false);
    setHighlightInput("");
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpId) {
        const { error } = await supabase.from("experience").update(expForm).eq("id", editingExpId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("experience").insert([expForm]);
        if (error) throw error;
      }
      resetExpForm();
      queryClient.invalidateQueries({ queryKey: ["admin-experience"] });
      queryClient.invalidateQueries({ queryKey: ["experience"] });
      toast({ title: "Experience entry saved." });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({ title: "Error saving experience", description: errorMsg, variant: "destructive" });
    }
  };

  const addHighlight = () => {
    if (!highlightInput.trim()) return;
    setExpForm({ ...expForm, highlights: [...expForm.highlights, highlightInput.trim()] });
    setHighlightInput("");
  };

  // Certifications state
  const [certForm, setCertForm] = useState({ name: "", order: 0 });
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [showCertForm, setShowCertForm] = useState(false);

  const resetCertForm = () => {
    setCertForm({ name: "", order: 0 });
    setEditingCertId(null);
    setShowCertForm(false);
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCertId) {
        const { error } = await supabase
          .from("certifications")
          .update(certForm)
          .eq("id", editingCertId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("certifications").insert([certForm]);
        if (error) throw error;
      }
      resetCertForm();
      queryClient.invalidateQueries({ queryKey: ["admin-certifications"] });
      queryClient.invalidateQueries({ queryKey: ["certifications"] });
      toast({ title: "Certification entry saved." });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      toast({
        title: "Error saving certification",
        description: errorMsg,
        variant: "destructive",
      });
    }
  };

  // Unified delete confirmation handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "education") {
        const { error } = await supabase.from("education").delete().eq("id", deleteTarget.item.id);
        if (error) throw error;
        toast({ title: "Education entry deleted." });
        queryClient.invalidateQueries({ queryKey: ["admin-education"] });
        queryClient.invalidateQueries({ queryKey: ["education"] });
      } else if (deleteTarget.type === "experience") {
        const { error } = await supabase
          .from("experience")
          .delete()
          .eq("id", deleteTarget.item.id);
        if (error) throw error;
        toast({ title: "Experience entry deleted." });
        queryClient.invalidateQueries({ queryKey: ["admin-experience"] });
        queryClient.invalidateQueries({ queryKey: ["experience"] });
      } else {
        const { error } = await supabase
          .from("certifications")
          .delete()
          .eq("id", deleteTarget.item.id);
        if (error) throw error;
        toast({ title: "Certification deleted." });
        queryClient.invalidateQueries({ queryKey: ["admin-certifications"] });
        queryClient.invalidateQueries({ queryKey: ["certifications"] });
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      const label =
        deleteTarget.type === "education"
          ? "education entry"
          : deleteTarget.type === "experience"
            ? "experience entry"
            : "certification";
      toast({
        title: `Failed to delete ${label}`,
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Resume PDF Direct File Uploader
  const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [activePdfUrl, setActivePdfUrl] = useState<string | null>(null);

  useQuery({
    queryKey: ["admin-resume-pdf-url"],
    queryFn: async () => {
      try {
        const { data } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", "resume_pdf_url")
          .maybeSingle();
        const val = data?.value || null;
        setActivePdfUrl(val);
        return val;
      } catch {
        setActivePdfUrl(null);
        return null;
      }
    },
  });

  const handleUploadPdf = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!selectedPdfFile) {
      toast({ title: "Please select a PDF file to upload", variant: "destructive" });
      return;
    }

    setUploadingPdf(true);
    try {
      // 1. Upload the new resume PDF file first so a failed upload never wipes the live resume
      const fileName = "Karan_Gholap_Resume.pdf";
      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(fileName, selectedPdfFile, { upsert: true, contentType: "application/pdf" });

      if (uploadError) {
        throw new Error(
          `Storage upload failed: ${uploadError.message}. Make sure 'resumes' storage bucket is created in Supabase.`,
        );
      }

      // 2. Obtain public URL with cache-busting timestamp and persist setting
      const { data: publicUrlData } = supabase.storage.from("resumes").getPublicUrl(fileName);
      const finalUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

      const { error } = await supabase.from("site_settings").upsert({
        key: "resume_pdf_url",
        value: finalUrl,
      });
      if (error) throw error;

      // 3. Best-effort cleanup of any stale resume files after the new one is safely live
      try {
        const { data: existingFiles } = await supabase.storage.from("resumes").list();
        const staleFiles =
          existingFiles?.filter((f) => f.name !== fileName).map((f) => f.name) ?? [];
        if (staleFiles.length > 0) {
          await supabase.storage.from("resumes").remove(staleFiles);
        }
      } catch {
        // Non-fatal: the new resume is already uploaded and active
      }

      setActivePdfUrl(finalUrl);
      setSelectedPdfFile(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["admin-resume-pdf-url"] });
      queryClient.invalidateQueries({ queryKey: ["resume-pdf-url"] });
      toast({ title: "Resume PDF updated successfully!" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast({ title: "Upload Failed", description: msg, variant: "destructive" });
    } finally {
      setUploadingPdf(false);
    }
  };

  const getDeleteMeta = () => {
    if (!deleteTarget) return { title: "Delete item?", description: "This action cannot be undone." };
    if (deleteTarget.type === "education") {
      return {
        title: "Delete education entry?",
        description: `This will permanently delete "${deleteTarget.item.degree}" at ${deleteTarget.item.institution}.`,
      };
    }
    if (deleteTarget.type === "experience") {
      return {
        title: "Delete experience entry?",
        description: `This will permanently delete "${deleteTarget.item.role}" at ${deleteTarget.item.company}.`,
      };
    }
    return {
      title: "Delete certification?",
      description: `This will permanently delete "${deleteTarget.item.name}".`,
    };
  };

  const deleteMeta = getDeleteMeta();

  return (
    <div className="space-y-6">
      {/* PDF Resume Upload */}
      <form
        onSubmit={handleUploadPdf}
        className="p-4 sm:p-5 bg-secondary/30 border border-border rounded-lg space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div>
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <FileUp className="h-4 w-4 text-primary shrink-0" /> Upload Resume PDF
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select a new PDF file from your computer to update your downloadable resume.
            </p>
          </div>
          <Button
            type="submit"
            size="sm"
            disabled={uploadingPdf || !selectedPdfFile}
            className="flex items-center justify-center gap-2 w-full sm:w-auto shrink-0"
          >
            {uploadingPdf ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload PDF Document
              </>
            )}
          </Button>
        </div>

        <div className="pt-1">
          <label className="text-xs font-semibold text-muted-foreground mb-1 block">
            Choose PDF Document (.pdf)
          </label>
          <Input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setSelectedPdfFile(e.target.files?.[0] || null)}
            className="bg-background cursor-pointer text-xs"
          />
          {selectedPdfFile && (
            <p className="text-[11px] text-primary font-medium mt-1 truncate">
              Selected file: {selectedPdfFile.name}
            </p>
          )}
        </div>

        {activePdfUrl && (
          <div className="text-[11px] text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-1 pt-2 border-t border-border/50 break-all">
            <span className="shrink-0 font-medium">Active Published Resume:</span>
            <a
              href={activePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-mono truncate max-w-full"
            >
              {activePdfUrl}
            </a>
          </div>
        )}
      </form>

      <Tabs defaultValue="edu" className="space-y-4">
        <div className="overflow-x-auto scrollbar-none pb-1">
          <TabsList className="bg-secondary/20 justify-start border border-border/80 w-max sm:w-auto">
            <TabsTrigger value="edu" className="flex items-center gap-1 text-xs shrink-0">
              <GraduationCap className="h-3.5 w-3.5" /> Education
            </TabsTrigger>
            <TabsTrigger value="exp" className="flex items-center gap-1 text-xs shrink-0">
              <Briefcase className="h-3.5 w-3.5" /> Experience
            </TabsTrigger>
            <TabsTrigger value="certs" className="flex items-center gap-1 text-xs shrink-0">
              <Award className="h-3.5 w-3.5" /> Certifications
            </TabsTrigger>
          </TabsList>
        </div>

        {/* SUB-TAB: EDUCATION */}
        <TabsContent value="edu" className="space-y-4 outline-none">
          <div className="flex justify-between items-center gap-2">
            <h3 className="font-semibold text-sm">Manage Education History</h3>
            {!showEduForm && (
              <Button
                size="sm"
                className="h-8 text-xs flex items-center gap-1 shrink-0"
                onClick={() => {
                  resetEduForm();
                  setShowEduForm(true);
                }}
              >
                <PlusCircle className="h-3.5 w-3.5" /> Add Entry
              </Button>
            )}
          </div>

          {showEduForm && (
            <form
              onSubmit={handleSaveEdu}
              className="p-4 bg-secondary/20 border border-border rounded-lg space-y-3 relative"
            >
              <button
                type="button"
                onClick={resetEduForm}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
                aria-label="Close education form"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Degree
                  </label>
                  <Input
                    value={eduForm.degree}
                    onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Institution
                  </label>
                  <Input
                    value={eduForm.institution}
                    onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Duration (years)
                  </label>
                  <Input
                    placeholder="2022 - 2025"
                    value={eduForm.duration}
                    onChange={(e) => setEduForm({ ...eduForm, duration: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Order Index
                  </label>
                  <Input
                    type="number"
                    value={eduForm.order}
                    onChange={(e) => setEduForm({ ...eduForm, order: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <Button type="button" variant="outline" size="sm" onClick={resetEduForm}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  {editingEduId ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {education?.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-secondary/40 border border-border rounded-lg flex justify-between items-center gap-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{item.degree}</p>
                  <p className="text-xs text-muted-foreground break-words">
                    {item.institution} ({item.duration})
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Edit ${item.degree}`}
                    onClick={() => {
                      setEduForm(item);
                      setEditingEduId(item.id);
                      setShowEduForm(true);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Delete ${item.degree}`}
                    onClick={() => setDeleteTarget({ type: "education", item })}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* SUB-TAB: EXPERIENCE */}
        <TabsContent value="exp" className="space-y-4 outline-none">
          <div className="flex justify-between items-center gap-2">
            <h3 className="font-semibold text-sm">Manage Experience</h3>
            {!showExpForm && (
              <Button
                size="sm"
                className="h-8 text-xs flex items-center gap-1 shrink-0"
                onClick={() => {
                  resetExpForm();
                  setShowExpForm(true);
                }}
              >
                <PlusCircle className="h-3.5 w-3.5" /> Add Job
              </Button>
            )}
          </div>

          {showExpForm && (
            <form
              onSubmit={handleSaveExp}
              className="p-4 bg-secondary/20 border border-border rounded-lg space-y-3 relative"
            >
              <button
                type="button"
                onClick={resetExpForm}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
                aria-label="Close experience form"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Role / Job Title
                  </label>
                  <Input
                    value={expForm.role}
                    onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Company Details
                  </label>
                  <Input
                    placeholder="Company · Full-Time"
                    value={expForm.company}
                    onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Duration
                  </label>
                  <Input
                    placeholder="Dec 2025 - Present"
                    value={expForm.duration}
                    onChange={(e) => setExpForm({ ...expForm, duration: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Order Position
                  </label>
                  <Input
                    type="number"
                    value={expForm.order}
                    onChange={(e) => setExpForm({ ...expForm, order: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>

              {/* Highlights */}
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                  Highlights (Bullet Points)
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Worked on backend integration..."
                    value={highlightInput}
                    onChange={(e) => setHighlightInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="shrink-0"
                    onClick={addHighlight}
                  >
                    Add
                  </Button>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {expForm.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-start gap-2 bg-background p-2 rounded border border-border"
                    >
                      <span className="break-words min-w-0 flex-1">{h}</span>
                      <button
                        type="button"
                        className="text-destructive font-bold shrink-0 text-xs"
                        onClick={() =>
                          setExpForm({
                            ...expForm,
                            highlights: expForm.highlights.filter((_, idx) => idx !== i),
                          })
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2 justify-end pt-1">
                <Button type="button" variant="outline" size="sm" onClick={resetExpForm}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  {editingExpId ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {experience?.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-secondary/40 border border-border rounded-lg flex justify-between items-center gap-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{item.role}</p>
                  <p className="text-xs text-muted-foreground break-words">
                    {item.company} ({item.duration})
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Edit ${item.role}`}
                    onClick={() => {
                      setExpForm(item);
                      setEditingExpId(item.id);
                      setShowExpForm(true);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Delete ${item.role}`}
                    onClick={() => setDeleteTarget({ type: "experience", item })}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* SUB-TAB: CERTIFICATIONS */}
        <TabsContent value="certs" className="space-y-4 outline-none">
          <div className="flex justify-between items-center gap-2">
            <h3 className="font-semibold text-sm">Manage Certifications</h3>
            {!showCertForm && (
              <Button
                size="sm"
                className="h-8 text-xs flex items-center gap-1 shrink-0"
                onClick={() => {
                  resetCertForm();
                  setShowCertForm(true);
                }}
              >
                <PlusCircle className="h-3.5 w-3.5" /> Add Certificate
              </Button>
            )}
          </div>

          {showCertForm && (
            <form
              onSubmit={handleSaveCert}
              className="p-4 bg-secondary/20 border border-border rounded-lg space-y-3 relative"
            >
              <button
                type="button"
                onClick={resetCertForm}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
                aria-label="Close certification form"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Certification Name
                  </label>
                  <Input
                    value={certForm.name}
                    onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                    Order Index
                  </label>
                  <Input
                    type="number"
                    value={certForm.order}
                    onChange={(e) => setCertForm({ ...certForm, order: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <Button type="button" variant="outline" size="sm" onClick={resetCertForm}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  {editingCertId ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {certifications?.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-secondary/40 border border-border rounded-lg flex justify-between items-center gap-3 text-sm"
              >
                <p className="font-semibold break-words min-w-0 flex-1">{item.name}</p>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => {
                      setCertForm(item);
                      setEditingCertId(item.id);
                      setShowCertForm(true);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setDeleteTarget({ type: "certification", item })}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={deleteMeta.title}
        description={deleteMeta.description}
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ResumeTab;
