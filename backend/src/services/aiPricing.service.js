import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import prisma from "../config/prisma.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const POLICY_FILE_PATH = path.resolve(__dirname, "../config/ai-pricing-policy.json");

export const DEFAULT_AI_PRICING_POLICY = {
    enabled: true,
    model: "gemini-2.5-flash",
    baseRatePerKg: 10,
    b2bRatePerKg: 8,
    interZoneBaseFee: 25,
    defaultCodCharge: 50,
    distanceRatePerKm: 6,
    trafficMaxSurgePct: 35,
    heavySizeHandlingFee: 45,
    fuelSurchargePct: 5,
    demandSurgeMaxPct: 20,
    minMultiplier: 0.85,
    maxMultiplier: 1.75,
    adminCustomInstructions:
        "Balance fair last-mile margins with customer affordability. Apply calibrated adjustments for route distance, traffic congestion, heavy or bulky parcel volume, inter-zone routing, and courier fleet availability.",
    updatedAt: null
};

const quoteCache = new Map();
const QUOTE_CACHE_TTL_MS = 10 * 60 * 1000;

const sanitizeNumber = (value, fallback, min, max) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
};

const normalizePolicy = (raw = {}) => {
    const minMultiplier = sanitizeNumber(
        raw.minMultiplier,
        DEFAULT_AI_PRICING_POLICY.minMultiplier,
        0.5,
        1.2
    );
    const maxMultiplier = sanitizeNumber(
        raw.maxMultiplier,
        DEFAULT_AI_PRICING_POLICY.maxMultiplier,
        Math.max(minMultiplier, 1.0),
        3.0
    );

    return {
        enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_AI_PRICING_POLICY.enabled,
        model:
            typeof raw.model === "string" && raw.model.trim()
                ? raw.model.trim()
                : DEFAULT_AI_PRICING_POLICY.model,
        baseRatePerKg: sanitizeNumber(
            raw.baseRatePerKg,
            DEFAULT_AI_PRICING_POLICY.baseRatePerKg,
            1,
            500
        ),
        b2bRatePerKg: sanitizeNumber(
            raw.b2bRatePerKg,
            DEFAULT_AI_PRICING_POLICY.b2bRatePerKg,
            1,
            500
        ),
        interZoneBaseFee: sanitizeNumber(
            raw.interZoneBaseFee,
            DEFAULT_AI_PRICING_POLICY.interZoneBaseFee,
            0,
            1000
        ),
        defaultCodCharge: sanitizeNumber(
            raw.defaultCodCharge,
            DEFAULT_AI_PRICING_POLICY.defaultCodCharge,
            0,
            1000
        ),
        distanceRatePerKm: sanitizeNumber(
            raw.distanceRatePerKm,
            DEFAULT_AI_PRICING_POLICY.distanceRatePerKm,
            0,
            100
        ),
        trafficMaxSurgePct: sanitizeNumber(
            raw.trafficMaxSurgePct,
            DEFAULT_AI_PRICING_POLICY.trafficMaxSurgePct,
            0,
            100
        ),
        heavySizeHandlingFee: sanitizeNumber(
            raw.heavySizeHandlingFee,
            DEFAULT_AI_PRICING_POLICY.heavySizeHandlingFee,
            0,
            1000
        ),
        fuelSurchargePct: sanitizeNumber(
            raw.fuelSurchargePct,
            DEFAULT_AI_PRICING_POLICY.fuelSurchargePct,
            0,
            50
        ),
        demandSurgeMaxPct: sanitizeNumber(
            raw.demandSurgeMaxPct,
            DEFAULT_AI_PRICING_POLICY.demandSurgeMaxPct,
            0,
            100
        ),
        minMultiplier,
        maxMultiplier,
        adminCustomInstructions:
            typeof raw.adminCustomInstructions === "string"
                ? raw.adminCustomInstructions.trim().slice(0, 1000)
                : DEFAULT_AI_PRICING_POLICY.adminCustomInstructions,
        updatedAt: raw.updatedAt || null
    };
};

