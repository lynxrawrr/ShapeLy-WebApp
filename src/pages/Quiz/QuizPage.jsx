import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCheck,
  FiX,
  FiArrowRight,
  FiExternalLink,
  FiChevronDown,
} from "react-icons/fi";
import s from "./QuizPage.module.scss";
import { generateQuiz } from "./quizGenerator";
import ShapeIllustration from "../../components/ShapeIllustration/ShapeIllustration";

const QuizStage3D = lazy(
  () => import("../../components/QuizStage3D/QuizStage3D")
);

const TOPICS = [
  {
    id: "all",
    label: "Semua Bangun",
    scopeText: "Mencakup 8 bangun ruang (5 Sisi Datar dan 3 Sisi Lengkung).",
  },
  {
    id: "sisi-datar",
    label: "Sisi Datar",
    scopeText:
      "Mencakup 5 bangun: Kubus, Balok, Prisma Segitiga, Limas Persegi, Limas Segitiga.",
  },
  {
    id: "sisi-lengkung",
    label: "Sisi Lengkung",
    scopeText: "Mencakup 3 bangun: Tabung, Kerucut, Bola.",
  },
];

const MODES = [
  { id: "mixed", label: "Campuran" },
  { id: "net-id", label: "Tebak Jaring-Jaring" },
  { id: "calculation", label: "Hitung Rumus" },
];

const COUNTS = [
  { id: 5, label: "5 Soal" },
  { id: 10, label: "10 Soal" },
];

function StageLoading() {
  return (
    <div className={s.stageFallback} aria-live="polite">
      Memuat model 3D...
    </div>
  );
}

