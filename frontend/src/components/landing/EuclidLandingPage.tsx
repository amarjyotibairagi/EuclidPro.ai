"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Database,
  FileText,
  FolderKanban,
  Globe,
  LineChart,
  Shield,
  Sun,
  Moon,
  Users,
  Zap
} from "lucide-react";
import LoginPanel from "./LoginPanel";
import SignupPanel from "./SignupPanel";
import HeroSignalCanvas from "./HeroSignalCanvas";
import MagneticLogo from "./MagneticLogo";

type RevealStyle = React.CSSProperties & {
  "--reveal-delay"?: string;
  "--reveal-distance"?: string;
};

export default function EuclidLandingPage() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [isRtl, setIsRtl] = useState(false);
  const heroLogoRef = useRef<HTMLDivElement>(null);

  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("euclid_workspace_theme");
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsDark(saved === "dark");
    }
  }, []);

  useEffect(() => {
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-reveal]"));
    if (!revealTargets.length) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      revealTargets.forEach((target) => {
        target.dataset.revealVisible = "true";
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.revealVisible = "true";
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.16
      }
    );

    revealTargets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("euclid_workspace_theme", next ? "dark" : "light");
      return next;
    });
  };

  const platformCapabilities = [
    {
      title: isRtl ? "استوديو إنشاء الدورات" : "AI Course Studio",
      desc: isRtl
        ? "حوّل اسم الدورة والتعليمات والمواد المرجعية إلى مخطط وحدات ومخطط شرائح قابل للمراجعة."
        : "Turn a course name, instructions, and reference material into reviewable module and slide blueprints.",
      icon: BookOpen
    },
    {
      title: isRtl ? "الدورات والتعيينات" : "Courses & Assignments",
      desc: isRtl
        ? "اعرض الدورات، عيّنها للمستخدمين حسب النطاق، وتابع التعيينات النشطة والمكتملة."
        : "Manage visible courses, assign them to in-scope users, and track active and completed assignments.",
      icon: FolderKanban
    },
    {
      title: isRtl ? "تجربة المتعلم" : "Learner Delivery",
      desc: isRtl
        ? "يوفر تطبيق المتعلم الدورات المخصصة، التقدم، الشهادات، الملف الشخصي، والتنزيلات."
        : "Learners get assigned courses, progress tracking, certificates, profile access, and downloads.",
      icon: Users
    },
    {
      title: isRtl ? "التحقق من الكفاءة" : "Competency Verification",
      desc: isRtl
        ? "يدير المسؤولون والمديرون الكفاءات، المصفوفات، الأدلة، الدرجات، والمراجعات."
        : "Admins and managers maintain competencies, matrices, evidence, scores, and review records.",
      icon: Shield
    },
    {
      title: isRtl ? "الشهادات والامتثال" : "Certificates & Compliance",
      desc: isRtl
        ? "اربط قواعد الشهادات بسجلات المتعلم وصلاحية الشهادة ومتطلبات الامتثال."
        : "Connect certification rules to learner records, validity windows, and compliance requirements.",
      icon: Award
    },
    {
      title: isRtl ? "التقارير والتدقيق" : "Reports, Audit & Notifications",
      desc: isRtl
        ? "تابع مؤشرات التدريب، التقارير، سجل التدقيق، والتنبيهات التشغيلية من مكان واحد."
        : "Track training KPIs, reports, audit events, and operational notifications from one control layer.",
      icon: FileText
    }
  ];

  const workspaceCards = [
    {
      title: isRtl ? "وحدة المنصة" : "Platform Console",
      desc: isRtl
        ? "إدارة المستأجرين، الإعداد، مستخدمي المنصة، الدعم، الحوكمة، والتحليلات العامة."
        : "Tenant management, onboarding, platform users, support, governance, and cross-tenant analytics.",
      icon: Globe
    },
    {
      title: isRtl ? "مساحة مسؤول المستأجر" : "Tenant Admin Workspace",
      desc: isRtl
        ? "المستخدمون، الفرق، البيانات الأساسية، الامتثال، الدورات، الشهادات، التقارير، والإعدادات."
        : "Users, teams, master data, compliance, courses, certificates, reports, notifications, and settings.",
      icon: Database
    },
    {
      title: isRtl ? "مساحة المدير" : "Manager Workspace",
      desc: isRtl
        ? "عرض المستخدمين والدورات والتعيينات ضمن النطاق، مع التحقق من الكفاءة والتقارير."
        : "Scoped users, courses, assignments, competency verification, team dashboards, and manager reports.",
      icon: Shield
    },
    {
      title: isRtl ? "تطبيق المتعلم" : "Learner App",
      desc: isRtl
        ? "واجهة موجهة للمتعلم للدورات، التقدم، الشهادات، الملف الشخصي، والمواد المحملة."
        : "A learner-first experience for assigned courses, progress, certificates, profile, and downloads.",
      icon: Users
    }
  ];

  const courseLifecycle = [
    {
      title: isRtl ? "أدخل تفاصيل الدورة" : "Capture Course Input",
      desc: isRtl
        ? "اسم الدورة هو المطلوب فقط؛ يمكن إضافة الجمهور، القطاع، الموقع، التعليمات، والمواد المرجعية."
        : "Course name is the only required input; audience, sector, location, instructions, and references can refine the output.",
      icon: FileText
    },
    {
      title: isRtl ? "ولّد مخطط الوحدات" : "Generate Module Blueprint",
      desc: isRtl
        ? "يحدد Gemini البنية المنطقية للوحدات والموضوعات ونطاق التغطية قبل إنشاء الشرائح."
        : "Gemini plans modules, topics, boundaries, and mandatory coverage before slide content exists.",
      icon: Zap
    },
    {
      title: isRtl ? "راجع مخطط الشرائح" : "Review Slide Blueprint",
      desc: isRtl
        ? "تظهر الشرائح كنقاط تعلم قابلة للتحرير قبل الانتقال إلى محتوى التعلم النهائي."
        : "Slides are planned as editable learning points before the final learner-facing runtime is produced.",
      icon: LineChart
    },
    {
      title: isRtl ? "عيّن وتابع" : "Assign & Track",
      desc: isRtl
        ? "يقوم المسؤول أو المدير بتعيين الدورات للمستخدمين ومتابعة الحالة والتقدم."
        : "Admins and managers assign courses to users and track status, progress, completion, and evidence.",
      icon: Check
    }
  ];

  const heroStats = [
    { value: "4", label: isRtl ? "مساحات عمل حسب الدور" : "Role workspaces" },
    { value: "2", label: isRtl ? "مراحل تخطيط بالذكاء" : "AI planning stages" },
    { value: "1", label: isRtl ? "دورة تدريب كاملة" : "Training lifecycle" }
  ];

  const revealStyle = (index = 0, distance = 28): RevealStyle => ({
    "--reveal-delay": `${index * 90}ms`,
    "--reveal-distance": `${distance}px`
  });

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-300 ${
        isDark ? "bg-[#050914] text-white" : "bg-[#F7F7F2] text-[#0F3057]"
      } ${isRtl ? "rtl" : "ltr"}`}
      dir={isRtl ? "rtl" : "ltr"}
    >
      <header className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
        isDark
          ? "border-[#9beaf8]/20 bg-[#07111d]/70 text-white"
          : "border-[#DCE2DC] bg-[#ECEFE9]/70 text-[#0F3057]"
      }`}>
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3"
            aria-label="EuclidPro.ai home"
          >
            <div className="relative h-12 w-10">
              <Image
                src="/branding/euclid-logo.svg"
                alt="EuclidPro.ai logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <span className={`font-display text-2xl font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
              Euclid<span className={`font-normal transition-colors duration-300 ${isDark ? "text-[#9beaf8]" : "text-brand-teal"}`}>Pro.ai</span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsRtl(!isRtl)}
              className={`hidden items-center gap-1.5 rounded-radius-full border px-3 py-2 text-xs font-semibold transition-default sm:flex ${
                isDark
                  ? "border-[#9beaf8]/25 bg-[#9beaf8]/10 text-[#bff7ff] hover:border-[#f9e49b]/50 hover:text-white"
                  : "border-[#458296]/25 bg-[#458296]/10 text-[#2A6F80] hover:border-[#E5A93C]/50 hover:text-[#0F3057]"
              }`}
            >
              <Globe size={14} />
              <span>{isRtl ? "English" : "العربية"}</span>
            </button>
            
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              className={`p-2 rounded-radius-full transition-default flex items-center gap-1.5 text-xs font-medium border border-transparent hover:border-color-border-default cursor-pointer ${
                isDark
                  ? "text-[#bff7ff] hover:bg-white/5 hover:text-white"
                  : "text-[#2A6F80] hover:bg-black/5 hover:text-[#0F3057]"
              }`}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
              <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className={`rounded-radius-full px-4 py-2 text-sm font-semibold transition-default ${
                isDark
                  ? "text-[#bff7ff] hover:bg-white/5 hover:text-white"
                  : "text-[#2A6F80] hover:bg-black/5 hover:text-[#0F3057]"
              }`}
            >
              {isRtl ? "تسجيل الدخول" : "Login"}
            </button>
            <button
              type="button"
              onClick={() => setShowSignupModal(true)}
              className="rounded-radius-full bg-brand-gold px-5 py-2 text-sm font-bold text-brand-navy shadow-gold-glow transition-default hover:bg-brand-glow"
            >
              {isRtl ? "إنشاء حساب" : "Sign Up"}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative flex min-h-[calc(100svh-16px)] items-start justify-center overflow-hidden px-5 pb-16 pt-28 md:px-10 lg:items-center">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,9,20,0.08)_0%,rgba(5,9,20,0.38)_70%,#050914_100%)]" />
          <HeroSignalCanvas logoRef={heroLogoRef} isDark={isDark} />

          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-16 text-center lg:grid-cols-[0.72fr_1.28fr] lg:gap-8 lg:text-left">
            <div className="flex justify-center lg:-translate-x-12 lg:justify-center xl:-translate-x-16">
              <MagneticLogo ref={heroLogoRef} />
            </div>

            <div className="relative z-20 flex w-full min-w-0 flex-col items-center lg:items-start">
            <h1 className={`max-w-[980px] font-display text-4xl font-bold leading-tight sm:text-6xl lg:text-7xl transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
              {isRtl ? (
                <>
                  أنشئ الدورات. عيّن التعلم. أثبت الكفاءة.
                </>
              ) : (
                <>
                  Create courses. Assign learning. Prove competency.
                </>
              )}
            </h1>

            <p className={`mt-7 max-w-[880px] text-base leading-8 sm:text-xl transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
              {isRtl
                ? "تبدأ EuclidPro.ai بمنصة تدريب عملية: أنشئ دورة بالذكاء الاصطناعي، راجع مخطط الوحدات والشرائح، عيّنها للمستخدمين، تابع التقدم، واحفظ سجلات الشهادات والامتثال."
                : "EuclidPro.ai starts as a practical training operations platform: create AI-assisted courses, review module and slide blueprints, assign learning, track progress, and maintain certificate-ready compliance records."}
            </p>

            <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start">
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-radius-full bg-brand-gold px-8 py-3.5 text-base font-bold text-brand-navy shadow-gold-glow transition-default hover:bg-brand-glow sm:w-auto"
              >
                <span>{isRtl ? "تسجيل الدخول" : "Login"}</span>
                <ArrowRight size={18} className={isRtl ? "rotate-180" : ""} />
              </button>
              <button
                type="button"
                onClick={() => document.getElementById("training-platform")?.scrollIntoView({ behavior: "smooth" })}
                className={`w-full rounded-radius-full border px-8 py-3.5 text-base font-semibold backdrop-blur-md transition-default sm:w-auto ${
                  isDark
                    ? "border-[#9beaf8]/40 bg-[#9beaf8]/10 text-[#e6fcff] hover:border-brand-gold/60 hover:bg-white/10"
                    : "border-[#458296]/40 bg-[#458296]/10 text-[#0F3057] hover:border-brand-gold/60 hover:bg-black/5"
                }`}
              >
                {isRtl ? "استكشف منصة التدريب" : "Explore Training Platform"}
              </button>
            </div>

            <div className={`mt-12 grid w-full max-w-[880px] grid-cols-3 gap-3 border-t pt-7 transition-colors duration-300 ${isDark ? "border-[#9beaf8]/15" : "border-[#DCE2DC]"}`}>
              {heroStats.map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <div className={`font-display text-2xl font-bold transition-colors duration-300 ${isDark ? "text-brand-glow" : "text-brand-gold"}`}>{stat.value}</div>
                  <div className={`mt-1 text-xs font-semibold uppercase tracking-wide transition-colors duration-300 ${isDark ? "text-[#bff7ff]" : "text-[#2A6F80]"}`}>{stat.label}</div>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>

        <section id="training-platform" className={`relative border-y px-5 py-20 md:px-10 transition-colors duration-300 ${
          isDark
            ? "border-[#9beaf8]/15 bg-[#07111d]"
            : "border-[#DCE2DC] bg-[#ECEFE9]"
        }`}>
          <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div
                data-scroll-reveal="fade-up"
                style={revealStyle(0)}
                className="space-y-5"
              >
                <div className="inline-flex rounded-radius-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-glow">
                  {isRtl ? "ما يعمل داخل المنصة" : "What the platform does"}
                </div>
                <h2 className={`font-display text-3xl font-bold leading-tight sm:text-5xl transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
                  {isRtl ? "دورة التدريب كاملة من الإنشاء إلى الإثبات." : "The training lifecycle, from creation to proof."}
                </h2>
                <p className={`text-base leading-8 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
                  {isRtl
                    ? "تركز النسخة الحالية على العمليات التدريبية: استوديو إنشاء الدورات، مكتبة الدورات، التعيينات، تجربة المتعلم، التحقق من الكفاءة، الشهادات، التقارير، وسجل التدقيق."
                    : "The current build focuses on training operations: course creation, course catalog, assignments, learner delivery, competency verification, certificates, reports, notifications, and audit records."}
                </p>
                <div className="flex flex-wrap gap-2">
                {["Studio", "Courses", "Assignments", "Learner App", "Certificates", "Reports"].map((item, index) => (
                  <span
                    key={item}
                    data-scroll-reveal="fade-up"
                    style={revealStyle(index + 1, 14)}
                    className={`rounded-radius-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300 ${
                    isDark
                      ? "border-[#9beaf8]/25 bg-white/5 text-[#bff7ff]"
                      : "border-[#458296]/25 bg-white/40 text-[#2A6F80]"
                  }`}>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {platformCapabilities.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    data-scroll-reveal={index % 2 === 0 ? "fade-left" : "fade-right"}
                    style={revealStyle(index + 2, 34)}
                    className={`landing-scroll-card group rounded-radius-lg border p-5 shadow-[0_18px_60px_rgba(0,0,0,0.22)] backdrop-blur-md transition-default ${
                      isDark
                        ? "border-[#9beaf8]/20 bg-white/[0.055] hover:border-brand-gold/50 hover:bg-white/[0.08] hover:shadow-[0_0_34px_rgba(155,234,248,0.12)]"
                        : "border-[#DCE2DC] bg-white hover:border-brand-gold/50 hover:bg-white/80 hover:shadow-[0_0_34px_rgba(69,130,150,0.12)]"
                    }`}
                  >
                    <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-radius-md border transition-default ${
                      isDark
                        ? "border-[#9beaf8]/25 bg-[#9beaf8]/10 text-[#bff7ff] group-hover:border-brand-gold/50 group-hover:text-brand-glow"
                        : "border-[#458296]/25 bg-[#458296]/10 text-[#2A6F80] group-hover:border-brand-gold/50 group-hover:text-brand-gold"
                    }`}>
                      <Icon size={20} />
                    </div>
                    <h3 className={`font-display text-lg font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>{step.title}</h3>
                    <p className={`mt-2 text-sm leading-6 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className={`px-5 py-20 md:px-10 transition-colors duration-300 ${isDark ? "bg-[#050914]" : "bg-[#F7F7F2]"}`}>
          <div className="mx-auto max-w-[1440px] space-y-10">
            <div
              data-scroll-reveal="fade-up"
              style={revealStyle(0)}
              className="max-w-3xl space-y-4"
            >
              <h2 className={`font-display text-3xl font-bold sm:text-5xl transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
                {isRtl ? "مساحات عمل مختلفة لنفس مصدر الحقيقة." : "Different workspaces. One source of truth."}
              </h2>
              <p className={`text-base leading-8 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
                {isRtl
                  ? "يعرض كل مستخدم ما يحتاجه فقط: إدارة المنصة، إدارة المستأجر، نطاق المدير، أو تجربة المتعلم."
                  : "Each user sees the workspace that matches their role: platform administration, tenant operations, scoped manager control, or learner self-service."}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {workspaceCards.map((mod, index) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    data-scroll-reveal="fade-up"
                    style={revealStyle(index + 1, 24)}
                    className={`landing-scroll-card rounded-radius-lg border p-5 transition-default ${
                      isDark
                        ? "border-[#9beaf8]/15 bg-[#0c1d30]/50 hover:border-[#9beaf8]/40 hover:bg-[#0c1d30]/70"
                        : "border-[#DCE2DC] bg-[#ECEFE9] hover:border-[#2A6F80] hover:bg-[#F4F5F0]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-radius-md ${
                        isDark ? "bg-[#9beaf8]/10 text-[#bff7ff]" : "bg-[#458296]/10 text-[#2A6F80]"
                      }`}>
                        <Icon size={19} />
                      </div>
                      <div>
                        <h3 className={`font-display text-base font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>{mod.title}</h3>
                        <p className={`mt-1 text-sm leading-6 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>{mod.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`rounded-radius-lg border p-5 md:p-6 transition-colors duration-300 ${
              isDark
                ? "border-[#9beaf8]/15 bg-[#0c1d30]/45"
                : "border-[#DCE2DC] bg-[#ECEFE9]"
            }`}
              data-scroll-reveal="fade-up"
              style={revealStyle(0, 26)}
            >
              <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-brand-gold">
                    {isRtl ? "كيف تتحرك الدورة داخل النظام" : "How a course moves through the system"}
                  </div>
                  <h3 className={`mt-2 font-display text-2xl font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
                    {isRtl ? "من فكرة تدريب إلى سجل قابل للمراجعة." : "From training idea to reviewable record."}
                  </h3>
                </div>
                <p className={`max-w-xl text-sm leading-6 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
                  {isRtl
                    ? "الهدف هو إبقاء الإنسان في المراجعة: الذكاء الاصطناعي يخطط، والمستخدم يراجع قبل التعيين والتتبع."
                    : "The workflow keeps humans in review: AI plans, users approve, then the organization assigns and tracks the learning."}
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {courseLifecycle.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      data-scroll-reveal="fade-up"
                      style={revealStyle(index + 1, 22)}
                      className={`landing-flow-step landing-scroll-card rounded-radius-md border p-4 transition-colors duration-300 ${
                        isDark
                          ? "border-[#9beaf8]/15 bg-white/[0.04]"
                          : "border-[#DCE2DC] bg-white/70"
                      }`}
                    >
                      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-radius-md ${
                        isDark ? "bg-brand-gold/10 text-brand-glow" : "bg-brand-gold/15 text-brand-gold"
                      }`}>
                        <Icon size={17} />
                      </div>
                      <h4 className={`font-display text-sm font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
                        {item.title}
                      </h4>
                      <p className={`mt-2 text-xs leading-5 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className={`border-t px-5 py-16 md:px-10 transition-colors duration-300 ${
          isDark
            ? "border-[#9beaf8]/15 bg-[#07111d]"
            : "border-[#DCE2DC] bg-[#ECEFE9]"
        }`}>
          <div
            data-scroll-reveal="fade-up"
            style={revealStyle(0, 24)}
            className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center"
          >
            <div
              data-scroll-reveal="scale-in"
              style={revealStyle(1, 0)}
              className="flex h-14 w-14 items-center justify-center rounded-radius-full border border-brand-gold/40 bg-brand-gold/10 text-brand-glow"
            >
              <Check size={24} />
            </div>
            <h2 className={`font-display text-3xl font-bold transition-colors duration-300 ${isDark ? "text-white" : "text-brand-navy"}`}>
              {isRtl ? "جرّب المنصة حسب الدور." : "Preview the platform by role."}
            </h2>
            <p className={`max-w-2xl text-base leading-8 transition-colors duration-300 ${isDark ? "text-[#d8fbff]" : "text-[#586D7B]"}`}>
              {isRtl
                ? "افتح تسجيل الدخول واختر حساب تطوير لرؤية مساحة عمل مسؤول المنصة، مسؤول المستأجر، المدير، أو المتعلم."
                : "Open login and choose a development account to see the Platform Console, Tenant Admin Workspace, Manager Workspace, or Learner App."}
            </p>
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="rounded-radius-full bg-brand-gold px-8 py-3 text-base font-bold text-brand-navy shadow-gold-glow transition-default hover:bg-brand-glow"
            >
              {isRtl ? "افتح تسجيل الدخول" : "Open Login"}
            </button>
          </div>
        </section>
      </main>

      <footer className={`border-t px-5 py-9 text-xs md:px-10 transition-colors duration-300 ${
        isDark
          ? "border-[#9beaf8]/15 bg-[#050914] text-[#bff7ff]"
          : "border-[#DCE2DC] bg-[#F7F7F2] text-[#586D7B]"
      }`}>
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 md:flex-row">
          <div>&copy; 2026 EuclidPro.ai. {isRtl ? "منصة تدريب وأعمال ذكية." : "Training first. Business platform next."}</div>
          <div className="flex gap-5">
            <span>{isRtl ? "الشروط" : "Terms"}</span>
            <span>{isRtl ? "الخصوصية" : "Privacy"}</span>
            <span>{isRtl ? "الدعم" : "Support"}</span>
          </div>
        </div>
      </footer>

      {showLoginModal && (
        <LoginPanel
          onClose={() => setShowLoginModal(false)}
          onSuccess={() => setShowLoginModal(false)}
        />
      )}

      {showSignupModal && (
        <SignupPanel
          onClose={() => setShowSignupModal(false)}
        />
      )}
    </div>
  );
}