export const getAiPricingPolicy = async () => {
    try {
        const raw = await fs.readFile(POLICY_FILE_PATH, "utf-8");
        return normalizePolicy(JSON.parse(raw));
    } catch {
        return { ...DEFAULT_AI_PRICING_POLICY };
    }
};

export const updateAiPricingPolicy = async (patch = {}) => {
    const current = await getAiPricingPolicy();
    const merged = normalizePolicy({
        ...current,
        ...patch,
        updatedAt: new Date().toISOString()
    });
    await fs.writeFile(POLICY_FILE_PATH, JSON.stringify(merged, null, 2), "utf-8");
    quoteCache.clear();
    return merged;
};

export const resetAiPricingPolicy = async () => {
    const reset = {
        ...DEFAULT_AI_PRICING_POLICY,
        updatedAt: new Date().toISOString()
    };
    await fs.writeFile(POLICY_FILE_PATH, JSON.stringify(reset, null, 2), "utf-8");
    quoteCache.clear();
    return reset;
};

const haversineKm = (lat1, lng1, lat2, lng2) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const getISTTimeContext = () => {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const istDate = new Date(utcMs + 5.5 * 3600000);
    const hour = istDate.getHours();
    const day = istDate.getDay(); // 0=Sun, 6=Sat
    const isWeekend = day === 0 || day === 6;

    const isMorningPeak = hour >= 8 && hour <= 11;
    const isEveningPeak = hour >= 17 && hour <= 21;
    const isMidday = hour >= 12 && hour <= 16;

    let timeBucket = "OFF_PEAK";
    let baseTrafficLevel = "LOW";
    if (!isWeekend && (isMorningPeak || isEveningPeak)) {
        timeBucket = isEveningPeak ? "EVENING_RUSH" : "MORNING_RUSH";
        baseTrafficLevel = "HIGH";
    } else if (isWeekend && hour >= 17 && hour <= 21) {
        timeBucket = "WEEKEND_EVENING";
        baseTrafficLevel = "MODERATE";
    } else if (isMidday) {
        timeBucket = "MIDDAY";
        baseTrafficLevel = "MODERATE";
    }

    const hh = String(hour).padStart(2, "0");
    const mm = String(istDate.getMinutes()).padStart(2, "0");
    return {
        hour,
        isWeekend,
        isPeakHour: baseTrafficLevel === "HIGH",
        timeBucket,
        baseTrafficLevel,
        istTimeLabel: `${hh}:${mm} IST`
    };
};

