import React from "react";
import { BackgroundArtifact, BackgroundArtifactStyle } from "./theme-types";

export const ArtifactRegistry: Record<BackgroundArtifactStyle, BackgroundArtifact> = {
    none: {
        id: "none",
        name: "None",
        description: "Clean canvas without any background artifacts.",
        portraitVariant: () => null,
        landscapeVariant: () => null
    },
    leaves: {
        id: "leaves",
        name: "Leaves",
        description: "Elegant cascading leaves and organic leafy branches with soft multi-color gradients.",
        portraitVariant: () => (
            <svg
                viewBox="0 0 375 812"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="leavesGradPort" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #14b8a6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_ACCENT, #10b981)" />
                    </linearGradient>
                    <linearGradient id="leavesAccentGradPort" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_SECONDARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_PRIMARY, #14b8a6)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#leavesGradPort)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    {/* Primary vertical branch */}
                    <path d="M 20 40 C 50 160 10 320 60 480 C 80 580 50 680 40 760" strokeWidth="2" />

                    {/* Rich leaf clusters with vein details */}
                    <g fill="url(#leavesGradPort)" fillOpacity={0.4}>
                        {/* Leaf 1 */}
                        <path d="M 28 100 C 60 90 80 110 75 130 C 50 140 35 120 28 100 Z" />
                        <path d="M 28 100 Q 52 115 75 130" strokeWidth="1" strokeOpacity={0.6} />

                        {/* Leaf 2 */}
                        <path d="M 33 220 C -5 200 -20 230 -10 250 C 15 250 25 235 33 220 Z" />
                        <path d="M 33 220 Q 11 235 -10 250" strokeWidth="1" strokeOpacity={0.6} />

                        {/* Leaf 3 */}
                        <path d="M 38 340 C 75 330 90 360 80 375 C 55 380 45 360 38 340 Z" />
                        <path d="M 38 340 Q 59 355 80 375" strokeWidth="1" strokeOpacity={0.6} />

                        {/* Leaf 4 */}
                        <path d="M 49 460 C 10 450 -10 480 0 500 C 25 500 35 480 49 460 Z" />
                        <path d="M 49 460 Q 25 480 0 500" strokeWidth="1" strokeOpacity={0.6} />
                    </g>

                    {/* Wind-blown falling leaves accentuating depth */}
                    <g fill="url(#leavesAccentGradPort)" fillOpacity={0.3}>
                        <path d="M 280 150 C 310 140 320 160 300 170 Z" />
                        <path d="M 310 320 C 290 330 280 310 300 300 Z" />
                        <path d="M 220 540 C 250 530 260 550 240 560 Z" />
                    </g>
                </g>
            </svg>
        ),
        landscapeVariant: () => (
            <svg
                viewBox="0 0 1024 768"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="leavesGradLand" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #14b8a6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_ACCENT, #10b981)" />
                    </linearGradient>
                    <linearGradient id="leavesAccentGradLand" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_SECONDARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_PRIMARY, #14b8a6)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#leavesGradLand)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {/* Left hanging branch */}
                    <path d="M -20 80 Q 150 120 220 300" strokeWidth="2.5" />
                    <g fill="url(#leavesGradLand)" fillOpacity={0.35}>
                        <path d="M 60 95 C 110 80 130 110 120 130 C 80 135 65 115 60 95 Z" />
                        <path d="M 120 160 C 180 150 190 190 170 210 C 130 210 120 180 120 160 Z" />
                        <path d="M 180 230 C 240 230 240 280 210 290 C 180 280 175 250 180 230 Z" />
                    </g>

                    {/* Right hanging branch */}
                    <path d="M 1044 180 Q 850 220 780 450" strokeWidth="2.5" />
                    <g fill="url(#leavesGradLand)" fillOpacity={0.35}>
                        <path d="M 940 195 C 890 180 870 210 880 230 C 920 235 935 215 940 195 Z" />
                        <path d="M 860 260 C 800 250 790 290 810 310 C 850 310 860 280 860 260 Z" />
                    </g>

                    {/* Bottom-left corner branch cluster */}
                    <path d="M -30 798 C 120 760 180 660 160 550" strokeWidth="2" />
                    <g fill="url(#leavesAccentGradLand)" fillOpacity={0.25}>
                        <path d="M 40 780 C 80 750 100 770 85 790 Z" />
                        <path d="M 90 730 C 140 700 150 730 130 750 Z" />
                    </g>
                </g>
            </svg>
        )
    },
    autumn: {
        id: "autumn",
        name: "Autumn",
        description: "Breathtaking warm maple foliage sways with rich golden-orange red gradients.",
        portraitVariant: () => (
            <svg
                viewBox="0 0 375 812"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="autumnGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f97316" /> {/* orange-500 */}
                        <stop offset="50%" stopColor="#eab308" /> {/* gold-500 */}
                        <stop offset="100%" stopColor="#ef4444" /> {/* red-500 */}
                    </linearGradient>
                </defs>
                <g stroke="url(#autumnGold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    {/* Falling maple leaves vectors */}
                    <g fill="url(#autumnGold)" fillOpacity={0.45}>
                        {/* Maple Leaf 1 - top left */}
                        <path d="M 60 120 C 40 100 35 130 50 145 C 30 155 45 180 65 170 C 85 180 100 155 80 145 C 95 130 90 100 70 120 Z" />
                        <path d="M 65 145 Q 65 175 60 185" strokeWidth="1" />

                        {/* Maple Leaf 2 - center right */}
                        <path d="M 300 350 C 280 330 275 360 290 375 C 270 385 285 410 305 400 C 325 410 340 385 320 375 C 335 360 330 330 310 350 Z" />
                        <path d="M 305 375 Q 305 405 300 415" strokeWidth="1" />

                        {/* Maple Leaf 3 - bottom left */}
                        <path d="M 120 580 C 100 560 95 590 110 605 C 90 615 105 640 125 630 C 145 640 160 615 140 605 C 155 590 150 560 130 580 Z" />
                        <path d="M 125 605 Q 125 635 120 645" strokeWidth="1" />
                    </g>

                    {/* Dynamic falling leaves swirls */}
                    <path d="M 300 100 Q 150 150 250 250" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
                    <path d="M 50 450 Q 200 500 100 600" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.4" />
                </g>
            </svg>
        ),
        landscapeVariant: () => (
            <svg
                viewBox="0 0 1024 768"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="autumnGoldLand" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ef4444" /> {/* red-500 */}
                        <stop offset="50%" stopColor="#f97316" /> {/* orange-500 */}
                        <stop offset="100%" stopColor="#eab308" /> {/* gold-500 */}
                    </linearGradient>
                </defs>
                <g stroke="url(#autumnGoldLand)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {/* Corner foliage clusters */}
                    <g fill="url(#autumnGoldLand)" fillOpacity={0.45}>
                        {/* Top-Left Cluster */}
                        <path d="M 80 80 C 40 40 30 100 60 130 C 20 150 50 200 90 180 C 130 200 160 150 120 130 C 150 100 140 40 100 80 Z" />
                        <path d="M 944 688 C 904 648 894 708 924 738 C 884 758 914 808 954 788 C 994 808 1024 758 984 738 C 1014 708 1004 648 964 688 Z" />
                    </g>

                    {/* Intersecting wind trails */}
                    <path d="M -50 200 C 300 150 600 350 1100 100" strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.4" />
                    <path d="M -50 550 C 350 600 700 450 1100 650" strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.4" />
                </g>
            </svg>
        )
    },
    abstract: {
        id: "abstract",
        name: "Abstract",
        description: "Creative flowing organic waves and layered geometric overlays with gorgeous color sweeps.",
        portraitVariant: () => (
            <svg
                viewBox="0 0 375 812"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="abstractGradPort1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_SECONDARY, #a855f7)" />
                    </linearGradient>
                    <linearGradient id="abstractGradPort2" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_SECONDARY, #a855f7)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_ACCENT, #14b8a6)" />
                    </linearGradient>
                </defs>
                <path d="M -50 812 C 100 740 200 840 375 720 L 375 850 L -50 850 Z" fill="url(#abstractGradPort1)" fillOpacity={0.25} />
                <path d="M -10 812 C 80 680 220 780 395 610 L 395 850 L -10 850 Z" fill="url(#abstractGradPort2)" fillOpacity={0.18} />
                <circle cx="80" cy="180" r="60" fill="url(#abstractGradPort1)" fillOpacity={0.08} />
                <circle cx="300" cy="240" r="90" fill="url(#abstractGradPort2)" fillOpacity={0.06} />
            </svg>
        ),
        landscapeVariant: () => (
            <svg
                viewBox="0 0 1024 768"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="abstractGradLand1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_ACCENT, #14b8a6)" />
                    </linearGradient>
                    <linearGradient id="abstractGradLand2" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_SECONDARY, #a855f7)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_PRIMARY, #3b82f6)" />
                    </linearGradient>
                </defs>
                <path d="M -100 768 C 250 620 500 850 1124 480 L 1124 800 L -100 800 Z" fill="url(#abstractGradLand1)" fillOpacity={0.25} />
                <path d="M -50 768 C 300 520 650 760 1150 560 L 1150 800 L -50 800 Z" fill="url(#abstractGradLand2)" fillOpacity={0.16} />
                <circle cx="900" cy="150" r="180" stroke="url(#abstractGradLand1)" strokeWidth="2.5" strokeOpacity={0.2} />
                <circle cx="850" cy="190" r="130" stroke="url(#abstractGradLand2)" strokeWidth="1.5" strokeOpacity={0.16} />
            </svg>
        )
    },
    corporate: {
        id: "corporate",
        name: "Corporate",
        description: "Professional alignment crosshairs, technical grids, and sharp diagonal frames.",
        portraitVariant: () => (
            <svg
                viewBox="0 0 375 812"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.15)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="corpGradPort" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_SECONDARY, #1d4ed8)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#corpGradPort)" strokeWidth="1.5" strokeOpacity={0.6}>
                    <line x1="20" y1="0" x2="20" y2="812" strokeWidth="0.75" strokeDasharray="1 5" />
                    <line x1="0" y1="120" x2="375" y2="120" strokeWidth="0.75" strokeDasharray="1 5" />
                    <line x1="0" y1="680" x2="375" y2="680" strokeWidth="0.75" strokeDasharray="1 5" />
                    <path d="M -10 80 L 140 80 L 170 50 L 385 50" strokeWidth="2" />
                    <path d="M 180 822 L 180 730 L 220 690 L 385 690" stroke="var(--ARTIFACT_SECONDARY, #1d4ed8)" strokeWidth="2.5" />
                    <rect x="236" y="746" width="120" height="40" rx="4" fill="url(#corpGradPort)" fillOpacity={0.12} strokeWidth="1" />
                    <circle cx="320" cy="180" r="20" strokeDasharray="4 4" />
                </g>
            </svg>
        ),
        landscapeVariant: () => (
            <svg
                viewBox="0 0 1024 768"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.15)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="corpGradLand" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #3b82f6)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_SECONDARY, #1d4ed8)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#corpGradLand)" strokeWidth="2" strokeOpacity={0.6}>
                    <g strokeWidth="0.75" strokeDasharray="2 8">
                        <line x1="100" y1="0" x2="100" y2="768" />
                        <line x1="500" y1="0" x2="500" y2="768" />
                        <line x1="900" y1="0" x2="900" y2="768" />
                        <line x1="0" y1="150" x2="1024" y2="150" />
                        <line x1="0" y1="550" x2="1024" y2="550" />
                    </g>
                    <path d="M 50 60 L 350 60 L 390 30 L 974 30" strokeWidth="2.5" />
                    <path d="M 974 708 L 674 708 L 634 738 L 50 738" stroke="var(--ARTIFACT_SECONDARY, #1d4ed8)" strokeWidth="2.5" />
                </g>
            </svg>
        )
    },
    modern: {
        id: "modern",
        name: "Modern",
        description: "Concentric circular orbits, HUD frames, and cyber constellation network traces in vibrant neon sweeps.",
        portraitVariant: () => (
            <svg
                viewBox="0 0 375 812"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="modernGradPort" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #2dd4bf)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_SECONDARY, #a855f7)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#modernGradPort)" strokeWidth="1.2">
                    <circle cx="375" cy="0" r="220" strokeDasharray="4 6" />
                    <circle cx="375" cy="0" r="160" />
                    <circle cx="375" cy="0" r="100" strokeWidth="2.5" />
                    <circle cx="375" cy="0" r="50" strokeDasharray="15 5" />
                    <line x1="135" y1="0" x2="175" y2="0" strokeWidth="2.5" />
                    <g stroke="var(--ARTIFACT_SECONDARY, #a855f7)" strokeWidth="2">
                        <line x1="40" y1="740" x2="120" y2="690" />
                        <line x1="120" y1="690" x2="180" y2="750" />
                        <circle cx="40" cy="740" r="6" fill="var(--ARTIFACT_SECONDARY, #a855f7)" />
                        <circle cx="120" cy="690" r="6" fill="var(--ARTIFACT_ACCENT, #2dd4bf)" />
                        <circle cx="180" cy="750" r="6" fill="var(--ARTIFACT_SECONDARY, #a855f7)" />
                    </g>
                </g>
            </svg>
        ),
        landscapeVariant: () => (
            <svg
                viewBox="0 0 1024 768"
                className="w-full h-full absolute inset-0 select-none pointer-events-none opacity-[var(--ARTIFACT_OPACITY,0.18)] transition-all duration-300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="modernGradLand" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--ARTIFACT_PRIMARY, #2dd4bf)" />
                        <stop offset="100%" stopColor="var(--ARTIFACT_SECONDARY, #a855f7)" />
                    </linearGradient>
                </defs>
                <g stroke="url(#modernGradLand)" strokeWidth="1.5">
                    <circle cx="150" cy="618" r="300" strokeDasharray="8 8" />
                    <circle cx="150" cy="618" r="220" />
                    <circle cx="150" cy="618" r="140" strokeWidth="3" />
                    <g stroke="var(--ARTIFACT_SECONDARY, #a855f7)" strokeWidth="2.5">
                        <line x1="780" y1="120" x2="920" y2="180" />
                        <line x1="920" y1="180" x2="860" y2="300" />
                        <circle cx="780" cy="120" r="7" fill="var(--ARTIFACT_SECONDARY, #a855f7)" />
                        <circle cx="920" cy="180" r="7" fill="var(--ARTIFACT_ACCENT, #2dd4bf)" />
                        <circle cx="860" cy="300" r="7" fill="var(--ARTIFACT_SECONDARY, #a855f7)" />
                    </g>
                    <path d="M 920 50 L 974 50 L 974 104" strokeWidth="2.5" />
                </g>
            </svg>
        )
    }
};
