"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Train,
  Upload,
} from "lucide-react";
import {
  CategoryItem,
  ComplaintRecord,
  PnrInfo,
  SeverityLevel,
  TaxonomyResponse,
  TriageResult,
  UserProfile,
} from "@/types/rail";
import {
  createComplaint,
  FALLBACK_CATEGORIES,
  lookupPnr,
  triageImage,
  triageText,
} from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
    length: number;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

interface SamplePnrChip {
  pnr: string;
  label: string;
}

const SAMPLE_PNRS: SamplePnrChip[] = [
  { pnr: "2458916302", label: "Rajdhani Express" },
  { pnr: "8642109573", label: "Vande Bharat" },
  { pnr: "4190827364", label: "Shatabdi" },
];

interface SampleIssuePill {
  id: string;
  label: string;
  text: string;
}

const SAMPLE_ISSUE_PILLS: SampleIssuePill[] = [
  {
    id: "ac_not_working",
    label: "AC not working",
    text: "Mere B4 coach mein AC bilkul kaam nahi kar raha hai",
  },
  {
    id: "bag_stolen",
    label: "Bag stolen",
    text: "Someone tried to snatch a passenger's bag near the coach door",
  },
  {
    id: "medical_help",
    label: "Medical help",
    text: "Passenger in berth 32 having severe chest pain, need doctor at next station",
  },
  {
    id: "no_water",
    label: "No water",
    text: "Water tap is completely dry in coach washbasin and toilet",
  },
];

interface LodgeComplaintTabProps {
  currentUser: UserProfile;
  taxonomy: TaxonomyResponse | null;
  onComplaintCreated: (complaint: ComplaintRecord) => void;
  onNavigateTab: (tab: "track") => void;
}