const getRouteMetrics = async ({
    pickupLat,
    pickupLng,
    dropLat,
    dropLng,
    pickupArea,
    dropArea,
    isInterZone
}) => {
    const pLat = Number(pickupLat ?? pickupArea?.latitude);
    const pLng = Number(pickupLng ?? pickupArea?.longitude);
    const dLat = Number(dropLat ?? dropArea?.latitude);
    const dLng = Number(dropLng ?? dropArea?.longitude);

    const hasCoords =
        Number.isFinite(pLat) &&
        Number.isFinite(pLng) &&
        Number.isFinite(dLat) &&
        Number.isFinite(dLng);

    const timeCtx = getISTTimeContext();
    let distanceKm = isInterZone ? 14.5 : 5.5;
    let durationMinutes = isInterZone ? 36 : 16;
    let trafficLevel = timeCtx.baseTrafficLevel;
    let trafficSource = "IST_TIME_OF_DAY_MODEL";

    if (hasCoords) {
        const straightKm = Math.max(0.8, haversineKm(pLat, pLng, dLat, dLng));
        distanceKm = Number((straightKm * 1.32).toFixed(2));
        const speedKmh =
            timeCtx.baseTrafficLevel === "HIGH"
                ? 19
                : timeCtx.baseTrafficLevel === "MODERATE"
                ? 25
                : 32;
        durationMinutes = Math.max(8, Math.round((distanceKm / speedKmh) * 60));

        const geoApiKey = process.env.GEOAPIFY_API_KEY;
        if (geoApiKey) {
            try {
                const url = `https://api.geoapify.com/v1/routing?waypoints=${pLat},${pLng}|${dLat},${dLng}&mode=drive&traffic=approximated&apiKey=${geoApiKey}`;
                const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
                if (res.ok) {
                    const data = await res.json();
                    const props = data?.features?.[0]?.properties;
                    if (props && Number.isFinite(props.distance) && Number.isFinite(props.time)) {
                        distanceKm = Number((props.distance / 1000).toFixed(2));
                        durationMinutes = Math.max(5, Math.round(props.time / 60));
                        const avgSpeedKmh = distanceKm / Math.max(durationMinutes / 60, 0.05);
                        if (avgSpeedKmh < 16) {
                            trafficLevel = "SEVERE";
                        } else if (avgSpeedKmh < 22 || timeCtx.baseTrafficLevel === "HIGH") {
                            trafficLevel = "HIGH";
                        } else if (avgSpeedKmh < 30) {
                            trafficLevel = "MODERATE";
                        } else {
                            trafficLevel = "LOW";
                        }
                        trafficSource = "GEOAPIFY_LIVE_TRAFFIC_ROUTING";
                    }
                }
            } catch {
                // Keep Haversine + IST fallback metrics cleanly
            }
        }
    }

    return {
        distanceKm,
        durationMinutes,
        trafficLevel,
        trafficSource,
        ...timeCtx
    };
};

const classifyPackage = ({
    lengthCm,
    widthCm,
    heightCm,
    actualWeight,
    volumetricWeight,
    billableWeight
}) => {
    const l = Number(lengthCm) || 0;
    const w = Number(widthCm) || 0;
    const h = Number(heightCm) || 0;
    const volumeCcm = Math.round(l * w * h);
    const maxDimensionCm = Number(Math.max(l, w, h).toFixed(1));

    let sizeCategory = "STANDARD";
    if (billableWeight > 25 || volumeCcm > 125000 || maxDimensionCm > 100) {
        sizeCategory = "HEAVY_CARGO";
    } else if (billableWeight > 10 || volumeCcm > 45000 || maxDimensionCm > 60) {
        sizeCategory = "BULKY";
    } else if (billableWeight <= 2 && volumeCcm <= 8000 && maxDimensionCm <= 30) {
        sizeCategory = "COMPACT";
    }

    return {
        volumeCcm,
        maxDimensionCm,
        actualWeight: Number(Number(actualWeight).toFixed(2)),
        volumetricWeight: Number(Number(volumetricWeight).toFixed(2)),
        billableWeight: Number(Number(billableWeight).toFixed(2)),
        sizeCategory
    };
};

