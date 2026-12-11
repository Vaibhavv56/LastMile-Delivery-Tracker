import prisma from "../config/prisma.js";
import {
    createRateService,
    getAllRatesService,
    getRateByIdService,
    updateRateService,
    deleteRateService
} from "../services/rate.service.js";
import {
    getAiPricingPolicy,
    updateAiPricingPolicy,
    resetAiPricingPolicy,
    evaluateShipmentPriceWithAI,
    computeBaseTariffFromPolicy
} from "../services/aiPricing.service.js";

export const createRate = async (req, res) => {
    try {
        const rate = await createRateService(req.body);
        res.status(201).json({
            success: true,
            message: "Rate card created successfully.",
            data: rate
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

export const getAllRates = async (req, res) => {
    const rates = await getAllRatesService();
    res.json({
        success: true,
        data: rates
    });
};

export const getRateById = async (req, res) => {
    const rate = await getRateByIdService(Number(req.params.id));
    if (!rate) {
        return res.status(404).json({
            success: false,
            message: "Rate card not found."
        });
    }
    res.json({
        success: true,
        data: rate
    });
};

export const updateRate = async (req, res) => {
    try {
        const rate = await updateRateService(Number(req.params.id), req.body);
        res.json({
            success: true,
            message: "Rate card updated successfully.",
            data: rate
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

export const deleteRate = async (req, res) => {
    try {
        await deleteRateService(Number(req.params.id));
        res.json({
            success: true,
            message: "Rate card deleted successfully."
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

export const getAiPolicy = async (req, res) => {
    try {
        const policy = await getAiPricingPolicy();
        res.json({
            success: true,
            data: policy
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const saveAiPolicy = async (req, res) => {
    try {
        const policy = await updateAiPricingPolicy(req.body || {});
        res.json({
            success: true,
            message: "Automated Pricing Policy updated successfully.",
            data: policy
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

export const resetAiPolicy = async (req, res) => {
    try {
        const policy = await resetAiPricingPolicy();
        res.json({
            success: true,
            message: "Automated Pricing Policy reset to defaults.",
            data: policy
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const simulateAiPricing = async (req, res) => {
    try {
        const {
            pickupZoneId,
            dropZoneId,
            pickupAreaId,
            dropAreaId,
            pickupLat,
            pickupLng,
            dropLat,
            dropLng,
            lengthCm = 35,
            widthCm = 25,
            heightCm = 20,
            actualWeight = 5,
            orderType = "B2C",
            paymentType = "PREPAID"
        } = req.body || {};

        let pickupArea = null;
        if (pickupAreaId) {
            pickupArea = await prisma.area.findUnique({
                where: { id: Number(pickupAreaId) },
                include: { zone: true }
            });
        } else if (pickupZoneId) {
            pickupArea = await prisma.area.findFirst({
                where: { zoneId: Number(pickupZoneId) },
                include: { zone: true }
            });
            if (!pickupArea) {
                const pZone = await prisma.zone.findUnique({ where: { id: Number(pickupZoneId) } });
                if (pZone) {
                    pickupArea = { id: 0, zoneId: pZone.id, name: pZone.name, zone: pZone };
                }
            }
        }

        let dropArea = null;
        if (dropAreaId) {
            dropArea = await prisma.area.findUnique({
                where: { id: Number(dropAreaId) },
                include: { zone: true }
            });
        } else if (dropZoneId) {
            dropArea = await prisma.area.findFirst({
                where: { zoneId: Number(dropZoneId) },
                include: { zone: true }
            });
            if (!dropArea) {
                const dZone = await prisma.zone.findUnique({ where: { id: Number(dropZoneId) } });
                if (dZone) {
                    dropArea = { id: 0, zoneId: dZone.id, name: dZone.name, zone: dZone };
                }
            }
        }

        if (!pickupArea || !dropArea) {
            throw new Error("Valid pickup and drop zones/areas are required to simulate pricing.");
        }

        const volumetricWeight =
            (Number(lengthCm) * Number(widthCm) * Number(heightCm)) / 5000;
        const billableWeight = Math.max(Number(actualWeight), volumetricWeight);
        const policy = await getAiPricingPolicy();
        const { ratePerKg, baseDeliveryCharge, codCharge } = computeBaseTariffFromPolicy({
            pickupZoneId: pickupArea.zoneId,
            dropZoneId: dropArea.zoneId,
            orderType,
            paymentType,
            billableWeight,
            policy
        });

        const aiResult = await evaluateShipmentPriceWithAI({
            pickupArea,
            dropArea,
            pickupLat,
            pickupLng,
            dropLat,
            dropLng,
            lengthCm: Number(lengthCm),
            widthCm: Number(widthCm),
            heightCm: Number(heightCm),
            actualWeight: Number(actualWeight),
            volumetricWeight,
            billableWeight,
            orderType,
            paymentType,
            baseDeliveryCharge,
            codCharge,
            skipCache: true
        });

        res.json({
            success: true,
            data: {
                ...aiResult,
                ratePerKg,
                pickupZoneName: pickupArea.zone?.name,
                dropZoneName: dropArea.zone?.name,
                pickupAreaName: pickupArea.name,
                dropAreaName: dropArea.name,
                volumetric: volumetricWeight.toFixed(2),
                billable: billableWeight.toFixed(2)
            }
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};
