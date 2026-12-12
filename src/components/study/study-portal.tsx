"use client";

import { useEffect, useMemo, useState } from "react";
import { STUDY_DATA, type MockTest } from "@/lib/data";

export type PortalTab = "batches" | "materials" | "tests" | "notices";

interface ReaderState {
  tag: string;
  title: string;
  lines: string[];
}

interface SavedScore {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
}

interface StudyPortalProps {
  activeTab: PortalTab;
  onTabChange: (tab: PortalTab) => void;
}

const STORAGE_KEY = "studypulse_v1_scores";

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60)
    .toString()
    .padStart(2, "0");
  const s = (safe % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function StudyPortal({ activeTab, onTabChange }: StudyPortalProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [materialFilter, setMaterialFilter] = useState<string>("All");
  const [materialSearch, setMaterialSearch] = useState<string>("");
  const [reader, setReader] = useState<ReaderState | null>(null);

  // Mock Test State
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [savedScores, setSavedScores] = useState<Record<string, SavedScore>>({});

  // Load saved scores from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setSavedScores(JSON.parse(raw) as Record<string, SavedScore>);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  // Countdown timer for active mock tests
  useEffect(() => {
    if (!activeTest || testSubmitted) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeTest, testSubmitted]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (activeTest && !testSubmitted && timeLeft === 0) {
      finalizeTest(activeTest, userAnswers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, activeTest, testSubmitted]);

  const handleTabSwitch = (tab: PortalTab) => {
    setSelectedBatchId(null);
    setActiveTest(null);
    setTestSubmitted(false);
    onTabChange(tab);
  };

  const startTest = (test: MockTest) => {
    setActiveTest(test);
    setUserAnswers({});
    setTestSubmitted(false);
    setTimeLeft(test.durationMinutes * 60);
  };

  const finalizeTest = (test: MockTest, answers: Record<number, number>) => {
    let score = 0;
    let correct = 0;
    let wrong = 0;

    test.questions.forEach((q, idx) => {
      if (answers[idx] === undefined) return;
      if (answers[idx] === q.answer) {
        correct += 1;
        score += 4;
      } else {
        wrong += 1;
        score -= 1;
      }
    });

    const record: SavedScore = {
      score,
      maxScore: test.questions.length * 4,
      correct,
      wrong,
    };

    setTestSubmitted(true);
    setSavedScores((prev) => {
      const updated = { ...prev, [test.id]: record };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage write failures
      }
      return updated;
    });
  };

  const allMaterials = useMemo(() => {
    const items: {
      id: string;
      batchTitle: string;
      subject: string;
      chapter: string;
      notes: string[];
      dpp: string[];
    }[] = [];

    STUDY_DATA.batches.forEach((batch) => {
      batch.subjects.forEach((sub) => {
        sub.chapters.forEach((ch) => {
          items.push({
            id: `${batch.id}-${ch.id}`,
            batchTitle: batch.title,
            subject: sub.name,
            chapter: ch.name,
            notes: ch.notes,
            dpp: ch.dpp,
          });
        });
      });
    });

    return items;
  }, []);

  const subjectTabs = useMemo(
    () => ["All", ...Array.from(new Set(allMaterials.map((m) => m.subject)))],
    [allMaterials]
  );

  const filteredMaterials = useMemo(() => {
    return allMaterials.filter((item) => {
      const matchesSubject =
        materialFilter === "All" || item.subject === materialFilter;
      const q = materialSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.chapter.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q);
      return matchesSubject && matchesSearch;
    });
  }, [allMaterials, materialFilter, materialSearch]);

  const navItems: { id: PortalTab; label: string; shortLabel: string }[] = [
    { id: "batches", label: "My Batches", shortLabel: "Batches" },
    { id: "materials", label: "Notes & DPPs", shortLabel: "Notes" },
    { id: "tests", label: "Test Series", shortLabel: "Tests" },
    { id: "notices", label: "Announcements", shortLabel: "Notices" },
  ];

  const selectedBatch = selectedBatchId
    ? STUDY_DATA.batches.find((b) => b.id === selectedBatchId) ?? null
    : null;

  // Compute live summary for submitted test
  const testResults = useMemo(() => {
    if (!activeTest || !testSubmitted) return null;
    let score = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    activeTest.questions.forEach((q, idx) => {
      if (userAnswers[idx] === undefined) skipped += 1;
      else if (userAnswers[idx] === q.answer) {
        correct += 1;
        score += 4;
      } else {
        wrong += 1;
        score -= 1;
      }
    });

    return {
      score,
      maxScore: activeTest.questions.length * 4,
      correct,
      wrong,
      skipped,
    };
  }, [activeTest, testSubmitted, userAnswers]);

  return (
    <section
      id="portal"
      className="mx-auto max-w-6xl px-4 py-10 pb-24 md:py-14 md:pb-16"
    >
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col md:flex-row">
          {/* Desktop Sidebar */}
          <aside className="hidden md:flex md:w-64 md:shrink-0 flex-col justify-between bg-slate-900 p-5 text-white">
            <div>
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-base font-bold">
                  SP
                </div>
                <div>
                  <h2 className="text-base font-bold leading-tight">
                    StudyPulse
                  </h2>
                  <p className="text-xs text-slate-400">Study &amp; Test Portal</p>
                </div>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabSwitch(item.id)}
                      className={`w-full cursor-pointer rounded-lg px-4 py-2.5 text-left text-sm font-medium transition ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 rounded-xl bg-slate-800 p-3.5 text-xs text-slate-300">
              <p className="mb-1 font-semibold text-white">Student Mode (V1)</p>
              <p className="leading-relaxed">
                Test scores save in your browser. Plug in Supabase or Firebase
                later to sync across web and mobile.
              </p>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="min-h-[540px] flex-1 bg-slate-50/70 p-5 md:p-8">
            {/* TAB 1: MY BATCHES */}
            {activeTab === "batches" && !selectedBatch && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    My Batches
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Select a batch to open chapter-wise revision notes and DPPs.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {STUDY_DATA.batches.map((batch) => (
                    <div
                      key={batch.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300"
                    >
                      <div>
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            batch.tag === "Enrolled"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-indigo-50 text-indigo-700"
                          }`}
                        >
                          {batch.tag}
                        </span>
                        <h3 className="mt-3 text-lg font-bold text-slate-900">
                          {batch.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600">
                          {batch.desc}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {batch.subjects.map((sub) => (
                            <span
                              key={sub.name}
                              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                              {sub.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedBatchId(batch.id)}
                        className="mt-6 w-full cursor-pointer rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Open Classroom
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 1B: SELECTED BATCH CLASSROOM */}
            {activeTab === "batches" && selectedBatch && (
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedBatchId(null)}
                  className="mb-4 inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
                >
                  &larr; Back to All Batches
                </button>

                <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {selectedBatch.tag}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    {selectedBatch.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedBatch.desc}
                  </p>
                </div>

                <div className="space-y-6">
                  {selectedBatch.subjects.map((sub) => (
                    <div key={sub.name}>
                      <h3 className="mb-3 text-lg font-bold text-slate-800">
                        {sub.name}
                      </h3>
                      <div className="grid gap-3">
                        {sub.chapters.map((ch, idx) => (
                          <div
                            key={ch.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="font-semibold text-slate-900">
                                Ch {idx + 1}: {ch.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {ch.notes.length} Key Notes • {ch.dpp.length}{" "}
                                DPP Problems
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setReader({
                                    tag: `${sub.name} • Notes`,
                                    title: ch.name,
                                    lines: ch.notes,
                                  })
                                }
                                className="cursor-pointer rounded-lg bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                              >
                                Read Notes
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setReader({
                                    tag: `${sub.name} • DPP`,
                                    title: ch.name,
                                    lines: ch.dpp,
                                  })
                                }
                                className="cursor-pointer rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                              >
                                Open DPP
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: NOTES & DPPs LIBRARY */}
            {activeTab === "materials" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    Notes &amp; DPPs Library
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Filter by subject or search any chapter for instant access.
                  </p>
                </div>

                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-2">
                    {subjectTabs.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setMaterialFilter(sub)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          materialFilter === sub
                            ? "bg-slate-900 text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>

                  <input
                    type="search"
                    value={materialSearch}
                    onChange={(e) => setMaterialSearch(e.target.value)}
                    placeholder="Search chapter..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 sm:w-56"
                  />
                </div>

                {filteredMaterials.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No chapters match your search.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {filteredMaterials.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="text-xs font-semibold text-indigo-600">
                            {item.subject} • {item.batchTitle}
                          </span>
                          <p className="font-semibold text-slate-900">
                            {item.chapter}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setReader({
                                tag: `${item.subject} • Notes`,
                                title: item.chapter,
                                lines: item.notes,
                              })
                            }
                            className="cursor-pointer rounded-lg bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            Notes
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setReader({
                                tag: `${item.subject} • DPP`,
                                title: item.chapter,
                                lines: item.dpp,
                              })
                            }
                            className="cursor-pointer rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            DPP
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TEST SERIES LIST */}
            {activeTab === "tests" && !activeTest && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    Test Series
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Timed practice tests with negative marking and instant
                    solutions.
                  </p>
                </div>

                <div className="grid gap-4">
                  {STUDY_DATA.tests.map((test) => {
                    const last = savedScores[test.id];
                    return (
                      <div
                        key={test.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="text-xs font-semibold text-indigo-600">
                            {test.subjectTag}
                          </span>
                          <h3 className="mt-1 text-lg font-bold text-slate-900">
                            {test.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {test.questions.length} Questions •{" "}
                            {test.durationMinutes} Mins • Marking:{" "}
                            {test.marking}
                          </p>
                          {last && (
                            <p className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              Last Score: {last.score} / {last.maxScore}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => startTest(test)}
                          className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                          {last ? "Reattempt Test" : "Start Test"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3B: ACTIVE MOCK TEST RUNNER */}
            {activeTab === "tests" && activeTest && (
              <div>
                <div className="sticky top-4 z-10 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {activeTest.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Marking: {activeTest.marking} • Attempted:{" "}
                      {Object.keys(userAnswers).length} /{" "}
                      {activeTest.questions.length}
                    </p>
                  </div>

                  {testSubmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTest(null);
                        setTestSubmitted(false);
                      }}
                      className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Back to Tests
                    </button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-indigo-50 px-3 py-1.5 font-mono text-sm font-bold text-indigo-700">
                        {formatTime(timeLeft)}
                      </span>
                      <button
                        type="button"
                        onClick={() => finalizeTest(activeTest, userAnswers)}
                        className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Submit
                      </button>
                    </div>
                  )}
                </div>

                {/* Question Palette */}
                <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3.5">
                  <span className="mr-1 text-xs font-semibold text-slate-500">
                    Palette:
                  </span>
                  {activeTest.questions.map((q, idx) => {
                    const answered = userAnswers[idx] !== undefined;
                    let badgeStyle =
                      "border-slate-200 bg-slate-50 text-slate-600";
                    if (testSubmitted) {
                      if (!answered)
                        badgeStyle =
                          "border-slate-200 bg-slate-100 text-slate-500";
                      else if (userAnswers[idx] === q.answer)
                        badgeStyle =
                          "border-emerald-500 bg-emerald-50 text-emerald-700";
                      else
                        badgeStyle = "border-rose-400 bg-rose-50 text-rose-700";
                    } else if (answered) {
                      badgeStyle =
                        "border-indigo-500 bg-indigo-600 text-white";
                    }

                    return (
                      <a
                        key={q.id}
                        href={`#question-${q.id}`}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold ${badgeStyle}`}
                      >
                        {idx + 1}
                      </a>
                    );
                  })}
                </div>

                {/* Score Summary */}
                {testSubmitted && testResults && (
                  <div className="mb-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-900 p-6 text-center text-white sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-400">Total Score</p>
                      <p className="mt-1 text-2xl font-bold text-indigo-400">
                        {testResults.score} / {testResults.maxScore}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Correct (+4)</p>
                      <p className="mt-1 text-2xl font-bold text-emerald-400">
                        {testResults.correct}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Incorrect (-1)</p>
                      <p className="mt-1 text-2xl font-bold text-rose-400">
                        {testResults.wrong}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Unattempted</p>
                      <p className="mt-1 text-2xl font-bold text-slate-300">
                        {testResults.skipped}
                      </p>
                    </div>
                  </div>
                )}

                {/* Questions */}
                <div className="space-y-5">
                  {activeTest.questions.map((q, qIdx) => (
                    <div
                      key={q.id}
                      id={`question-${q.id}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="mb-4 flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          Q{qIdx + 1}. {q.q}
                        </p>
                        {!testSubmitted && userAnswers[qIdx] !== undefined && (
                          <button
                            type="button"
                            onClick={() =>
                              setUserAnswers((prev) => {
                                const next = { ...prev };
                                delete next[qIdx];
                                return next;
                              })
                            }
                            className="shrink-0 cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-700"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = userAnswers[qIdx] === optIdx;
                          let style =
                            "border-slate-200 text-slate-800 hover:bg-slate-50";

                          if (!testSubmitted && isSelected) {
                            style =
                              "border-indigo-600 bg-indigo-50 font-semibold text-indigo-800";
                          }
                          if (testSubmitted) {
                            if (optIdx === q.answer) {
                              style =
                                "border-emerald-600 bg-emerald-50 font-semibold text-emerald-800";
                            } else if (isSelected && optIdx !== q.answer) {
                              style =
                                "border-rose-500 bg-rose-50 text-rose-700";
                            }
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={testSubmitted}
                              onClick={() =>
                                setUserAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: optIdx,
                                }))
                              }
                              className={`cursor-pointer rounded-xl border p-3 text-left text-sm transition disabled:cursor-default ${style}`}
                            >
                              <span className="mr-2 font-bold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {testSubmitted && (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                          <span className="font-bold text-slate-900">
                            Explanation:{" "}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: ANNOUNCEMENTS */}
            {activeTab === "notices" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    Announcements
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Batch schedules, syllabus updates, and test alerts.
                  </p>
                </div>

                <div className="space-y-3">
                  {STUDY_DATA.notices.map((notice) => (
                    <div
                      key={notice.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <span className="text-xs font-semibold text-indigo-600">
                        {notice.date}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {notice.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {notice.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile App-Style Bottom Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur md:hidden">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabSwitch(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "bg-indigo-50 font-semibold text-indigo-700"
                  : "text-slate-500"
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>

      {/* Notes & DPP Reader Modal */}
      {reader && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setReader(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {reader.tag}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {reader.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setReader(null)}
                className="cursor-pointer text-2xl leading-none text-slate-400 hover:text-slate-700"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-6 text-sm leading-relaxed text-slate-700">
              {reader.lines.map((line, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button
                type="button"
                onClick={() => setReader(null)}
                className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