const getZoneDemandSnapshot = async (pickupZoneId) => {
    try {
        const [activePickupOrders, availablePickupAgents] = await Promise.all([
            prisma.order.count({
                where: {
                    pickupZoneId: Number(pickupZoneId),
                    status: {
                        in: ["PENDING", "ASSIGNED", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"]
                    }
                }
            }),
            prisma.agentProfile.count({
                where: {
                    currentZoneId: Number(pickupZoneId),
                    availability: true
                }
            })
        ]);

        const ratio = activePickupOrders / Math.max(availablePickupAgents, 1);
        let demandLevel = "NORMAL";
        if (activePickupOrders >= 8 && (availablePickupAgents === 0 || ratio >= 4)) {
            demandLevel = "SURGE";
        } else if (activePickupOrders >= 4 && ratio >= 2) {
            demandLevel = "HIGH";
        } else if (activePickupOrders <= 1 && availablePickupAgents >= 2) {
            demandLevel = "LOW";
        }

        return { activePickupOrders, availablePickupAgents, demandLevel };
    } catch {
        return { activePickupOrders: 0, availablePickupAgents: 1, demandLevel: "NORMAL" };
    }
};

const round2 = (n) => Math.round(Number(n) * 100) / 100;

export const computeBaseTariffFromPolicy = ({
    pickupZoneId,
    dropZoneId,
    orderType,
    paymentType,
    billableWeight,
    policy
}) => {
    const isInterZone = Number(pickupZoneId) !== Number(dropZoneId);
    const ratePerKg =
        orderType === "B2B"
            ? Number(policy.b2bRatePerKg ?? DEFAULT_AI_PRICING_POLICY.b2bRatePerKg)
            : Number(policy.baseRatePerKg ?? DEFAULT_AI_PRICING_POLICY.baseRatePerKg);
    const interZoneFee = isInterZone
        ? Number(policy.interZoneBaseFee ?? DEFAULT_AI_PRICING_POLICY.interZoneBaseFee)
        : 0;
    const baseDeliveryCharge = round2(ratePerKg * Number(billableWeight) + interZoneFee);
    const codCharge =
        paymentType === "COD"
            ? round2(policy.defaultCodCharge ?? DEFAULT_AI_PRICING_POLICY.defaultCodCharge)
            : 0;
    return { ratePerKg, baseDeliveryCharge, codCharge };
};

const buildDeterministicPricing = ({
    baseDeliveryCharge,
    codCharge,
    route,
    pkg,
    demand,
    policy,
    isInterZone,
    mode,
    reasonPrefix
}) => {
    const freeRadiusKm = isInterZone ? 8 : 4;
    const extraKm = Math.max(0, route.distanceKm - freeRadiusKm);
    const distanceAdjustment = round2(extraKm * policy.distanceRatePerKm);

    const trafficPctMap = {
        LOW: 0,
        MODERATE: policy.trafficMaxSurgePct * 0.3,
        HIGH: policy.trafficMaxSurgePct * 0.65,
        SEVERE: policy.trafficMaxSurgePct
    };
    const trafficPct = trafficPctMap[route.trafficLevel] ?? 0;
    const trafficSurcharge = round2((baseDeliveryCharge * trafficPct) / 100);

    let sizeWeightHandling = 0;
    if (pkg.sizeCategory === "HEAVY_CARGO") {
        sizeWeightHandling = round2(policy.heavySizeHandlingFee);
    } else if (pkg.sizeCategory === "BULKY") {
        sizeWeightHandling = round2(policy.heavySizeHandlingFee * 0.55);
    } else if (pkg.sizeCategory === "COMPACT" && !route.isPeakHour) {
        sizeWeightHandling = round2(-Math.min(15, baseDeliveryCharge * 0.05));
    }

    const demandPctMap = {
        LOW: -Math.min(5, policy.demandSurgeMaxPct * 0.25),
        NORMAL: 0,
        HIGH: policy.demandSurgeMaxPct * 0.5,
        SURGE: policy.demandSurgeMaxPct
    };
    const demandPct = demandPctMap[demand.demandLevel] ?? 0;
    const demandSurge = round2((baseDeliveryCharge * demandPct) / 100);

    const fuelOpsSurcharge = round2((baseDeliveryCharge * policy.fuelSurchargePct) / 100);

    const rawTotal =
        baseDeliveryCharge +
        distanceAdjustment +
        trafficSurcharge +
        sizeWeightHandling +
        demandSurge +
        fuelOpsSurcharge;

    const minAllowed = round2(baseDeliveryCharge * policy.minMultiplier);
    const maxAllowed = round2(baseDeliveryCharge * policy.maxMultiplier);
    const recommendedDeliveryCharge = round2(Math.min(maxAllowed, Math.max(minAllowed, rawTotal)));
    const deltaFromBase = round2(recommendedDeliveryCharge - baseDeliveryCharge);
    const deltaPct =
        baseDeliveryCharge > 0 ? round2((deltaFromBase / baseDeliveryCharge) * 100) : 0;

    return {
        mode,
        model: policy.model,
        aiUsed: false,
        baseDeliveryCharge: round2(baseDeliveryCharge),
        recommendedDeliveryCharge,
        codCharge: round2(codCharge),
        totalAmount: round2(recommendedDeliveryCharge + codCharge),
        deltaFromBase,
        deltaPct,
        multiplierApplied:
            baseDeliveryCharge > 0
                ? Number((recommendedDeliveryCharge / baseDeliveryCharge).toFixed(2))
                : 1,
        confidenceScore: 0.78,
        reasoningSummary: `${reasonPrefix}: ${route.distanceKm} km ${
            isInterZone ? "inter-zone" : "intra-zone"
        } route, ${route.trafficLevel.toLowerCase()} traffic (${route.istTimeLabel}), ${pkg.sizeCategory
            .toLowerCase()
            .replace("_", " ")} parcel (${pkg.billableWeight} kg billable), and ${demand.demandLevel.toLowerCase()} zone demand.`,
        factorBreakdown: {
            baseZoneCharge: round2(baseDeliveryCharge),
            distanceAdjustment,
            trafficSurcharge,
            sizeWeightHandling,
            demandSurge,
            fuelOpsSurcharge
        }
    };
};

const callGeminiPricingModel = async ({
    policy,
    baseDeliveryCharge,
    codCharge,
    orderType,
    paymentType,
    pickupZoneName,
    dropZoneName,
    isInterZone,
    route,
    pkg,
    demand
}) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return null;
    }

    const minAllowed = round2(baseDeliveryCharge * policy.minMultiplier);
    const maxAllowed = round2(baseDeliveryCharge * policy.maxMultiplier);
    const modelName = policy.model || "gemini-2.5-flash";

    const promptPayload = {
        role: "Last-mile delivery dynamic pricing AI agent (India INR currency)",
        adminPolicy: {
            distanceRatePerKmINR: policy.distanceRatePerKm,
            trafficMaxSurgePct: policy.trafficMaxSurgePct,
            heavySizeHandlingFeeINR: policy.heavySizeHandlingFee,
            fuelSurchargePct: policy.fuelSurchargePct,
            demandSurgeMaxPct: policy.demandSurgeMaxPct,
            minAllowedDeliveryChargeINR: minAllowed,
            maxAllowedDeliveryChargeINR: maxAllowed,
            adminCustomInstructions: policy.adminCustomInstructions
        },
        shipmentContext: {
            pickupZone: pickupZoneName,
            dropZone: dropZoneName,
            isInterZone,
            orderType,
            paymentType,
            baseRateCardDeliveryChargeINR: round2(baseDeliveryCharge),
            codFeeINR: round2(codCharge),
            routeDistanceKm: route.distanceKm,
            estimatedDriveMinutes: route.durationMinutes,
            trafficLevel: route.trafficLevel,
            trafficSource: route.trafficSource,
            istTime: route.istTimeLabel,
            isPeakHour: route.isPeakHour,
            isWeekend: route.isWeekend,
            packageSizeCategory: pkg.sizeCategory,
            volumeCcm: pkg.volumeCcm,
            maxDimensionCm: pkg.maxDimensionCm,
            actualWeightKg: pkg.actualWeight,
            volumetricWeightKg: pkg.volumetricWeight,
            billableWeightKg: pkg.billableWeight,
            activeOrdersInPickupZone: demand.activePickupOrders,
            availableAgentsInPickupZone: demand.availablePickupAgents,
            zoneDemandLevel: demand.demandLevel
        },
        instructions: [
            "Compute a fair, transparent, mathematically consistent deliveryCharge (excluding COD fee) using baseRateCardDeliveryChargeINR plus individual factor adjustments.",
            "Sum of baseZoneCharge + distanceAdjustment + trafficSurcharge + sizeWeightHandling + demandSurge + fuelOpsSurcharge should approximately equal recommendedDeliveryCharge.",
            `recommendedDeliveryCharge MUST stay within [${minAllowed}, ${maxAllowed}].`,
            "Keep reasoningSummary concise (max 2 sentences) explaining the key cost drivers in plain business English."
        ]
    };

    const responseSchema = {
        type: "OBJECT",
        properties: {
            recommendedDeliveryCharge: { type: "NUMBER" },
            confidenceScore: { type: "NUMBER" },
            reasoningSummary: { type: "STRING" },
            factorBreakdown: {
                type: "OBJECT",
                properties: {
                    baseZoneCharge: { type: "NUMBER" },
                    distanceAdjustment: { type: "NUMBER" },
                    trafficSurcharge: { type: "NUMBER" },
                    sizeWeightHandling: { type: "NUMBER" },
                    demandSurge: { type: "NUMBER" },
                    fuelOpsSurcharge: { type: "NUMBER" }
                },
                required: [
                    "baseZoneCharge",
                    "distanceAdjustment",
                    "trafficSurcharge",
                    "sizeWeightHandling",
                    "demandSurge",
                    "fuelOpsSurcharge"
                ]
            }
        },
        required: [
            "recommendedDeliveryCharge",
            "confidenceScore",
            "reasoningSummary",
            "factorBreakdown"
        ]
    };

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
            contents: [
                {
                    parts: [{ text: JSON.stringify(promptPayload) }]
                }
            ],
            generationConfig: {
                temperature: 0,
                responseMimeType: "application/json",
                responseSchema
            }
        })
    });

    if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw new Error(`Gemini API ${response.status}: ${errBody.slice(0, 200)}`);
    }

    const json = await response.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
        throw new Error("Empty response from Gemini pricing model");
    }

    const parsed = JSON.parse(text);
    const clampedDelivery = round2(
        Math.min(maxAllowed, Math.max(minAllowed, Number(parsed.recommendedDeliveryCharge) || baseDeliveryCharge))
    );

    const fb = parsed.factorBreakdown || {};
    const normalizedBreakdown = {
        baseZoneCharge: round2(baseDeliveryCharge),
        distanceAdjustment: round2(fb.distanceAdjustment || 0),
        trafficSurcharge: round2(fb.trafficSurcharge || 0),
        sizeWeightHandling: round2(fb.sizeWeightHandling || 0),
        demandSurge: round2(fb.demandSurge || 0),
        fuelOpsSurcharge: round2(fb.fuelOpsSurcharge || 0)
    };

    const deltaFromBase = round2(clampedDelivery - baseDeliveryCharge);
    const deltaPct =
        baseDeliveryCharge > 0 ? round2((deltaFromBase / baseDeliveryCharge) * 100) : 0;

    return {
        mode: "AUTOMATED_PRICING",
        model: modelName,
        aiUsed: true,
        baseDeliveryCharge: round2(baseDeliveryCharge),
        recommendedDeliveryCharge: clampedDelivery,
        codCharge: round2(codCharge),
        totalAmount: round2(clampedDelivery + codCharge),
        deltaFromBase,
        deltaPct,
        multiplierApplied:
            baseDeliveryCharge > 0
                ? Number((clampedDelivery / baseDeliveryCharge).toFixed(2))
                : 1,
        confidenceScore: sanitizeNumber(parsed.confidenceScore, 0.9, 0.1, 1.0),
        reasoningSummary: String(parsed.reasoningSummary || "").trim(),
        factorBreakdown: normalizedBreakdown
    };
};

