import React, { useState, useEffect } from "react";
import { Sparkles, Sliders, RotateCcw, Play } from "lucide-react";
import { api } from "../utils/api";

export default function RatesModule() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(false);

  // Editable AI Pricing Policy & Simulator state
  const [aiPolicy, setAiPolicy] = useState({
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
    adminCustomInstructions: "",
  });
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [simForm, setSimForm] = useState({
    pickupZoneId: "",
    dropZoneId: "",
    lengthCm: "45",
    widthCm: "35",
    heightCm: "25",
    actualWeight: "8",
    orderType: "B2C",
    paymentType: "PREPAID",
  });
  const [simResult, setSimResult] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [simError, setSimError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [zonesRes, policyRes] = await Promise.all([
        api.getZones(),
        api.getAiPricingPolicy().catch(() => ({ success: false })),
      ]);
      if (zonesRes.success) {
        setZones(zonesRes.data);
        if (zonesRes.data.length > 0) {
          setSimForm((prev) => ({
            ...prev,
            pickupZoneId: prev.pickupZoneId || String(zonesRes.data[0].id),
            dropZoneId:
              prev.dropZoneId || String(zonesRes.data[zonesRes.data.length > 1 ? 1 : 0].id),
          }));
        }
      }
      if (policyRes?.success && policyRes.data) {
        setAiPolicy(policyRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleSaveAiPolicy = async (e) => {
    e.preventDefault();
    try {
      setSavingPolicy(true);
      const res = await api.updateAiPricingPolicy({
        ...aiPolicy,
        baseRatePerKg: Number(aiPolicy.baseRatePerKg),
        b2bRatePerKg: Number(aiPolicy.b2bRatePerKg),
        interZoneBaseFee: Number(aiPolicy.interZoneBaseFee),
        defaultCodCharge: Number(aiPolicy.defaultCodCharge),
        distanceRatePerKm: Number(aiPolicy.distanceRatePerKm),
        trafficMaxSurgePct: Number(aiPolicy.trafficMaxSurgePct),
        heavySizeHandlingFee: Number(aiPolicy.heavySizeHandlingFee),
        fuelSurchargePct: Number(aiPolicy.fuelSurchargePct),
        demandSurgeMaxPct: Number(aiPolicy.demandSurgeMaxPct),
        minMultiplier: Number(aiPolicy.minMultiplier),
        maxMultiplier: Number(aiPolicy.maxMultiplier),
      });
      if (res.success && res.data) {
        setAiPolicy(res.data);
      }
    } catch (err) {
      alert(err.message || "Failed to save automation policy.");
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleResetAiPolicy = async () => {
    if (!window.confirm("Reset Automated Pricing Policy to factory defaults?")) return;
    try {
      setSavingPolicy(true);
      const res = await api.resetAiPricingPolicy();
      if (res.success && res.data) {
        setAiPolicy(res.data);
      }
    } catch (err) {
      alert(err.message || "Failed to reset policy.");
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleRunSimulation = async (e) => {
    e.preventDefault();
    setSimError("");
    try {
      setSimulating(true);
      const res = await api.simulateAiPricing({
        pickupZoneId: Number(simForm.pickupZoneId),
        dropZoneId: Number(simForm.dropZoneId),
        lengthCm: Number(simForm.lengthCm),
        widthCm: Number(simForm.widthCm),
        heightCm: Number(simForm.heightCm),
        actualWeight: Number(simForm.actualWeight),
        orderType: simForm.orderType,
        paymentType: simForm.paymentType,
      });
      if (res.success) {
        setSimResult(res.data);
      }
    } catch (err) {
      setSimError(err.message || "Simulation failed.");
      setSimResult(null);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-title-section">
        <div>
          <h1 className="page-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Sparkles size={22} className="text-primary" /> Automated Pricing Engine
          </h1>
          <p className="page-subtitle">
            Dynamic multi-factor shipment pricing automation powered by live operational telemetry
          </p>
        </div>
      </div>

      {loading ? (
        <div className="table-card" style={{ padding: "40px", textAlign: "center" }}>
          Loading Automated Pricing Engine settings...
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "20px" }}>
          {/* Editable Automation Policy Card */}
          <form onSubmit={handleSaveAiPolicy} className="table-card" style={{ padding: "22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", gap: "12px" }}>
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: "800", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  <Sliders size={18} className="text-primary" /> Dynamic Pricing Automation Policy
                </h3>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: "4px 0 0 0" }}>
                  Edit baseline tariffs, traffic/distance/size weights & custom automation rules
                </p>
              </div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", fontWeight: "700", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={!!aiPolicy.enabled}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, enabled: e.target.checked })}
                />
                {aiPolicy.enabled ? "Automation Enabled" : "Baseline Only"}
              </label>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">B2C Base Rate (₹/kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  className="form-input"
                  value={aiPolicy.baseRatePerKg}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, baseRatePerKg: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">B2B Base Rate (₹/kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  className="form-input"
                  value={aiPolicy.b2bRatePerKg}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, b2bRatePerKg: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">Inter-Zone Base Fee (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  className="form-input"
                  value={aiPolicy.interZoneBaseFee}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, interZoneBaseFee: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Default COD Surcharge (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  className="form-input"
                  value={aiPolicy.defaultCodCharge}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, defaultCodCharge: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">Automation Engine Tier</label>
                <select
                  className="form-input"
                  value={aiPolicy.model}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, model: e.target.value })}
                >
                  <option value="gemini-2.5-flash">Standard Fast Engine (Recommended)</option>
                  <option value="gemini-flash-latest">Balanced Dynamic Engine</option>
                  <option value="gemini-2.5-flash-lite">Lightweight High-Speed Engine</option>
                  <option value="gemini-2.5-pro">High-Precision Analysis Engine</option>
                </select>
              </div>
              <div>
                <label className="form-label">Distance Surcharge (₹/km)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  className="form-input"
                  value={aiPolicy.distanceRatePerKm}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, distanceRatePerKm: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">Max Traffic Surge (%)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  className="form-input"
                  value={aiPolicy.trafficMaxSurgePct}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, trafficMaxSurgePct: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Heavy / Bulky Cargo Fee (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  className="form-input"
                  value={aiPolicy.heavySizeHandlingFee}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, heavySizeHandlingFee: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">Fleet Demand Surge Cap (%)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  className="form-input"
                  value={aiPolicy.demandSurgeMaxPct}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, demandSurgeMaxPct: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Fuel & Ops Surcharge (%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  className="form-input"
                  value={aiPolicy.fuelSurchargePct}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, fuelSurchargePct: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group row">
              <div>
                <label className="form-label">Min Price Guardrail (Multiplier)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="1.2"
                  className="form-input"
                  value={aiPolicy.minMultiplier}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, minMultiplier: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Max Price Guardrail (Multiplier)</label>
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  max="3"
                  className="form-input"
                  value={aiPolicy.maxMultiplier}
                  onChange={(e) => setAiPolicy({ ...aiPolicy, maxMultiplier: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Custom Pricing Automation Rules</label>
              <textarea
                rows={3}
                className="form-input"
                style={{ minHeight: "76px", resize: "vertical" }}
                value={aiPolicy.adminCustomInstructions}
                onChange={(e) => setAiPolicy({ ...aiPolicy, adminCustomInstructions: e.target.value })}
                placeholder="Specify custom business rules for promotions, peak traffic congestion, heavy packages, or fleet load..."
              />
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "12px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetAiPolicy}
                disabled={savingPolicy}
              >
                <RotateCcw size={15} /> Reset Defaults
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingPolicy}>
                {savingPolicy ? "Saving Policy..." : "Save Automation Policy"}
              </button>
            </div>
          </form>

          {/* Live Automated Pricing Simulator Card */}
          <div className="table-card" style={{ padding: "22px" }}>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "800", margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                <Sparkles size={18} className="text-primary" /> Live Automated Price Simulator
              </h3>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: "4px 0 0 0" }}>
                Test automated pricing across routes using live traffic, parcel size, weight & zone demand
              </p>
            </div>

            <form onSubmit={handleRunSimulation}>
              <div className="form-group row">
                <div>
                  <label className="form-label">Pickup Zone</label>
                  <select
                    className="form-input"
                    value={simForm.pickupZoneId}
                    onChange={(e) => setSimForm({ ...simForm, pickupZoneId: e.target.value })}
                    required
                  >
                    <option value="">-- Zone --</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>{z.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Drop Zone</label>
                  <select
                    className="form-input"
                    value={simForm.dropZoneId}
                    onChange={(e) => setSimForm({ ...simForm, dropZoneId: e.target.value })}
                    required
                  >
                    <option value="">-- Zone --</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>{z.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group row">
                <div>
                  <label className="form-label">L x W x H (cm)</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
                    <input type="number" className="form-input" value={simForm.lengthCm} onChange={(e) => setSimForm({ ...simForm, lengthCm: e.target.value })} placeholder="L" />
                    <input type="number" className="form-input" value={simForm.widthCm} onChange={(e) => setSimForm({ ...simForm, widthCm: e.target.value })} placeholder="W" />
                    <input type="number" className="form-input" value={simForm.heightCm} onChange={(e) => setSimForm({ ...simForm, heightCm: e.target.value })} placeholder="H" />
                  </div>
                </div>
                <div>
                  <label className="form-label">Actual Weight (KG)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={simForm.actualWeight}
                    onChange={(e) => setSimForm({ ...simForm, actualWeight: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group row">
                <div>
                  <label className="form-label">Segment</label>
                  <select
                    className="form-input"
                    value={simForm.orderType}
                    onChange={(e) => setSimForm({ ...simForm, orderType: e.target.value })}
                  >
                    <option value="B2C">B2C Retail</option>
                    <option value="B2B">B2B Business</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Payment</label>
                  <select
                    className="form-input"
                    value={simForm.paymentType}
                    onChange={(e) => setSimForm({ ...simForm, paymentType: e.target.value })}
                  >
                    <option value="PREPAID">Prepaid</option>
                    <option value="COD">COD</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={simulating}>
                <Play size={15} /> {simulating ? "Calculating Automated Quote..." : "Run Price Simulation"}
              </button>
            </form>

            {simError && (
              <div className="auth-error" style={{ marginTop: "14px" }}>{simError}</div>
            )}

            {simResult && (
              <div style={{ marginTop: "18px", padding: "16px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", backgroundColor: "var(--bg-app)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: "800", padding: "3px 8px", borderRadius: "12px", backgroundColor: "var(--primary-light)", color: "var(--primary)" }}>
                    {simResult.mode === "AUTOMATED_PRICING" ? "AUTOMATED PRICING" : simResult.mode}
                  </span>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: "600" }}>
                    Multiplier: {simResult.multiplierApplied}x ({simResult.deltaPct >= 0 ? `+${simResult.deltaPct}%` : `${simResult.deltaPct}%`})
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "12px" }}>
                  <div style={{ padding: "8px", borderRadius: "var(--radius-sm)", backgroundColor: "var(--surface)" }}>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Baseline Tariff</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "700" }}>₹{Number(simResult.baseDeliveryCharge).toFixed(2)}</div>
                  </div>
                  <div style={{ padding: "8px", borderRadius: "var(--radius-sm)", backgroundColor: "var(--surface)" }}>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Automated Fee</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "800", color: "var(--primary)" }}>₹{Number(simResult.recommendedDeliveryCharge).toFixed(2)}</div>
                  </div>
                  <div style={{ padding: "8px", borderRadius: "var(--radius-sm)", backgroundColor: "var(--surface)" }}>
                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Total (+COD)</div>
                    <div style={{ fontSize: "0.95rem", fontWeight: "800" }}>₹{Number(simResult.totalAmount).toFixed(2)}</div>
                  </div>
                </div>

                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "10px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <span>Distance: <strong>{simResult.telemetry?.distanceKm} km</strong></span>
                  <span>• Traffic: <strong>{simResult.telemetry?.trafficLevel}</strong></span>
                  <span>• Size: <strong>{simResult.telemetry?.sizeCategory}</strong></span>
                  <span>• Demand: <strong>{simResult.telemetry?.demandLevel}</strong></span>
                  <span>• Active/Agents: <strong>{simResult.telemetry?.activePickupOrders}/{simResult.telemetry?.availablePickupAgents}</strong></span>
                </div>

                {simResult.factorBreakdown && (
                  <div style={{ fontSize: "0.75rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px", borderTop: "1px solid var(--border)", paddingTop: "8px", marginBottom: "8px" }}>
                    <div>Baseline Zone: <strong>₹{simResult.factorBreakdown.baseZoneCharge}</strong></div>
                    <div>Distance: <strong>₹{simResult.factorBreakdown.distanceAdjustment}</strong></div>
                    <div>Traffic: <strong>₹{simResult.factorBreakdown.trafficSurcharge}</strong></div>
                    <div>Size/Weight: <strong>₹{simResult.factorBreakdown.sizeWeightHandling}</strong></div>
                    <div>Fleet Demand: <strong>₹{simResult.factorBreakdown.demandSurge}</strong></div>
                    <div>Fuel & Ops: <strong>₹{simResult.factorBreakdown.fuelOpsSurcharge}</strong></div>
                  </div>
                )}

                <div style={{ fontSize: "0.75rem", color: "var(--text-primary)", fontStyle: "italic", borderTop: "1px solid var(--border)", paddingTop: "8px" }}>
                  "{simResult.reasoningSummary}"
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