export default function LodgeComplaintTab({
  currentUser,
  taxonomy,
  onComplaintCreated,
  onNavigateTab,
}: LodgeComplaintTabProps) {
  const categories: CategoryItem[] =
    taxonomy?.categories && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;

  const typeToDept: Record<string, string> = taxonomy?.type_to_department || {
    "Medical Assistance": "Medical",
    Security: "Security",
    "Divyangjan Facilities": "Divyangjan Facilities",
    "Facilities for Women with Special needs": "Women & Child Welfare",
    "Electrical Equipment": "Electrical Engineering",
    "Coach - Cleanliness": "Cleaning Services",
    Punctuality: "Operations",
    "Water Availability": "Facilities Management",
    "Coach - Maintenance": "Mechanical Engineering",
    "Catering & Vending Services": "Catering",
    "Staff Behaviour": "Human Resources",
    "Corruption / Bribery": "Integrity & Vigilance",
    "Bed Roll": "Services",
    Miscellaneous: "General Administration",
  };

  const [pnrInput, setPnrInput] = useState<string>(
    currentUser.pnr || "2458916302"
  );
  const [pnrInfo, setPnrInfo] = useState<PnrInfo | null>(null);
  const [loadingPnr, setLoadingPnr] = useState<boolean>(false);

  const [issueText, setIssueText] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>(
    "Electrical Equipment"
  );
  const [selectedSubtype, setSelectedSubtype] =
    useState<string>("Air Conditioner");
  const [department, setDepartment] = useState<string>(
    "Electrical Engineering"
  );
  const [severity, setSeverity] = useState<SeverityLevel>("medium");
  const [slaMinutes, setSlaMinutes] = useState<number>(60);
  const [aiSummary, setAiSummary] = useState<string>("");

  const [passengerName, setPassengerName] = useState<string>(
    currentUser.name || "Aarav Sharma"
  );
  const [passengerPhone, setPassengerPhone] = useState<string>(
    currentUser.phone || "+91-9820112233"
  );

  useEffect(() => {
    setPassengerName(currentUser.name || "Aarav Sharma");
    setPassengerPhone(currentUser.phone || "+91-9820112233");
    if (currentUser.pnr) {
      setPnrInput(currentUser.pnr);
    }
  }, [currentUser]);

  const [isTriaging, setIsTriaging] = useState<boolean>(false);
  const [triageHighlight, setTriageHighlight] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [hasImage, setHasImage] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedComplaint, setSubmittedComplaint] =
    useState<ComplaintRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  useEffect(() => {
    let active = true;
    const digits = pnrInput.replace(/\D/g, "");
    if (digits.length >= 6) {
      setLoadingPnr(true);
      lookupPnr(digits)
        .then((info) => {
          if (active) setPnrInfo(info);
        })
        .finally(() => {
          if (active) setLoadingPnr(false);
        });
    }
    return () => {
      active = false;
    };
  }, [pnrInput]);

  const applyTriageResult = (res: TriageResult) => {
    setSelectedType(res.type);
    setSelectedSubtype(res.subtype);
    setDepartment(res.department);
    setSeverity(res.severity);
    setSlaMinutes(res.sla_minutes);
    setAiSummary(res.details);
    setTriageHighlight(true);
    window.setTimeout(() => setTriageHighlight(false), 1200);
  };

  const handleRunTextTriage = async (
    overrideText?: string,
    overridePnr?: string
  ) => {
    const textToUse = (
      overrideText !== undefined ? overrideText : issueText
    ).trim();
    if (!textToUse) {
      setStatusMessage("Please describe what happened first.");
      return;
    }
    setStatusMessage("");
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsTriaging(true);
    try {
      const res = await triageText(
        textToUse,
        overridePnr || pnrInput,
        controller.signal
      );
      applyTriageResult(res);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setStatusMessage("Stopped auto-fill.");
      }
    } finally {
      setIsTriaging(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopTriage = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsTriaging(false);
  };

  const handleSelectSampleIssue = (pill: SampleIssuePill) => {
    setIssueText(pill.text);
    setSubmittedComplaint(null);
    void handleRunTextTriage(pill.text, pnrInput);
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setHasImage(true);
    setSubmittedComplaint(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsTriaging(true);
    try {
      const res = await triageImage(
        { file, caption: issueText },
        controller.signal
      );
      if (!issueText.trim()) {
        setIssueText(res.details);
      }
      applyTriageResult(res);
    } finally {
      setIsTriaging(false);
      abortControllerRef.current = null;
    }
  };

  const handleQuickVisionPreset = async () => {
    setUploadedFileName("washroom_photo.jpg");
    setHasImage(true);
    setSubmittedComplaint(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsTriaging(true);
    try {
      const res = await triageImage(
        {
          preset_id: "dirty_toilet",
          caption: "Washroom clogged and water overflowing in coach",
        },
        controller.signal
      );
      setIssueText(res.details);
      applyTriageResult(res);
    } finally {
      setIsTriaging(false);
      abortControllerRef.current = null;
    }
  };

  const handleToggleVoiceMic = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as WindowWithSpeech;
    const SpeechConstructor =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechConstructor) {
      const demoVoiceText =
        "Mere B4 coach mein AC bilkul kaam nahi kar raha hai aur bahut garmi lag rahi hai";
      setIssueText(demoVoiceText);
      void handleRunTextTriage(demoVoiceText, pnrInput);
      return;
    }

    const recognition = new SpeechConstructor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      if (transcript) {
        setIssueText(transcript);
        void handleRunTextTriage(transcript, pnrInput);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleCategoryChange = (newType: string) => {
    setSelectedType(newType);
    const matched = categories.find((c) => c.type === newType);
    const firstSubtype = matched?.subtype?.[0] || "Others";
    setSelectedSubtype(firstSubtype);
    if (typeToDept[newType]) {
      setDepartment(typeToDept[newType]);
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    const descriptionText =
      issueText.trim() ||
      aiSummary ||
      `${selectedType} (${selectedSubtype}) issue in Coach ${pnrInfo?.coach || "B4"}.`;

    setIsSubmitting(true);
    setStatusMessage("");
    try {
      const response = await createComplaint({
        user_id: currentUser.id,
        email: currentUser.email,
        passenger_name: passengerName.trim() || currentUser.name,
        phone: passengerPhone.trim() || currentUser.phone || "+91-9820112233",
        pnr: pnrInfo?.pnr || pnrInput || currentUser.pnr || "2458916302",
        train_number: pnrInfo?.train_number,
        train_name: pnrInfo?.train_name,
        coach: pnrInfo?.coach,
        berth: pnrInfo?.berth,
        next_station: pnrInfo?.next_station,
        category_type: selectedType,
        sub_type: selectedSubtype,
        description: descriptionText,
        ai_summary: aiSummary || descriptionText,
        severity,
        department,
        sla_minutes: slaMinutes,
        has_image: hasImage,
        image_analysis: hasImage ? aiSummary : "",
      });

      setSubmittedComplaint(response.complaint);
      onComplaintCreated(response.complaint);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not submit complaint."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentSubtypes =
    categories.find((c) => c.type === selectedType)?.subtype || [
      selectedSubtype,
    ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Clean Editorial Header */}
      <header className="space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          PASSENGER ASSISTANCE
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
          Report an Onboard Issue
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Tell us what you need help with by text, voice, or photo. We will
          notify the right team at your next station.
        </p>
      </header>

      {/* Confirmation Banner */}
      {submittedComplaint && (
        <div className="rounded-[24px] border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-semibold text-zinc-950 dark:text-white">
                  Complaint submitted ·{" "}
                  {submittedComplaint.ticket_code ||
                    submittedComplaint.complaint_id}
                </span>
                <span className="rounded-full bg-white dark:bg-zinc-900 px-3 py-0.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {submittedComplaint.department}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Station team alerted at{" "}
                <strong>
                  {submittedComplaint.next_station || "next halt"}
                </strong>
                . Expected response within{" "}
                <strong>{submittedComplaint.sla_minutes || 30} minutes</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("track")}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-zinc-950 hover:opacity-90"
            >
              View My Tickets
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Bento Form Container */}
      <form
        onSubmit={handleSubmitComplaint}
        className="editorial-bento rounded-[24px] sm:rounded-[28px] p-4 sm:p-6 space-y-5 sm:space-y-6"
      >
        {/* PNR Section */}
        <section className="rounded-2xl bg-white dark:bg-zinc-900 p-4 sm:p-6 border border-zinc-200/80 dark:border-zinc-800 space-y-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="pnr-input"
              className="text-sm font-semibold text-zinc-950 dark:text-white"
            >
              Your 10-Digit PNR
            </label>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PNRS.map((chip) => (
                <button
                  key={chip.pnr}
                  type="button"
                  onClick={() => setPnrInput(chip.pnr)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    pnrInput === chip.pnr
                      ? "bg-[#FF5500] text-white"
                      : "bg-[#F4F5F7] dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative sm:w-52">
              <input
                id="pnr-input"
                type="text"
                maxLength={10}
                value={pnrInput}
                onChange={(e) => setPnrInput(e.target.value)}
                placeholder="10-digit PNR"
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] px-3.5 py-2.5 text-sm font-semibold tracking-wider text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none"
              />
              {loadingPnr && (
                <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-[#FF5500]" />
              )}
            </div>

            {pnrInfo && (
              <div className="flex flex-1 flex-wrap items-center gap-2 rounded-xl bg-[#F4F5F7] dark:bg-[#141720] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-200">
                <Train className="h-4 w-4 shrink-0 text-[#FF5500]" />
                <span>
                  <strong>
                    {pnrInfo.train_number} {pnrInfo.train_name}
                  </strong>{" "}
                  · Coach <strong>{pnrInfo.coach}</strong> · Seat{" "}
                  <strong>{pnrInfo.berth}</strong> · Next Station:{" "}
                  <strong>
                    {pnrInfo.next_station} ({pnrInfo.eta_minutes} min)
                  </strong>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Issue Box */}
        <section className="rounded-2xl bg-white dark:bg-zinc-900 p-4 sm:p-6 border border-zinc-200/80 dark:border-zinc-800 space-y-3.5">
          <label
            htmlFor="complaint-textarea"
            className="block text-sm font-semibold text-zinc-950 dark:text-white"
          >
            What happened?
          </label>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] p-3 focus-within:border-[#FF5500] transition-colors">
            <textarea
              id="complaint-textarea"
              rows={3}
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              placeholder="Write in English or Hindi/Hinglish (e.g., AC is not cooling in Coach B4)..."
              className="w-full resize-none bg-transparent text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none"
            />

            {/* Clean Action Row inside Input Box */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/80 dark:border-zinc-800 pt-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleVoiceMic}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isListening
                      ? "animate-pulse bg-rose-600 text-white"
                      : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" />
                      Listening
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5 text-[#FF5500]" />
                      Voice
                    </>
                  )}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-zinc-400"
                >
                  <Upload className="h-3.5 w-3.5 text-[#FF5500]" />
                  Add Photo
                </button>

                <button
                  type="button"
                  onClick={handleQuickVisionPreset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-zinc-400"
                >
                  <Camera className="h-3.5 w-3.5 text-zinc-500" />
                  Sample Photo
                </button>

                {uploadedFileName && (
                  <span className="truncate max-w-[160px] rounded-full bg-zinc-200/80 dark:bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                    {uploadedFileName}
                  </span>
                )}
              </div>

              <div>
                {isTriaging ? (
                  <button
                    type="button"
                    onClick={handleStopTriage}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRunTextTriage()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 dark:bg-white px-4 py-1.5 text-xs font-semibold text-white dark:text-zinc-950 hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#FF5500]" />
                    Auto-Fill Details
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 4 Simple Sample Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">
              Quick examples:
            </span>
            {SAMPLE_ISSUE_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleSelectSampleIssue(pill)}
                className="rounded-full border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] px-3 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#FF5500] hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                {pill.label}
              </button>
            ))}
          </div>
        </section>

        {/* Auto-Filled Details & Submit */}
        <section
          className={`rounded-2xl bg-white dark:bg-zinc-900 p-4 sm:p-6 border transition-colors space-y-4 ${
            triageHighlight
              ? "border-[#FF5500]"
              : "border-zinc-200/80 dark:border-zinc-800"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-zinc-950 dark:text-white">
              Complaint Details
            </span>
            <span className="rounded-full bg-[#FF5500]/10 px-3 py-1 text-xs font-semibold text-[#FF5500]">
              Assigned Team: {department}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="category-select"
                className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Category
              </label>
              <CustomSelect
                id="category-select"
                ariaLabel="Category"
                value={selectedType}
                onChange={handleCategoryChange}
                options={categories.map((cat) => ({
                  value: cat.type,
                  label: cat.type,
                  sublabel: typeToDept[cat.type]
                    ? `Team: ${typeToDept[cat.type]}`
                    : undefined,
                }))}
              />
            </div>

            <div>
              <label
                htmlFor="subtype-select"
                className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Issue Type
              </label>
              <CustomSelect
                id="subtype-select"
                ariaLabel="Issue Type"
                value={selectedSubtype}
                onChange={setSelectedSubtype}
                options={currentSubtypes.map((sub) => ({
                  value: sub,
                  label: sub,
                }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 pt-1 sm:grid-cols-3">
            <div>
              <label
                htmlFor="passenger-name"
                className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Passenger Name
              </label>
              <input
                id="passenger-name"
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="passenger-phone"
                className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                Mobile Number
              </label>
              <input
                id="passenger-phone"
                type="text"
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#F4F5F7] dark:bg-[#141720] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5500] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-[#E04B00] disabled:opacity-50 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting
                  </>
                ) : (
                  "Submit Complaint"
                )}
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#FF5500]">
              <AlertCircle className="h-4 w-4" />
              <span>{statusMessage}</span>
            </div>
          )}
        </section>
      </form>
    </div>
  );
}