export const evaluateShipmentPriceWithAI = async ({
    pickupArea,
    dropArea,
    pickupLat,
    pickupLng,
    dropLat,
    dropLng,
    lengthCm,
    widthCm,
    heightCm,
    actualWeight,
    volumetricWeight,
    billableWeight,
    orderType,
    paymentType,
    baseDeliveryCharge,
    codCharge,
    skipCache = false
}) => {
    const policy = await getAiPricingPolicy();
    const isInterZone = pickupArea.zoneId !== dropArea.zoneId;

    const [route, demand] = await Promise.all([
        getRouteMetrics({
            pickupLat,
            pickupLng,
            dropLat,
            dropLng,
            pickupArea,
            dropArea,
            isInterZone
        }),
        getZoneDemandSnapshot(pickupArea.zoneId)
    ]);

    const pkg = classifyPackage({
        lengthCm,
        widthCm,
        heightCm,
        actualWeight,
        volumetricWeight,
        billableWeight
    });

    const telemetry = {
        distanceKm: route.distanceKm,
        durationMinutes: route.durationMinutes,
        trafficLevel: route.trafficLevel,
        trafficSource: route.trafficSource,
        isPeakHour: route.isPeakHour,
        istTimeLabel: route.istTimeLabel,
        sizeCategory: pkg.sizeCategory,
        volumeCcm: pkg.volumeCcm,
        maxDimensionCm: pkg.maxDimensionCm,
        billableWeight: pkg.billableWeight,
        isInterZone,
        activePickupOrders: demand.activePickupOrders,
        availablePickupAgents: demand.availablePickupAgents,
        demandLevel: demand.demandLevel
    };

    if (!policy.enabled) {
        return {
            mode: "RATE_CARD_ONLY",
            model: policy.model,
            aiUsed: false,
            baseDeliveryCharge: round2(baseDeliveryCharge),
            recommendedDeliveryCharge: round2(baseDeliveryCharge),
            codCharge: round2(codCharge),
            totalAmount: round2(baseDeliveryCharge + codCharge),
            deltaFromBase: 0,
            deltaPct: 0,
            multiplierApplied: 1,
            confidenceScore: 1,
            reasoningSummary:
                "Dynamic pricing automation is paused by Admin. Baseline policy tariff applied.",
            factorBreakdown: {
                baseZoneCharge: round2(baseDeliveryCharge),
                distanceAdjustment: 0,
                trafficSurcharge: 0,
                sizeWeightHandling: 0,
                demandSurge: 0,
                fuelOpsSurcharge: 0
            },
            telemetry
        };
    }

    const cacheKey = JSON.stringify({
        pZ: pickupArea.zoneId,
        dZ: dropArea.zoneId,
        pA: pickupArea.id,
        dA: dropArea.id,
        dist: Math.round(route.distanceKm),
        t: route.trafficLevel,
        d: demand.demandLevel,
        sz: pkg.sizeCategory,
        bw: Math.round(pkg.billableWeight * 10),
        ot: orderType,
        pt: paymentType,
        base: round2(baseDeliveryCharge),
        pUpd: policy.updatedAt
    });

    if (!skipCache) {
        const cached = quoteCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
            return { ...cached.result, telemetry, cached: true };
        }
    }

    let result;
    try {
        result = await callGeminiPricingModel({
            policy,
            baseDeliveryCharge,
            codCharge,
            orderType,
            paymentType,
            pickupZoneName: pickupArea.zone?.name || `Zone ${pickupArea.zoneId}`,
            dropZoneName: dropArea.zone?.name || `Zone ${dropArea.zoneId}`,
            isInterZone,
            route,
            pkg,
            demand
        });
    } catch (err) {
        console.error("Gemini AI pricing error (using calibrated fallback):", err.message);
    }

    if (!result) {
        result = buildDeterministicPricing({
            baseDeliveryCharge,
            codCharge,
            route,
            pkg,
            demand,
            policy,
            isInterZone,
            mode: "CALIBRATED_FALLBACK",
            reasonPrefix: "Policy-calibrated pricing"
        });
    }

    quoteCache.set(cacheKey, {
        result,
        expiresAt: Date.now() + QUOTE_CACHE_TTL_MS
    });

    return {
        ...result,
        telemetry
    };
};
