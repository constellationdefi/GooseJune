"use client";

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle, CheckCircle2, ArrowRight, RefreshCw, Coins, ChevronRight, BarChart3, Users, Check, ArrowDown, X, Copy, Twitter, RotateCcw, DollarSign } from "lucide-react";
import { motion, AnimatePresence, useInView, useSpring } from "framer-motion";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useBlockNumber } from "wagmi";
import { usePoolState, useUserBalances, useMint, useRedeem, useApproveUSDC, useNAV, useTreasuryState, useFaucet, useCancelRedeem, useRedeemRequest, useFrontendTestStatus, formatUSD } from "@/hooks/usePool";
// --- UTILS --- 
const cn = (...classes) => classes.filter(Boolean).join(" ");
// --- DESIGN SYSTEM --- 
const DESIGN = {
    colors: {
        bg: "#F5F5F7",
        primary: "#EA650F",
        secondary: "#71717A",
        accent: "#18181B",
        text: {
            main: "#18181B",
            muted: "#52525B",
            dim: "#A1A1AA"
        }
    },
    glass: "bg-white/80 backdrop-blur-xl border border-zinc-200",
    textLabel: "text-[11px] font-mono font-medium uppercase tracking-widest text-zinc-600"
};
const SHOW_TEST_TAB = process.env.NEXT_PUBLIC_SHOW_TEST_TAB !== "false";
const PRE_REGISTER_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScxKTfuMW51eCuq5gDbhRAweki2vWSPoWCRV2AS_5Ers5tPqQ/viewform?usp=dialog";
const highlightGL1 = (value, className = "text-orange-500 font-medium") => {
    if (typeof value !== "string") return value;
    return value.split(/(GL1)/g).map((part, index) => part === "GL1" ? /*#__PURE__*/ _jsx("span", {
        className,
        children: "GL1"
    }, index) : part);
};
// --- HELPER COMPONENTS ---
const FadeIn = ({ children, delay = 0 }) =>/*#__PURE__*/ _jsx(motion.div, {
    initial: {
        opacity: 0,
        y: 20
    },
    whileInView: {
        opacity: 1,
        y: 0
    },
    viewport: {
        once: true,
        margin: "-50px"
    },
    transition: {
        duration: 0.6,
        delay,
        ease: "easeOut"
    },
    className: "w-full",
    children: children
});
const CountUp = ({ value, suffix = "", prefix = "" }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, {
        once: true
    });
    const springValue = useSpring(0, {
        stiffness: 60,
        damping: 20,
        mass: 1
    });
    useEffect(() => {
        if (isInView) {
            const numericValue = parseFloat(String(value).replace(/,/g, "").replace(/%/g, "").replace(/\$/g, ""));
            springValue.set(numericValue);
        }
    }, [
        isInView,
        value,
        springValue
    ]);
    const [displayValue, setDisplayValue] = useState(prefix + "0" + suffix);
    useEffect(() => {
        return springValue.on("change", (latest) => {
            const formatted = latest.toLocaleString(undefined, {
                maximumFractionDigits: String(value).includes(".") ? 1 : 0
            });
            setDisplayValue(`${prefix}${formatted}${suffix}`);
        });
    }, [
        springValue,
        suffix,
        prefix,
        value
    ]);
    return /*#__PURE__*/ _jsx("span", {
        ref: ref,
        children: displayValue
    });
};
// --- NEW DYNAMIC COMPONENTS --- 
// 1. Smooth Page Transitions Variant 
const pageVariants = {
    initial: {
        opacity: 0,
        y: 20,
        filter: "blur(10px)"
    },
    animate: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)"
    },
    exit: {
        opacity: 0,
        y: -20,
        filter: "blur(10px)"
    }
};
// 2. Breadcrumb Navigation 
const Breadcrumbs = ({ view, setView }) => {
    const paths = {
        landing: [
            "Home"
        ],
        protocol: [
            "Home",
            "Protocol"
        ],
        app: [
            "Home",
            "Trade"
        ],
        points: [
            "Home",
            "Points"
        ],
        test: [
            "Home",
            "Test"
        ]
    };
    return /*#__PURE__*/ _jsx("div", {
        className: "flex items-center gap-2 text-xs text-zinc-600 font-mono mb-6 px-4 max-w-7xl mx-auto",
        children: paths[view]?.map((item, i) =>/*#__PURE__*/ _jsxs(React.Fragment, {
            children: [
                i > 0 && /*#__PURE__*/ _jsx(ChevronRight, {
                    size: 12
                }),
                    /*#__PURE__*/ _jsx("span", {
                    className: `cursor-pointer hover:text-zinc-900 transition-colors ${i === paths[view].length - 1 ? "text-zinc-900 font-medium" : ""}`,
                    onClick: () => i === 0 && setView("landing"),
                    children: item
                })
            ]
        }, i))
    });
};
// 3. Tooltip System 
const Tooltip = ({ children, content }) => {
    const [show, setShow] = useState(false);
    return /*#__PURE__*/ _jsxs("div", {
        className: "relative inline-flex items-center",
        onMouseEnter: () => setShow(true),
        onMouseLeave: () => setShow(false),
        children: [
            children,
            /*#__PURE__*/ _jsx(AnimatePresence, {
                children: show && /*#__PURE__*/ _jsxs(motion.div, {
                    initial: {
                        opacity: 0,
                        y: 5,
                        scale: 0.95
                    },
                    animate: {
                        opacity: 1,
                        y: 0,
                        scale: 1
                    },
                    exit: {
                        opacity: 0,
                        y: 5,
                        scale: 0.95
                    },
                    className: "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 whitespace-nowrap z-50 pointer-events-none shadow-xl",
                    children: [
                        content,
                        /*#__PURE__*/ _jsx("div", {
                            className: "absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-black/90"
                        })
                    ]
                })
            })
        ]
    });
};
const TabButton = ({ id, label, icon: Icon = undefined, active, onClick }) =>/*#__PURE__*/ _jsxs("button", {
    onClick: () => onClick(id),
    className: `flex items-center justify-center w-full gap-2 px-4 py-2 rounded-full text-xs font-mono font-medium transition-all ${active ? "bg-white text-zinc-900 shadow-lg shadow-white/10" : "bg-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"}`,
    children: [
        Icon && /*#__PURE__*/ _jsx(Icon, {
            size: 14
        }),
        label
    ]
});
// 4. Copy-to-Clipboard Feedback 
const CopyButton = ({ text, label }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        // Basic copy fallback for iframe environments 
        try {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand("copy");
            document.body.removeChild(textArea);
        } catch (e) {
            console.error("Copy failed", e);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return /*#__PURE__*/ _jsxs("button", {
        onClick: handleCopy,
        className: "flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-900 transition-colors font-mono bg-zinc-100 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-zinc-200",
        children: [
            copied ? /*#__PURE__*/ _jsx(Check, {
                size: 14,
                className: "text-orange-400"
            }) : /*#__PURE__*/ _jsx(Copy, {
                size: 14
            }),
            copied ? "Copied!" : label || text
        ]
    });
};
const ScrollProgress = () => {
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        const handleScroll = () => {
            const total = document.body.scrollHeight - window.innerHeight;
            const current = window.scrollY;
            setProgress(current / total * 100);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    return /*#__PURE__*/ _jsx(motion.div, {
        className: "fixed top-0 left-0 h-[2px] bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500 z-[100]",
        style: {
            width: `${progress}%`
        },
        initial: {
            width: "0%"
        }
    });
};
// --- SPOTLIGHT CARD ---
const SpotlightCard = ({ children, className = "", borderBeam = false }) => {
    const divRef = useRef(null);
    const [opacity, setOpacity] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const handleMouseMove = (e) => {
        if (!divRef.current) return;
        const rect = divRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        divRef.current.style.setProperty("--x", `${x}px`);
        divRef.current.style.setProperty("--y", `${y}px`);
    };
    return /*#__PURE__*/ _jsxs(motion.div, {
        ref: divRef,
        onMouseMove: handleMouseMove,
        onMouseEnter: () => {
            setOpacity(1);
            setIsHovered(true);
        },
        onMouseLeave: () => {
            setOpacity(0);
            setIsHovered(false);
        },
        whileHover: {
            scale: 1.02,
            y: -2
        },
        transition: {
            type: "spring",
            stiffness: 400,
            damping: 25
        },
        className: cn("relative overflow-hidden rounded-2xl transition-all duration-500", "bg-white/80 backdrop-blur-sm", "border border-zinc-200/80", "shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]", isHovered && "border-zinc-300 shadow-[0_4px_16px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)]", className),
        children: [
            /*#__PURE__*/ _jsx("div", {
            className: "pointer-events-none absolute -inset-px transition-opacity duration-500",
            style: {
                opacity,
                background: "radial-gradient(600px circle at var(--x) var(--y), rgba(234, 101, 15, 0.06), transparent 50%)"
            }
        }),
            borderBeam && /*#__PURE__*/ _jsx("div", {
                className: "absolute inset-0 pointer-events-none overflow-hidden rounded-2xl",
                children: /*#__PURE__*/ _jsx(motion.div, {
                    className: "absolute -top-[100%] -left-[100%] w-[300%] h-[300%]",
                    style: {
                        background: "conic-gradient(from 0deg, transparent 0deg, transparent 60deg, rgba(234, 101, 15, 0.15) 80deg, rgba(0, 0, 0, 0.05) 100deg, transparent 120deg)",
                        opacity: 0.3
                    },
                    animate: {
                        rotate: 360
                    },
                    transition: {
                        duration: 6,
                        repeat: Infinity,
                        ease: "linear"
                    }
                })
            }),
            /*#__PURE__*/ _jsx("div", {
                className: "relative z-10 h-full",
                children: children
            })
        ]
    });
};
// Updated Magnetic Button with Framer Motion Ripple Effect 
const MagneticButton = ({ children, onClick, className = "" }) => {
    const ref = useRef(null);
    const [position, setPosition] = useState({
        x: 0,
        y: 0
    });
    const [ripples, setRipples] = useState([]);
    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        const x = clientX - (left + width / 2);
        const y = clientY - (top + height / 2);
        setPosition({
            x: x * 0.2,
            y: y * 0.2
        });
    };
    const handleMouseLeave = () => {
        setPosition({
            x: 0,
            y: 0
        });
    };
    const handleClick = (e) => {
        const rect = ref.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const newRipple = {
            x,
            y,
            id: Date.now()
        };
        setRipples((prev) => [
            ...prev,
            newRipple
        ]);
        setTimeout(() => {
            setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
        }, 600);
        onClick?.(e);
    };
    return /*#__PURE__*/ _jsxs(motion.button, {
        ref: ref,
        onMouseMove: handleMouseMove,
        onMouseLeave: handleMouseLeave,
        onClick: handleClick,
        animate: {
            x: position.x,
            y: position.y
        },
        transition: {
            type: "spring",
            stiffness: 150,
            damping: 15,
            mass: 0.1
        },
        className: cn("relative z-10 overflow-hidden", className),
        children: [
            /*#__PURE__*/ _jsx(AnimatePresence, {
            children: ripples.map((ripple) =>/*#__PURE__*/ _jsx(motion.span, {
                initial: {
                    width: 0,
                    height: 0,
                    opacity: 0.5
                },
                animate: {
                    width: 500,
                    height: 500,
                    opacity: 0
                },
                exit: {
                    opacity: 0
                },
                transition: {
                    duration: 0.6,
                    ease: "linear"
                },
                className: "absolute rounded-full bg-zinc-200/30 pointer-events-none",
                style: {
                    left: ripple.x,
                    top: ripple.y,
                    transform: "translate(-50%, -50%)"
                }
            }, ripple.id))
        }),
            /*#__PURE__*/ _jsx("span", {
            className: "relative z-10 flex items-center gap-2",
            children: children
        })
        ]
    });
};
const FlowPacket = ({ y, delay }) => {
    const circleRef = useRef(null);
    useEffect(() => {
        if (!circleRef.current) return;
        const animation = circleRef.current.animate([
            {
                offsetDistance: "0%",
                opacity: 0
            },
            {
                offsetDistance: "10%",
                opacity: 1
            },
            {
                offsetDistance: "90%",
                opacity: 1
            },
            {
                offsetDistance: "100%",
                opacity: 0
            }
        ], {
            duration: 2500,
            iterations: Infinity,
            easing: "linear",
            delay: delay * 1000
        });
        return () => animation.cancel();
    }, [
        delay
    ]);
    return /*#__PURE__*/ _jsx("circle", {
        ref: circleRef,
        r: "2",
        fill: "#EA650F",
        style: {
            offsetPath: `path('M0 ${y} C 60 ${y}, 70 20, 100 20')`,
            offsetRotate: "auto"
        }
    });
};
const Toast = ({ message, txHash }) =>/*#__PURE__*/ _jsxs(motion.div, {
    initial: {
        opacity: 0,
        y: 50,
        scale: 0.95
    },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1
    },
    exit: {
        opacity: 0,
        y: 20,
        scale: 0.95
    },
    className: "fixed bottom-12 right-1/2 translate-x-1/2 md:right-8 md:translate-x-0 bg-white border border-zinc-200 text-zinc-900 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50",
    children: [
            /*#__PURE__*/ _jsx(CheckCircle, {
        size: 16,
        className: "text-orange-400"
    }),
            /*#__PURE__*/ _jsx("span", {
        className: "text-xs font-medium font-mono",
        children: message
    }),
        txHash && /*#__PURE__*/ _jsx("a", {
            href: `https://sepolia.etherscan.io/tx/${txHash}`,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "text-orange-400 hover:text-orange-300 text-xs underline ml-2 font-mono",
            children: "View TX →"
        })
    ]
});
const EnhancedBackground = /*#__PURE__*/ React.memo((_props) => {
    return /*#__PURE__*/ _jsx(_Fragment, {
        children: /*#__PURE__*/ _jsx("div", {
            className: "goose-canvas goose-canvas--dark fixed inset-0 z-0 pointer-events-none",
            children: /*#__PURE__*/ _jsx("div", {
                className: "goose-canvas__shade"
            })
        })
    });
});
// --- BACKTEST CHART WITH HIGH-FREQUENCY VOLATILITY ---
const BacktestChart = /*#__PURE__*/ React.memo(() => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const animFrameRef = useRef(0);
    const [chartData, setChartData] = useState({
        dates: [],
        noRebal: [],
        withRebal: []
    });
    const [isLoading, setIsLoading] = useState(true);
    const [hoverIdx, setHoverIdx] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({
        x: 0,
        y: 0
    });
    // ── Load CSV data ──────────────────────────────────────────────────────────
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            setHoverIdx(null);
            try {
                const [rebalResponse, noRebalResponse] = await Promise.all([
                    fetch(`/data/options/full_rebalanced.csv`),
                    fetch(`/data/options/full_no_rebalance.csv`)
                ]);
                const rebalText = await rebalResponse.text();
                const noRebalText = await noRebalResponse.text();
                const parseCSV = (text) => {
                    const lines = text.trim().split("\n");
                    const header = lines[0].split(",");
                    const navIndex = header.indexOf("NAV_Normalized_100");
                    const dateIndex = header.indexOf("date");
                    return lines.slice(1).map((line) => {
                        const cols = line.split(",");
                        return {
                            date: cols[dateIndex],
                            nav: parseFloat(cols[navIndex]) || 100
                        };
                    });
                };
                const rebalData = parseCSV(rebalText);
                const noRebalData = parseCSV(noRebalText);
                // Sample every 2nd point for smooth rendering (~500 pts)
                const dates = [], noRebal = [], withRebal = [];
                for (let i = 0; i < rebalData.length; i += 2) {
                    dates.push(rebalData[i].date);
                    noRebal.push(noRebalData[i]?.nav || 100);
                    withRebal.push(rebalData[i].nav);
                }
                setChartData({
                    dates,
                    noRebal,
                    withRebal
                });
                setIsLoading(false);
            } catch (err) {
                console.error("BacktestChart load error:", err);
                setIsLoading(false);
            }
        };
        loadData();
    }, []);
    // ── Draw chart on canvas ───────────────────────────────────────────────────
    useEffect(() => {
        if (isLoading || !canvasRef.current || chartData.dates.length === 0) return;
        const canvas = canvasRef.current;
        const container = containerRef.current;
        const dpr = window.devicePixelRatio || 1;
        const resize = () => {
            canvas.width = container.clientWidth * dpr;
            canvas.height = container.clientHeight * dpr;
            draw(hoverIdx);
        };
        const PAD = {
            top: 24,
            right: 70,
            bottom: 44,
            left: 64
        };
        // ── Power-scale exponent: <1 stretches low values apart, compresses high ──
        // This makes the gap between rebalanced and hold lines MORE visually obvious
        const POWER_EXP = 0.55;
        const draw = (hIdx) => {
            const ctx = canvas.getContext("2d");
            const W = canvas.width, H = canvas.height;
            ctx.clearRect(0, 0, W, H);
            ctx.scale(1, 1);
            const chartW = W - (PAD.left + PAD.right) * dpr;
            const chartH = H - (PAD.top + PAD.bottom) * dpr;
            const pl = PAD.left * dpr, pt = PAD.top * dpr;
            const { dates, noRebal, withRebal } = chartData;
            const n = dates.length;
            // Data range
            const dataMax = Math.max(...withRebal, ...noRebal);
            const Y_MAX = Math.ceil(dataMax * 1.1 / 100) * 100;
            const Y_MIN = 0;
            const toX = (i) => pl + i / (n - 1) * chartW;
            // Power-scaled Y: exaggerates the visual gap at lower values
            const toY = (v) => {
                const norm = Math.max(0, (v - Y_MIN) / (Y_MAX - Y_MIN));
                const curved = Math.pow(norm, POWER_EXP);
                return pt + chartH - curved * chartH;
            };
            // ── Grid lines — use power-scale-aware placement ──
            ctx.strokeStyle = "rgba(0,0,0,0.06)";
            ctx.lineWidth = dpr;
            const gridValues = [
                100,
                500,
                1000,
                1500,
                2000,
                2500,
                3000,
                3500,
                4000
            ];
            const usedGrids = gridValues.filter((g) => g <= Y_MAX);
            usedGrids.forEach((gv) => {
                const y = toY(gv);
                ctx.beginPath();
                ctx.moveTo(pl, y);
                ctx.lineTo(pl + chartW, y);
                ctx.stroke();
            });
            // ── Y-axis labels (left = %, right = USD) ──
            ctx.fillStyle = "#3F3F46";
            ctx.font = `${10 * dpr}px Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif`;
            usedGrids.forEach((gv) => {
                const y = toY(gv);
                const pct = gv - 100;
                const label = pct === 0 ? "0%" : (pct > 0 ? "+" : "") + pct + "%";
                ctx.textAlign = "right";
                ctx.fillText(label, (PAD.left - 8) * dpr, y + 3 * dpr);
                // USD right
                const usd = gv / 100 * 100000;
                const usdLabel = usd >= 1000000 ? "$" + (usd / 1000000).toFixed(1) + "M" : "$" + (usd / 1000).toFixed(0) + "k";
                ctx.textAlign = "left";
                ctx.fillText(usdLabel, (PAD.left + chartW / dpr + 8) * dpr, y + 3 * dpr);
            });
            // ── X-axis labels ──
            ctx.textAlign = "center";
            ctx.fillStyle = "#3F3F46";
            const tickCount = 8;
            for (let t = 0; t <= tickCount; t++) {
                const i = Math.round(t / tickCount * (n - 1));
                const x = toX(i);
                const d = new Date(dates[i]);
                const label = d.toLocaleDateString("en-US", {
                    month: "short",
                    year: "2-digit"
                });
                ctx.fillText(label, x, H - (PAD.bottom - 14) * dpr);
            }
            // ── Gray gradient fill beneath noRebal (hold) line ──
            const holdGrad = ctx.createLinearGradient(0, pt, 0, pt + chartH);
            holdGrad.addColorStop(0, "rgba(148,163,184,0.06)");
            holdGrad.addColorStop(1, "rgba(148,163,184,0)");
            const baseline = toY(100);
            ctx.beginPath();
            ctx.moveTo(toX(0), baseline);
            noRebal.forEach((v, i) => ctx.lineTo(toX(i), toY(v)));
            ctx.lineTo(toX(n - 1), baseline);
            ctx.closePath();
            ctx.fillStyle = holdGrad;
            ctx.fill();
            // ── Orange gradient fill between the two lines (the alpha gap) ──
            const gapGrad = ctx.createLinearGradient(0, pt, 0, pt + chartH);
            gapGrad.addColorStop(0, "rgba(249,115,22,0.22)");
            gapGrad.addColorStop(0.5, "rgba(249,115,22,0.08)");
            gapGrad.addColorStop(1, "rgba(249,115,22,0)");
            ctx.beginPath();
            // Top edge = rebalanced line (forward)
            withRebal.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
            // Bottom edge = hold line (backward)
            for (let i = n - 1; i >= 0; i--)ctx.lineTo(toX(i), toY(noRebal[i]));
            ctx.closePath();
            ctx.fillStyle = gapGrad;
            ctx.fill();
            // ── noRebal line (grey, thinner) ──
            ctx.beginPath();
            noRebal.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
            ctx.strokeStyle = "#71717A";
            ctx.lineWidth = 1.5 * dpr;
            ctx.lineJoin = "round";
            ctx.stroke();
            // ── withRebal line (orange, thicker, with glow) ──
            // Glow pass
            ctx.beginPath();
            withRebal.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
            ctx.strokeStyle = "rgba(249,115,22,0.25)";
            ctx.lineWidth = 6 * dpr;
            ctx.lineJoin = "round";
            ctx.stroke();
            // Main pass
            ctx.beginPath();
            withRebal.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
            ctx.strokeStyle = "#ea650f";
            ctx.lineWidth = 2.5 * dpr;
            ctx.lineJoin = "round";
            ctx.stroke();
            // ── End value labels (right side of chart) ──
            if (n > 0) {
                const lastRebal = withRebal[n - 1];
                const lastHold = noRebal[n - 1];
                const rebalUsd = lastRebal / 100 * 100000;
                const holdUsd = lastHold / 100 * 100000;
                ctx.font = `bold ${11 * dpr}px Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif`;
                const endX = toX(n - 1) + 8 * dpr;
                const rebalText = rebalUsd >= 1e6 ? "$" + (rebalUsd / 1e6).toFixed(1) + "M" : "$" + (rebalUsd / 1000).toFixed(0) + "k";
                const holdText = holdUsd >= 1e6 ? "$" + (holdUsd / 1e6).toFixed(1) + "M" : "$" + (holdUsd / 1000).toFixed(0) + "k";
                const drawPill = (text, x, cy, fg, bg) => {
                    const tw = ctx.measureText(text).width;
                    const px = 6 * dpr, py = 4 * dpr;
                    const th = 8 * dpr;
                    const h = th + py * 2;
                    const w = tw + px * 2;
                    const y = cy - h / 2;
                    ctx.fillStyle = bg;
                    ctx.beginPath();
                    if (ctx.roundRect) {
                        ctx.roundRect(x, y, w, h, 4 * dpr);
                    } else {
                        ctx.fillRect(x, y, w, h);
                    }
                    ctx.fill();
                    ctx.fillStyle = fg;
                    ctx.textAlign = "left";
                    ctx.fillText(text, x + px, cy + 3 * dpr);
                };
                // Offset the y-positions slightly to prevent overlap with the line ends
                drawPill(rebalText, endX, toY(lastRebal) - 2 * dpr, "#ea650f", "#FFF8F1");
                drawPill(holdText, endX, toY(lastHold) + 2 * dpr, "#71717A", "#F4F4F5");
            }
            // ── Crosshair & hover dots ──
            if (hIdx !== null && hIdx >= 0 && hIdx < n) {
                const cx = toX(hIdx);
                ctx.beginPath();
                ctx.moveTo(cx, pt);
                ctx.lineTo(cx, pt + chartH);
                ctx.strokeStyle = "rgba(0,0,0,0.15)";
                ctx.lineWidth = dpr;
                ctx.setLineDash([
                    4 * dpr,
                    4 * dpr
                ]);
                ctx.stroke();
                ctx.setLineDash([]);
                // Orange dot
                const oy = toY(withRebal[hIdx]);
                ctx.beginPath();
                ctx.arc(cx, oy, 4 * dpr, 0, Math.PI * 2);
                ctx.fillStyle = "#ea650f";
                ctx.fill();
                ctx.strokeStyle = "#000";
                ctx.lineWidth = 1.5 * dpr;
                ctx.stroke();
                // Grey dot
                const wy = toY(noRebal[hIdx]);
                ctx.beginPath();
                ctx.arc(cx, wy, 3.5 * dpr, 0, Math.PI * 2);
                ctx.fillStyle = "#71717A";
                ctx.fill();
                ctx.strokeStyle = "#fff";
                ctx.lineWidth = 1.5 * dpr;
                ctx.stroke();
            }
        };
        // Expose draw to hover handler via ref
        canvasRef.current._draw = draw;
        const ro = new ResizeObserver(resize);
        ro.observe(container);
        resize();
        return () => {
            ro.disconnect();
        };
    }, [
        isLoading,
        chartData
    ]);
    // Redraw when hover changes
    useEffect(() => {
        if (!canvasRef.current || !canvasRef.current._draw) return;
        canvasRef.current._draw(hoverIdx);
    }, [
        hoverIdx
    ]);
    // ── Mouse handling — use getBoundingClientRect visual ratios only ──────────
    const handleMouseMove = (e) => {
        const canvas = canvasRef.current;
        if (!canvas || chartData.dates.length === 0) return;
        const rect = canvas.getBoundingClientRect(); // visual (screen) coordinates
        const PAD_LEFT_PX = 64, PAD_RIGHT_PX = 70;
        // All in visual space — no zoom correction needed
        const visualX = e.clientX - rect.left;
        const chartAreaLeft = PAD_LEFT_PX;
        const chartAreaRight = rect.width - PAD_RIGHT_PX;
        const chartAreaW = chartAreaRight - chartAreaLeft;
        if (visualX < chartAreaLeft || visualX > chartAreaRight) {
            setHoverIdx(null);
            return;
        }
        const ratio = (visualX - chartAreaLeft) / chartAreaW;
        const idx = Math.round(ratio * (chartData.dates.length - 1));
        const clampedIdx = Math.max(0, Math.min(chartData.dates.length - 1, idx));
        setHoverIdx(clampedIdx);
        setTooltipPos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };
    // ── Tooltip values ─────────────────────────────────────────────────────────
    const tooltipData = hoverIdx !== null ? (() => {
        const rebalVal = chartData.withRebal[hoverIdx];
        const noRebalVal = chartData.noRebal[hoverIdx];
        const fmt = (v) => {
            const pct = (v - 100).toFixed(1);
            const usd = v / 100 * 100000;
            const sign = parseFloat(pct) >= 0 ? "+" : "";
            const usdFmt = usd >= 1000000 ? "$" + (usd / 1000000).toFixed(2) + "M" : "$" + (usd / 1000).toFixed(0) + "k";
            return {
                pct: sign + pct + "%",
                usd: usdFmt
            };
        };
        return {
            date: chartData.dates[hoverIdx],
            rebal: fmt(rebalVal),
            noRebal: fmt(noRebalVal)
        };
    })() : null;
    if (isLoading) {
        return /*#__PURE__*/ _jsx("div", {
            className: "w-full p-8 flex items-center justify-center h-[500px]",
            children: /*#__PURE__*/ _jsx("div", {
                className: "text-zinc-600",
                children: "Loading backtest data..."
            })
        });
    }
    return /*#__PURE__*/ _jsxs("div", {
        className: "w-full relative flex flex-col bg-[#050507]",
        children: [
            /*#__PURE__*/ _jsx("div", {
            className: "w-full border-b border-zinc-200 bg-zinc-100",
            children: /*#__PURE__*/ _jsxs("div", {
                className: "relative overflow-hidden px-8 lg:px-12 py-8",
                children: [
                        /*#__PURE__*/ _jsx("div", {
                    className: "absolute inset-0 pointer-events-none opacity-40",
                    style: {
                        background: "linear-gradient(135deg, rgba(234,101,15,0.08) 0%, transparent 62%)"
                    }
                }),
                        /*#__PURE__*/ _jsx("div", {
                    className: "relative z-10 max-w-[1440px] mx-auto",
                    children: /*#__PURE__*/ _jsxs("div", {
                        children: [
                                    /*#__PURE__*/ _jsxs("h1", {
                            className: "text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight leading-none mb-4",
                            children: [
                                /*#__PURE__*/ _jsx("span", {
                                    className: "text-orange-500",
                                    children: "GL1"
                                }),
                                " Index ",
                                            /*#__PURE__*/ _jsx("span", {
                                    className: "text-zinc-900 font-normal",
                                    children: "NAV Evolution."
                                })
                            ]
                        }),
                                    /*#__PURE__*/ _jsxs("p", {
                            className: "text-zinc-600 text-sm md:text-base leading-relaxed max-w-3xl",
                            children: [
                                "$100k invested in Aug 2020. ",
                                            /*#__PURE__*/ _jsx("strong", {
                                    className: "text-zinc-900",
                                    children: "\xb110% threshold rebalancing"
                                }),
                                " generated ",
                                            /*#__PURE__*/ _jsx("span", {
                                    className: "text-orange-400",
                                    children: "+$1.42M more"
                                }),
                                " than buy & hold."
                            ]
                        })
                        ]
                    })
                })
                ]
            })
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "w-full p-12 lg:p-16 pb-8",
            children: [
                    /*#__PURE__*/ _jsxs("div", {
                ref: containerRef,
                className: "relative h-[450px] w-full mb-8 cursor-crosshair",
                onMouseMove: handleMouseMove,
                onMouseLeave: () => setHoverIdx(null),
                children: [
                            /*#__PURE__*/ _jsx("canvas", {
                    ref: canvasRef,
                    style: {
                        width: "100%",
                        height: "100%"
                    }
                }),
                            /*#__PURE__*/ _jsxs("div", {
                    className: "pointer-events-none absolute left-0 top-0 z-10 flex flex-wrap items-center gap-5 rounded-xl border border-zinc-200 bg-[#050507]/80 px-4 py-3 backdrop-blur-sm",
                    children: [
                                    /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-2",
                        children: [
                                            /*#__PURE__*/ _jsx("div", {
                            className: "w-7 h-0.5 rounded-full bg-zinc-500"
                        }),
                                            /*#__PURE__*/ _jsx("span", {
                            className: "text-[11px] font-mono text-zinc-500 whitespace-nowrap",
                            children: "No Rebalancing"
                        })
                        ]
                    }),
                                    /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-2",
                        children: [
                                            /*#__PURE__*/ _jsx("div", {
                            className: "w-7 h-0.5 bg-orange-500 rounded-full"
                        }),
                                            /*#__PURE__*/ _jsx("span", {
                            className: "text-[11px] text-orange-500 font-mono font-bold whitespace-nowrap",
                            children: "With Rebalancing"
                        })
                        ]
                    })
                    ]
                }),
                    tooltipData && /*#__PURE__*/ _jsx("div", {
                        className: "absolute pointer-events-none z-10",
                        style: {
                            left: tooltipPos.x + 14,
                            top: Math.max(8, tooltipPos.y - 60),
                            transform: tooltipPos.x > containerRef.current.clientWidth * 0.65 ? "translateX(-110%)" : "none"
                        },
                        children: /*#__PURE__*/ _jsxs("div", {
                            className: "bg-white/95 border border-zinc-200 rounded-lg p-3 font-mono shadow-xl",
                            style: {
                                minWidth: 280
                            },
                            children: [
                                        /*#__PURE__*/ _jsx("div", {
                                className: "text-zinc-800 mb-2.5 font-medium text-xs",
                                children: tooltipData.date
                            }),
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "flex items-center gap-2 mb-1.5",
                                children: [
                                                /*#__PURE__*/ _jsx("span", {
                                    className: "w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block shrink-0"
                                }),
                                                /*#__PURE__*/ _jsx("span", {
                                    className: "text-zinc-700 text-[11px] whitespace-nowrap",
                                    children: "With Rebalancing:"
                                }),
                                                /*#__PURE__*/ _jsxs("span", {
                                    className: "text-orange-600 font-bold text-[11px] ml-auto whitespace-nowrap pl-3",
                                    children: [
                                        tooltipData.rebal.pct,
                                        " (",
                                        tooltipData.rebal.usd,
                                        ")"
                                    ]
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "flex items-center gap-2",
                                children: [
                                                /*#__PURE__*/ _jsx("span", {
                                    className: "w-2.5 h-2.5 rounded-sm bg-zinc-400 inline-block shrink-0"
                                }),
                                                /*#__PURE__*/ _jsx("span", {
                                    className: "text-zinc-700 text-[11px] whitespace-nowrap",
                                    children: "No Rebalancing:"
                                }),
                                                /*#__PURE__*/ _jsxs("span", {
                                    className: "text-zinc-700 text-[11px] ml-auto whitespace-nowrap pl-3",
                                    children: [
                                        tooltipData.noRebal.pct,
                                        " (",
                                        tooltipData.noRebal.usd,
                                        ")"
                                    ]
                                })
                                ]
                            })
                            ]
                        })
                    })
                ]
            }),
                    /*#__PURE__*/ _jsxs("div", {
                className: "mt-8 p-6 rounded-2xl border border-zinc-200 bg-white/60 w-full",
                children: [
                            /*#__PURE__*/ _jsx("h4", {
                    className: "text-zinc-600 text-xs font-mono uppercase tracking-widest mb-3",
                    children: "Full Macro Cycle (Aug 2020 → Dec 2025)"
                }),
                            /*#__PURE__*/ _jsxs("p", {
                    className: "text-zinc-600 text-sm leading-relaxed mb-3",
                    children: [
                        "The ultimate test. $100k invested across a complete economic cycle (Bull → Crash → Recovery → Bull). While Buy & Hold performed well, Goose's ",
                                    /*#__PURE__*/ _jsx("strong", {
                            className: "text-orange-400",
                            children: "10% threshold"
                        }),
                        " generated an additional ",
                                    /*#__PURE__*/ _jsx("strong", {
                            className: "text-orange-400",
                            children: "+$1.42M in pure alpha (+58.0%)"
                        }),
                        " by mathematically forcing profit-taking near cycle tops and acquiring wildly cheap assets at the cycle bottoms."
                    ]
                }),
                            /*#__PURE__*/ _jsxs("p", {
                    className: "text-zinc-600 text-xs leading-relaxed",
                    children: [
                        "Executed ",
                                    /*#__PURE__*/ _jsx("strong", {
                            className: "text-zinc-600",
                            children: "only 19 highly-efficient trades"
                        }),
                        " over 5+ years."
                    ]
                })
                ]
            })
            ]
        })
        ]
    });
});
// 0. Stats Bar Section
const StatsBar = ({ statData }) =>/*#__PURE__*/ _jsx("section", {
    className: "relative w-full border-y border-zinc-200 bg-zinc-50/80 backdrop-blur-sm z-20",
    children: /*#__PURE__*/ _jsx("div", {
        className: "w-full max-w-[1800px] mx-auto",
        children: /*#__PURE__*/ _jsx("div", {
            className: "grid grid-cols-2 lg:grid-cols-4 divide-x divide-zinc-200",
            children: statData.map((stat, i) => {
                const isNumericString = typeof stat.value === "string" && !isNaN(parseFloat(stat.value.replace(/[^0-9.-]+/g, "")));
                const isNumber = typeof stat.value === "number";
                const showCountUp = (isNumber || isNumericString) && !String(stat.value).includes("...");
                return /*#__PURE__*/ _jsxs(motion.div, {
                    initial: {
                        opacity: 0,
                        y: 10
                    },
                    whileInView: {
                        opacity: 1,
                        y: 0
                    },
                    viewport: {
                        once: true
                    },
                    transition: {
                        delay: i * 0.1
                    },
                    className: "px-8 py-8 lg:py-10 flex flex-col items-center justify-center text-center",
                    children: [
                            /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-2 text-zinc-600 mb-2",
                        children: [
                            stat.icon,
                                    /*#__PURE__*/ _jsx("span", {
                                className: "text-[10px] font-mono uppercase tracking-widest",
                                children: stat.label
                            })
                        ]
                    }),
                            /*#__PURE__*/ _jsx("div", {
                        className: "text-2xl md:text-3xl font-medium text-zinc-800 tracking-tight tabular-nums",
                        children: showCountUp ? /*#__PURE__*/ _jsx(CountUp, {
                            value: String(stat.value),
                            prefix: stat.prefix,
                            suffix: stat.suffix
                        }) : /*#__PURE__*/ _jsxs("span", {
                            className: "text-xl md:text-2xl",
                            children: [
                                stat.prefix,
                                stat.value,
                                stat.suffix
                            ]
                        })
                    })
                    ]
                }, i);
            })
        })
    })
});
// 1. Row 1: Hero with Centered Title and Horizontal Stats
// ── BlurIn animation wrapper ──────────────────────────────────────────────────
const BlurIn = ({ children, delay = 0, duration = 0.6 }) =>/*#__PURE__*/ _jsx(motion.div, {
    initial: {
        opacity: 0,
        filter: "blur(10px)",
        y: 20
    },
    animate: {
        opacity: 1,
        filter: "blur(0px)",
        y: 0
    },
    transition: {
        duration,
        delay,
        ease: [
            0.16,
            1,
            0.3,
            1
        ]
    },
    children: children
});
// ── SplitText — animates each word staggered ─────────────────────────────────
const SplitText = ({ text, className = "", wordDelay = 0.08, duration = 0.6, startDelay = 0 }) => {
    const words = text.split(" ");
    return /*#__PURE__*/ _jsx("span", {
        className: className,
        "aria-label": text,
        children: words.map((word, i) =>/*#__PURE__*/ _jsx(motion.span, {
            initial: {
                opacity: 0,
                y: 40
            },
            animate: {
                opacity: 1,
                y: 0
            },
            transition: {
                duration,
                delay: startDelay + i * wordDelay,
                ease: [
                    0.16,
                    1,
                    0.3,
                    1
                ]
            },
            style: {
                display: "inline-block",
                marginRight: "0.25em"
            },
            children: word
        }, i))
    });
};
// ── AnimatedHero — full-screen, transparent so global EnhancedBackground shows through ──
const AnimatedHero = ({ onLaunchApp }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const words = ["Intelligent", "Automated", "Diversified"];
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % words.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative w-full flex h-[calc(100dvh/0.9)] flex-col overflow-hidden border-b border-zinc-200/60 bg-[#050505]">
            <div className="absolute inset-0 z-0 bg-[#050505]" />
            <video
                aria-hidden="true"
                className="absolute inset-0 z-0 h-full w-full object-cover opacity-75"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
            >
                <source src="/videos/goose-hero-background.mp4" type="video/mp4" />
            </video>
            <div aria-hidden="true" className="absolute left-[5%] top-1/2 z-[1] h-[520px] w-[620px] -translate-y-1/2 rounded-full bg-black/45 blur-[95px]" />
            <div className="absolute inset-0 z-[4] bg-[linear-gradient(90deg,rgba(0,0,0,0.98)_0%,rgba(0,0,0,0.9)_30%,rgba(0,0,0,0.56)_52%,rgba(0,0,0,0.18)_100%)]" />
            <div className="absolute inset-0 z-[4] bg-[radial-gradient(ellipse_at_72%_48%,rgba(255,255,255,0.04)_0%,transparent_42%,rgba(0,0,0,0.42)_100%)]" />
            <div
                aria-hidden="true"
                className="absolute inset-0 z-[5] opacity-[0.025] mix-blend-screen bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.75)_0_1px,transparent_1px)] bg-[size:3px_3px]"
            />
            <div className="absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.45)_100%)]" />

            <div className="relative z-20 w-full flex-1 flex flex-col justify-center px-6 py-20 sm:px-12 lg:px-[8vw] -translate-y-[3vh]">
                <div className="flex max-w-[820px] flex-col items-start gap-12">
                    <div className="flex flex-col items-start gap-8">
                        <h1 className="hero-display-type text-[62px] sm:text-[78px] lg:text-[88px] xl:text-[96px] font-normal leading-[1.04] text-zinc-50">
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={currentIndex}
                                    initial={{ opacity: 0, y: 30, filter: 'blur(12px)', scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                                    exit={{ opacity: 0, y: -30, filter: 'blur(12px)', scale: 1.1 }}
                                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                    className="block text-orange-500"
                                >
                                    {words[currentIndex]}
                                </motion.span>
                            </AnimatePresence>
                            <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em] text-zinc-50">
                                <motion.span
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                    style={{ display: 'inline-block' }}
                                >
                                    Crypto
                                </motion.span>
                            </span>
                            <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em] text-orange-500">
                                <motion.span
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                                    style={{ display: 'inline-block' }}
                                >
                                    Index.
                                </motion.span>
                            </span>
                        </h1>
                        <BlurIn delay={0.4} duration={0.6}>
                            <p className="max-w-2xl text-xl md:text-2xl font-normal leading-relaxed text-zinc-300">
                                One token. Four assets. <span className="font-medium italic text-zinc-50">Balanced automatically.</span><br />
                                The <span className="font-medium italic text-zinc-50">automated portfolio manager</span> for crypto.
                                <span className="mt-2 block font-bold italic tracking-tight text-orange-500">Launching soon on Hyperliquid.</span>
                            </p>
                        </BlurIn>
                    </div>
                    <BlurIn delay={0.6} duration={0.6}>
                        <div className="flex flex-wrap items-center gap-5">
                            <MagneticButton
                                onClick={onLaunchApp}
                                className="group relative flex items-center gap-2.5 rounded-full bg-orange-500 px-8 py-4 text-base font-medium text-white shadow-[0_18px_48px_rgba(249,115,22,0.24)] transition-colors hover:bg-orange-400"
                            >
                                Pre Register <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
                            </MagneticButton>
                            <button
                                onClick={() => {
                                    document.getElementById('protocol')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="group flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-zinc-200 backdrop-blur-sm transition-all hover:border-orange-500/40 hover:text-orange-400"
                            >
                                Earn as a Solver <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                            </button>
                        </div>
                    </BlurIn>
                </div>
                <div className="hidden lg:block" />
                </div>
        </section>
    );
};
// 2. Row 2: Intro (Left) + Core (Right) Full Screen Section
const IntroAndCoreRow = ({ onNavigateToSolvers }) =>/*#__PURE__*/ _jsx("section", {
    className: "relative w-full border-b border-zinc-200/60 overflow-hidden bg-zinc-100",
    children: /*#__PURE__*/ _jsxs("div", {
        className: "grid grid-cols-1 lg:grid-cols-[60%_40%] w-full min-h-[600px]",
        children: [
            /*#__PURE__*/ _jsxs("div", {
                className: "flex flex-col justify-center px-8 lg:px-10 py-16 lg:py-20 relative z-10",
                children: [
                    /*#__PURE__*/ _jsxs("h2", {
                        className: "w-full max-w-[940px] text-4xl sm:text-5xl lg:text-6xl xl:text-7xl lg:leading-[1.02] font-semibold mb-8 lg:mb-10 tracking-[-0.04em] text-zinc-800",
                        children: [
                            "Think of it as an",
                            /*#__PURE__*/ _jsx("br", {}),
                            /*#__PURE__*/ _jsx("span", { className: "text-[#EA650F] font-normal", children: "index fund" }),
                            " for crypto."
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("div", {
                        className: "grid w-full max-w-[1080px] items-start gap-7 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14",
                        children: [
                            /*#__PURE__*/ _jsxs("p", {
                                className: "max-w-[390px] text-zinc-600 text-lg sm:text-xl lg:text-[1.45rem] leading-relaxed font-light",
                                children: [
                                    "Just like an S&P 500 fund gives you exposure to top stocks, Goose will act as your ",
                                    /*#__PURE__*/ _jsx("strong", { className: "text-[#EA650F] font-normal", children: "algorithmic asset manager" }),
                                    "."
                                ]
                            }),
                            /*#__PURE__*/ _jsxs("p", {
                                className: "max-w-[610px] text-zinc-600 text-lg sm:text-xl lg:text-[1.45rem] leading-relaxed font-light",
                                children: [
                                    "It ensures balanced exposure to the top crypto assets, automatically handling the rebalancing. You will deposit dollars. The protocol (",
                                    /*#__PURE__*/ _jsx("button", {
                                        onClick: onNavigateToSolvers,
                                        className: "text-[#EA650F] hover:text-[#F97316] transition-colors cursor-pointer underline decoration-[#EA650F]/50 underline-offset-4",
                                        children: "solvers"
                                    }),
                                    ") will buy a balanced basket of Bitcoin, Ethereum, Solana, and HYPE for you."
                                ]
                            })
                        ]
                    }),
                ]
            }),
            /*#__PURE__*/ _jsx("div", {
                className: "relative bg-black min-h-[400px] lg:min-h-0 overflow-hidden",
                children: /*#__PURE__*/ _jsx("img", {
                    src: "/index-keycaps-orange-base.png",
                    alt: "ETH BTC Hype SOL Goose Fund keys",
                    className: "absolute inset-0 w-full h-full object-contain object-center"
                })
            })
        ]
    })
});
const OrbitalReserves = ({ poolState, treasuryState }) => {
    const assets = [
        {
            name: "Bitcoin",
            symbol: "BTC",
            weight: "24.8",
            tokens: 1.45,
            price: 68420,
            color: "#F7931A",
            img: "/btc.png"
        },
        {
            name: "Ethereum",
            symbol: "ETH",
            weight: "25.2",
            tokens: 28.4,
            price: 3420,
            color: "#627EEA",
            img: "/eth.png"
        },
        {
            name: "Solana",
            symbol: "SOL",
            weight: "24.5",
            tokens: 640.2,
            price: 145,
            color: "#14F195",
            img: "/sol.png"
        },
        {
            name: "Hyperliquid",
            symbol: "HYPE",
            weight: "25.5",
            tokens: 12400,
            price: 8.4,
            color: "#08c49e",
            img: "/hype.png"
        }
    ];
    const totalAssets = assets.reduce((acc, asset) => acc + asset.tokens * asset.price, 0);
    const tvl = totalAssets;
    return /*#__PURE__*/ _jsxs("div", {
        className: "w-full mx-auto",
        children: [
            /*#__PURE__*/ _jsxs("div", {
            className: "w-full p-12 flex flex-col items-start lg:px-16 lg:py-12 border-b border-white/20 relative overflow-hidden mb-8 lg:mb-12",
            style: {
                backgroundColor: "var(--bg-muted)"
            },
            children: [
                    /*#__PURE__*/ _jsx("div", {
                className: "absolute inset-y-0 left-0 w-full lg:w-2/3 pointer-events-none",
                style: {
                    background: "linear-gradient(to right, rgba(234,101,15,0.08) 0%, rgba(234,101,15,0.01) 100%)"
                }
            }),
                    /*#__PURE__*/ _jsx("div", {
                className: "absolute top-0 left-0 w-[500px] h-[500px] bg-orange-500/[0.05] blur-[100px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
            }),
                    /*#__PURE__*/ _jsxs("div", {
                className: "relative z-10 flex w-full flex-col lg:flex-row lg:items-end lg:justify-between gap-8",
                children: [
                            /*#__PURE__*/ _jsxs("div", {
                    children: [
                                    /*#__PURE__*/ _jsxs("h2", {
                        className: "text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight leading-tight mb-2",
                        children: [
                            "Orbital ",
                                            /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500",
                                children: "Reserves"
                            })
                        ]
                    }),
                                    /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-sm md:text-base mt-2 max-w-xl leading-relaxed",
                        children: [
                            "Real-time backing and asset allocation of the ",
                            /*#__PURE__*/ _jsx("span", { className: "text-orange-500", children: "GL1" }),
                            " Index."
                        ]
                    })
                    ]
                }),
                            /*#__PURE__*/ _jsxs("div", {
                    className: "max-w-md lg:text-right pb-1",
                    children: [
                                    /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-800 text-sm md:text-base font-semibold mb-1",
                        children: "Verifiable On-Chain"
                    }),
                                    /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-xs md:text-sm font-light italic leading-relaxed",
                        children: [
                            "Every asset in the pool is tracked 24/7. ",
                            /*#__PURE__*/ _jsx("span", { className: "text-orange-500", children: "GL1" }),
                            " is always 100% collateralized by blue-chip crypto assets."
                        ]
                    })
                    ]
                })
                ]
            })
            ]
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "space-y-12",
            children: [
                    /*#__PURE__*/ _jsxs("div", {
                className: "grid grid-cols-1 lg:grid-cols-12 gap-6 w-full px-8 lg:px-16",
                style: {
                    backgroundColor: "var(--bg-surface)"
                },
                children: [
                            /*#__PURE__*/ _jsxs("div", {
                    className: "p-8 lg:col-span-3 flex flex-col justify-center bg-transparent border-none",
                    children: [
                                    /*#__PURE__*/ _jsx("div", {
                        className: "text-zinc-600 text-sm uppercase tracking-wider mb-2 font-medium",
                        children: "Total Value Locked"
                    }),
                                    /*#__PURE__*/ _jsx("div", {
                        className: "text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight",
                        children: poolState ? formatUSD(poolState.tvl) : "—"
                    })
                    ]
                }),
                            /*#__PURE__*/ _jsxs("div", {
                    className: "p-8 lg:col-span-3 flex flex-col justify-center bg-transparent border-none",
                    children: [
                                    /*#__PURE__*/ _jsx("div", {
                        className: "text-zinc-600 text-sm uppercase tracking-wider mb-2 font-medium",
                        children: "NAV Price"
                    }),
                                    /*#__PURE__*/ _jsx("div", {
                        className: "text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight",
                        children: poolState ? formatUSD(poolState.nav) : "—"
                    })
                    ]
                }),
                            /*#__PURE__*/ _jsx("div", {
                    className: "p-8 lg:col-span-6 overflow-hidden relative flex flex-col justify-center bg-transparent border-none",
                    children: /*#__PURE__*/ _jsxs("div", {
                        className: "relative z-10 flex justify-between items-end",
                        children: [
                                        /*#__PURE__*/ _jsxs("div", {
                            className: "flex flex-col gap-2",
                            children: [
                                                /*#__PURE__*/ _jsx("div", {
                                className: "text-zinc-600 text-sm uppercase tracking-wider mb-1 font-medium",
                                children: "Status & Assets"
                            }),
                                                /*#__PURE__*/ _jsxs("div", {
                                className: "flex gap-4 items-center",
                                children: [
                                                        /*#__PURE__*/ _jsxs("div", {
                                    className: "flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full text-sm font-mono font-medium",
                                    children: [
                                                                /*#__PURE__*/ _jsx("div", {
                                        className: "w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"
                                    }),
                                        " Live"
                                    ]
                                }),
                                                        /*#__PURE__*/ _jsxs("div", {
                                    className: "text-3xl font-bold text-zinc-900",
                                    children: [
                                        "4 ",
                                                                /*#__PURE__*/ _jsx("span", {
                                            className: "text-zinc-600 text-xl font-normal",
                                            children: "Blue-Chips"
                                        })
                                    ]
                                })
                                ]
                            })
                            ]
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "flex -space-x-3",
                            children: assets.map((a) =>/*#__PURE__*/ _jsx("div", {
                                className: "w-10 h-10 rounded-full border-2 border-zinc-900 bg-zinc-800 flex items-center justify-center p-2 z-10 relative",
                                children: /*#__PURE__*/ _jsx("img", {
                                    src: a.img,
                                    alt: a.symbol,
                                    className: "w-full h-full object-contain"
                                })
                            }, a.symbol))
                        })
                        ]
                    })
                })
                ]
            }),
                    /*#__PURE__*/ _jsxs("div", {
                className: "grid grid-cols-1 lg:grid-cols-12 gap-12 w-full px-8 lg:px-16",
                children: [
                            /*#__PURE__*/ _jsx("div", {
                    className: "lg:col-span-8 flex flex-col",
                    children: /*#__PURE__*/ _jsxs("div", {
                        className: "overflow-hidden flex-grow flex flex-col bg-transparent",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "p-4 border-b border-zinc-200",
                            children: /*#__PURE__*/ _jsxs("div", {
                                className: "grid grid-cols-12 gap-4 text-xs text-zinc-600 uppercase tracking-wider font-bold",
                                children: [
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 pl-4",
                                    children: "Asset"
                                }),
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 text-center",
                                    children: "Holding"
                                }),
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 text-right pr-4",
                                    children: "Allocation"
                                })
                                ]
                            })
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "divide-y divide-zinc-200",
                            children: assets.map((asset, i) => {
                                const value = asset.tokens * asset.price;
                                return /*#__PURE__*/ _jsx(motion.div, {
                                    initial: {
                                        opacity: 0,
                                        x: -20
                                    },
                                    animate: {
                                        opacity: 1,
                                        x: 0
                                    },
                                    transition: {
                                        delay: i * 0.1
                                    },
                                    className: "p-6 hover:bg-white/60 transition-colors",
                                    children: /*#__PURE__*/ _jsxs("div", {
                                        className: "grid grid-cols-12 gap-4 items-center",
                                        children: [
                                                            /*#__PURE__*/ _jsxs("div", {
                                            className: "col-span-4 flex items-center gap-4 pl-4",
                                            children: [
                                                                    /*#__PURE__*/ _jsx("div", {
                                                className: "w-10 h-10 rounded-xl flex items-center justify-center font-bold overflow-hidden bg-zinc-100 border border-zinc-200",
                                                children: /*#__PURE__*/ _jsx("img", {
                                                    src: asset.img,
                                                    alt: asset.symbol,
                                                    className: "w-6 h-6 object-contain"
                                                })
                                            }),
                                                                    /*#__PURE__*/ _jsxs("div", {
                                                children: [
                                                                            /*#__PURE__*/ _jsx("div", {
                                                    className: "text-zinc-900 font-semibold text-base",
                                                    children: asset.name
                                                }),
                                                                            /*#__PURE__*/ _jsx("div", {
                                                    className: "text-zinc-600 text-[10px] font-mono tracking-widest",
                                                    children: asset.symbol
                                                })
                                                ]
                                            })
                                            ]
                                        }),
                                                            /*#__PURE__*/ _jsxs("div", {
                                            className: "col-span-4 text-center",
                                            children: [
                                                                    /*#__PURE__*/ _jsx("div", {
                                                className: "text-zinc-400 font-mono text-xl font-semibold",
                                                children: "—"
                                            }),
                                                                    /*#__PURE__*/ _jsx("div", {
                                                className: "text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5",
                                                children: "Indexing reserves..."
                                            })
                                            ]
                                        }),
                                                            /*#__PURE__*/ _jsx("div", {
                                            className: "col-span-4 pr-4",
                                            children: /*#__PURE__*/ _jsxs("div", {
                                                className: "flex items-center gap-4 justify-end",
                                                children: [
                                                                        /*#__PURE__*/ _jsx("div", {
                                                    className: "flex-1 max-w-[120px] h-1.5 bg-zinc-100 rounded-full overflow-hidden",
                                                    children: /*#__PURE__*/ _jsx("div", {
                                                        className: "h-full rounded-full bg-orange-500/20",
                                                        style: {
                                                            width: `25%`
                                                        }
                                                    })
                                                }),
                                                                        /*#__PURE__*/ _jsx("span", {
                                                    className: "text-zinc-600 text-[10px] font-mono uppercase tracking-widest w-24 text-right",
                                                    children: "Target 25%"
                                                })
                                                ]
                                            })
                                        })
                                        ]
                                    })
                                }, asset.symbol);
                            })
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "p-8 border-t border-zinc-200 mt-4 bg-transparent",
                            children: /*#__PURE__*/ _jsxs("div", {
                                className: "grid grid-cols-12 gap-4 items-center",
                                children: [
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 text-zinc-600 font-bold uppercase tracking-widest text-[10px] pl-4",
                                    children: "Total Assets"
                                }),
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 text-center",
                                    children: /*#__PURE__*/ _jsx("span", {
                                        className: "text-3xl font-bold text-zinc-900 tracking-tight",
                                        children: poolState ? formatUSD(poolState.tvl) : "—"
                                    })
                                }),
                                                    /*#__PURE__*/ _jsx("div", {
                                    className: "col-span-4 text-right pr-4",
                                    children: /*#__PURE__*/ _jsx("span", {
                                        className: "text-orange-500 font-bold font-mono",
                                        children: "100.00%"
                                    })
                                })
                                ]
                            })
                        })
                        ]
                    })
                }),
                            /*#__PURE__*/ _jsx("div", {
                    className: "lg:col-span-4 flex flex-col border-l border-zinc-200 pl-12 justify-center",
                    children: /*#__PURE__*/ _jsxs("div", {
                        className: "flex flex-col items-start w-full z-10",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center mb-8 relative overflow-hidden group hover:border-orange-500/30 transition-colors",
                            children: /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500 font-bold text-xl tracking-tight relative z-10",
                                children: "GL1"
                            })
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "text-zinc-600 text-sm uppercase tracking-wider mb-2 font-semibold",
                            children: "Total circulating Supply"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "text-6xl font-bold text-zinc-900 tracking-tighter mb-4",
                            children: poolState ? poolState.supply.toLocaleString() : "—"
                        }),
                                        /*#__PURE__*/ _jsx("p", {
                            className: "text-zinc-600 text-sm font-light italic leading-relaxed max-w-[240px]",
                            children: "Shares in circulation are always backed 1:1 by the reserve assets shown."
                        })
                        ]
                    })
                })
                ]
            })
            ]
        })
        ]
    });
};
// --- REDESIGNED MECHANICS & RISKS ---
const MechanicsAndRisks = ({ onNavigateToSolvers }) => {
    const [flow, setFlow] = useState("deposit");
    const steps = {
        deposit: [
            {
                step: "Broadcast",
                text: "When you will click 'Deposit', your USDC deposit with slippage protection will be broadcast to all permissionless Solvers."
            },
            {
                step: "Competition",
                text: /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("button", {
                        onClick: onNavigateToSolvers,
                        className: "text-orange-500 hover:text-orange-400 cursor-pointer underline decoration-orange-500/30 underline-offset-2",
                        children: "Solvers"
                    }),
                        " will race to source BTC, ETH, SOL, and HYPE from Hyperliquid at the best prices."
                    ]
                })
            },
            {
                step: "Protection",
                text: "Your minimum output setting protects the trade before it executes. If the solver cannot deliver a fair fill against the oracle quote, the transaction is rejected automatically."
            },
            {
                step: "Execution",
                text: "Within seconds, your USDC will be swapped and GL1 will be delivered to your wallet in a single atomic transaction."
            }
        ],
        withdraw: [
            {
                step: "Broadcast",
                text: "When you will click 'Withdraw', your GL1 burn request will be broadcast to all permissionless Solvers."
            },
            {
                step: "Competition",
                text: /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("button", {
                        onClick: onNavigateToSolvers,
                        className: "text-orange-500 hover:text-orange-400 cursor-pointer underline decoration-orange-500/30 underline-offset-2",
                        children: "Solvers"
                    }),
                        " will calculate the optimal route to convert your pro-rata share of assets back to USDC."
                    ]
                })
            },
            {
                step: "Pricing",
                text: "You will receive USDC at the current Oracle NAV price. No slippage, no spread, just fair market value."
            },
            {
                step: "Execution",
                text: "Your GL1 will be burned and USDC will be delivered to your wallet in seconds. No waiting, no queues."
            }
        ]
    };
    return /*#__PURE__*/ _jsx("div", {
        className: "w-full h-full flex flex-col items-center justify-start bg-white transition-colors duration-300 text-zinc-900 ",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "grid grid-cols-1 lg:grid-cols-[3fr_2fr] w-full min-h-[calc(100vh-6rem)] divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 border-b border-zinc-200 ",
            children: [
                /*#__PURE__*/ _jsxs("div", {
				                className: "px-8 py-8 lg:px-12 lg:py-10 relative flex flex-col justify-center",
                children: [
                        /*#__PURE__*/ _jsx("div", {
                    className: "absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.2]",
                    style: {
                        background: "linear-gradient(135deg, rgba(234,101,15,0.08) 0%, transparent 100%)"
                    }
                }),
                        /*#__PURE__*/ _jsxs("div", {
		                    className: "relative z-10 max-w-4xl mx-auto w-full",
                    children: [
                                /*#__PURE__*/ _jsxs("h2", {
                        className: "text-3xl md:text-4xl font-bold text-zinc-900 leading-[1.08] mb-5 tracking-tight",
                        children: [
                            "Atomic execution.",
                                        /*#__PURE__*/ _jsx("br", {}),
                                        /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500 font-normal",
                                children: "Powered by Solvers."
                            })
                        ]
                    }),
                                /*#__PURE__*/ _jsxs("div", {
	                        className: "flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 w-full mb-6 shadow-inner",
                        children: [
                                        /*#__PURE__*/ _jsx("button", {
                            onClick: () => setFlow("deposit"),
	                            className: `flex-1 px-8 py-2.5 rounded-lg text-xs font-bold font-mono transition-all duration-300 ${flow === "deposit" ? "bg-white text-zinc-900 shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`,
                            children: "DEPOSIT"
                        }),
                                        /*#__PURE__*/ _jsx("button", {
                            onClick: () => setFlow("withdraw"),
	                            className: `flex-1 px-8 py-2.5 rounded-lg text-xs font-bold font-mono transition-all duration-300 ${flow === "withdraw" ? "bg-white text-zinc-900 shadow-lg" : "text-zinc-500 hover:text-zinc-300"}`,
                            children: "WITHDRAW"
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsx("div", {
	                        className: "space-y-4 w-full",
                        children: /*#__PURE__*/ _jsx(AnimatePresence, {
                            mode: "wait",
                            children: /*#__PURE__*/ _jsx(motion.div, {
                                initial: {
                                    opacity: 0,
                                    x: -10
                                },
                                animate: {
                                    opacity: 1,
                                    x: 0
                                },
                                exit: {
                                    opacity: 0,
                                    x: 10
                                },
	                                className: "space-y-3 w-full",
                                children: steps[flow].map((item, i) =>/*#__PURE__*/ _jsxs("div", {
	                                    className: "flex gap-4 p-4 rounded-2xl bg-white border border-zinc-200 hover:border-orange-500/30 transition-all duration-300 group shadow-sm w-full",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "text-zinc-500 font-mono text-sm mt-0.5 font-bold group-hover:text-orange-500/50",
                                        children: [
                                            "0",
                                            i + 1
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "flex-1",
                                        children: [
                                                                /*#__PURE__*/ _jsx("div", {
                                            className: "text-zinc-800 font-semibold text-[15px] mb-1 group-hover:text-orange-500 transition-colors tracking-tight",
                                            children: item.step
                                        }),
                                                                /*#__PURE__*/ _jsx("div", {
                                            className: "text-zinc-600 text-[13px] leading-relaxed font-light",
                                            children: highlightGL1(item.text)
                                        })
                                        ]
                                    })
                                    ]
                                }, i))
                            }, flow)
                        })
                    })
                    ]
                })
                ]
            }),
                /*#__PURE__*/ _jsxs("div", {
				                className: "relative w-full h-full flex flex-col justify-center px-8 py-8 lg:px-12 lg:py-10 overflow-hidden ",
                children: [
                        /*#__PURE__*/ _jsx("div", {
                    className: "absolute inset-0 bg-transparent "
                }),
                        /*#__PURE__*/ _jsxs("div", {
		                    className: "relative z-10 w-full max-w-2xl mx-auto flex flex-col gap-5",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
	                        className: "text-left w-full",
                        children: [
                                        /*#__PURE__*/ _jsxs("h4", {
                            className: "text-2xl lg:text-3xl font-bold text-zinc-900 mb-3 tracking-tight font-normal",
                            children: [
                                "The Solver ",
                                                /*#__PURE__*/ _jsx("span", {
                                    className: "text-orange-500",
                                    children: "Network"
                                })
                            ]
                        }),
                                        /*#__PURE__*/ _jsxs("p", {
	                            className: "text-zinc-600 text-sm leading-relaxed font-light italic max-w-none",
                            children: [
                                "Goose operates through an open market. It offloads all advanced routing, hedging, and atomic execution to an ",
                                                /*#__PURE__*/ _jsx("strong", {
                                    className: "text-zinc-900 font-medium",
                                    children: "algorithmic asset management layer"
                                }),
                                "."
                            ]
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsxs("div", {
	                        className: "grid grid-cols-1 gap-4 items-stretch w-full",
                        children: [
                                        /*#__PURE__*/ _jsxs("div", {
	                            className: "min-h-[120px] p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col justify-center hover:border-orange-500/30 transition-all duration-300 w-full",
                            children: [
                                                /*#__PURE__*/ _jsx("div", {
                                className: "text-zinc-800 font-bold text-[15px] mb-3 tracking-tight",
                                children: "Atomic Execution"
                            }),
                                                /*#__PURE__*/ _jsx("div", {
	                                className: "text-zinc-600 text-[13px] font-light leading-relaxed max-w-none",
                                children: "Every intent is executed atomically. If sub-operations fail or slip, the entire transaction reverts. Zero risk flow."
                            })
                            ]
                        }),
                                        /*#__PURE__*/ _jsxs("div", {
	                            className: "min-h-[120px] p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col justify-center hover:border-orange-500/30 transition-all duration-300 w-full",
                            children: [
                                                /*#__PURE__*/ _jsx("div", {
                                className: "text-zinc-800 font-bold text-[15px] mb-3 tracking-tight",
                                children: "Permissionless"
                            }),
                                                /*#__PURE__*/ _jsx("div", {
	                                className: "text-zinc-600 text-[13px] font-light leading-relaxed max-w-none",
                                children: "No whitelists. Anyone with USDC can run a solver, providing instant liquidity and maintaining protocol balance."
                            })
                            ]
                        })
                        ]
                    }),
                    ]
                })
                ]
            })
            ]
        })
    });
};
const BecomeASolver = () => {
    return /*#__PURE__*/ _jsxs("div", {
        className: "w-full flex-col items-center justify-start bg-white transition-colors duration-300 text-zinc-900 ",
        children: [
            /*#__PURE__*/ _jsxs("div", {
            className: "grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] w-full min-h-[600px] divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 border-b border-zinc-200 ",
            children: [
                    /*#__PURE__*/ _jsxs("div", {
		                className: "p-12 lg:p-20 relative flex flex-col justify-center bg-zinc-100",
                children: [
                            /*#__PURE__*/ _jsx("div", {
                    className: "absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.2]",
                    style: {
                        background: "linear-gradient(135deg, rgba(234,101,15,0.05) 0%, transparent 100%)"
                    }
                }),
                            /*#__PURE__*/ _jsxs("div", {
		                    className: "relative z-10 max-w-3xl text-left mx-auto w-full",
                    children: [
                                    /*#__PURE__*/ _jsxs("h2", {
                        className: "text-4xl md:text-5xl font-bold text-zinc-900 leading-[1.1] mb-10 tracking-tight text-left",
                        children: [
                            "The Goose ",
                                            /*#__PURE__*/ _jsx("br", {}),
                                            /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500 font-normal",
                                children: "Flywheel."
                            })
                        ]
                    }),
                                    /*#__PURE__*/ _jsx("div", {
                        className: "space-y-4",
                        children: [
                            {
                                id: 1,
                                title: "User Request",
                                text: "A user wants to deposit USDC into the vault or withdraw assets. The intent is broadcast on-chain.",
                                code: "Deposit \xb7 Withdraw"
                            },
                            {
                                id: 2,
                                title: "Atomic Swap (You)",
                                text: "Solvers race to fulfill the request. They buy the underlying assets and swap them for GL1 tokens in a single transaction.",
                                code: "0.1% Profit Spread"
                            },
                            {
                                id: 3,
                                title: "Cycle Resets",
                                text: "Protocol holdings rebalance back to the 25% target once drift exceeds 10%. Profits are locked and wealth compounds.",
                                code: "Target: 25.00%"
                            }
                        ].map((step, i) =>/*#__PURE__*/ _jsxs("div", {
                            className: `flex gap-5 rounded-[1.5rem] border transition-all duration-300 group ${step.id === 2 ? "p-8 bg-white border-zinc-200 shadow-sm hover:border-orange-500/30" : "p-6 bg-white border-zinc-200 shadow-sm hover:border-orange-500/30"}`,
                            children: [
                                                    /*#__PURE__*/ _jsx("div", {
                                className: `w-10 h-10 rounded-md flex items-center justify-center shrink-0 border ${step.id === 2 ? "bg-orange-500/10 border-orange-500/30" : "bg-white/80 border-zinc-200 group-hover:border-orange-500/30"}`,
                                children: /*#__PURE__*/ _jsxs("span", {
                                    className: `font-mono text-xs ${step.id === 2 ? "text-orange-500" : "text-zinc-500 group-hover:text-orange-500"}`,
                                    children: [
                                        "0",
                                        step.id
                                    ]
                                })
                            }),
                                                    /*#__PURE__*/ _jsxs("div", {
                                className: "flex-1",
                                children: [
                                                            /*#__PURE__*/ _jsxs("div", {
                                    className: `font-semibold mb-2 transition-colors tracking-tight flex items-center gap-3 text-left ${step.id === 2 ? "text-lg text-orange-500" : "text-base text-zinc-800 group-hover:text-orange-500"}`,
                                    children: [
                                        step.title,
                                        step.id === 2 && /*#__PURE__*/ _jsx("span", {
                                            className: "text-[10px] font-mono text-orange-400 bg-orange-500/15 px-2 py-0.5 rounded border border-orange-500/30 uppercase tracking-widest",
                                            children: "YOU"
                                        })
                                    ]
                                }),
                                                            /*#__PURE__*/ _jsx("p", {
                                    className: `text-zinc-600 leading-relaxed font-light mb-4 text-left ${step.id === 2 ? "text-base" : "text-sm"}`,
                                    children: highlightGL1(step.text)
                                }),
                                                            /*#__PURE__*/ _jsx("div", {
                                    className: `font-mono pt-3 border-t italic text-left ${step.id === 2 ? "text-sm text-orange-500/80 border-orange-500/20" : "text-[11px] text-zinc-500 border-zinc-200"}`,
                                    children: step.code
                                })
                                ]
                            })
                            ]
                        }, i))
                    })
                    ]
                })
                ]
            }),
                    /*#__PURE__*/ _jsx("div", {
		                className: "relative w-full h-full flex flex-col justify-center p-12 lg:p-20 overflow-hidden bg-transparent",
                children: /*#__PURE__*/ _jsxs("div", {
		                    className: "relative z-10 w-full max-w-3xl mx-auto flex flex-col gap-8",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        className: "text-left mb-2",
                        children: [
                                        /*#__PURE__*/ _jsx("h4", {
                            className: "text-3xl lg:text-4xl font-bold text-zinc-900 mb-6 tracking-tight",
                            children: "Run a Solver Node"
                        }),
                                        /*#__PURE__*/ _jsx("p", {
                            className: "text-zinc-600 text-base leading-relaxed font-light italic",
                            children: "Solvers are the engine underlying Goose. Deploying a solver entitles you to extract risk-free value efficiently on every user operation."
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "p-8 rounded-[1.5rem] bg-white border border-zinc-200 shadow-2xl border-l-[3px] border-l-orange-500 flex flex-col relative overflow-hidden group",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "absolute top-0 right-0 w-48 h-48 bg-orange-500/5 blur-[50px] rounded-full -mr-20 -mt-20 pointer-events-none group-hover:bg-orange-500/10 transition-all duration-700"
                        }),
                                        /*#__PURE__*/ _jsx("h5", {
                            className: "text-zinc-900 font-bold text-lg mb-3 tracking-tight relative z-10",
                            children: "Accessible yield extraction"
                        }),
                                        /*#__PURE__*/ _jsx("p", {
                            className: "text-zinc-600 text-[13px] leading-relaxed font-light italic mb-6 relative z-10",
                            children: "Historically, acting as an algorithmic market participant required extremely specialized developer teams. Goose removes these barriers natively."
                        }),
                                        /*#__PURE__*/ _jsxs("p", {
                            className: "text-zinc-500 text-[13px] font-light italic relative z-10",
                            children: [
                                                /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-400/80 font-medium",
                                children: "Zero coding required."
                            }),
                                " Simply take our pre-built Python solver, vibe-code missing strategies with AI, and launch your node in minutes."
                            ]
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsx("div", {
                        className: "pt-2"
                    })
                    ]
                })
            })
            ]
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "grid grid-cols-1 lg:grid-cols-[1fr_1.24fr] w-full min-h-[600px] divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 ",
            children: [
                    /*#__PURE__*/ _jsx("div", {
		                className: "p-12 lg:p-20 relative flex flex-col justify-center bg-transparent",
                children: /*#__PURE__*/ _jsxs("div", {
		                    className: "relative z-10 max-w-2xl mx-auto w-full text-left",
                    children: [
                                /*#__PURE__*/ _jsx("span", {
                        className: "text-[11px] font-mono text-zinc-500 uppercase tracking-[0.3em] font-bold mb-4 block",
                        children: "Economics"
                    }),
                                /*#__PURE__*/ _jsxs("h3", {
                        className: "text-3xl lg:text-4xl font-bold text-zinc-900 tracking-tight mb-8",
                        children: [
                            "How Solvers ",
                                        /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500 font-normal",
                                children: "Profit"
                            })
                        ]
                    }),
                                /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-sm leading-relaxed mb-10",
                        children: "Low-risk arbitrage with no upfront capital risk."
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "rounded-[1.5rem] border border-zinc-200 bg-white p-8 flex flex-col shadow-sm",
                        children: [
                                        /*#__PURE__*/ _jsx("h4", {
                            className: "text-lg font-bold text-zinc-900 tracking-tight mb-4",
                            children: "Yield Capture"
                        }),
                                        /*#__PURE__*/ _jsx("p", {
                            className: "text-[13px] text-zinc-600 font-light leading-relaxed mb-8",
                            children: "When sub-NAV prices appear on-chain, solvers buy assets and deliver to the vault to capture the spread instantly."
                        }),
                                        /*#__PURE__*/ _jsxs("div", {
                            className: "font-mono text-xs p-6 rounded-xl border border-zinc-200 bg-white/80 mt-auto",
                            children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                className: "flex justify-between mb-3",
                                children: [
                                                        /*#__PURE__*/ _jsx("span", {
                                    className: "text-zinc-500 font-light",
                                    children: "Buy cost:"
                                }),
                                    " ",
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-zinc-800 font-semibold",
                                        children: "$995.00"
                                    })
                                ]
                            }),
                                                /*#__PURE__*/ _jsxs("div", {
                                className: "flex justify-between mb-4 border-b border-zinc-200 pb-4",
                                children: [
                                                        /*#__PURE__*/ _jsx("span", {
                                    className: "text-zinc-500 font-light",
                                    children: "Vault payout:"
                                }),
                                    " ",
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-zinc-800 font-semibold",
                                        children: "$1,000.00"
                                    })
                                ]
                            }),
                                                /*#__PURE__*/ _jsxs("div", {
                                className: "flex justify-between text-orange-400 font-bold text-sm tracking-tight",
                                children: [
                                                        /*#__PURE__*/ _jsx("span", {
                                    children: "Instant Profit:"
                                }),
                                    " ",
                                                        /*#__PURE__*/ _jsx("span", {
                                        children: "$5.00"
                                    })
                                ]
                            })
                            ]
                        })
                        ]
                    })
                    ]
                })
            }),
                    /*#__PURE__*/ _jsx("div", {
		                className: "p-12 lg:p-20 relative flex flex-col justify-start bg-zinc-100",
                children: /*#__PURE__*/ _jsxs("div", {
	                    className: "relative z-10 w-full max-w-5xl mx-auto text-left",
                    children: [
                                /*#__PURE__*/ _jsx("span", {
                        className: "text-[11px] font-mono text-zinc-500 uppercase tracking-[0.3em] font-bold mb-4 block",
                        children: "Infrastructure"
                    }),
                                /*#__PURE__*/ _jsxs("h3", {
                        className: "text-3xl lg:text-4xl font-bold text-zinc-900 tracking-tight mb-8",
                        children: [
                            "Hardware ",
                                        /*#__PURE__*/ _jsx("span", {
                                className: "text-orange-500 font-normal",
                                children: "Requirements"
                            })
                        ]
                    }),
                                /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-sm leading-relaxed mb-10",
                        children: "Standards for optimal execution."
                    }),
                                /*#__PURE__*/ _jsx("div", {
                        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 items-stretch w-full",
                        children: [
                            {
                                title: "Capital",
                                desc: "USDC liquidity to facilitate atomic deposits. Minimum 500 USD.",
                                foot: "liquid capital"
                            },
                            {
                                title: "Stack",
                                desc: "Use our pre-built Python bot template.",
                                foot: "ready to clone"
                            },
                            {
                                title: "Server",
                                desc: "VPS with 24/7 trade execution.",
                                foot: "maximum uptime"
                            },
                            {
                                title: "RPC",
                                desc: "High-speed connection to Hyperliquid.",
                                foot: "lowest latency"
                            }
                        ].map((r, i) =>/*#__PURE__*/ _jsxs("div", {
                            className: "rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col shadow-sm hover:border-orange-500/30 transition-all duration-300 min-h-[180px]",
                            children: [
                                                /*#__PURE__*/ _jsx("h4", {
                                className: "text-base font-bold text-zinc-900 tracking-tight mb-2 text-left",
                                children: r.title
                            }),
                                                /*#__PURE__*/ _jsx("p", {
                                className: "text-[13px] text-zinc-600 font-light leading-relaxed mb-5 text-left",
                                children: r.desc
                            }),
                                                /*#__PURE__*/ _jsx("div", {
                                className: "text-[10px] text-zinc-500 font-mono mt-auto pt-4 border-t border-zinc-200 tracking-wider uppercase text-left",
                                children: r.foot
                            })
                            ]
                        }, i))
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "p-8 rounded-[1.5rem] bg-white/80 text-zinc-900 border border-zinc-200 relative overflow-hidden group shadow-2xl",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[60px] rounded-full -mr-20 -mt-20 pointer-events-none group-hover:bg-orange-500/20 transition-all duration-700"
                        }),
                                        /*#__PURE__*/ _jsxs("div", {
                            className: "relative z-10 flex flex-col md:flex-row items-center justify-between gap-6",
                            children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                className: "text-left font-normal",
                                children: [
                                                        /*#__PURE__*/ _jsx("h4", {
                                    className: "text-xl font-bold mb-1 tracking-tight",
                                    children: "Ready?"
                                }),
                                                        /*#__PURE__*/ _jsx("p", {
                                    className: "text-zinc-500 text-[13px] font-light",
                                    children: "Join the first 50 Solvers."
                                })
                                ]
                            }),
                                                /*#__PURE__*/ _jsx("div", {
                                className: "flex gap-4 shrink-0",
                                children: /*#__PURE__*/ _jsx("a", {
                                    href: "https://github.com/goose-protocol/solver-bot",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    className: "px-5 py-2.5 bg-zinc-900 text-white text-sm font-bold rounded-lg hover:bg-zinc-200 transition-all",
                                    children: "Clone Repo"
                                })
                            })
                            ]
                        })
                        ]
                    })
                    ]
                })
            })
            ]
        })
        ]
    });
};
const Footer = () => {
    const { data: blockNumber } = useBlockNumber({
        watch: true
    });
    return /*#__PURE__*/ _jsx("footer", {
        className: "w-full border-t border-zinc-200 bg-zinc-100 pt-20 pb-12 relative z-10",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "w-full max-w-[1800px] mx-auto px-8 lg:px-16",
            children: [
                /*#__PURE__*/ _jsxs("div", {
                className: "grid grid-cols-1 md:grid-cols-4 gap-12 mb-16",
                children: [
                        /*#__PURE__*/ _jsxs("div", {
                    className: "col-span-1 md:col-span-2",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center mb-6",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "w-12 h-12 relative flex items-center justify-center shrink-0 overflow-visible",
                            children: /*#__PURE__*/ _jsx("img", {
                                src: "/goose-logo-current.png",
                                alt: "Goose Protocol Logo",
                                className: "w-full h-full object-contain drop-shadow-[0_0_8px_rgba(232,152,26,0.3)]"
                            })
                        }),
                                        /*#__PURE__*/ _jsx("span", {
                            className: "font-medium text-zinc-900 tracking-tight text-2xl ml-2",
                            children: "Goose"
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-sm leading-relaxed max-w-sm",
                        children: "The automated liquidity layer for the modern crypto portfolio. Built on Hyperliquid for high-speed, low-cost rebalancing."
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex gap-4 mt-6",
                        children: [
                                        /*#__PURE__*/ _jsx("a", {
                            href: "https://twitter.com/GooseGL1",
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "p-2 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-colors",
                            children: /*#__PURE__*/ _jsx(Twitter, {
                                size: 16
                            })
                        }),
                                        /*#__PURE__*/ _jsx("a", {
                            href: "https://discord.gg/goose",
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "p-2 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-colors group",
                            children: /*#__PURE__*/ _jsxs("svg", {
                                xmlns: "http://www.w3.org/2000/svg",
                                width: "16",
                                height: "16",
                                viewBox: "0 0 24 24",
                                fill: "none",
                                stroke: "currentColor",
                                strokeWidth: "2",
                                strokeLinecap: "round",
                                strokeLinejoin: "round",
                                children: [
                                                    /*#__PURE__*/ _jsx("path", {
                                    d: "M9 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                                }),
                                                    /*#__PURE__*/ _jsx("path", {
                                    d: "M15 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                                }),
                                                    /*#__PURE__*/ _jsx("path", {
                                    d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                                })
                                ]
                            })
                        })
                        ]
                    })
                    ]
                }),
                ]
            }),
                /*#__PURE__*/ _jsxs("div", {
                className: "pt-8 border-t border-zinc-200 flex flex-col md:flex-row justify-between items-center gap-4",
                children: [
                        /*#__PURE__*/ _jsx("div", {
                    className: "text-zinc-600 text-xs",
                    children: "\xa9 2026 Goose Protocol. All rights reserved."
                }),
                        /*#__PURE__*/ _jsx("div", {
                    className: "flex items-center gap-4 text-xs text-zinc-600",
                    children: /*#__PURE__*/ _jsx("span", {
                        className: "text-orange-500 font-medium",
                        children: "0% management fee"
                    })
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "flex items-center gap-2 text-xs text-zinc-600",
                    children: [
                                /*#__PURE__*/ _jsx("div", {
                        className: "w-2 h-2 rounded-full bg-orange-500/20 flex items-center justify-center",
                        children: /*#__PURE__*/ _jsx("div", {
                            className: "w-1 h-1 rounded-full bg-orange-500 animate-pulse"
                        })
                    }),
                                /*#__PURE__*/ _jsx("span", {
                        className: "font-mono",
                        children: "Built on Hyperliquid"
                    })
                    ]
                })
                ]
            })
            ]
        })
    });
};
const StatusPill = ({ ok, label }) =>/*#__PURE__*/ _jsxs("div", {
    className: `inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${ok ? "border-green-500/30 bg-green-500/10 text-green-300" : "border-orange-500/30 bg-orange-500/10 text-orange-300"}`,
    children: [
        ok ? /*#__PURE__*/ _jsx(CheckCircle2, {
            size: 13
        }) : /*#__PURE__*/ _jsx(AlertTriangle, {
            size: 13
        }),
        label
    ]
});
const TestMetric = ({ label, value, tone = "default" }) =>/*#__PURE__*/ _jsxs("div", {
    className: "border border-zinc-800 bg-zinc-950 rounded-xl p-4",
    children: [
            /*#__PURE__*/ _jsx("div", {
        className: "text-[10px] uppercase tracking-[0.22em] text-zinc-500 mb-2",
        children: label
    }),
            /*#__PURE__*/ _jsx("div", {
        className: `text-sm font-medium break-all ${tone === "good" ? "text-green-300" : tone === "warn" ? "text-orange-300" : "text-zinc-100"}`,
        children: value
    })
    ]
});
const FrontendTestPanel = ({ userBalanceUSDC, userBalanceGL1, tokenPrice, isConnected, amount, setAmount, mode, setMode, slippage, setSlippage, isSimulating, needsApproval, handleAction }) => {
    const { status, isLoading, refetch } = useFrontendTestStatus();
    const batchReady = status.shouldExecuteBatch === true;
    const pending = status.pendingCash ?? 0;
    const threshold = status.batchThreshold ?? 0;
    const vaultConfigured = status.name === "Goose Index" && status.symbol === "GL1" && status.paused === false;
    const amountNum = Number(amount || 0);
    const effectivePrice = tokenPrice > 0 ? tokenPrice : 1;
    const protocolFee = amountNum * 0.001;
    const solverBudget = amountNum * 0.0025;
    const redeemSlippage = Number(slippage || 0) / 100;
    const receivePreview = mode === "MINT" ? Math.max(amountNum - protocolFee, 0) / effectivePrice : Math.max(amountNum * effectivePrice * (1 - 0.001 - redeemSlippage), 0);
    const balance = mode === "MINT" ? userBalanceUSDC : userBalanceGL1;
    const canSubmit = vaultConfigured && isConnected && amountNum > 0 && balance >= amountNum && !isSimulating;
    const actionLabel = !isConnected ? "Connect wallet" : !vaultConfigured ? "Vault not configured" : needsApproval && mode === "MINT" ? "Approve USDC" : mode === "MINT" ? highlightGL1("Mint GL1") : "Redeem USDC";
    return /*#__PURE__*/ _jsx("section", {
        className: "min-h-screen pt-28 pb-20 px-6 relative z-10 flex items-start justify-center",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "w-full max-w-xl",
            children: [
                /*#__PURE__*/ _jsxs("div", {
                className: "mb-6",
                children: [
                        /*#__PURE__*/ _jsx("div", {
                    className: "text-[11px] uppercase tracking-[0.28em] text-orange-400 font-mono mb-3",
                    children: "Test Trade"
                }),
                        /*#__PURE__*/ _jsx("h1", {
                    className: "text-4xl font-semibold tracking-tight text-zinc-100 mb-3",
                    children: highlightGL1("Mint / Redeem GL1")
                }),
                        /*#__PURE__*/ _jsxs("p", {
                    className: "text-sm text-zinc-500",
                    children: [
                        "Temporary simple tab for the $45 product test. Hide it later with ",
                                /*#__PURE__*/ _jsx("span", {
                            className: "font-mono",
                            children: "NEXT_PUBLIC_SHOW_TEST_TAB=false"
                        }),
                        "."
                    ]
                })
                ]
            }),
                /*#__PURE__*/ _jsxs("div", {
                className: "rounded-2xl border border-zinc-800 bg-[#070709] p-5 shadow-2xl",
                children: [
                        /*#__PURE__*/ _jsxs("div", {
                    className: "flex items-center justify-between gap-3 pb-5 border-b border-zinc-900",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "text-xs text-zinc-500",
                            children: "Wallet"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "text-sm text-zinc-200",
                            children: isConnected ? "Connected" : "Connect to trade"
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsx(ConnectButton, {})
                    ]
                }),
                        /*#__PURE__*/ _jsx("div", {
                    className: "grid grid-cols-2 gap-2 my-5 rounded-xl bg-zinc-950 p-1",
                    children: [
                        "MINT",
                        "REDEEM"
                    ].map((nextMode) =>/*#__PURE__*/ _jsx("button", {
                        onClick: () => setMode(nextMode),
                        className: `h-10 rounded-lg text-sm font-medium transition-colors ${mode === nextMode ? "bg-orange-500 text-white" : "text-zinc-500 hover:text-zinc-200"}`,
                        children: nextMode === "MINT" ? "Mint" : "Redeem"
                    }, nextMode))
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "rounded-2xl border border-zinc-800 bg-zinc-950 p-4 mb-3",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center justify-between text-xs text-zinc-500 mb-3",
                        children: [
                                        /*#__PURE__*/ _jsx("span", {
                            children: "You pay"
                        }),
                                        /*#__PURE__*/ _jsxs("button", {
                            onClick: () => setAmount(balance > 0 ? String(balance) : ""),
                            className: "text-orange-400 hover:text-orange-300",
                            children: [
                                "Balance: ",
                                balance.toFixed(4)
                            ]
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-3",
                        children: [
                                        /*#__PURE__*/ _jsx("input", {
                            value: amount,
                            onChange: (e) => setAmount(e.target.value),
                            type: "number",
                            min: "0",
                            placeholder: "0.00",
                            className: "w-full bg-transparent text-4xl text-zinc-100 outline-none placeholder:text-zinc-700"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "rounded-full border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200",
                            children: highlightGL1(mode === "MINT" ? "USDC" : "GL1")
                        })
                        ]
                    })
                    ]
                }),
                        /*#__PURE__*/ _jsx("div", {
                    className: "flex justify-center -my-1 relative z-10",
                    children: /*#__PURE__*/ _jsx("div", {
                        className: "rounded-full border border-zinc-800 bg-[#070709] p-2 text-zinc-500",
                        children: /*#__PURE__*/ _jsx(ArrowDown, {
                            size: 16
                        })
                    })
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "rounded-2xl border border-zinc-800 bg-zinc-950 p-4 mt-3 mb-5",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center justify-between text-xs text-zinc-500 mb-3",
                        children: [
                                        /*#__PURE__*/ _jsx("span", {
                            children: "You receive preview"
                        }),
                                        /*#__PURE__*/ _jsxs("span", {
                            children: [
                                "NAV: $",
                                effectivePrice.toFixed(4)
                            ]
                        })
                        ]
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-3",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "w-full text-4xl text-zinc-300",
                            children: amountNum > 0 ? receivePreview.toFixed(6) : "0.00"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "rounded-full border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200",
                            children: highlightGL1(mode === "MINT" ? "GL1" : "USDC")
                        })
                        ]
                    })
                    ]
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "space-y-2 rounded-xl border border-zinc-900 bg-black/30 p-4 text-sm mb-5",
                    children: [
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex justify-between text-zinc-500",
                        children: [
                                        /*#__PURE__*/ _jsx("span", {
                            children: "Protocol fee"
                        }),
                                        /*#__PURE__*/ _jsxs("span", {
                            className: "text-zinc-300",
                            children: [
                                "0.10% / $",
                                protocolFee.toFixed(4)
                            ]
                        })
                        ]
                    }),
                        mode === "MINT" ? /*#__PURE__*/ _jsxs("div", {
                            className: "flex justify-between text-zinc-500",
                            children: [
                                        /*#__PURE__*/ _jsx("span", {
                                children: "Solver slippage budget"
                            }),
                                        /*#__PURE__*/ _jsxs("span", {
                                className: "text-zinc-300",
                                children: [
                                    "0.25% / ~$",
                                    solverBudget.toFixed(4)
                                ]
                            })
                            ]
                        }) : /*#__PURE__*/ _jsxs("div", {
                            className: "flex justify-between text-zinc-500",
                            children: [
                                        /*#__PURE__*/ _jsx("span", {
                                children: "Redeem slippage"
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "flex gap-1",
                                children: [
                                    "0.5",
                                    "1.0",
                                    "5.0"
                                ].map((val) =>/*#__PURE__*/ _jsxs("button", {
                                    onClick: () => setSlippage(val),
                                    className: `rounded px-2 py-0.5 text-xs ${slippage === val ? "bg-orange-500 text-white" : "bg-zinc-900 text-zinc-500"}`,
                                    children: [
                                        val,
                                        "%"
                                    ]
                                }, val))
                            })
                            ]
                        }),
                                /*#__PURE__*/ _jsxs("div", {
                            className: "flex justify-between text-zinc-500",
                            children: [
                                        /*#__PURE__*/ _jsx("span", {
                                children: "Pending cash"
                            }),
                                        /*#__PURE__*/ _jsxs("span", {
                                className: "text-zinc-300",
                                children: [
                                    "$",
                                    pending.toFixed(2)
                                ]
                            })
                            ]
                        }),
                                /*#__PURE__*/ _jsxs("div", {
                            className: "flex justify-between text-zinc-500",
                            children: [
                                        /*#__PURE__*/ _jsx("span", {
                                children: "Batch threshold"
                            }),
                                        /*#__PURE__*/ _jsx("span", {
                                className: "text-zinc-300",
                                children: isLoading ? "Loading..." : `$${threshold.toFixed(2)}`
                            })
                            ]
                        })
                    ]
                }),
                        /*#__PURE__*/ _jsx("button", {
                    onClick: handleAction,
                    disabled: !canSubmit,
                    className: "w-full h-12 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2",
                    children: isSimulating ? /*#__PURE__*/ _jsx(RefreshCw, {
                        className: "animate-spin",
                        size: 16
                    }) : actionLabel
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "mt-4 flex flex-wrap gap-2",
                    children: [
                                /*#__PURE__*/ _jsx(StatusPill, {
	                        ok: vaultConfigured,
	                        label: status.paused ? "Vault paused" : vaultConfigured ? "Vault active" : "Vault not verified"
                    }),
                                /*#__PURE__*/ _jsx(StatusPill, {
                        ok: batchReady,
                        label: batchReady ? "Batch ready" : "Batch not ready"
                    }),
                                /*#__PURE__*/ _jsxs("button", {
                        onClick: () => refetch(),
                        className: "inline-flex items-center gap-1 rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-500 hover:text-zinc-200",
                        children: [
                                        /*#__PURE__*/ _jsx(RefreshCw, {
                            size: 12
                        }),
                            " Refresh"
                        ]
                    })
                    ]
                })
                ]
            })
            ]
        })
    });
};
const DApp = ({ tvl, totalSupply, isConnected, userBalanceUSDC, userBalanceGL1, tokenPrice, toggleWallet, handleAction, amount, setAmount, mode, setMode, isSimulating, receiveEst, needsApproval, onFaucet, isFauceting, slippage, setSlippage }) =>/*#__PURE__*/ _jsx("div", {
    className: "w-full max-w-md px-4",
    children: /*#__PURE__*/ _jsxs(SpotlightCard, {
        className: "p-6",
        children: [
                /*#__PURE__*/ _jsxs("div", {
            className: "flex items-center justify-between mb-4",
            children: [
                        /*#__PURE__*/ _jsxs("div", {
                className: "flex items-center gap-2",
                children: [
                                /*#__PURE__*/ _jsx("div", {
                    className: `w-2 h-2 rounded-full ${isConnected ? "bg-orange-500" : "bg-orange-500/50"}`
                }),
                                /*#__PURE__*/ _jsx("span", {
                    className: "text-[10px] font-mono text-zinc-600",
                    children: isConnected ? "Connected" : "Simulation Mode"
                })
                ]
            }),
                !isConnected && /*#__PURE__*/ _jsx("span", {
                    className: "text-[10px] text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded font-mono",
                    children: "Connect wallet to trade"
                })
            ]
        }),
                /*#__PURE__*/ _jsxs("div", {
            className: "flex justify-between items-center mb-6",
            children: [
                        /*#__PURE__*/ _jsx("h2", {
                className: "text-xl font-medium text-zinc-900",
                children: "Trade"
            }),
                        /*#__PURE__*/ _jsxs("div", {
                className: "flex gap-2 p-1 bg-zinc-100 rounded-lg",
                children: [
                                /*#__PURE__*/ _jsx("button", {
                    onClick: () => setMode("MINT"),
                    className: `px-4 py-1.5 rounded-md text-xs font-medium transition-all ${mode === "MINT" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/25" : "text-zinc-500 hover:text-zinc-800"}`,
                    children: "Mint"
                }),
                                /*#__PURE__*/ _jsx("button", {
                    onClick: () => setMode("REDEEM"),
                    className: `px-4 py-1.5 rounded-md text-xs font-medium transition-all ${mode === "REDEEM" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/25" : "text-zinc-500 hover:text-zinc-800"}`,
                    children: "Redeem"
                })
                ]
            })
            ]
        }),
                /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                        /*#__PURE__*/ _jsxs("div", {
                className: "space-y-4 mb-6",
                children: [
                                /*#__PURE__*/ _jsxs("div", {
                    children: [
                                        /*#__PURE__*/ _jsxs("div", {
                        className: "flex justify-between text-xs text-zinc-600 mb-2",
                        children: [
                                                /*#__PURE__*/ _jsxs("span", {
                            children: [
                                "Amount (",
                                highlightGL1(mode === "MINT" ? "USDC" : "GL1"),
                                ")"
                            ]
                        }),
                                                /*#__PURE__*/ _jsxs("span", {
                            children: [
                                "Bal: ",
                                mode === "MINT" ? userBalanceUSDC.toFixed(2) : userBalanceGL1.toFixed(2)
                            ]
                        })
                        ]
                    }),
                                        /*#__PURE__*/ _jsxs("div", {
                        className: "relative",
                        children: [
                                                /*#__PURE__*/ _jsx("input", {
                            type: "number",
                            value: amount,
                            onChange: (e) => setAmount(e.target.value),
                            placeholder: "0.00",
                            className: "w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-zinc-900 placeholder:text-zinc-600 focus:outline-none focus:border-orange-500/50 transition-colors"
                        }),
                                                /*#__PURE__*/ _jsx("button", {
                            onClick: () => setAmount(mode === "MINT" ? userBalanceUSDC.toString() : userBalanceGL1.toString()),
                            className: "absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-orange-400 font-mono border border-orange-500/30 px-2 py-1 rounded hover:bg-orange-500/10 transition-colors",
                            children: "MAX"
                        })
                        ]
                    })
                    ]
                }),
                                /*#__PURE__*/ _jsx("div", {
                    className: "flex justify-center text-zinc-600",
                    children: /*#__PURE__*/ _jsx(ArrowDown, {
                        size: 20
                    })
                }),
                                /*#__PURE__*/ _jsxs("div", {
                    children: [
                                        /*#__PURE__*/ _jsxs("div", {
                        className: "flex justify-between text-xs text-zinc-600 mb-2",
                        children: [
                                                /*#__PURE__*/ _jsx("span", {
                            children: "Receive (Est.)"
                        }),
                                                /*#__PURE__*/ _jsxs("span", {
                            children: [
                                "Price: $",
                                tokenPrice.toFixed(2)
                            ]
                        })
                        ]
                    }),
                                        /*#__PURE__*/ _jsxs("div", {
                        className: "w-full bg-zinc-50/80 border border-zinc-200 rounded-xl px-4 py-3 text-zinc-600 font-mono",
                        children: [
                            receiveEst ? receiveEst.toFixed(4) : "0.0000",
                            " ",
                                                /*#__PURE__*/ _jsx("span", {
                                className: "text-xs text-zinc-600 ml-1",
                                children: highlightGL1(mode === "MINT" ? "GL1" : "USDC")
                            })
                        ]
                    })
                    ]
                })
                ]
            }),
                        /*#__PURE__*/ _jsx("button", {
                onClick: handleAction,
                disabled: !amount || isSimulating,
                className: `w-full h-12 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 mb-4 ${needsApproval ? "bg-orange-500 text-white hover:bg-orange-400" : "bg-white text-zinc-900 hover:bg-zinc-200"} disabled:opacity-50 disabled:cursor-not-allowed`,
                children: isSimulating ? /*#__PURE__*/ _jsx(RefreshCw, {
                    className: "animate-spin",
                    size: 16
                }) : needsApproval ? /*#__PURE__*/ _jsx(_Fragment, {
                    children: "Approve USDC"
                }) : mode === "MINT" ? highlightGL1("Mint GL1") : "Redeem USDC"
            }),
                        /*#__PURE__*/ _jsxs("div", {
                className: "grid grid-cols-2 gap-4 text-[10px] text-zinc-600 font-mono border-t border-zinc-200 pt-4 items-center",
                children: [
                                /*#__PURE__*/ _jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                                        /*#__PURE__*/ _jsx("span", {
                        children: "Slippage:"
                    }),
                                        /*#__PURE__*/ _jsx("div", {
                        className: "flex gap-1 bg-zinc-100 p-0.5 rounded",
                        children: [
                            "0.5",
                            "1.0",
                            "5.0"
                        ].map((val) =>/*#__PURE__*/ _jsxs("button", {
                            onClick: () => setSlippage(val),
                            className: `px-1.5 py-0.5 rounded transition-colors ${slippage === val ? "bg-orange-500 text-white shadow-sm" : "hover:text-zinc-600 hover:bg-zinc-100"}`,
                            children: [
                                val,
                                "%"
                            ]
                        }, val))
                    })
                    ]
                }),
                                /*#__PURE__*/ _jsxs("div", {
                    className: "text-right",
                    children: [
                        "Expected Fill: ",
                                        /*#__PURE__*/ _jsx("span", {
                            className: "text-orange-400",
                            children: "~3 sec"
                        })
                    ]
                })
                ]
            })
            ]
        })
        ]
    })
});
// ─── Redemption Tracker ────────────────────────────────────────────────────────
const RedemptionTracker = ({ requestId, onClose }) => {
    const { request, isLoading, refetch } = useRedeemRequest(requestId);
    const { cancel, isPending: isCancelling, isSuccess: cancelSuccess } = useCancelRedeem();
    const [elapsed, setElapsed] = React.useState(0);
    const TIMEOUT_SECS = 30 * 60; // 30 minutes
    useEffect(() => {
        if (!request) return;
        const ts = Number(request.timestamp);
        const interval = setInterval(() => {
            setElapsed(Math.floor(Date.now() / 1000) - ts);
        }, 1000);
        return () => clearInterval(interval);
    }, [
        request
    ]);
    useEffect(() => {
        if (cancelSuccess) refetch();
    }, [
        cancelSuccess
    ]);
    const canCancel = elapsed >= TIMEOUT_SECS && request && !request.filled && !request.cancelled;
    const status = !request ? null : request.filled ? "filled" : request.cancelled ? "cancelled" : "pending";
    const formatElapsed = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}m ${sec}s`;
    };
    return /*#__PURE__*/ _jsx(motion.div, {
        initial: {
            opacity: 0,
            y: 8
        },
        animate: {
            opacity: 1,
            y: 0
        },
        exit: {
            opacity: 0,
            y: -8
        },
        className: "w-full max-w-md px-4 mt-4",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "border border-zinc-200 rounded-2xl p-5 bg-white/70 backdrop-blur-sm",
            children: [
                /*#__PURE__*/ _jsxs("div", {
                className: "flex items-center justify-between mb-4",
                children: [
                        /*#__PURE__*/ _jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                                /*#__PURE__*/ _jsx("div", {
                        className: `w-2 h-2 rounded-full ${status === "filled" ? "bg-green-500" : status === "cancelled" ? "bg-zinc-400" : "bg-orange-500 animate-pulse"}`
                    }),
                                /*#__PURE__*/ _jsxs("span", {
                        className: "text-xs font-mono font-semibold text-zinc-700 uppercase tracking-widest",
                        children: [
                            "Redemption #",
                            requestId
                        ]
                    })
                    ]
                }),
                        /*#__PURE__*/ _jsx("button", {
                    onClick: onClose,
                    className: "text-zinc-400 hover:text-zinc-700 transition-colors",
                    children: /*#__PURE__*/ _jsx(X, {
                        size: 14
                    })
                })
                ]
            }),
                isLoading ? /*#__PURE__*/ _jsx("div", {
                    className: "text-xs font-mono text-zinc-500 animate-pulse",
                    children: "Loading request..."
                }) : !request ? /*#__PURE__*/ _jsx("div", {
                    className: "text-xs font-mono text-zinc-500",
                    children: "Request not found on chain."
                }) : /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsxs("div", {
                        className: "grid grid-cols-2 gap-3 mb-4",
                        children: [
                                /*#__PURE__*/ _jsxs("div", {
                            className: "bg-zinc-50 rounded-xl p-3",
                            children: [
                                        /*#__PURE__*/ _jsx("div", {
                                className: "text-[10px] text-zinc-500 uppercase tracking-widest mb-1",
                                children: "Status"
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: `text-sm font-semibold font-mono ${status === "filled" ? "text-green-600" : status === "cancelled" ? "text-zinc-500" : "text-orange-500"}`,
                                children: status === "filled" ? "Filled ✓" : status === "cancelled" ? "Cancelled" : "Pending Solver"
                            })
                            ]
                        }),
                                /*#__PURE__*/ _jsxs("div", {
                            className: "bg-zinc-50 rounded-xl p-3",
                            children: [
                                        /*#__PURE__*/ _jsx("div", {
                                className: "text-[10px] text-zinc-500 uppercase tracking-widest mb-1",
                                children: "Waiting"
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "text-sm font-semibold font-mono text-zinc-800",
                                children: status === "pending" ? formatElapsed(elapsed) : "—"
                            })
                            ]
                        })
                        ]
                    }),
                        status === "pending" && /*#__PURE__*/ _jsxs("div", {
                            className: "mb-3",
                            children: [
                                /*#__PURE__*/ _jsxs("div", {
                                className: "flex justify-between text-[10px] text-zinc-500 mb-1",
                                children: [
                                        /*#__PURE__*/ _jsx("span", {
                                    children: "Time until cancellable"
                                }),
                                        /*#__PURE__*/ _jsx("span", {
                                    children: elapsed >= TIMEOUT_SECS ? "Ready" : formatElapsed(Math.max(0, TIMEOUT_SECS - elapsed))
                                })
                                ]
                            }),
                                /*#__PURE__*/ _jsx("div", {
                                className: "w-full h-1 bg-zinc-100 rounded-full overflow-hidden",
                                children: /*#__PURE__*/ _jsx("div", {
                                    className: "h-full bg-orange-500 rounded-full transition-all duration-1000",
                                    style: {
                                        width: `${Math.min(100, elapsed / TIMEOUT_SECS * 100)}%`
                                    }
                                })
                            })
                            ]
                        }),
                        status === "filled" && /*#__PURE__*/ _jsx("p", {
                            className: "text-xs text-zinc-500 leading-relaxed",
                            children: "Your USDC has been delivered to your wallet. The redemption is complete."
                        }),
                        canCancel && /*#__PURE__*/ _jsxs("button", {
                            onClick: () => cancel(requestId),
                            disabled: isCancelling,
                            className: "w-full mt-2 h-9 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                            children: [
                                isCancelling ? /*#__PURE__*/ _jsx(RefreshCw, {
                                    size: 12,
                                    className: "animate-spin"
                                }) : /*#__PURE__*/ _jsx(RotateCcw, {
                                    size: 12
                                }),
                                highlightGL1("Cancel & Reclaim GL1")
                            ]
                        })
                    ]
                })
            ]
        })
    });
};
const ProtocolDataSection = () => {
    const { poolState } = usePoolState();
    return /*#__PURE__*/ _jsxs("div", {
        className: "grid grid-cols-2 md:grid-cols-4 gap-4 mb-8",
        children: [
            /*#__PURE__*/ _jsxs("div", {
            className: "p-4 bg-zinc-100 rounded-2xl border border-zinc-200",
            children: [
                    /*#__PURE__*/ _jsx("div", {
                className: "text-[10px] text-zinc-600 uppercase font-black tracking-widest mb-1",
                children: "Total Value Locked"
            }),
                    /*#__PURE__*/ _jsxs("div", {
                className: "text-lg font-mono text-zinc-900 flex items-baseline gap-1",
                children: [
                            /*#__PURE__*/ _jsx("span", {
                    className: "text-sm text-zinc-600",
                    children: "$"
                }),
                    poolState?.tvl.toLocaleString() || "—"
                ]
            })
            ]
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "p-4 bg-zinc-100 rounded-2xl border border-zinc-200",
            children: [
                    /*#__PURE__*/ _jsx("div", {
                className: "text-[10px] text-zinc-600 uppercase font-black tracking-widest mb-1",
                children: "Atomic Solver"
            }),
                    /*#__PURE__*/ _jsxs("div", {
                className: "text-lg font-mono text-orange-500 flex items-center gap-2",
                children: [
                            /*#__PURE__*/ _jsx("div", {
                    className: "w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"
                }),
                    "ONLINE"
                ]
            })
            ]
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "p-4 bg-zinc-100 rounded-2xl border border-zinc-200",
            children: [
                    /*#__PURE__*/ _jsx("div", {
                className: "text-[10px] text-zinc-600 uppercase font-black tracking-widest mb-1",
                children: highlightGL1("GL1 Supply")
            }),
                    /*#__PURE__*/ _jsx("div", {
                className: "text-lg font-mono text-zinc-900",
                children: poolState?.supply.toLocaleString() || "—"
            })
            ]
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "p-4 bg-zinc-100 rounded-2xl border border-zinc-200",
            children: [
                    /*#__PURE__*/ _jsx("div", {
                className: "text-[10px] text-zinc-600 uppercase font-black tracking-widest mb-1",
                children: "Protocol Yield"
            }),
                    /*#__PURE__*/ _jsx("div", {
                className: "text-lg font-mono text-zinc-900",
                children: "—"
            })
            ]
        })
        ]
    });
};
const ProtocolIntelligence = ({ tvl, totalSupply, poolState, treasuryState, initialTab }) => {
    const [activeTab, setActiveTab] = useState(initialTab || "performance");
    const scrollRef = useRef(null);
    // Auto-scroll to top of section when tab changes
    useEffect(() => {
        if (scrollRef.current) {
            const yOffset = -120; // Account for fixed header if any
            const element = scrollRef.current;
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({
                top: y,
                behavior: "smooth"
            });
        }
    }, [
        activeTab
    ]);
    return /*#__PURE__*/ _jsxs("div", {
        ref: scrollRef,
        className: "w-full relative z-10 px-0",
        children: [
            /*#__PURE__*/ _jsx("div", {
            className: "flex flex-col items-center mb-2 lg:mb-4",
            children: /*#__PURE__*/ _jsxs("div", {
                className: "flex items-center gap-1 p-1.5 bg-zinc-100 backdrop-blur-xl rounded-full border border-zinc-200 shadow-lg w-full max-w-3xl",
                children: [
                        /*#__PURE__*/ _jsx(TabButton, {
                    id: "performance",
                    label: "Performance",
                    active: activeTab === "performance",
                    onClick: setActiveTab
                }),
                        /*#__PURE__*/ _jsx(TabButton, {
                    id: "mechanics",
                    label: "Mechanics",
                    active: activeTab === "mechanics",
                    onClick: setActiveTab
                }),
                        /*#__PURE__*/ _jsx(TabButton, {
                    id: "solvers",
                    label: "Become a Solver",
                    active: activeTab === "solvers",
                    onClick: setActiveTab
                })
                ]
            })
        }),
            /*#__PURE__*/ _jsx("div", {
            className: "min-h-[500px]",
            children: /*#__PURE__*/ _jsxs(AnimatePresence, {
                mode: "wait",
                children: [
                    activeTab === "performance" && /*#__PURE__*/ _jsxs(motion.div, {
                        initial: {
                            opacity: 0,
                            y: 10
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: -10
                        },
                        transition: {
                            duration: 0.2
                        },
                        className: "w-full mx-auto",
                        children: [
                                /*#__PURE__*/ _jsxs("div", {
                            className: "grid grid-cols-1 lg:grid-cols-12 gap-0 w-full border-b border-zinc-200 bg-[#050507]",
                            children: [
                                        /*#__PURE__*/ _jsx("div", {
                                className: "lg:col-span-8 relative border-b lg:border-b-0 lg:border-r border-zinc-200 bg-[#050507]",
                                children: /*#__PURE__*/ _jsx(BacktestChart, {})
                            }),
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "lg:col-span-4 relative flex flex-col bg-[#050507] overflow-hidden",
                                children: [
                                                /*#__PURE__*/ _jsx("div", {
                                    className: "absolute top-0 right-0 w-96 h-96 bg-orange-500/[0.05] blur-[120px] rounded-full pointer-events-none"
                                }),
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "relative z-10 h-full flex flex-col",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "p-12 border-b border-zinc-200",
                                        children: [
                                                                /*#__PURE__*/ _jsxs("h4", {
                                            className: "text-3xl font-bold text-zinc-900 mb-6 tracking-tight leading-tight",
                                            children: [
                                                "Why ",
                                                highlightGL1("GL1 Wins", "text-orange-500 font-normal")
                                            ]
                                        }),
                                                                /*#__PURE__*/ _jsx("p", {
                                            className: "text-zinc-600 text-sm lg:text-base leading-relaxed font-light",
                                            children: highlightGL1("Over the 2020-2024 cycle, GL1's automated rebalancing converted extreme volatility into massive compounding alpha, delivering nearly 39x growth compared to 26x for a static hold.")
                                        })
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "p-12 border-b border-zinc-200 flex-1 flex flex-col justify-center",
                                        children: [
                                                                /*#__PURE__*/ _jsxs("div", {
                                            className: "flex items-center gap-2 mb-4",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("div", {
                                                className: "w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"
                                            }),
                                                                        /*#__PURE__*/ _jsxs("span", {
                                                className: "text-zinc-600 text-[11px] font-mono uppercase tracking-[0.2em] font-bold",
                                                children: [
                                                    "With ",
                                                    /*#__PURE__*/ _jsx("span", { className: "text-orange-500", children: "GL1" }),
                                                    " → ",
                                                                                /*#__PURE__*/ _jsx("span", {
                                                        className: "text-zinc-900",
                                                        children: "$3,910,297"
                                                    })
                                                ]
                                            })
                                            ]
                                        }),
                                                                /*#__PURE__*/ _jsx("p", {
                                            className: "text-[14px] text-zinc-600 leading-relaxed font-light mt-2",
                                            children: [
                                                /*#__PURE__*/ _jsx("span", { className: "text-orange-500", children: "GL1" }),
                                                " targets an equal 25% weight. When a coin surges, it automatically takes profit and buys the dip on underperforming assets. This continuous 'Buy Low, Sell High' loop compounds your wealth 24/7."
                                            ]
                                        })
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "p-12 flex-1 flex flex-col justify-center bg-[#050507]",
                                        children: [
                                                                /*#__PURE__*/ _jsxs("div", {
                                            className: "flex items-center gap-2 mb-4",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("div", {
                                                className: "w-1.5 h-1.5 rounded-full bg-zinc-700"
                                            }),
                                                                        /*#__PURE__*/ _jsxs("span", {
                                                className: "text-zinc-600 text-[11px] font-mono uppercase tracking-[0.2em] font-bold",
                                                children: [
                                                    "Without ",
                                                    /*#__PURE__*/ _jsx("span", { className: "text-orange-500", children: "GL1" }),
                                                    " → ",
                                                                                /*#__PURE__*/ _jsx("span", {
                                                        className: "text-zinc-900",
                                                        children: "$2,685,017"
                                                    })
                                                ]
                                            })
                                            ]
                                        }),
                                                                /*#__PURE__*/ _jsx("p", {
                                            className: "text-[14px] text-zinc-600 leading-relaxed font-light mt-2",
                                            children: 'A static portfolio just "buys and waits". Outperforming assets get too heavy, massive dips are never bought, and your profits are never locked in.'
                                        }),
                                                                /*#__PURE__*/ _jsx("div", {
                                            className: "mt-auto pt-10",
                                            children: /*#__PURE__*/ _jsx("p", {
                                                className: "text-[11px] text-zinc-600 italic leading-relaxed",
                                                children: "*Based on historical data from Aug 2020 - Dec 2025 using a 10% rebalancing threshold. Note: Since HYPE did not exist in 2020, BNB was used in its place to backtest the historical performance of the fourth asset."
                                            })
                                        })
                                        ]
                                    })
                                    ]
                                })
                                ]
                            })
                            ]
                        }),
                                /*#__PURE__*/ _jsxs("div", {
                            className: "w-full px-8 lg:px-16 py-16 relative flex flex-col bg-white overflow-hidden",
                            children: [
                                        /*#__PURE__*/ _jsx("div", {
                                className: "absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/[0.01] blur-[150px] rounded-full pointer-events-none"
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16",
                                children: /*#__PURE__*/ _jsxs("div", {
                                    className: "max-w-xl",
                                    children: [
                                                    /*#__PURE__*/ _jsxs("h4", {
                                        className: "text-3xl font-bold text-zinc-900 mb-4 tracking-tight",
                                        children: [
                                            "The ",
                                                            /*#__PURE__*/ _jsx("span", {
                                                className: "text-orange-500 font-normal",
                                                children: "Rebalancing"
                                            }),
                                            " Loop"
                                        ]
                                    }),
                                                    /*#__PURE__*/ _jsx("p", {
                                        className: "text-zinc-500 text-lg font-light leading-relaxed",
                                        children: "Four assets targeting 25% each. When one asset surges, the profit moves to the others."
                                    })
                                    ]
                                })
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "grid grid-cols-1 md:grid-cols-3 gap-6",
                                children: [
                                    {
                                        id: 1,
                                        title: "Asset Pumps",
                                        desc: "One coin hits 35% weight"
                                    },
                                    {
                                        id: 2,
                                        title: "Sell High, Buy Low",
                                        desc: "Solvers swap surplus to dips"
                                    },
                                    {
                                        id: 3,
                                        title: "Cycle Resets",
                                        desc: "Rebalances back to 25% target after 10% drift. Profits locked."
                                    }
                                ].map((step) =>/*#__PURE__*/ _jsxs("div", {
                                    className: "group p-8 bg-zinc-50/50 border border-zinc-200/60 hover:border-orange-500/20 transition-all duration-300 rounded-[2.5rem] flex items-start gap-6",
                                    children: [
                                                        /*#__PURE__*/ _jsx("div", {
                                        className: "w-12 h-12 rounded-2xl bg-white border border-zinc-200 text-orange-500 flex items-center justify-center text-lg font-bold shadow-sm transition-all group-hover:scale-110",
                                        children: step.id
                                    }),
                                                        /*#__PURE__*/ _jsxs("div", {
                                        children: [
                                                                /*#__PURE__*/ _jsx("div", {
                                            className: "text-zinc-900 text-lg font-bold tracking-tight mb-1",
                                            children: step.title
                                        }),
                                                                /*#__PURE__*/ _jsx("p", {
                                            className: "text-sm text-zinc-500 leading-relaxed font-light",
                                            children: step.desc
                                        })
                                        ]
                                    })
                                    ]
                                }, step.id))
                            })
                            ]
                        })
                        ]
                    }, "performance"),
                    activeTab === "mechanics" && /*#__PURE__*/ _jsx(motion.div, {
                        initial: {
                            opacity: 0,
                            y: 10
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: 10
                        },
                        className: "w-full",
                        children: /*#__PURE__*/ _jsx(MechanicsAndRisks, {
                            onNavigateToSolvers: () => setActiveTab("solvers")
                        })
                    }, "mechanics"),
                    activeTab === "solvers" && /*#__PURE__*/ _jsx(motion.div, {
                        initial: {
                            opacity: 0,
                            y: 10
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: -10
                        },
                        className: "w-full",
                        children: /*#__PURE__*/ _jsx(BecomeASolver, {})
                    }, "solvers")
                ]
            })
        }),
            /*#__PURE__*/ _jsx(Footer, {})
        ]
    });
};
// Profit Arena Component
function ProfitArena({ isDark }) {
    return /*#__PURE__*/ _jsx("div", {
        className: "w-full mx-auto relative z-10 px-4 lg:px-12",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "flex flex-col gap-6",
            children: [
                /*#__PURE__*/ _jsx("div", {
                className: "flex flex-col lg:flex-row gap-5",
                children: /*#__PURE__*/ _jsxs("div", {
                    className: "flex-1 relative overflow-hidden rounded-2xl border border-zinc-200 p-8 lg:p-10",
                    style: {
                        backgroundColor: "var(--bg-surface)"
                    },
                    children: [
                            /*#__PURE__*/ _jsx("div", {
                        className: "absolute inset-0 bg-gradient-to-br from-orange-500/[0.03] via-transparent to-transparent pointer-events-none"
                    }),
                            /*#__PURE__*/ _jsx("div", {
                        className: "absolute top-0 right-0 w-[400px] h-[400px] bg-orange-500/[0.04] blur-[120px] rounded-full pointer-events-none"
                    }),
                            /*#__PURE__*/ _jsxs("div", {
                        className: "relative z-10",
                        children: [
                                    /*#__PURE__*/ _jsxs("h2", {
                            className: "text-3xl lg:text-4xl font-bold text-zinc-900 mb-3 tracking-tight",
                            children: [
                                "The Profit ",
                                            /*#__PURE__*/ _jsx("span", {
                                    className: "text-orange-500 font-normal",
                                    children: "Arena"
                                })
                            ]
                        }),
                                    /*#__PURE__*/ _jsx("p", {
                            className: "text-zinc-500 text-sm leading-relaxed font-light max-w-lg",
                            children: "Permissionless solvers race to fill Dutch-auction batches, capturing the spread as arbitrage profit. Watch competition unfold in real time."
                        })
                        ]
                    })
                    ]
                })
            }),
                /*#__PURE__*/ _jsxs("div", {
                className: "rounded-2xl border border-zinc-200 overflow-hidden relative",
                style: {
                    backgroundColor: "var(--bg-muted)"
                },
                children: [
                        /*#__PURE__*/ _jsxs("div", {
                    className: "absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center text-center p-12",
                    children: [
                                /*#__PURE__*/ _jsx("div", {
                        className: "px-4 py-1.5 bg-orange-500 text-white text-[10px] font-bold rounded-full mb-6 tracking-widest uppercase shadow-lg shadow-orange-500/20",
                        children: "Coming Soon"
                    }),
                                /*#__PURE__*/ _jsx("h3", {
                        className: "text-3xl font-bold text-zinc-900 mb-2",
                        children: "Mainnet Solver Competition"
                    }),
                                /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-500 text-sm max-w-sm font-light leading-relaxed mb-8",
                        children: "The arena goes live with the first batch settled on Hyperliquid. Watch the solver leaderboard stream in real-time."
                    })
                    ]
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "p-8 lg:p-12 pointer-events-none select-none relative z-10",
                    children: [
                                /*#__PURE__*/ _jsx("div", {
                        className: "text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-6 px-5",
                        children: "Top Solvers (Simulated Performance)"
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "grid grid-cols-12 px-5 py-3 text-[10px] font-mono text-zinc-400 border-b border-zinc-200 bg-white/60",
                        children: [
                                        /*#__PURE__*/ _jsx("div", {
                            className: "col-span-1",
                            children: "Rank"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "col-span-4",
                            children: "Solver Address"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "col-span-2 text-right",
                            children: "Volume"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "col-span-2 text-right",
                            children: "Fills"
                        }),
                                        /*#__PURE__*/ _jsx("div", {
                            className: "col-span-3 text-right",
                            children: "Profit Capture"
                        })
                        ]
                    }),
                        [
                            {
                                r: 1,
                                a: "0x71C...a294",
                                v: "$4.2M",
                                f: 242,
                                p: "+$24,210"
                            },
                            {
                                r: 2,
                                a: "0x8b2...f110",
                                v: "$3.8M",
                                f: 198,
                                p: "+$19,820"
                            },
                            {
                                r: 3,
                                a: "0x2c1...d428",
                                v: "$2.1M",
                                f: 124,
                                p: "+$12,450"
                            },
                            {
                                r: 4,
                                a: "0x9a3...e881",
                                v: "$1.2M",
                                f: 82,
                                p: "+$8,210"
                            },
                            {
                                r: 5,
                                a: "0x1f4...b22c",
                                v: "$920k",
                                f: 61,
                                p: "+$6,100"
                            },
                            {
                                r: 6,
                                a: "0x5d9...c330",
                                v: "$410k",
                                f: 43,
                                p: "+$4,050"
                            },
                            {
                                r: 7,
                                a: "0x3e8...a11e",
                                v: "$290k",
                                f: 24,
                                p: "+$2,450"
                            },
                            {
                                r: 8,
                                a: "0x6c4...d99a",
                                v: "$150k",
                                f: 18,
                                p: "+$1,550"
                            }
                        ].map((s, i) =>/*#__PURE__*/ _jsxs("div", {
                            className: "grid grid-cols-12 px-5 py-4 border-b border-zinc-100 bg-white/40 items-center",
                            children: [
                                            /*#__PURE__*/ _jsxs("div", {
                                className: "col-span-1 font-mono text-xs text-zinc-400",
                                children: [
                                    "#",
                                    s.r
                                ]
                            }),
                                            /*#__PURE__*/ _jsx("div", {
                                className: "col-span-4 font-bold text-zinc-900 text-sm",
                                children: s.a
                            }),
                                            /*#__PURE__*/ _jsx("div", {
                                className: "col-span-2 text-right font-mono text-xs text-zinc-500",
                                children: s.v
                            }),
                                            /*#__PURE__*/ _jsx("div", {
                                className: "col-span-2 text-right font-mono text-xs text-zinc-500",
                                children: s.f
                            }),
                                            /*#__PURE__*/ _jsx("div", {
                                className: "col-span-3 text-right",
                                children: /*#__PURE__*/ _jsx("span", {
                                    className: `px-2.5 py-1 rounded-md font-mono font-bold text-sm shadow-sm ${isDark ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20" : "text-green-600 bg-green-500/10 border border-green-500/20"}`,
                                    children: s.p
                                })
                            })
                            ]
                        }, i))
                    ]
                })
                ]
            })
            ]
        })
    });
}
// --- MAIN APP COMPONENT ---
const SimulationChart = () => {
    return null; // Logic is now embedded in the ProtocolIntelligence Bento Grid
};
const ImageAndStepsRow = ({ onNavigateToSolvers }) => {
    const steps = [
        {
            num: 1,
            title: "Deposit USDC",
            desc: "Deposit any amount. One simple action to get started.",
            foot: "~ 1 click"
        },
        {
            num: 2,
            title: "Auto-Diversified",
            desc: /*#__PURE__*/ _jsxs(_Fragment, {
                children: [
                    /*#__PURE__*/ _jsx("button", {
                        onClick: onNavigateToSolvers,
                        className: "text-orange-500 hover:text-orange-400 font-medium italic transition-colors cursor-pointer underline decoration-orange-500/30 underline-offset-4",
                        children: "Solvers"
                    }),
                    " instantly buy BTC, ETH, SOL, and HYPE at the best prices, targeting 25% each."
                ]
            }),
            foot: "~ 2-5 seconds"
        },
        {
            num: 3,
            title: "Receive GL1 Token",
            desc: "You receive GL1 shares representing your portfolio. Hold for exposure, redeem anytime for USDC. No lock-ups.",
            foot: "Your portfolio, your keys"
        }
    ];
    return /*#__PURE__*/ _jsx("section", {
        className: "relative w-full border-b border-zinc-200/60 overflow-hidden",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "grid grid-cols-1 lg:grid-cols-2 w-full min-h-[640px]",
            children: [
                /*#__PURE__*/ _jsxs("div", {
                    className: "relative border-r border-zinc-800/40 min-h-[400px] lg:min-h-0 flex flex-col justify-start px-8 lg:px-10 py-12 lg:py-16 overflow-hidden bg-zinc-950",
                    children: [
                        /*#__PURE__*/ _jsx("div", { className: "absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(234,101,15,0.07)_0%,transparent_60%)]" }),
                        /*#__PURE__*/ _jsxs("div", {
                            className: "relative z-10 w-full",
                            children: [
                        /*#__PURE__*/ _jsxs("div", {
                            className: "mb-8",
                            children: [
                                /*#__PURE__*/ _jsxs("h2", {
                                    className: "text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-[-0.03em] text-white mb-5 leading-tight",
                                    children: [
                                        "The ",
                                        /*#__PURE__*/ _jsx("span", { className: "text-white font-normal", children: "$" }),
                                        /*#__PURE__*/ _jsx("span", { className: "text-[#EA650F] font-normal", children: "GL1" }),
                                        " Standard"
                                    ]
                                }),
                                /*#__PURE__*/ _jsx("p", {
                                    className: "text-zinc-400 text-base lg:text-lg leading-relaxed font-light",
                                    children: [
                                        "The ",
                                        /*#__PURE__*/ _jsx("span", { className: "text-[#EA650F]", children: "GL1" }),
                                        " token is a composite index token providing algorithmic exposure to BTC, ETH, SOL, and HYPE, targeting an equal 25% weight with automated rebalancing."
                                    ]
                                })
                            ]
                        }),
                        /*#__PURE__*/ _jsxs("div", {
                            className: "bg-white/5 border border-white/10 rounded-xl p-6 md:p-8 w-full max-w-xl mx-auto",
                            children: [
                                /*#__PURE__*/ _jsxs("div", {
                                    className: "flex items-center justify-between gap-4",
                                    children: [
                                        /*#__PURE__*/ _jsx("div", {
                                            className: "grid grid-cols-2 gap-3",
                                            children: [
                                                { l: "BTC", c: "#f7931a", img: "/btc.png" },
                                                { l: "ETH", c: "#627eea", img: "/eth.png" },
                                                { l: "SOL", c: "#14f195", img: "/sol.png" },
                                                { l: "HYPE", c: "#08c49e", img: "/hype.png" }
                                            ].map((a, i) =>/*#__PURE__*/ _jsx(motion.div, {
                                                animate: { y: [0, -3, 0] },
                                                transition: { duration: 2 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
                                                className: "w-12 h-12 rounded-full bg-zinc-900 border flex items-center justify-center hover:scale-110 transition-transform",
                                                style: { borderColor: `${a.c}30` },
                                                children: /*#__PURE__*/ _jsx("img", { src: a.img, alt: a.l, className: "w-7 h-7 object-contain" })
                                            }, i))
                                        }),
                                        /*#__PURE__*/ _jsx("div", {
                                            className: "flex-1 relative h-20 opacity-80",
                                            children: /*#__PURE__*/ _jsxs("svg", {
                                                className: "w-full h-full", viewBox: "0 0 100 40", preserveAspectRatio: "none",
                                                children: [
                                                    /*#__PURE__*/ _jsx("defs", { children: /*#__PURE__*/ _jsx("marker", { id: "gl1-flow-arrow2", markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "strokeWidth", children: /*#__PURE__*/ _jsx("path", { d: "M0 0 L8 4 L0 8 Z", fill: "#EA650F" }) }) }),
                                                    /*#__PURE__*/ _jsx("path", { d: "M0 5 C 36 5, 56 20, 95 20", fill: "none", stroke: "rgba(234,101,15,0.45)", strokeWidth: "0.8", markerEnd: "url(#gl1-flow-arrow2)" }),
                                                    /*#__PURE__*/ _jsx("path", { d: "M0 15 C 36 15, 56 20, 95 20", fill: "none", stroke: "rgba(234,101,15,0.6)", strokeWidth: "0.9", markerEnd: "url(#gl1-flow-arrow2)" }),
                                                    /*#__PURE__*/ _jsx("path", { d: "M0 25 C 36 25, 56 20, 95 20", fill: "none", stroke: "rgba(234,101,15,0.6)", strokeWidth: "0.9", markerEnd: "url(#gl1-flow-arrow2)" }),
                                                    /*#__PURE__*/ _jsx("path", { d: "M0 35 C 36 35, 56 20, 95 20", fill: "none", stroke: "rgba(234,101,15,0.45)", strokeWidth: "0.8", markerEnd: "url(#gl1-flow-arrow2)" })
                                                ]
                                            })
                                        }),
                                        /*#__PURE__*/ _jsx("div", {
                                            className: "flex min-w-[62px] -ml-4 items-center justify-center",
                                            children: /*#__PURE__*/ _jsxs("div", {
                                                className: "w-16 h-16 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center shadow-xl relative group",
                                                children: [
                                                    /*#__PURE__*/ _jsx("div", { className: "absolute inset-0 rounded-full bg-orange-500/10 blur-[8px] opacity-0 group-hover:opacity-100 transition-opacity" }),
                                                    /*#__PURE__*/ _jsx("img", { src: "/goose-logo-current.png", alt: "GL1", className: "relative z-10 w-9 h-9 object-contain" })
                                                ]
                                            })
                                        })
                                    ]
                                }),
                                /*#__PURE__*/ _jsx("div", {
                                    className: "mt-4 pt-4 border-t border-white/10",
                                    children: /*#__PURE__*/ _jsxs("p", {
                                        className: "text-xs font-mono text-zinc-500 uppercase tracking-wide",
                                        children: [
                                            /*#__PURE__*/ _jsx("span", { className: "text-[#EA650F]", children: "Perfect Balance" }),
                                            ": Target 25% allocation per asset automatically rebalancing."
                                        ]
                                    })
                                })
                            ]
                        })
                    ]
                })
                    ]
                }),
                /*#__PURE__*/ _jsxs("div", {
                    className: "px-8 lg:px-10 py-12 lg:py-16 flex flex-col justify-start border-l border-zinc-800/40 bg-zinc-100",
                    children: [
                        /*#__PURE__*/ _jsxs("h2", {
                            className: "text-3xl lg:text-4xl font-semibold text-zinc-900 tracking-[-0.03em] mb-3 leading-tight",
                            children: [
                                "Three steps to a ",
                                /*#__PURE__*/ _jsx("span", { className: "text-orange-500 font-normal whitespace-nowrap", children: "balanced portfolio" })
                            ]
                        }),
                        /*#__PURE__*/ _jsx("p", {
                            className: "text-zinc-500 text-lg font-light mb-10 leading-relaxed",
                            children: "From deposit to diversification in seconds, fully automated."
                        }),
                        /*#__PURE__*/ _jsx("div", {
                            className: "flex flex-col gap-7",
                            children: steps.map((step, i) =>/*#__PURE__*/ _jsxs("div", {
                                className: "flex gap-5 group",
                                children: [
                                    /*#__PURE__*/ _jsx("div", {
                                        className: "flex-shrink-0 w-11 h-11 rounded-[6px] border border-zinc-200 flex items-center justify-center bg-white/50 group-hover:border-orange-500/40 transition-colors",
                                        children: /*#__PURE__*/ _jsx("span", { className: "text-zinc-900 font-bold text-base group-hover:text-orange-500 transition-colors", children: step.num })
                                    }),
                                    /*#__PURE__*/ _jsxs("div", {
                                        className: "flex-1 pt-0.5",
                                        children: [
                                            /*#__PURE__*/ _jsx("h4", { className: "text-lg font-semibold text-zinc-900 mb-1 tracking-tight", children: highlightGL1(step.title) }),
                                            /*#__PURE__*/ _jsx("p", { className: "text-zinc-500 text-base leading-relaxed font-light mb-2", children: highlightGL1(step.desc) }),
                                            /*#__PURE__*/ _jsxs("span", {
                                                className: "inline-flex items-center gap-1.5",
                                                children: [
                                                    /*#__PURE__*/ _jsx("span", { className: "text-[11px] font-mono text-orange-500 uppercase tracking-widest font-bold", children: step.foot })
                                                ]
                                            })
                                        ]
                                    })
                                ]
                            }, i))
                        })
                    ]
                })
            ]
        })
    });
};
const HowItWorks = ({ onNavigateToSolvers }) => {
    const steps = [
        {
            num: 1,
            title: "Deposit USDC",
            desc: "Deposit any amount. That's all it will take. One simple action to get started.",
            foot: "~ 1 click"
        },
        {
            num: 2,
            title: "Auto-Diversified",
            desc: /*#__PURE__*/ _jsxs(_Fragment, {
                children: [
                    /*#__PURE__*/ _jsx("button", {
                    onClick: onNavigateToSolvers,
                    className: "text-orange-500 hover:text-orange-400 font-medium italic transition-colors cursor-pointer underline decoration-orange-500/30 underline-offset-4",
                    children: "Solvers"
                }),
                    " will instantly buy BTC, ETH, SOL, and HYPE at the best available prices, targeting an equal 25% each."
                ]
            }),
            foot: "~ 2-5 seconds"
        },
        {
            num: 3,
            title: "Receive GL1 Token",
            desc: "You get GL1 shares representing your portfolio. Hold for exposure, redeem anytime for USDC. No lock-ups. Coming at launch.",
            foot: "Your portfolio, your keys"
        }
    ];
    return /*#__PURE__*/ _jsx("section", {
        id: "how-it-works",
        className: "relative w-full border-b border-zinc-100 bg-transparent",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "w-full z-10",
            children: [
                /*#__PURE__*/ _jsxs(motion.div, {
                initial: {
                    opacity: 0,
                    y: 16
                },
                whileInView: {
                    opacity: 1,
                    y: 0
                },
                viewport: {
                    once: true
                },
                transition: {
                    duration: 0.55
                },
                className: "flex flex-col items-center text-center px-12 pt-16 pb-12 border-b border-zinc-100",
                children: [
                        /*#__PURE__*/ _jsxs("h2", {
                    className: "text-4xl md:text-5xl lg:text-6xl font-bold text-zinc-900 tracking-tight mb-4",
                    children: [
                        "Three steps to a ",
                                /*#__PURE__*/ _jsx("span", {
                            className: "text-orange-500 font-normal whitespace-nowrap",
                            children: "balanced portfolio"
                        })
                    ]
                }),
                        /*#__PURE__*/ _jsx("p", {
                    className: "text-zinc-600 text-lg lg:text-xl font-light max-w-2xl leading-relaxed",
                    children: "From deposit to diversification in seconds, fully automated, no trading required."
                })
                ]
            }),
                /*#__PURE__*/ _jsx("div", {
                className: "grid grid-cols-1 md:grid-cols-3 gap-0 relative",
                children: steps.map((step, i) =>/*#__PURE__*/ _jsxs(motion.div, {
                    initial: {
                        opacity: 0,
                        y: 20
                    },
                    whileInView: {
                        opacity: 1,
                        y: 0
                    },
                    viewport: {
                        once: true
                    },
                    transition: {
                        delay: i * 0.15,
                        duration: 0.5
                    },
                    className: `relative flex flex-col p-12 lg:p-16 ${i < steps.length - 1 ? "border-b md:border-b-0 md:border-r border-zinc-100" : ""} hover:bg-orange-50/[0.05] dark:hover:bg-zinc-800/50 transition-colors group`,
                    children: [
                                /*#__PURE__*/ _jsx("div", {
                        className: "relative mb-12 w-14 h-14 rounded-[6px] border border-zinc-100 flex items-center justify-center bg-white/50 dark:bg-zinc-800/50 group-hover:border-orange-500/30 transition-colors",
                        children: /*#__PURE__*/ _jsx("span", {
                            className: "relative text-zinc-900 font-bold text-xl group-hover:text-orange-500 transition-colors",
                            children: step.num
                        })
                    }),
                                /*#__PURE__*/ _jsx("h4", {
                        className: "text-2xl font-bold text-zinc-900 mb-6 tracking-tight",
                        children: highlightGL1(step.title)
                    }),
                                /*#__PURE__*/ _jsx("p", {
                        className: "text-zinc-600 text-base leading-relaxed flex-1 mb-12 font-light",
                        children: highlightGL1(step.desc)
                    }),
                                /*#__PURE__*/ _jsxs("div", {
                        className: "flex items-center gap-2",
                        children: [
                        /*#__PURE__*/ _jsx("span", {
                            className: "text-[10px] font-mono text-orange-500 uppercase tracking-widest font-bold",
                            children: step.foot
                        })
                        ]
                    })
                    ]
                }, i))
            })
            ]
        })
    });
};
const CTASection = ({ onLaunchApp }) => {
    return /*#__PURE__*/ _jsxs("section", {
        className: "relative w-full px-4 sm:px-8 lg:px-16 xl:px-24 py-32 lg:py-40 border-b border-zinc-200/60 bg-transparent overflow-hidden",
        children: [
            /*#__PURE__*/ _jsx("div", {
            className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/[0.03] blur-[150px] rounded-full pointer-events-none"
        }),
            /*#__PURE__*/ _jsxs("div", {
            className: "w-full max-w-[1800px] mx-auto relative z-10 text-center flex flex-col items-center",
            children: [
                    /*#__PURE__*/ _jsxs("h2", {
                className: "text-4xl md:text-6xl lg:text-7xl font-semibold text-zinc-900 mb-6 tracking-[-0.03em] leading-tight",
                children: [
                    "Crypto doesn't need more tokens.",
                            /*#__PURE__*/ _jsx("br", {
                        className: "hidden md:block"
                    }),
                            /*#__PURE__*/ _jsx("span", {
                        className: "text-orange-500 font-normal",
                        children: "It needs fewer decisions."
                    })
                ]
            }),
                    /*#__PURE__*/ _jsx("p", {
                className: "text-zinc-600 text-lg md:text-xl mb-10 max-w-xl leading-relaxed font-light",
                children: "Be the first to get balanced exposure to BTC, ETH, SOL, and HYPE. Zero management fees."
            }),
                    /*#__PURE__*/ _jsxs(MagneticButton, {
                onClick: onLaunchApp,
                className: "group relative h-12 px-8 rounded-lg bg-zinc-900 text-white font-medium text-sm flex items-center gap-2 hover:bg-zinc-800 transition-all shadow-md",
                children: [
                    "Launch App ",
                            /*#__PURE__*/ _jsx(ArrowRight, {
                        size: 16,
                        className: "group-hover:translate-x-0.5 transition-transform"
                    })
                ]
            })
            ]
        })
        ]
    });
};
const ComparisonSection = () => {
    return /*#__PURE__*/ _jsx("section", {
        className: "relative w-full flex flex-col items-center justify-center px-0 py-12 lg:py-16 border-b border-zinc-200/60 bg-zinc-100",
        children: /*#__PURE__*/ _jsxs("div", {
            className: "w-full max-w-none mx-auto z-10",
            children: [
                /*#__PURE__*/ _jsxs("div", {
                className: "text-center px-6 lg:px-16 mb-10",
                children: [
                        /*#__PURE__*/ _jsxs("h2", {
                    className: "text-3xl md:text-5xl font-semibold text-zinc-900 mb-4 tracking-[-0.03em]",
                    children: [
                        "The Real ",
                                /*#__PURE__*/ _jsx("span", {
                            className: "text-orange-500 font-normal",
                            children: "Cost"
                        })
                    ]
                }),
                        /*#__PURE__*/ _jsx("p", {
                    className: "text-zinc-600 text-lg max-w-2xl mx-auto",
                    children: "What building the same portfolio yourself actually costs you."
                })
                ]
            }),
                /*#__PURE__*/ _jsxs("div", {
                className: "grid grid-cols-1 md:grid-cols-3 gap-0 items-stretch border-y border-zinc-200 bg-zinc-950/20",
                children: [
                        /*#__PURE__*/ _jsx(motion.div, {
                    style: {
                        height: "100%"
                    },
                    initial: {
                        opacity: 0,
                        y: 30
                    },
                    whileInView: {
                        opacity: 1,
                        y: 0
                    },
                    viewport: {
                        once: true
                    },
                    transition: {
                        delay: 0
                    },
                    children: /*#__PURE__*/ _jsx("div", {
                        className: "p-7 lg:p-9 h-full min-h-[560px] border-b md:border-b-0 md:border-r border-zinc-200",
                        children: /*#__PURE__*/ _jsxs("div", {
                            className: "h-full flex flex-col",
                            children: [
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "flex-1",
                                children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "min-h-[118px]",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("h4", {
                                        className: "text-2xl font-bold text-zinc-900 mb-4 leading-tight",
                                        children: [
                                            "4 Trades",
                                                                /*#__PURE__*/ _jsx("br", {}),
                                            "vs 1 Click"
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsx("p", {
                                        className: "text-sm md:text-[15px] text-zinc-600 leading-relaxed max-w-sm",
                                        children: "Manual exposure means four separate executions before managing allocation."
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "space-y-2 mb-6 py-6",
                                    children: [
                                                        /*#__PURE__*/ _jsx("div", {
                                        className: "text-[10px] font-mono text-zinc-600 uppercase tracking-wider mb-3",
                                        children: "Doing it yourself"
                                    }),
                                        [
                                            "BTC",
                                            "ETH",
                                            "SOL",
                                            "HYPE"
                                        ].map((asset) =>/*#__PURE__*/ _jsxs("div", {
                                            className: "flex justify-between items-center text-sm",
                                            children: [
                                                                    /*#__PURE__*/ _jsxs("span", {
                                                className: "text-zinc-600",
                                                children: [
                                                    "Buy ",
                                                    asset
                                                ]
                                            }),
                                                                    /*#__PURE__*/ _jsx("span", {
                                                className: "text-red-400/80 font-mono text-xs",
                                                children: "~0.25%"
                                            })
                                            ]
                                        }, asset)),
                                                        /*#__PURE__*/ _jsxs("div", {
                                            className: "pt-3 mt-3 flex justify-between items-center",
                                            children: [
                                                                /*#__PURE__*/ _jsx("span", {
                                                className: "text-zinc-600 text-sm font-medium",
                                                children: "Total"
                                            }),
                                                                /*#__PURE__*/ _jsx("span", {
                                                className: "text-red-400 font-bold font-mono text-xl tracking-[0.08em]",
                                                children: "~1.00%"
                                            })
                                            ]
                                        }),
                                                        /*#__PURE__*/ _jsx("div", {
                                            className: "text-[10px] text-zinc-600 mt-1",
                                            children: "Avg. incl. fee, slippage, gas, and bridges"
                                        })
                                    ]
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "p-4 rounded-xl bg-orange-500/[0.08] border border-orange-500/20 min-h-[78px] flex flex-col justify-center",
                                children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "flex justify-between items-center",
                                    children: [
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-zinc-600 text-sm",
                                        children: "1 click, all 4 assets, 1 chain"
                                    }),
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-orange-500 font-bold font-mono",
                                        children: "0.10%"
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsx("div", {
                                    className: "text-[10px] text-zinc-600 mt-2",
                                    children: "One transaction. All-in. No bridges."
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "min-h-[3.75rem] mt-4 flex items-end",
                                children: /*#__PURE__*/ _jsx("div", {
                                    className: "text-[15px] md:text-base text-zinc-600 italic leading-relaxed",
                                    children: "HYPE isn't on Arbitrum. SOL isn't on Ethereum. Different chains: you'd need multiple wallets, bridges, and wrapped tokens."
                                })
                            })
                            ]
                        })
                    })
                }),
                        /*#__PURE__*/ _jsx(motion.div, {
                    style: {
                        height: "100%"
                    },
                    initial: {
                        opacity: 0,
                        y: 30
                    },
                    whileInView: {
                        opacity: 1,
                        y: 0
                    },
                    viewport: {
                        once: true
                    },
                    transition: {
                        delay: 0.15
                    },
                    children: /*#__PURE__*/ _jsx("div", {
                        className: "p-7 lg:p-9 h-full min-h-[560px] border-b md:border-b-0 md:border-r border-zinc-200",
                        children: /*#__PURE__*/ _jsxs("div", {
                            className: "h-full flex flex-col",
                            children: [
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "flex-1",
                                children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "min-h-[118px]",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("h4", {
                                        className: "text-2xl font-bold text-zinc-900 leading-tight",
                                        children: [
                                            "Balanced doesn't",
                                                                /*#__PURE__*/ _jsx("br", {}),
                                            "stay balanced"
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsx("p", {
                                        className: "text-sm md:text-[15px] text-zinc-600 mt-4 leading-relaxed max-w-sm",
                                        children: "Markets move. Your allocations drift. That's the problem."
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "flex flex-col gap-5 bg-zinc-50/60 p-5 rounded-2xl border border-zinc-200/60 mb-6",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("div", {
                                        className: "relative w-full h-px bg-zinc-100 mb-2",
                                        children: [
                                                                /*#__PURE__*/ _jsx(motion.div, {
                                            className: "absolute top-1/2 -translate-y-1/2 w-6 h-3 bg-zinc-800 border border-zinc-600 rounded-full flex items-center justify-center shadow-lg",
                                            animate: {
                                                left: [
                                                    "0%",
                                                    "0%",
                                                    "50%",
                                                    "50%",
                                                    "100%",
                                                    "100%",
                                                    "0%"
                                                ]
                                            },
                                            transition: {
                                                duration: 12,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                                times: [
                                                    0,
                                                    0.14,
                                                    0.34,
                                                    0.5,
                                                    0.72,
                                                    0.9,
                                                    1
                                                ]
                                            },
                                            style: {
                                                marginLeft: "-12px"
                                            },
                                            children: /*#__PURE__*/ _jsx("div", {
                                                className: "w-1 h-1 bg-orange-500 rounded-full animate-pulse"
                                            })
                                        }),
                                                                /*#__PURE__*/ _jsxs("div", {
                                            className: "flex justify-between w-full absolute top-2 text-[9px] font-mono text-zinc-600 uppercase tracking-widest",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("span", {
                                                children: "Day 1"
                                            }),
                                                                        /*#__PURE__*/ _jsx("span", {
                                                children: "Month 3"
                                            }),
                                                                        /*#__PURE__*/ _jsx("span", {
                                                children: "Month 6"
                                            })
                                            ]
                                        })
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsx("div", {
                                        className: "flex flex-col gap-3 mt-5",
                                        children: [
                                            {
                                                label: "BTC",
                                                frames: [
                                                    25,
                                                    25,
                                                    42,
                                                    42,
                                                    18,
                                                    18,
                                                    25
                                                ],
                                                color: "#F7931A"
                                            },
                                            {
                                                label: "ETH",
                                                frames: [
                                                    25,
                                                    25,
                                                    16,
                                                    16,
                                                    24,
                                                    24,
                                                    25
                                                ],
                                                color: "#627EEA"
                                            },
                                            {
                                                label: "SOL",
                                                frames: [
                                                    25,
                                                    25,
                                                    31,
                                                    31,
                                                    12,
                                                    12,
                                                    25
                                                ],
                                                color: "#14F195"
                                            },
                                            {
                                                label: "HYPE",
                                                frames: [
                                                    25,
                                                    25,
                                                    11,
                                                    11,
                                                    46,
                                                    46,
                                                    25
                                                ],
                                                color: "#08C49E"
                                            }
                                        ].map((a) =>/*#__PURE__*/ _jsxs("div", {
                                            className: "flex items-center gap-3",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("span", {
                                                className: "text-[10px] font-mono text-zinc-600 w-8 shrink-0",
                                                children: a.label
                                            }),
                                                                        /*#__PURE__*/ _jsxs("div", {
                                                className: "flex-1 relative h-2 rounded-full bg-zinc-100",
                                                children: [
                                                                                /*#__PURE__*/ _jsx("div", {
                                                    className: "absolute top-1/2 -translate-y-1/2 w-px h-3 bg-orange-500/50 rounded-full z-10",
                                                    style: {
                                                        left: `50%`
                                                    }
                                                }),
                                                                                /*#__PURE__*/ _jsx(motion.div, {
                                                    className: "absolute left-0 top-0 h-full rounded-full",
                                                    animate: {
                                                        width: a.frames.map((f) => `${f * 2}%`),
                                                        backgroundColor: a.frames.map((f) => f > 25 ? "#22c55e" : f < 25 ? "#ef4444" : `${a.color}80`)
                                                    },
                                                    transition: {
                                                        duration: 12,
                                                        repeat: Infinity,
                                                        ease: "easeInOut",
                                                        times: [
                                                            0,
                                                            0.14,
                                                            0.34,
                                                            0.5,
                                                            0.72,
                                                            0.9,
                                                            1
                                                        ]
                                                    }
                                                })
                                                ]
                                            }),
                                                                        /*#__PURE__*/ _jsx("div", {
                                                className: "relative w-6 h-3 shrink-0 flex items-center justify-end",
                                                children: [
                                                    {
                                                        val: a.frames[0],
                                                        act: [
                                                            1,
                                                            1,
                                                            0,
                                                            0,
                                                            0,
                                                            0,
                                                            1
                                                        ]
                                                    },
                                                    {
                                                        val: a.frames[2],
                                                        act: [
                                                            0,
                                                            0,
                                                            1,
                                                            1,
                                                            0,
                                                            0,
                                                            0
                                                        ]
                                                    },
                                                    {
                                                        val: a.frames[4],
                                                        act: [
                                                            0,
                                                            0,
                                                            0,
                                                            0,
                                                            1,
                                                            1,
                                                            0
                                                        ]
                                                    }
                                                ].map((step, idx) =>/*#__PURE__*/ _jsxs(motion.div, {
                                                    className: `absolute right-0 text-[10px] font-mono ${step.val > 25 ? "text-green-400 font-bold" : step.val < 25 ? "text-red-400 font-bold" : "text-zinc-600"}`,
                                                    animate: {
                                                        opacity: step.act
                                                    },
                                                    transition: {
                                                        duration: 12,
                                                        repeat: Infinity,
                                                        ease: "easeInOut",
                                                        times: [
                                                            0,
                                                            0.14,
                                                            0.34,
                                                            0.5,
                                                            0.72,
                                                            0.9,
                                                            1
                                                        ]
                                                    },
                                                    children: [
                                                        step.val,
                                                        "%"
                                                    ]
                                                }, idx))
                                            })
                                            ]
                                        }, a.label))
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsxs("p", {
                                    className: "text-[13px] text-zinc-600 leading-relaxed pt-2",
                                    children: [
                                        "Fixing this drift means ",
                                                        /*#__PURE__*/ _jsx("span", {
                                            className: "text-zinc-600",
                                            children: "4 manual trades per month"
                                        }),
                                        ".",
                                                        /*#__PURE__*/ _jsx("br", {}),
                                        "That costs roughly ",
                                                        /*#__PURE__*/ _jsx("span", {
                                            className: "text-zinc-100",
                                            children: "~4x more than "
                                        }),
                                                        /*#__PURE__*/ _jsx("span", {
                                            className: "text-orange-500 font-semibold",
                                            children: "GL1"
                                        }),
                                        "."
                                    ]
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "p-4 rounded-xl bg-orange-500/[0.08] border border-orange-500/20 min-h-[78px] flex flex-col justify-center",
                                children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "flex justify-between items-center",
                                    children: [
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-zinc-600 text-sm",
                                        children: "Auto-rebalanced. Forever."
                                    }),
                                                        /*#__PURE__*/ _jsx("span", {
                                        className: "text-orange-500 font-bold font-mono",
                                        children: "0% / year"
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsx("div", {
                                    className: "text-[10px] text-zinc-600 mt-2",
                                    children: "No manual trades. No fees. No stress."
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "min-h-[3.75rem] mt-4 flex items-end",
                                children: /*#__PURE__*/ _jsxs("div", {
                                    className: "text-[15px] md:text-base text-zinc-600 italic leading-relaxed",
                                    children: [
                                        "The hardest part isn't the cost it's the decision. ",
                                        /*#__PURE__*/ _jsx("span", { className: "text-orange-500 font-semibold not-italic", children: "GL1" }),
                                        " removes both."
                                    ]
                                })
                            })
                            ]
                        })
                    })
                }),
                        /*#__PURE__*/ _jsx(motion.div, {
                    style: {
                        height: "100%"
                    },
                    initial: {
                        opacity: 0,
                        y: 30
                    },
                    whileInView: {
                        opacity: 1,
                        y: 0
                    },
                    viewport: {
                        once: true
                    },
                    transition: {
                        delay: 0.3
                    },
                    children: /*#__PURE__*/ _jsx("div", {
                        className: "p-7 lg:p-9 h-full min-h-[560px]",
                        children: /*#__PURE__*/ _jsxs("div", {
                            className: "h-full flex flex-col",
                            children: [
                                        /*#__PURE__*/ _jsxs("div", {
                                className: "flex-1 flex flex-col",
                                children: [
                                                /*#__PURE__*/ _jsxs("div", {
                                    className: "min-h-[118px]",
                                    children: [
                                                        /*#__PURE__*/ _jsxs("h4", {
                                        className: "text-2xl font-bold text-zinc-900 mb-4 leading-tight",
                                        children: [
                                            "One Token,",
                                                                /*#__PURE__*/ _jsx("br", {}),
                                            "Zero Overhead"
                                        ]
                                    }),
                                                        /*#__PURE__*/ _jsx("p", {
                                        className: "text-sm md:text-[15px] text-zinc-600 leading-relaxed max-w-sm",
                                        children: "Fewer things to manage every day."
                                    })
                                    ]
                                }),
                                                /*#__PURE__*/ _jsx("div", {
                                    className: "space-y-3 pt-6 pb-6 flex-1",
                                    children: [
                                        {
                                            diy: "Track 4 positions",
                                            gl1: "Track 1 token"
                                        },
                                        {
                                            diy: "4 tax events per trade",
                                            gl1: "1 tax event"
                                        },
                                        {
                                            diy: "Monitor 4 charts",
                                            gl1: "Check 1 price"
                                        },
                                        {
                                            diy: "Decide when to rebalance",
                                            gl1: "Automatic"
                                        },
                                        {
                                            diy: "Miss the cycle, miss gains",
                                            gl1: "Never miss a cycle"
                                        }
                                    ].map((row, i) =>/*#__PURE__*/ _jsxs("div", {
                                        className: "grid grid-cols-2 gap-3 text-sm",
                                        children: [
                                                                /*#__PURE__*/ _jsxs("div", {
                                            className: "flex items-start gap-2",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("span", {
                                                className: "text-red-400/60 mt-0.5 shrink-0",
                                                children: "✕"
                                            }),
                                                                        /*#__PURE__*/ _jsx("span", {
                                                className: "text-zinc-600",
                                                children: row.diy
                                            })
                                            ]
                                        }),
                                                                /*#__PURE__*/ _jsxs("div", {
                                            className: "flex items-start gap-2",
                                            children: [
                                                                        /*#__PURE__*/ _jsx("span", {
                                                className: "text-orange-500 mt-0.5 shrink-0",
                                                children: "✓"
                                            }),
                                                                        /*#__PURE__*/ _jsx("span", {
                                                className: "text-zinc-600",
                                                children: row.gl1
                                            })
                                            ]
                                        })
                                        ]
                                    }, i))
                                })
                                ]
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "p-4 rounded-xl bg-orange-500/[0.08] border border-orange-500/20 min-h-[78px] flex flex-col justify-center",
                                children: /*#__PURE__*/ _jsxs("div", {
                                    className: "text-sm text-zinc-600",
                                    children: [
                                        "One token. One click. ",
                                                    /*#__PURE__*/ _jsx("span", {
                                            className: "text-orange-500 font-bold",
                                            children: "Full crypto exposure."
                                        })
                                    ]
                                })
                            }),
                                        /*#__PURE__*/ _jsx("div", {
                                className: "min-h-[3.75rem] mt-4 flex items-end",
                                children: /*#__PURE__*/ _jsxs("div", {
                                    className: "text-[15px] md:text-base text-zinc-600 italic leading-relaxed",
                                    children: [
                                        "No wallets to juggle, no charts to watch, no rebalances to schedule. Just hold ",
                                        /*#__PURE__*/ _jsx("span", { className: "text-orange-500 font-semibold not-italic", children: "GL1" }),
                                        "."
                                    ]
                                })
                            })
                            ]
                        })
                    })
                })
                ]
            })
            ]
        })
    });
};
export default function App() {
    // === WEB3 HOOKS (Real Contract Data) ===
    const { isConnected: walletConnected, address } = useAccount();
    const { data: blockNumber } = useBlockNumber({
        watch: true
    });
    const { poolState, isLoading: poolLoading, refetch: refetchPool } = usePoolState();
    const { usdc: realUsdcBalance, l1c: realL1cBalance, allowance, refetch: refetchBalances } = useUserBalances();
    const { nav: realNav } = useNAV();
    const { treasuryState, refetch: refetchTreasury } = useTreasuryState();
    const { approve, approveMax, isPending: isApproving, isSuccess: approvalSuccess } = useApproveUSDC();
    const { mint, isPending: isMinting, isSuccess: mintSuccess, hash: mintHash } = useMint();
    const { redeem, isPending: isRedeeming, isSuccess: redeemSuccess, hash: redeemHash } = useRedeem();
    const { mintTestUSDC, isPending: isFauceting, isSuccess: faucetSuccess } = useFaucet();
    // === SIMULATION STATE (Fallback when not connected) ===
    const [simTvl, setSimTvl] = useState(0);
    const [simTotalSupply, setSimTotalSupply] = useState(0);
    const [simUserBalanceUSDC, setSimUserBalanceUSDC] = useState(0);
    const [simUserBalanceGL1, setSimUserBalanceGL1] = useState(0);
    // === UI STATE ===
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);
    const [amount, setAmount] = useState("");
    const [slippage, setSlippage] = useState("0.5");
    const [mode, setMode] = useState("MINT");
    const [view, setView] = useState("landing");
    const [protocolTab, setProtocolTab] = useState("performance");
    const [notification, setNotification] = useState(null);
    const [showPreRegister, setShowPreRegister] = useState(false);
    const [preRegisterSubmitted, setPreRegisterSubmitted] = useState(false);
    const isDark = true;
    const handlePreRegister = () => {
        setView("landing");
        setShowPreRegister(true);
        setPreRegisterSubmitted(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.open(PRE_REGISTER_FORM_URL, "_blank", "noopener,noreferrer");
    };
    useEffect(() => {
        if (mounted) {
            document.documentElement.setAttribute("data-theme", "dark");
        }
    }, [
        mounted
    ]);
    // === DERIVED VALUES ===
    // Prefer real blockchain data even if wallet is disconnected (read-only mode)
    const isConnected = walletConnected;
    const tvl = poolState ? poolState.tvl : isConnected ? 0 : simTvl;
    const totalSupply = poolState ? poolState.supply : isConnected ? 0 : simTotalSupply;
    const userBalanceUSDC = isConnected ? realUsdcBalance : simUserBalanceUSDC;
    const userBalanceGL1 = isConnected ? realL1cBalance : simUserBalanceGL1;
    // Price calculation: Prefer real NAV -> Calculate from TVL/Supply -> Fallback to 0 (not 1)
    const calculatedPrice = totalSupply > 0 && tvl > 0 ? tvl / totalSupply : 0;
    const tokenPrice = realNav && realNav > 0 ? realNav : calculatedPrice > 0 ? calculatedPrice : 0;
    const stats = {
        tvl,
        volume: poolState && !isNaN(poolState.tvl) && poolState.tvl > 0 ? `$${(poolState.tvl * 0.15).toLocaleString(undefined, {
            maximumFractionDigits: 0
        })}` : "—",
        wallets: poolState ? "Verify on Explorer" : "—"
    };
    const safeTvl = tvl && !isNaN(tvl) ? tvl : 0;
    const safePrice = tokenPrice && !isNaN(tokenPrice) ? tokenPrice : 0;
    const statData = [
        {
            value: poolLoading ? "..." : safeTvl > 0 ? safeTvl.toLocaleString() : "—",
            label: "Total Value (TVL)",
            icon: /*#__PURE__*/ _jsx(Coins, {
                size: 14
            }),
            prefix: poolLoading || safeTvl === 0 ? "" : "$"
        },
        {
            value: poolLoading ? "..." : safePrice > 0 ? safePrice.toFixed(4) : "—",
            label: "NAV Per Token",
            icon: /*#__PURE__*/ _jsx(DollarSign, {
                size: 14
            }),
            prefix: poolLoading || safePrice === 0 ? "" : "$"
        },
        {
            value: stats.volume,
            label: "Volume",
            icon: /*#__PURE__*/ _jsx(BarChart3, {
                size: 14
            }),
            suffix: ""
        },
        {
            value: stats.wallets,
            label: "Holders",
            icon: /*#__PURE__*/ _jsx(Users, {
                size: 14
            })
        }
    ];
    // DEBUG LOGS
    useEffect(() => {
        if (poolState) console.log("[Frontend] Live PoolState:", poolState);
        if (realNav) console.log("[Frontend] Live NAV:", realNav);
        console.log("[Frontend] Network Config:", process.env.NEXT_PUBLIC_NETWORK || "unknown");
    }, [
        poolState,
        realNav
    ]);
    const receiveEst = tokenPrice > 0 ? (mode === "MINT" ? parseFloat(amount || "0") / tokenPrice : parseFloat(amount || "0") * tokenPrice) : 0;
    const isSimulating = isMinting || isRedeeming || isApproving;
    const needsApproval = isConnected && mode === "MINT" && parseFloat(amount || "0") > allowance && !approvalSuccess;
    // === EFFECTS ===
    // Refetch data on successful transactions
    useEffect(() => {
        if (mintSuccess || redeemSuccess || approvalSuccess || faucetSuccess) {
            refetchPool();
            refetchBalances();
            refetchTreasury();
            setAmount("");
            // Get the relevant tx hash
            const txHash = mintSuccess ? mintHash : redeemSuccess ? redeemHash : undefined;
            showNotification(mintSuccess ? "Successfully Minted GL1!" : redeemSuccess ? "Redemption Successful!" : faucetSuccess ? "Got 10,000 Test USDC!" : "Approval Successful!", txHash);
        }
    }, [
        mintSuccess,
        redeemSuccess,
        approvalSuccess,
        faucetSuccess
    ]);
    // KEYBOARD SHORTCUTS 
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === "Escape") setView("landing");
            if (e.altKey && e.key === "1") setView("landing");
            if (e.altKey && e.key === "2") setView("protocol");
            if (e.altKey && e.key === "3") setView("points");
            if (e.altKey && e.key === "4") setView("app");
            if (SHOW_TEST_TAB && e.altKey && e.key === "5") setView("test");
        };
        window.addEventListener("keydown", handleKeyPress);
        return () => window.removeEventListener("keydown", handleKeyPress);
    }, []);
    const showNotification = (message, txHash = undefined) => {
        setNotification({
            message,
            txHash
        });
        setTimeout(() => setNotification(null), 5000); // Increased to 5s so user can click the link
    };
    // === ACTION HANDLERS ===
    const handleAction = () => {
        if (!amount) return;
        const amountNum = parseFloat(amount);
        if (isConnected) {
            if (!poolState) {
                showNotification("Vault config not ready. Check NEXT_PUBLIC_GL1_VAULT_ADDRESS.");
                return;
            }
            // REAL BLOCKCHAIN TRANSACTIONS
            if (mode === "MINT") {
                if (needsApproval) {
                    // Need to approve first
                    approveMax();
                } else {
                    mint(amountNum);
                }
            } else {
                const slippageBps = Math.min(500, Math.max(25, Math.round(parseFloat(slippage || "0.25") * 100)));
                redeem(amountNum, slippageBps);
            }
        } else {
            // SIMULATION MODE (not connected)
            setTimeout(() => {
                if (mode === "MINT") {
                    setSimTvl((prev) => prev + amountNum);
                    setSimUserBalanceUSDC((prev) => prev - amountNum);
                    setSimUserBalanceGL1((prev) => prev + (tokenPrice > 0 ? amountNum / tokenPrice : 0));
                } else {
                    setSimTvl((prev) => prev - amountNum * tokenPrice);
                    setSimUserBalanceUSDC((prev) => prev + amountNum * tokenPrice);
                    setSimUserBalanceGL1((prev) => prev - amountNum);
                }
                setAmount("");
                showNotification(mode === "MINT" ? "(Sim) Minted GL1" : "(Sim) Redemption Complete");
            }, 1500);
        }
    };
    return /*#__PURE__*/ _jsx("div", {
        className: "goose-art w-screen max-w-full min-h-screen overflow-hidden bg-transparent text-zinc-900 selection:bg-orange-500/20 selection:text-orange-900 font-sans flex justify-center",
        children: /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx(ScrollProgress, {}),
                /*#__PURE__*/ _jsx(EnhancedBackground, {
                activeSection: view === "landing",
                isDark: isDark
            }),
                /*#__PURE__*/ _jsxs("div", {
                style: {
                    zoom: 0.9,
                    width: "111.11%"
                },
                children: [
                        /*#__PURE__*/ _jsx(AnimatePresence, {
                    children: notification && /*#__PURE__*/ _jsx(Toast, {
                        ...notification
                    })
                }),
                        /*#__PURE__*/ _jsx("div", {
                    className: "fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-xl",
                    style: {
                        borderColor: "var(--border)",
                        background: "var(--bg-nav)",
                        transition: "background 0.3s ease"
                    },
                    children: /*#__PURE__*/ _jsxs("div", {
                        className: "w-full px-6 sm:px-12 lg:px-[8vw] h-16 flex items-center",
                        children: [
                                    /*#__PURE__*/ _jsxs("div", {
                            className: "flex-1 flex items-center cursor-pointer group",
                            onClick: () => setView("landing"),
                            children: [
                                            /*#__PURE__*/ _jsx("div", {
                                className: "w-12 h-12 relative flex items-center justify-center shrink-0",
                                children: /*#__PURE__*/ _jsx("img", {
                                    src: "/goose-logo-current.png",
                                    alt: "Goose Protocol Logo",
                                    className: "w-full h-full object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(232,152,26,0.3)]"
                                })
                            }),
                                            /*#__PURE__*/ _jsxs("div", {
                                className: "ml-2 flex flex-col leading-none",
                                children: [
                                                    /*#__PURE__*/ _jsx("span", {
                                    className: "font-medium text-zinc-900 text-[26px] tracking-tight group-hover:text-orange-600 transition-colors",
                                    children: "Goose"
                                }),
                                                    /*#__PURE__*/ _jsx("span", {
                                    className: "font-medium italic text-zinc-500 text-[13px] tracking-tight",
                                    children: "fund"
                                })
                                ]
                            })
                            ]
                        }),
                                    /*#__PURE__*/ _jsxs("div", {
                            className: "flex-1 flex items-center justify-end gap-1",
                            children: [
                                            /*#__PURE__*/ _jsx("button", {
                                onClick: () => setView("landing"),
                                className: `px-4 py-2 text-sm font-medium transition-all rounded-md ${view === "landing" ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900 hover:bg-orange-50/10"}`,
                                children: "Home"
                            }),
                                            /*#__PURE__*/ _jsx("button", {
                                onClick: () => setView("protocol"),
                                className: `px-4 py-2 text-sm font-medium transition-all rounded-md ${view === "protocol" ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900 hover:bg-orange-50/10"}`,
                                children: "Protocol"
                            }),
                                            /*#__PURE__*/ _jsx("button", {
                                onClick: () => setView("points"),
                                className: `px-4 py-2 text-sm font-medium transition-all rounded-md ${view === "points" ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900 hover:bg-orange-50/10"}`,
                                children: "Arena"
                            }),
                                SHOW_TEST_TAB && /*#__PURE__*/ _jsx("button", {
                                    onClick: () => setView("test"),
                                    className: `px-4 py-2 text-sm font-medium transition-all rounded-md ${view === "test" ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900 hover:bg-orange-50/10"}`,
                                    children: "Test"
                                }),
                                /*#__PURE__*/ _jsx("button", {
                                    onClick: handlePreRegister,
                                    className: "ml-4 rounded-full bg-orange-500 px-7 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-orange-400",
                                    children: preRegisterSubmitted ? "Joined" : "Pre Register"
                                })
                            ]
                        })
                        ]
                    })
                }),
                        /*#__PURE__*/ _jsxs("div", {
                    className: "pt-6",
                    children: [
                        view !== "landing" && /*#__PURE__*/ _jsx(Breadcrumbs, {
                            view: view,
                            setView: setView
                        }),
                                /*#__PURE__*/ _jsx(AnimatePresence, {
                            mode: "wait",
                            children: view === "landing" ? /*#__PURE__*/ _jsxs(motion.div, {
                                initial: "initial",
                                animate: "animate",
                                exit: "exit",
                                variants: pageVariants,
                                transition: {
                                    duration: 0.5,
                                    ease: [
                                        0.16,
                                        1,
                                        0.3,
                                        1
                                    ]
                                },
                                children: [
                                            /*#__PURE__*/ _jsx(AnimatedHero, {
                                    onLaunchApp: handlePreRegister
                                }),
                                            /*#__PURE__*/ _jsx(IntroAndCoreRow, {
                                    onNavigateToSolvers: () => {
                                        setProtocolTab("solvers");
                                        setView("protocol");
                                        window.scrollTo(0, 0);
                                    }
                                }),
                                            /*#__PURE__*/ _jsx(ImageAndStepsRow, {
                                    onNavigateToSolvers: () => {
                                        setProtocolTab("solvers");
                                        setView("protocol");
                                        window.scrollTo(0, 0);
                                    }
                                }),
                                            /*#__PURE__*/ _jsx(ComparisonSection, {}),
                                            /*#__PURE__*/ _jsx(CTASection, {
                                    onLaunchApp: () => setView("app")
                                }),
                                            /*#__PURE__*/ _jsx(Footer, {})
                                ]
                            }, "landing") : view === "app" ? /*#__PURE__*/ _jsx(motion.div, {
                                initial: "initial",
                                animate: "animate",
                                exit: "exit",
                                variants: pageVariants,
                                className: "min-h-screen pt-32 pb-24 w-full flex items-center justify-center relative z-10",
                                children: /*#__PURE__*/ _jsx("div", {
                                    className: "w-full max-w-[1800px] mx-auto px-0",
                                    children: /*#__PURE__*/ _jsxs("div", {
                                        className: "grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center",
                                        children: [
                                                    /*#__PURE__*/ _jsxs("div", {
                                            className: "flex flex-col justify-center max-w-2xl mx-auto lg:mx-0 w-full text-center lg:text-left",
                                            children: [
                                                            /*#__PURE__*/ _jsxs("h2", {
                                                className: "text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-semibold mb-6 tracking-[-0.03em] text-zinc-800",
                                                children: [
                                                    "Mint & Redeem",
                                                                    /*#__PURE__*/ _jsx("br", {}),
                                                                    /*#__PURE__*/ _jsx("span", {
                                                        className: "text-zinc-800 font-normal",
                                                        children: "$"
                                                    }),
                                                                    /*#__PURE__*/ _jsx("span", {
                                                        className: "text-[#EA650F] font-normal",
                                                        children: "GL1"
                                                    }),
                                                                    /*#__PURE__*/ _jsx("span", {
                                                        className: "text-zinc-800 font-normal",
                                                        children: " Instantly"
                                                    })
                                                ]
                                            }),
                                                            /*#__PURE__*/ _jsx("p", {
                                                className: "text-zinc-600 text-lg lg:text-xl leading-relaxed mb-8 font-light",
                                                children: "Deposit or withdraw using USDC with competitive routing. The protocol atomically rebalances your capital through permissionless solvers with optimal execution."
                                            }),
                                                            /*#__PURE__*/ _jsx("div", {
                                                className: "hidden lg:block",
                                                children: /*#__PURE__*/ _jsx(ProtocolDataSection, {})
                                            })
                                            ]
                                        }),
                                                    /*#__PURE__*/ _jsx("div", {
                                            className: "flex justify-center lg:justify-end w-full",
                                            children: /*#__PURE__*/ _jsx(DApp, {
                                                tvl: tvl,
                                                totalSupply: totalSupply,
                                                isConnected: isConnected,
                                                userBalanceUSDC: userBalanceUSDC,
                                                userBalanceGL1: userBalanceGL1,
                                                tokenPrice: tokenPrice,
                                                toggleWallet: () => setView("app"),
                                                handleAction: handleAction,
                                                amount: amount,
                                                setAmount: setAmount,
                                                slippage: slippage,
                                                setSlippage: setSlippage,
                                                mode: mode,
                                                setMode: setMode,
                                                isSimulating: isSimulating,
                                                receiveEst: receiveEst,
                                                needsApproval: needsApproval,
                                                onFaucet: mintTestUSDC,
                                                isFauceting: isFauceting
                                            })
                                        })
                                        ]
                                    })
                                })
                            }, "app") : view === "protocol" ? /*#__PURE__*/ _jsx(motion.div, {
                                initial: "initial",
                                animate: "animate",
                                exit: "exit",
                                variants: pageVariants,
                                className: "pt-0 pb-14",
                                children: /*#__PURE__*/ _jsx(ProtocolIntelligence, {
                                    tvl: tvl,
                                    totalSupply: totalSupply,
                                    poolState: poolState,
                                    treasuryState: treasuryState,
                                    initialTab: protocolTab
                                })
                            }, "protocol") : view === "test" && SHOW_TEST_TAB ? /*#__PURE__*/ _jsx(motion.div, {
                                initial: "initial",
                                animate: "animate",
                                exit: "exit",
                                variants: pageVariants,
                                children: /*#__PURE__*/ _jsx(FrontendTestPanel, {
                                    userBalanceUSDC: userBalanceUSDC,
                                    userBalanceGL1: userBalanceGL1,
                                    tokenPrice: tokenPrice,
                                    isConnected: isConnected,
                                    amount: amount,
                                    setAmount: setAmount,
                                    mode: mode,
                                    setMode: setMode,
                                    slippage: slippage,
                                    setSlippage: setSlippage,
                                    isSimulating: isSimulating,
                                    needsApproval: needsApproval,
                                    handleAction: handleAction
                                })
                            }, "test") : /*#__PURE__*/ _jsx(motion.div, {
                                initial: "initial",
                                animate: "animate",
                                exit: "exit",
                                variants: pageVariants,
                                className: "pt-10 pb-20",
                                children: /*#__PURE__*/ _jsx(ProfitArena, {
                                    isDark: isDark
                                })
                            }, "points")
                        })
                    ]
                }),
                ]
            })
            ]
        })
    });
}