export default function QuizPage() {
  const [topic, setTopic] = useState("all");
  const [mode, setMode] = useState("mixed");
  const [count, setCount] = useState(5);

  const [phase, setPhase] = useState("setup"); // "setup" | "active" | "summary"
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [expandedReviewIds, setExpandedReviewIds] = useState(() => new Set());

  const currentQuestion = questions[currentIndex] ?? null;
  const currentAnswer = currentQuestion
    ? answers.find((a) => a.questionId === currentQuestion.id) ?? null
    : null;
  const isAnswered = Boolean(currentAnswer);

  const score = answers.filter((a) => a.isCorrect).length;
  const activeTopicMeta = TOPICS.find((item) => item.id === topic) ?? TOPICS[0];

  const startQuiz = useCallback(
    (nextTopic = topic, nextMode = mode, nextCount = count) => {
      const generated = generateQuiz({
        topic: nextTopic,
        mode: nextMode,
        count: nextCount,
      });
      setQuestions(generated);
      setCurrentIndex(0);
      setAnswers([]);
      setExpandedReviewIds(new Set());
      setPhase("active");
      window.scrollTo(0, 0);
    },
    [topic, mode, count]
  );

  const handleSelectOption = useCallback(
    (optionId) => {
      if (!currentQuestion || isAnswered) return;
      const picked = currentQuestion.options.find((opt) => opt.id === optionId);
      if (!picked) return;

      setAnswers((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          shapeKey: currentQuestion.shapeKey,
          shapeTitle: currentQuestion.shapeTitle,
          typeLabel: currentQuestion.typeLabel,
          prompt: currentQuestion.prompt,
          selectedId: picked.id,
          selectedLabel: picked.label,
          correctId: currentQuestion.correctId,
          correctLabel:
            currentQuestion.options.find((o) => o.isCorrect)?.label ?? "",
          isCorrect: picked.isCorrect,
          explanation: currentQuestion.explanation,
        },
      ]);
    },
    [currentQuestion, isAnswered]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo(0, 0);
    } else {
      setPhase("summary");
      window.scrollTo(0, 0);
    }
  }, [currentIndex, questions.length]);

  const handleExit = () => {
    setPhase("setup");
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers([]);
    setExpandedReviewIds(new Set());
    window.scrollTo(0, 0);
  };

  const toggleReviewExplanation = (qId) => {
    setExpandedReviewIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) {
        next.delete(qId);
      } else {
        next.add(qId);
      }
      return next;
    });
  };

  useEffect(() => {
    if (phase !== "active" || !currentQuestion) return;

    function handleKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const tagName = e.target?.tagName?.toLowerCase();
      if (tagName === "input" || tagName === "textarea" || tagName === "select") {
        return;
      }

      if (!isAnswered) {
        const keyMap = {
          1: "A",
          2: "B",
          3: "C",
          4: "D",
          a: "A",
          b: "B",
          c: "C",
          d: "D",
        };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped) {
          e.preventDefault();
          handleSelectOption(mapped);
        }
      } else if (e.key === "Enter") {
        if (tagName === "button" || tagName === "a") return;
        e.preventDefault();
        handleNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, currentQuestion, isAnswered, handleSelectOption, handleNext]);

  if (phase === "setup") {
    return (
      <div className={s.page}>
        <div className={`container ${s.setupWrap}`}>
          <header className={s.setupHead}>
            <h1 className={s.setupTitle}>Latihan Geometri 3D</h1>
            <p className={s.setupDesc}>
              Uji pemahamanmu lewat soal acak tebak jaring-jaring 3D, hitung
              rumus volume serta luas, dan konsep bangun ruang.
            </p>
          </header>

          <section className={s.setupCard} aria-label="Pengaturan latihan">
            <div className={s.optionGroup}>
              <h2 className={s.groupLabel}>Topik</h2>
              <div
                className={s.segGridThree}
                role="group"
                aria-label="Pilih topik bangun ruang"
              >
                {TOPICS.map((item) => {
                  const active = topic === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      aria-pressed={active}
                      className={`${s.segBtn} ${active ? s.segBtnActive : ""}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={s.optionGroup}>
              <h2 className={s.groupLabel}>Tipe Soal</h2>
              <div
                className={s.segGridThree}
                role="group"
                aria-label="Pilih tipe soal"
              >
                {MODES.map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      aria-pressed={active}
                      className={`${s.segBtn} ${active ? s.segBtnActive : ""}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={s.optionGroup}>
              <h2 className={s.groupLabel}>Jumlah Soal</h2>
              <div
                className={s.segGridTwo}
                role="group"
                aria-label="Pilih jumlah soal"
              >
                {COUNTS.map((item) => {
                  const active = count === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCount(item.id)}
                      aria-pressed={active}
                      className={`${s.segBtn} ${active ? s.segBtnActive : ""}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={s.setupAction}>
              <p className={s.scopeSummary} aria-live="polite">
                {activeTopicMeta.scopeText}
              </p>
              <button
                type="button"
                className="btn btnPrimary"
                onClick={() => startQuiz()}
              >
                Mulai Latihan
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (phase === "summary") {
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const isGoodScore = accuracy >= 60;
    const feedback =
      accuracy >= 80
        ? "Pemahamanmu sudah sangat solid pada sesi ini."
        : accuracy >= 60
          ? "Cukup baik. Periksa pembahasan soal yang masih keliru lalu coba lagi."
          : "Gunakan viewer 3D untuk mengamati bentuk dan rumus tiap bangun sebelum mengulang.";

    return (
      <div className={s.page}>
        <div className={`container ${s.summaryWrap}`}>
          <section className={s.scoreCard} aria-label="Ringkasan hasil latihan">
            <div className={s.scoreHead}>
              <div>
                <h1 className={s.summaryTitle}>Ringkasan Hasil</h1>
                <p className={s.summaryFeedback}>{feedback}</p>
              </div>
              <div className={s.scoreStat}>
                <span className={s.scoreValue}>
                  {score}/{total}
                </span>
                <span
                  className={`${s.scoreAccuracy} ${
                    isGoodScore ? s.scoreAccuracyGood : s.scoreAccuracyLow
                  }`}
                >
                  {accuracy}% benar
                </span>
              </div>
            </div>

            <div className={s.summaryActions}>
              <button
                type="button"
                className="btn btnPrimary"
                onClick={() => startQuiz()}
              >
                Latihan Baru
              </button>
              <button
                type="button"
                className="btn btnOutline"
                onClick={handleExit}
              >
                Ubah Pengaturan
              </button>
              <Link
                to="/shapes"
                className="btn btnOutline"
                onClick={() => window.scrollTo(0, 0)}
              >
                Buka Katalog
              </Link>
            </div>
          </section>

          <section className={s.reviewSection} aria-label="Daftar jawaban">
            <h2 className={s.reviewHeading}>Rincian Soal</h2>
            <ol className={s.reviewList}>
              {answers.map((item, idx) => {
                const isExpanded = expandedReviewIds.has(item.questionId);
                return (
                  <li
                    key={item.questionId}
                    className={`${s.reviewItem} ${item.isCorrect ? s.reviewCorrect : s.reviewWrong}`}
                  >
                    <div className={s.reviewStatus} aria-hidden="true">
                      {item.isCorrect ? (
                        <FiCheck size={16} />
                      ) : (
                        <FiX size={16} />
                      )}
                    </div>

                    <div className={s.reviewBody}>
                      <div className={s.reviewMeta}>
                        <span className={s.reviewIndex}>Soal {idx + 1}</span>
                        <span className={s.reviewSep} aria-hidden="true">
                          ·
                        </span>
                        <span>{item.shapeTitle}</span>
                        <span className={s.reviewSep} aria-hidden="true">
                          ·
                        </span>
                        <span>{item.typeLabel}</span>
                      </div>

                      <p className={s.reviewPrompt}>{item.prompt}</p>

                      <div className={s.reviewAnswers}>
                        <span>
                          Jawabanmu:{" "}
                          <strong
                            className={
                              item.isCorrect
                                ? s.ansTextCorrect
                                : s.ansTextWrong
                            }
                          >
                            {item.selectedLabel}
                          </strong>
                        </span>
                        {!item.isCorrect && (
                          <>
                            <span className={s.reviewSep} aria-hidden="true">
                              ·
                            </span>
                            <span>
                              Benar:{" "}
                              <strong className={s.ansTextCorrect}>
                                {item.correctLabel}
                              </strong>
                            </span>
                          </>
                        )}
                      </div>

                      {item.explanation && (
                        <div className={s.reviewExplainWrap}>
                          <button
                            type="button"
                            className={s.reviewToggleBtn}
                            aria-expanded={isExpanded}
                            onClick={() =>
                              toggleReviewExplanation(item.questionId)
                            }
                          >
                            <span>
                              {isExpanded
                                ? "Tutup pembahasan"
                                : "Lihat pembahasan"}
                            </span>
                            <FiChevronDown
                              size={14}
                              className={`${s.reviewChevron} ${
                                isExpanded ? s.reviewChevronOpen : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          {isExpanded && (
                            <div className={s.reviewExplainBox}>
                              <p className={s.reviewExplainSummary}>
                                {item.explanation.summary}
                              </p>
                              {item.explanation.steps?.length > 0 && (
                                <div className={s.reviewExplainSteps}>
                                  {item.explanation.steps.map((step, sIdx) => (
                                    <div key={sIdx} className={s.stepLine}>
                                      {step}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <Link
                      to={`/shape/${item.shapeKey}`}
                      className={`${s.reviewLink} ${
                        item.isCorrect ? s.reviewLinkQuiet : ""
                      }`}
                      onClick={() => window.scrollTo(0, 0)}
                    >
                      <span>Buka Viewer</span>
                      <FiExternalLink size={13} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    );
  }

  // Active quiz phase
  if (!currentQuestion) return null;

  const stageTargetProgress = isAnswered
    ? currentQuestion.answeredProgress
    : currentQuestion.initialProgress;
  const hasDimensions = currentQuestion.dimSummary?.length > 0;

  return (
    <div className={s.page}>
      <div className={`container ${s.activeWrap}`}>
        {/* Clean Borderless Progress Strip */}
        <header className={s.topBar}>
          <div className={s.topBarMeta}>
            <span className={s.progressText}>
              Soal {currentIndex + 1}/{questions.length}
            </span>
            <span className={s.scoreText}>Skor: {score}</span>
          </div>

          <div
            className={s.segmentTrack}
            style={{ "--seg-count": questions.length }}
            role="progressbar"
            aria-label="Progres pengerjaan latihan"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={currentIndex + (isAnswered ? 1 : 0)}
          >
            {questions.map((q, idx) => {
              const ans = answers.find((a) => a.questionId === q.id);
              let segClass = s.segmentPending;
              if (ans) {
                segClass = ans.isCorrect ? s.segmentCorrect : s.segmentWrong;
              } else if (idx === currentIndex) {
                segClass = s.segmentActive;
              }
              return <span key={q.id} className={`${s.segment} ${segClass}`} />;
            })}
          </div>

          <button type="button" className={s.exitBtn} onClick={handleExit}>
            Keluar
          </button>
        </header>

        {/* Two-column Workspace */}
        <div className={s.quizGrid}>
          {/* Left Visual Column */}
          <div className={s.visualCol}>
            {currentQuestion.visualKind === "3d" ? (
              <div className={s.stageBox}>
                <Suspense fallback={<StageLoading />}>
                  <QuizStage3D
                    key={currentQuestion.id}
                    questionId={currentQuestion.id}
                    shapeKey={currentQuestion.shapeKey}
                    dimensions={currentQuestion.dimensions}
                    materialMode={currentQuestion.materialMode}
                    initialProgress={currentQuestion.initialProgress}
                    targetProgress={stageTargetProgress}
                  />
                </Suspense>
              </div>
            ) : (
              <div className={s.svgBox}>
                <ShapeIllustration
                  shapeKey={currentQuestion.shapeKey}
                  className={s.svgIllustration}
                />
              </div>
            )}

            {hasDimensions ? (
              <div className={s.dataCard}>
                <div className={s.dimBlock}>
                  <span className={s.dataTitle}>Dimensi Diketahui</span>
                  <div className={s.dimChips}>
                    {currentQuestion.dimSummary.map((item) => (
                      <span key={item} className={s.dimChip}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                {currentQuestion.note && (
                  <p className={s.dataNote}>{currentQuestion.note}</p>
                )}
              </div>
            ) : (
              currentQuestion.note && (
                <p className={s.stageNote}>{currentQuestion.note}</p>
              )
            )}
          </div>

          {/* Right Question & Options Column */}
          <div className={s.questionCol}>
            <div className={s.questionHead}>
              <span className={s.typeLabel}>{currentQuestion.typeLabel}</span>
              <h2 className={s.questionText}>{currentQuestion.prompt}</h2>
            </div>

            <div
              className={s.optionsList}
              role="group"
              aria-label="Pilihan jawaban"
            >
              {currentQuestion.options.map((opt) => {
                const isSelected = currentAnswer?.selectedId === opt.id;
                const isRightOption = opt.isCorrect;

                let stateClass = "";
                if (isAnswered) {
                  if (isRightOption) {
                    stateClass = s.optionCorrect;
                  } else if (isSelected && !isRightOption) {
                    stateClass = s.optionWrong;
                  } else {
                    stateClass = s.optionMuted;
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${s.optionBtn} ${stateClass}`}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(opt.id)}
                  >
                    <span className={s.optionKey}>{opt.id}</span>
                    <span className={s.optionLabel}>{opt.label}</span>
                    {isAnswered && isRightOption && (
                      <FiCheck
                        size={18}
                        className={s.optionIcon}
                        aria-label="Jawaban benar"
                      />
                    )}
                    {isAnswered && isSelected && !isRightOption && (
                      <FiX
                        size={18}
                        className={s.optionIcon}
                        aria-label="Jawaban salah"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {!isAnswered && (
              <p className={s.shortcutHint}>
                Pintasan keyboard: A-D atau 1-4 untuk menjawab, Enter untuk
                lanjut.
              </p>
            )}

            {isAnswered && (
              <section
                className={s.explanationBox}
                aria-live="polite"
                aria-label="Pembahasan jawaban"
              >
                <div
                  className={`${s.explanationStatus} ${
                    currentAnswer.isCorrect ? s.statusOk : s.statusBad
                  }`}
                >
                  {currentAnswer.isCorrect ? (
                    <>
                      <FiCheck size={16} aria-hidden="true" />
                      <span>Jawaban Benar</span>
                    </>
                  ) : (
                    <>
                      <FiX size={16} aria-hidden="true" />
                      <span>
                        Kurang Tepat. Jawaban benar: {currentAnswer.correctId} (
                        {currentAnswer.correctLabel})
                      </span>
                    </>
                  )}
                </div>

                <p className={s.explanationSummary}>
                  {currentQuestion.explanation.summary}
                </p>

                {currentQuestion.explanation.steps?.length > 0 && (
                  <div className={s.explanationSteps}>
                    {currentQuestion.explanation.steps.map((step, idx) => (
                      <div key={idx} className={s.stepLine}>
                        {step}
                      </div>
                    ))}
                  </div>
                )}

                <div className={s.explanationActions}>
                  <button
                    type="button"
                    className="btn btnPrimary"
                    onClick={handleNext}
                  >
                    <span>
                      {currentIndex + 1 < questions.length
                        ? "Soal Berikutnya"
                        : "Lihat Ringkasan"}
                    </span>
                    <FiArrowRight size={16} aria-hidden="true" />
                  </button>

                  <Link
                    to={`/shape/${currentQuestion.shapeKey}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.viewerLink}
                  >
                    <span>Buka Viewer {currentQuestion.shapeTitle}</span>
                    <FiExternalLink size={14} aria-hidden="true" />
                  </Link>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
