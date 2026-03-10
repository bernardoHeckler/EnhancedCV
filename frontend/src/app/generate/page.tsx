"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { supabase } from "@/lib/supabase";
import { uploadCV, listCVs } from "@/lib/api";
import CVPreview from "@/components/CVPreview";
import { exportCVtoPDF } from "@/lib/exportPdf";
import Link from "next/link";
import {
  Upload,
  FileText,
  Sparkles,
  Download,
  Loader2,
  ChevronLeft,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  User,
  FilePlus,
  ChevronRight,
  Eye,
  History,
} from "lucide-react";

type Step = "source" | "upload" | "job" | "generating" | "result";
type Source = "profile" | "pdf" | "both";
type CVFile = { id: string; file_name: string; created_at: string };

const PLATFORMS = ["LinkedIn", "Gupy", "Indeed", "Catho", "Infojobs", "Outro"];

export default function GeneratePage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("source");
  const [source, setSource] = useState<Source>("profile");
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showPrintTip, setShowPrintTip] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [selectedCV, setSelectedCV] = useState<CVFile | null>(null);
  const [savedCVs, setSavedCVs] = useState<CVFile[]>([]);
  const [loadingCVs, setLoadingCVs] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [platform, setPlatform] = useState("");
  const [generatedMd, setGeneratedMd] = useState("");

  // ── Carrega dados iniciais ─────────────────────────
  useEffect(() => {
    listCVs()
      .then(setSavedCVs)
      .catch(() => { })
      .finally(() => setLoadingCVs(false));

    async function checkProfile() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/pro-profile/snapshot`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
          },
        );
        if (!res.ok) return;
        const snap = await res.json();
        setHasProfile(Object.values(snap).some((arr: any) => arr.length > 0));
      } catch {
      } finally {
        setLoadingProfile(false);
      }
    }
    checkProfile();
  }, []);

  // ── Dropzone ───────────────────────────────────────
  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const result = await uploadCV(file);
      setSavedCVs((prev) => [result, ...prev]);
      setSelectedCV(result);
      setStep("job");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: uploading,
  });

  // ── Gerar CV ───────────────────────────────────────
  async function handleGenerate() {
    if (!jobDescription.trim()) return;
    setError("");
    setStep("generating");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Sessão expirada.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/cv/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            job_description: jobDescription,
            job_title: jobTitle || undefined,
            company: company || undefined,
            platform: platform || undefined,
            use_profile: source === "profile" || source === "both",
            cv_id:
              source === "pdf" || source === "both"
                ? selectedCV?.id
                : undefined,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Erro ao gerar CV.");
      setGeneratedMd(data.content_md);
      setStep("result");
    } catch (e: any) {
      setError(e.message);
      setStep("job");
    }
  }

  // ── Exportar PDF ───────────────────────────────────
  async function handleExportPDF() {
    setExporting(true);
    setError("");
    setShowPrintTip(false);
    try {
      setShowPreview(true);
      await new Promise((r) => setTimeout(r, 200));
      const fileName =
        ["CV", jobTitle || "gerado", company || "", "EnhancedCV"]
          .filter(Boolean)
          .join("_")
          .replace(/\s+/g, "_") + ".pdf";
      await exportCVtoPDF("cv-result-preview", fileName);
      setShowPrintTip(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setExporting(false);
    }
  }

  // ── Download MD ────────────────────────────────────
  function handleDownloadMd() {
    const blob = new Blob([generatedMd], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV_${jobTitle || "gerado"}_EnhancedCV.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    setStep("source");
    setSource("profile");
    setSelectedCV(null);
    setJobDescription("");
    setJobTitle("");
    setCompany("");
    setPlatform("");
    setGeneratedMd("");
    setError("");
  }

  const STEPS_MAP: Record<Step, number> = {
    source: 0,
    upload: 1,
    job: 2,
    generating: 2,
    result: 3,
  };
  const STEP_LABELS = ["Fonte", "CV base", "Vaga", "Resultado"];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">
              EnhancedCV
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/history"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500"
            >
              <History className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Histórico</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Progress bar ─────────────────────────────── */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3">
        <div className="flex items-center justify-center">
          {STEP_LABELS.map((label, i) => {
            const current = STEPS_MAP[step];
            const done = i < current;
            const active = i === current;
            return (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center mx-2">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all
                                ${done ? "bg-blue-600 " : active ? "bg-white border-blue-600" : "bg-white border-gray-200"}`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-12 h-12 text-white" />
                    ) : (
                      <span
                        className={`w-4 h-4 flex items-center justify-center ${active ? "border-blue-600 text-blue-600" : "border-gray-300 text-gray-400"}`}
                      >
                        {i + 1}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs mt-1 font-medium hidden sm:block
              ${active
                      ? "text-blue-600"
                      : done
                        ? "text-gray-500"
                        : "text-gray-300"
                    }
              `}
                  >
                    {label}
                  </span>
                </div>

                {i < STEP_LABELS.length - 1 && (
                  <div className="w-12 h-[2px] mx-1 relative">
                    <div className="absolute inset-0 bg-gray-200 rounded-full" />

                    <div
                      className={` absolute inset-0 bg-blue-600 rounded-full transition-all
                ${done ? "w-full" : "w-0"}
                `}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* ── STEP: Fonte ── */}
        {step === "source" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                De onde vem seu currículo?
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Escolha a fonte que a IA vai usar para gerar seu CV otimizado.
              </p>
            </div>
            <div className="space-y-3">
              {/* Perfil */}
              <button
                onClick={() => setSource("profile")}
                disabled={!hasProfile && !loadingProfile}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all
                  ${source === "profile" ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300"}
                  ${!hasProfile && !loadingProfile ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${source === "profile" ? "bg-blue-600" : "bg-gray-100"}`}
                  >
                    <User
                      className={`w-5 h-5 ${source === "profile" ? "text-white" : "text-gray-500"}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900 text-sm sm:text-base">
                        Meu Perfil Profissional
                      </p>
                      {!hasProfile && !loadingProfile ? (
                        <span className="text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">
                          Perfil vazio
                        </span>
                      ) : (
                        hasProfile && (
                          <span className="text-xs bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                            ✓ Preenchido
                          </span>
                        )
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Usa experiências, skills, projetos e certificações
                      cadastradas.
                      {!hasProfile && !loadingProfile && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push("/pro-profile");
                          }}
                          className="ml-1 text-blue-600 underline"
                        >
                          Preencher agora →
                        </button>
                      )}
                    </p>
                  </div>
                  {source === "profile" && (
                    <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  )}
                </div>
              </button>

              {/* PDF */}
              <button
                onClick={() => setSource("pdf")}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all ${source === "pdf" ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300"}`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${source === "pdf" ? "bg-blue-600" : "bg-gray-100"}`}
                  >
                    <FilePlus
                      className={`w-5 h-5 ${source === "pdf" ? "text-white" : "text-gray-500"}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">
                      Upload de PDF
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Envie seu currículo atual em PDF.
                    </p>
                  </div>
                  {source === "pdf" && (
                    <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  )}
                </div>
              </button>

              {/* Ambos */}
              <button
                onClick={() => setSource("both")}
                disabled={!hasProfile && !loadingProfile}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all
                  ${source === "both" ? "border-purple-600 bg-purple-50" : "border-gray-200 bg-white hover:border-purple-300"}
                  ${!hasProfile && !loadingProfile ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${source === "both" ? "bg-purple-600" : "bg-gray-100"}`}
                  >
                    <Sparkles
                      className={`w-5 h-5 ${source === "both" ? "text-white" : "text-gray-500"}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900 text-sm sm:text-base">
                        Perfil + PDF
                      </p>
                      <span className="text-xs bg-purple-100 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full">
                        Recomendado
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Combina os dois para o resultado mais completo.
                    </p>
                  </div>
                  {source === "both" && (
                    <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  )}
                </div>
              </button>
            </div>

            <button
              onClick={() =>
                source === "profile" ? setStep("job") : setStep("upload")
              }
              disabled={source === "profile" && !hasProfile}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              Continuar <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── STEP: Upload PDF ── */}
        {step === "upload" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Selecione seu CV base
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Envie seu currículo em PDF.
              </p>
            </div>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-all
                ${isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50 bg-white"}
                ${uploading ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              <input {...getInputProps()} />
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                  <p className="text-gray-600 font-medium">
                    Processando PDF...
                  </p>
                </div>
              ) : isDragActive ? (
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-10 h-10 text-blue-500" />
                  <p className="text-blue-600 font-medium">Solte aqui!</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                    <FileText className="w-7 h-7 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-gray-700 font-medium">
                      Arraste ou{" "}
                      <span className="text-blue-600">
                        clique para selecionar
                      </span>
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Apenas PDF · Máximo 5MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {!loadingCVs && savedCVs.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Ou use um enviado anteriormente:
                </p>
                <div className="space-y-2">
                  {savedCVs.map((cv) => (
                    <button
                      key={cv.id}
                      onClick={() => {
                        setSelectedCV(cv);
                        setStep("job");
                      }}
                      className="w-full flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
                    >
                      <FileText className="w-5 h-5 text-blue-500 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {cv.file_name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(cv.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setStep("source")}
              className="btn-secondary flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>
          </div>
        )}

        {/* ── STEP: Vaga ── */}
        {step === "job" && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  Descreva a vaga
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  Cole a descrição completa para melhores resultados.
                </p>
              </div>
              {/* Badge fonte — some em mobile se ficar apertado */}
              <div
                className={`hidden sm:flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border
                ${source === "profile" ? "bg-blue-50 border-blue-200 text-blue-700" : source === "pdf" ? "bg-gray-50 border-gray-200 text-gray-700" : "bg-purple-50 border-purple-200 text-purple-700"}`}
              >
                {source === "profile" && (
                  <>
                    <User className="w-3.5 h-3.5" /> Perfil
                  </>
                )}
                {source === "pdf" && (
                  <>
                    <FileText className="w-3.5 h-3.5" /> {selectedCV?.file_name}
                  </>
                )}
                {source === "both" && (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Perfil + PDF
                  </>
                )}
              </div>
            </div>

            {/* Título + Empresa — 1 col mobile, 2 col tablet+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título da vaga
                </label>
                <input
                  className="input-field"
                  placeholder="Ex: Dev Python"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Empresa
                </label>
                <input
                  className="input-field"
                  placeholder="Ex: Nubank"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plataforma
              </label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPlatform(platform === p ? "" : p)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${platform === p ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descrição completa <span className="text-red-500">*</span>
              </label>
              <textarea
                className="input-field resize-none"
                rows={10}
                placeholder="Cole aqui os requisitos, responsabilidades, tecnologias exigidas..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-1">
                {jobDescription.length} caracteres
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() =>
                  source === "profile" ? setStep("source") : setStep("upload")
                }
                className="btn-secondary flex items-center gap-2 shrink-0"
              >
                <ChevronLeft className="w-4 h-4" /> Voltar
              </button>
              <button
                onClick={handleGenerate}
                disabled={!jobDescription.trim()}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Gerar CV otimizado
              </button>
            </div>
          </div>
        )}

        {/* ── STEP: Gerando ── */}
        {step === "generating" && (
          <div className="flex flex-col items-center justify-center py-20 sm:py-24 text-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-blue-600" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Gerando seu CV com IA...
              </h2>
              <p className="text-gray-500 text-sm mt-2 max-w-sm">
                Aguarde 10 a 30 segundos.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 text-sm text-gray-400">
              <span>✦ Lendo descrição da vaga</span>
              {(source === "profile" || source === "both") && (
                <span>✦ Carregando perfil profissional</span>
              )}
              {(source === "pdf" || source === "both") && (
                <span>✦ Lendo currículo em PDF</span>
              )}
              <span>✦ Otimizando palavras-chave</span>
              <span>✦ Estruturando o currículo</span>
            </div>
          </div>
        )}

        {/* ── STEP: Resultado ── */}
        {step === "result" && (
          <div className="space-y-5">
            {showPrintTip && (
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm">
                <span className="text-blue-500 text-lg leading-none">💡</span>
                <div className="text-blue-800">
                  <strong>Para remover data e URL do rodapé:</strong> no diálogo
                  de impressão, clique em <strong>"Mais configurações"</strong>{" "}
                  e desmarque <strong>"Cabeçalhos e rodapés"</strong>.
                </div>
              </div>
            )}

            {/* Header do resultado — empilha no mobile */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  CV gerado! 🎉
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  Visualize, edite e exporte.
                </p>
              </div>

              {/* Botões de ação — em mobile viram grid 2x2 */}
              <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:shrink-0">
                <button
                  onClick={() => setStep("job")}
                  className="btn-secondary flex items-center justify-center gap-1.5 text-sm px-3 py-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Gerar outro</span>
                </button>
                <button
                  onClick={handleDownloadMd}
                  className="btn-secondary flex items-center justify-center gap-1.5 text-sm px-3 py-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.md</span>
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="btn-primary col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 text-sm px-3 py-2"
                >
                  {exporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{exporting ? "Gerando..." : "PDF"}</span>
                </button>
              </div>
            </div>

            {/* Toggle preview / editor */}
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              <button
                onClick={() => setShowPreview(true)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${showPreview ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
              >
                <Eye className="w-4 h-4" /> Preview
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${!showPreview ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
              >
                <FileText className="w-4 h-4" /> Editor Markdown
              </button>
            </div>

            {showPreview && (
              <div className="card p-0 overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <span className="ml-2 text-xs text-gray-400 font-mono truncate">
                    preview — {jobTitle || "CV"}.pdf
                  </span>
                </div>
                <div className="overflow-auto max-h-[70vh]">
                  <div id="cv-result-preview">
                    <CVPreview content={generatedMd} />
                  </div>
                </div>
              </div>
            )}

            {!showPreview && (
              <div className="card p-0 overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <span className="ml-2 text-xs text-gray-400 font-mono truncate">
                    {jobTitle || "CV"}_EnhancedCV.md
                  </span>
                </div>
                <textarea
                  className="w-full p-4 sm:p-6 text-sm font-mono text-gray-800 leading-relaxed resize-none focus:outline-none bg-white"
                  rows={30}
                  value={generatedMd}
                  onChange={(e) => setGeneratedMd(e.target.value)}
                />
              </div>
            )}

            {/* Rodapé de ações */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="btn-secondary text-sm shrink-0"
              >
                Novo CV do zero
              </button>
              <button
                onClick={handleExportPDF}
                disabled={exporting}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {exporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {exporting ? "Gerando PDF..." : "Exportar como PDF"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
