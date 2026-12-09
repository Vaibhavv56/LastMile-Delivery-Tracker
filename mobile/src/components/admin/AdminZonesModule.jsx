import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  Map,
  MapPin,
  Plus,
  Search,
  RotateCcw,
  Eye,
  EyeOff,
  Navigation,
  Trash2,
} from "lucide-react-native";
import { api } from "../../utils/api";
import LeafletMapView from "../LeafletMapView";
import { SelectField, SelectPickerModal } from "../SelectPickerModal";

const PREDEFINED_POLYGONS = [
  // --- PUNE ---
  { id: "Hinjewadi", name: "Hinjewadi", points: [[18.61, 73.72], [18.61, 73.77], [18.57, 73.77], [18.57, 73.72]] },
  { id: "Wakad", name: "Wakad", points: [[18.61, 73.77], [18.61, 73.82], [18.57, 73.82], [18.57, 73.77]] },
  { id: "Pimpri-Chinchwad", name: "Pimpri-Chinchwad", points: [[18.65, 73.77], [18.65, 73.82], [18.61, 73.82], [18.61, 73.77]] },
  { id: "Bhosari", name: "Bhosari", points: [[18.65, 73.82], [18.65, 73.87], [18.61, 73.87], [18.61, 73.82]] },
  { id: "Bavdhan", name: "Bavdhan", points: [[18.57, 73.72], [18.57, 73.77], [18.49, 73.77], [18.49, 73.72]] },
  { id: "Baner", name: "Baner", points: [[18.57, 73.77], [18.57, 73.82], [18.54, 73.82], [18.54, 73.77]] },
  { id: "Pashan", name: "Pashan", points: [[18.54, 73.77], [18.54, 73.82], [18.51, 73.82], [18.51, 73.77]] },
  { id: "Aundh", name: "Aundh", points: [[18.61, 73.82], [18.61, 73.86], [18.54, 73.86], [18.54, 73.82]] },
  { id: "Kothrud", name: "Kothrud", points: [[18.51, 73.77], [18.51, 73.82], [18.48, 73.82], [18.48, 73.77]] },
  { id: "Warje", name: "Warje", points: [[18.48, 73.72], [18.48, 73.8], [18.44, 73.8], [18.44, 73.72]] },
  { id: "Sinhagad Road", name: "Sinhagad Road", points: [[18.48, 73.8], [18.48, 73.84], [18.44, 73.84], [18.44, 73.8]] },
  { id: "Shivajinagar", name: "Shivajinagar", points: [[18.54, 73.82], [18.54, 73.86], [18.51, 73.86], [18.51, 73.82]] },
  { id: "Swargate", name: "Swargate", points: [[18.51, 73.82], [18.51, 73.86], [18.48, 73.86], [18.48, 73.82]] },
  { id: "Katraj", name: "Katraj", points: [[18.48, 73.84], [18.48, 73.88], [18.44, 73.88], [18.44, 73.84]] },
  { id: "Yerwada", name: "Yerwada", points: [[18.61, 73.86], [18.61, 73.9], [18.54, 73.9], [18.54, 73.86]] },
  { id: "Camp", name: "Camp", points: [[18.54, 73.86], [18.54, 73.9], [18.48, 73.9], [18.48, 73.86]] },
  { id: "Kalyani Nagar", name: "Kalyani Nagar", points: [[18.58, 73.9], [18.58, 73.94], [18.54, 73.94], [18.54, 73.9]] },
  { id: "Viman Nagar", name: "Viman Nagar", points: [[18.62, 73.9], [18.62, 73.94], [18.58, 73.94], [18.58, 73.9]] },
  { id: "Kharadi", name: "Kharadi", points: [[18.62, 73.94], [18.62, 73.98], [18.54, 73.98], [18.54, 73.94]] },
  { id: "Hadapsar", name: "Hadapsar", points: [[18.54, 73.9], [18.54, 73.98], [18.44, 73.98], [18.44, 73.9]] },
  // --- MUMBAI ---
  { id: "Bandra-Khar", name: "Bandra-Khar", points: [[19.07, 72.82], [19.07, 72.85], [19.04, 72.85], [19.04, 72.82]] },
  { id: "Andheri West", name: "Andheri West", points: [[19.14, 72.81], [19.14, 72.84], [19.1, 72.84], [19.1, 72.81]] },
  { id: "Andheri East", name: "Andheri East", points: [[19.14, 72.84], [19.14, 72.88], [19.1, 72.88], [19.1, 72.84]] },
  { id: "Borivali", name: "Borivali", points: [[19.24, 72.82], [19.24, 72.86], [19.2, 72.86], [19.2, 72.82]] },
  { id: "Dadar-Prabhadevi", name: "Dadar-Prabhadevi", points: [[19.04, 72.82], [19.04, 72.85], [19.0, 72.85], [19.0, 72.82]] },
  { id: "Colaba-Fort", name: "Colaba-Fort", points: [[18.94, 72.8], [18.94, 72.84], [18.89, 72.84], [18.89, 72.8]] },
  { id: "Kurla-Ghatkopar", name: "Kurla-Ghatkopar", points: [[19.1, 72.88], [19.1, 72.92], [19.05, 72.92], [19.05, 72.88]] },
  { id: "Thane West", name: "Thane West", points: [[19.22, 72.95], [19.22, 72.99], [19.17, 72.99], [19.17, 72.95]] },
  // --- NAGPUR ---
  { id: "Dharampeth", name: "Dharampeth", points: [[21.15, 79.04], [21.15, 79.08], [21.12, 79.08], [21.12, 79.04]] },
  { id: "Sitabuldi-Sadar", name: "Sitabuldi-Sadar", points: [[21.17, 79.07], [21.17, 79.1], [21.13, 79.1], [21.13, 79.07]] },
  { id: "Wardhaman Nagar", name: "Wardhaman Nagar", points: [[21.17, 79.11], [21.17, 79.15], [21.13, 79.15], [21.13, 79.11]] },
  { id: "Pratap Nagar", name: "Pratap Nagar", points: [[21.12, 79.04], [21.12, 79.08], [21.09, 79.08], [21.09, 79.04]] },
  { id: "Manish Nagar", name: "Manish Nagar", points: [[21.1, 79.08], [21.1, 79.12], [21.07, 79.12], [21.07, 79.08]] },
  // --- NASHIK ---
  { id: "Panchavati", name: "Panchavati", points: [[20.03, 73.78], [20.03, 73.82], [20.0, 73.82], [20.0, 73.78]] },
  { id: "Indira Nagar", name: "Indira Nagar", points: [[19.98, 73.78], [19.98, 73.82], [19.95, 73.82], [19.95, 73.78]] },
  { id: "Satpur", name: "Satpur", points: [[20.02, 73.72], [20.02, 73.77], [19.97, 73.77], [19.97, 73.72]] },
  { id: "CIDCO", name: "CIDCO", points: [[20.0, 73.75], [20.0, 73.79], [19.96, 73.79], [19.96, 73.75]] },
];

function isPointInPolygon(point, polygonPoints) {
  const x = point[0], y = point[1];
  let inside = false;
  for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
    const xi = polygonPoints[i][0], yi = polygonPoints[i][1];
    const xj = polygonPoints[j][0], yj = polygonPoints[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const parseZonePolygon = (zone) => {
  if (!zone) return null;
  const match = (zone.description || "").match(/^\[Polygon:\s*([^\]]+)\]/);
  return match ? match[1] : null;
};

const cleanDescription = (desc) => {
  if (!desc) return "";
  return desc.replace(/^\[Polygon:\s*[^\]]+\]\s*/, "");
};

function buildZonesMapHtml({
  zones,
  areas,
  showActiveZones,
  showInactivePolys,
  showAreas,
  center,
  zoom,
  geoapifyKey,
  placementCoords,
}) {
  const tileUrl = geoapifyKey
    ? `https://maps.geoapify.com/v1/tile/positron/{z}/{x}/{y}.png?apiKey=${geoapifyKey}`
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  const mappedZones = {};
  zones.forEach((z) => {
    const pId = parseZonePolygon(z);
    if (pId) mappedZones[pId] = z;
  });

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #f8fafc; }
          #map { filter: grayscale(100%) contrast(1.05) brightness(0.95); }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const send = (payload) => {
            const msg = JSON.stringify(payload);
            if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(msg);
            else if (window.parent) window.parent.postMessage(msg, "*");
          };

          const map = L.map("map", {
            zoomControl: true,
            maxZoom: 18,
            minZoom: 8
          }).setView(${JSON.stringify(center)}, ${zoom});

          L.tileLayer("${tileUrl}", { maxZoom: 19 }).addTo(map);

          const polys = ${JSON.stringify(PREDEFINED_POLYGONS)};
          const mappedZones = ${JSON.stringify(mappedZones)};
          const areas = ${JSON.stringify(areas)};
          const showActive = ${JSON.stringify(showActiveZones)};
          const showInactive = ${JSON.stringify(showInactivePolys)};
          const showAreas = ${JSON.stringify(showAreas)};
          const placementCoords = ${JSON.stringify(placementCoords)};

          polys.forEach((poly) => {
            const activeZone = mappedZones[poly.id];
            const isActive = !!activeZone;
            if (isActive && !showActive) return;
            if (!isActive && !showInactive) return;

            const layer = L.polygon(poly.points, {
              color: isActive ? "#18181b" : "#71717a",
              fillColor: isActive ? "#e4e4e7" : "transparent",
              fillOpacity: isActive ? 0.65 : 0,
              weight: isActive ? 2.5 : 1.5,
              dashArray: isActive ? null : "6, 6"
            }).addTo(map);

            layer.bindTooltip(isActive ? activeZone.name : ("Inactive: " + poly.name));
            layer.on("click", (e) => {
              L.DomEvent.stopPropagation(e);
              send({
                type: "polyClick",
                polyId: poly.id,
                zoneId: activeZone ? activeZone.id : null,
                lat: e.latlng.lat,
                lng: e.latlng.lng
              });
            });
          });

          if (showAreas) {
            areas.forEach((a) => {
              if (a.latitude == null || a.longitude == null) return;
              const marker = L.marker([a.latitude, a.longitude]).addTo(map);
              marker.bindPopup("<b>" + a.name + "</b><br/>Pincode: " + a.pincode);
              marker.on("click", () => {
                send({ type: "areaClick", areaId: a.id });
              });
            });
          }

          if (placementCoords) {
            const pin = L.marker([placementCoords.lat, placementCoords.lng], { draggable: true }).addTo(map);
            pin.bindPopup("Drag pin or tap inside polygon").openPopup();
            pin.on("dragend", (e) => {
              const ll = e.target.getLatLng();
              send({ type: "pinMoved", lat: ll.lat, lng: ll.lng });
            });
          }
        </script>
      </body>
    </html>
  `;
}

export default function AdminZonesModule({
  theme,
  openCreateTrigger = false,
  onResetCreateTrigger,
}) {
  const [zones, setZones] = useState([]);
  const [areas, setAreas] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [geoapifyKey, setGeoapifyKey] = useState(
    process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY || ""
  );

  const [showActiveZones, setShowActiveZones] = useState(true);
  const [showInactivePolys, setShowInactivePolys] = useState(true);
  const [showAreas, setShowAreas] = useState(true);

  const [mapCenter, setMapCenter] = useState([18.5204, 73.8567]);
  const [mapZoom, setMapZoom] = useState(12);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState("zone");

  const [selectedActiveZone, setSelectedActiveZone] = useState(null);
  const [addingAreaState, setAddingAreaState] = useState(false);
  const [clickedCoords, setClickedCoords] = useState(null);
  const [geocoderQuery, setGeocoderQuery] = useState("");
  const [geocoderLoading, setGeocoderLoading] = useState(false);

  const [zoneModalOpen, setZoneModalOpen] = useState(false);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [clickedPolygonId, setClickedPolygonId] = useState("");
  const [zoneForm, setZoneForm] = useState({ name: "", description: "" });
  const [areaForm, setAreaForm] = useState({ name: "", pincode: "", zoneId: "" });
  const [editingZoneId, setEditingZoneId] = useState(null);
  const [editingAreaId, setEditingAreaId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [activePicker, setActivePicker] = useState(null);

  useEffect(() => {
    loadData();
    api
      .getConfig()
      .then((r) => {
        if (r.success && r.geoapifyApiKey) setGeoapifyKey(r.geoapifyApiKey);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (openCreateTrigger) {
      setClickedPolygonId("");
      setZoneForm({ name: "", description: "" });
      setEditingZoneId(null);
      setErrorMessage("");
      setZoneModalOpen(true);
      if (onResetCreateTrigger) onResetCreateTrigger();
    }
  }, [openCreateTrigger]);

  async function loadData() {
    try {
      setLoading(true);
      const [zonesRes, areasRes, agentsRes] = await Promise.all([
        api.getZones(),
        api.getAreas(),
        api.getAgents(),
      ]);
      if (zonesRes.success) setZones(zonesRes.data);
      if (areasRes.success) setAreas(areasRes.data);
      if (agentsRes.success) setAgents(agentsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleMapMessage = (msg) => {
    if (msg.type === "pinMoved") {
      setClickedCoords({ lat: msg.lat, lng: msg.lng });
      return;
    }

    if (msg.type === "polyClick") {
      if (addingAreaState) {
        if (!areaForm.zoneId) {
          Alert.alert("Zone Required", "Select a target active zone first.");
          return;
        }
        const targetZone = zones.find((z) => z.id === Number(areaForm.zoneId));
        const targetPolyId = parseZonePolygon(targetZone);
        if (msg.polyId !== targetPolyId) {
          Alert.alert(
            "Outside Selected Zone",
            `Area coordinates must be inside "${targetZone?.name}" (${targetPolyId}).`
          );
          return;
        }
        setClickedCoords({ lat: msg.lat, lng: msg.lng });
        setErrorMessage("");
        setAreaModalOpen(true);
      } else if (msg.zoneId) {
        const z = zones.find((item) => item.id === msg.zoneId);
        setSelectedActiveZone(z || null);
      } else {
        setClickedPolygonId(msg.polyId);
        setZoneForm({ name: "", description: "" });
        setEditingZoneId(null);
        setErrorMessage("");
        setZoneModalOpen(true);
      }
    }
  };

  const handleGeocodeSearch = async () => {
    if (!geocoderQuery.trim() || !areaForm.zoneId) {
      Alert.alert("Required", "Select a target zone and enter a place name.");
      return;
    }
    try {
      setGeocoderLoading(true);
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        geocoderQuery
      )}&viewbox=72.50,22.00,80.90,15.60&format=json&limit=1&addressdetails=1`;
      const res = await fetch(url, { headers: { "Accept-Language": "en" } });
      const results = await res.json();
      if (results && results.length > 0) {
        const place = results[0];
        const lat = parseFloat(place.lat);
        const lng = parseFloat(place.lon);
        setClickedCoords({ lat, lng });
        setMapCenter([lat, lng]);
        setMapZoom(14);
        setAreaForm((prev) => ({
          ...prev,
          name: geocoderQuery,
          pincode: place.address?.postcode || prev.pincode,
        }));
      } else {
        Alert.alert("Not Found", "Location not found. Try a different place name.");
      }
    } catch {
      Alert.alert("Search Failed", "Could not query location coordinates.");
    } finally {
      setGeocoderLoading(false);
    }
  };

  const handleZoneSubmit = async () => {
    setErrorMessage("");
    if (!zoneForm.name.trim()) {
      setErrorMessage("Zone name is required.");
      return;
    }
    const polyId =
      clickedPolygonId ||
      parseZonePolygon(zones.find((z) => z.id === editingZoneId));
    if (!polyId) {
      setErrorMessage("Please choose a predefined polygon region.");
      return;
    }
    const alreadyAssigned = zones.find(
      (z) => parseZonePolygon(z) === polyId && z.id !== editingZoneId
    );
    if (alreadyAssigned) {
      setErrorMessage("This region is already allocated to another active hub.");
      return;
    }

    try {
      const payload = {
        name: zoneForm.name.trim(),
        description: `[Polygon: ${polyId}] ${zoneForm.description.trim()}`,
      };
      const res = editingZoneId
        ? await api.updateZone(editingZoneId, payload)
        : await api.createZone(payload);

      if (res.success) {
        setZoneModalOpen(false);
        setEditingZoneId(null);
        setClickedPolygonId("");
        loadData();
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to save zone.");
    }
  };

  const handleAreaSubmit = async () => {
    setErrorMessage("");
    if (!areaForm.name.trim() || !areaForm.pincode.trim() || !areaForm.zoneId) {
      setErrorMessage("All fields are required.");
      return;
    }
    try {
      const payload = {
        name: areaForm.name.trim(),
        pincode: areaForm.pincode.trim(),
        zoneId: Number(areaForm.zoneId),
        latitude: clickedCoords?.lat,
        longitude: clickedCoords?.lng,
      };
      const res = editingAreaId
        ? await api.updateArea(editingAreaId, payload)
        : await api.createArea(payload);
      if (res.success) {
        setAreaModalOpen(false);
        setEditingAreaId(null);
        setClickedCoords(null);
        setAddingAreaState(false);
        setGeocoderQuery("");
        loadData();
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to save area.");
    }
  };

  const handleDeleteZone = (id) => {
    Alert.alert("Deactivate Zone", "Deleting this zone will deactivate this region. Proceed?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await api.deleteZone(id);
            if (res.success) {
              setSelectedActiveZone(null);
              loadData();
            }
          } catch (err) {
            Alert.alert("Error", err.message || "Error deleting zone.");
          }
        },
      },
    ]);
  };

  const handleDeleteArea = (id) => {
    Alert.alert("Delete Area", "Are you sure you want to delete this area marker?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await api.deleteArea(id);
            if (res.success) loadData();
          } catch (err) {
            Alert.alert("Error", err.message || "Error deleting area.");
          }
        },
      },
    ]);
  };

  const mapHtml = useMemo(
    () =>
      buildZonesMapHtml({
        zones,
        areas,
        showActiveZones,
        showInactivePolys,
        showAreas,
        center: mapCenter,
        zoom: mapZoom,
        geoapifyKey,
        placementCoords: addingAreaState ? clickedCoords : null,
      }),
    [
      zones,
      areas,
      showActiveZones,
      showInactivePolys,
      showAreas,
      mapCenter,
      mapZoom,
      geoapifyKey,
      addingAreaState,
      clickedCoords,
    ]
  );

  const filteredZones = zones.filter((z) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    if (searchType === "zone") return z.name.toLowerCase().includes(q);
    return areas
      .filter((a) => a.zoneId === z.id)
      .some(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          (a.pincode || "").toLowerCase().includes(q)
      );
  });

  const pickerConfig = (() => {
    if (activePicker === "targetZone") {
      return {
        title: "Choose Active Zone",
        options: zones.map((z) => ({ value: String(z.id), label: z.name })),
        selectedValue: areaForm.zoneId,
        onSelect: (val) => {
          setAreaForm({ ...areaForm, zoneId: val });
          const targetZone = zones.find((z) => z.id === Number(val));
          const targetPolyId = parseZonePolygon(targetZone);
          const poly = PREDEFINED_POLYGONS.find((p) => p.id === targetPolyId);
          if (poly && poly.points.length > 0) {
            const c = poly.points[0];
            setClickedCoords({ lat: c[0], lng: c[1] });
            setMapCenter(c);
            setMapZoom(13);
          }
        },
      };
    }
    if (activePicker === "polySelect") {
      return {
        title: "Predefined Polygon Region",
        options: PREDEFINED_POLYGONS.map((poly) => {
          const isAssigned = !!zones.find((z) => parseZonePolygon(z) === poly.id);
          return {
            value: poly.id,
            label: `${poly.name}${isAssigned ? " (Active)" : ""}`,
            disabled: isAssigned,
          };
        }),
        selectedValue: clickedPolygonId,
        onSelect: setClickedPolygonId,
      };
    }
    return null;
  })();

  return (
    <View style={{ gap: 16 }}>
      <View style={styles.titleSection}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
            City Zonation Dashboard
          </Text>
          <Text style={[styles.pageSub, { color: theme.textMuted }]}>
            Configure polygon boundaries, hub coverage areas, and verify spatial coordinates
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <TouchableOpacity
            style={[styles.secondaryBtn, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
            onPress={() => {
              setMapCenter([18.5204, 73.8567]);
              setMapZoom(12);
            }}
          >
            <RotateCcw size={14} color={theme.textSecondary} />
            <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
              Reset
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: addingAreaState ? theme.status.FAILED.bg : theme.bgCard,
                borderColor: addingAreaState ? theme.danger : theme.border,
              },
            ]}
            onPress={() => {
              setAddingAreaState(!addingAreaState);
              setGeocoderQuery("");
              if (!addingAreaState) {
                setAreaForm({
                  name: "",
                  pincode: "",
                  zoneId: selectedActiveZone ? String(selectedActiveZone.id) : "",
                });
              }
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: addingAreaState ? theme.status.FAILED.text : theme.textSecondary,
              }}
            >
              {addingAreaState ? "Cancel Placement" : "Add Area Marker"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => {
              setClickedPolygonId("");
              setZoneForm({ name: "", description: "" });
              setEditingZoneId(null);
              setErrorMessage("");
              setZoneModalOpen(true);
            }}
          >
            <Plus size={14} color={theme.textActiveItem} />
            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textActiveItem }}>
              Create Zone
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters & Search */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 10 },
        ]}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <ToggleChip
            label="Active Zones"
            active={showActiveZones}
            onPress={() => setShowActiveZones(!showActiveZones)}
            theme={theme}
          />
          <ToggleChip
            label="Inactive Polygons"
            active={showInactivePolys}
            onPress={() => setShowInactivePolys(!showInactivePolys)}
            theme={theme}
          />
          <ToggleChip
            label="Area Pins"
            active={showAreas}
            onPress={() => setShowAreas(!showAreas)}
            theme={theme}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            style={[styles.typeToggle, { backgroundColor: theme.bgApp, borderColor: theme.border }]}
            onPress={() => setSearchType(searchType === "zone" ? "area" : "zone")}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textPrimary }}>
              {searchType === "zone" ? "Zone" : "Area"}
            </Text>
          </TouchableOpacity>
          <View
            style={[
              styles.searchBox,
              { flex: 1, backgroundColor: theme.bgApp, borderColor: theme.border },
            ]}
          >
            <Search size={15} color={theme.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: theme.textPrimary }]}
              placeholder={`Search registered ${searchType}s...`}
              placeholderTextColor={theme.textMuted}
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>
        </View>
      </View>

      {/* Area Placement Banner */}
      {addingAreaState && (
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.status.ASSIGNED.bg,
              borderColor: "rgba(37, 99, 235, 0.25)",
              gap: 10,
            },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <MapPin size={15} color={theme.status.ASSIGNED.text} />
            <Text style={{ fontSize: 12, fontWeight: "800", color: theme.textPrimary, flex: 1 }}>
              Placement Mode: Select Target Zone, search or tap inside polygon
            </Text>
          </View>

          <SelectField
            label="Target Zone"
            placeholder="-- Choose Active Zone --"
            valueLabel={zones.find((z) => String(z.id) === String(areaForm.zoneId))?.name}
            onPress={() => setActivePicker("targetZone")}
            theme={theme}
          />

          {!!areaForm.zoneId && (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  style={[
                    styles.input,
                    {
                      flex: 1,
                      backgroundColor: theme.bgCard,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    },
                  ]}
                  placeholder="Search place inside zone..."
                  placeholderTextColor={theme.textMuted}
                  value={geocoderQuery}
                  onChangeText={setGeocoderQuery}
                />
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                  onPress={handleGeocodeSearch}
                  disabled={geocoderLoading}
                >
                  <Text style={{ color: theme.textActiveItem, fontSize: 12, fontWeight: "700" }}>
                    {geocoderLoading ? "..." : "Locate"}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                disabled={!clickedCoords}
                style={[
                  styles.primaryBtn,
                  {
                    backgroundColor: theme.primary,
                    justifyContent: "center",
                    opacity: clickedCoords ? 1 : 0.5,
                  },
                ]}
                onPress={() => {
                  if (!clickedCoords) return;
                  const targetZone = zones.find((z) => z.id === Number(areaForm.zoneId));
                  const targetPolyId = parseZonePolygon(targetZone);
                  const polygon = PREDEFINED_POLYGONS.find((p) => p.id === targetPolyId);
                  if (
                    polygon &&
                    !isPointInPolygon([clickedCoords.lat, clickedCoords.lng], polygon.points)
                  ) {
                    Alert.alert(
                      "Outside Boundary",
                      `The marker pin is outside "${targetZone?.name}". Please move it inside.`
                    );
                    return;
                  }
                  setErrorMessage("");
                  setAreaModalOpen(true);
                }}
              >
                <Text style={{ color: theme.textActiveItem, fontSize: 12, fontWeight: "700" }}>
                  Confirm Pin Location{" "}
                  {clickedCoords
                    ? `(${clickedCoords.lat.toFixed(3)}, ${clickedCoords.lng.toFixed(3)})`
                    : ""}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Map Container */}
      <View
        style={[
          styles.mapWrap,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.eyeFloatBtn,
            { backgroundColor: theme.bgCard, borderColor: theme.border },
          ]}
          onPress={() => setShowInactivePolys(!showInactivePolys)}
        >
          {showInactivePolys ? (
            <Eye size={16} color={theme.textPrimary} />
          ) : (
            <EyeOff size={16} color={theme.textPrimary} />
          )}
        </TouchableOpacity>

        {loading ? (
          <View style={{ height: 340, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <LeafletMapView html={mapHtml} height={340} onMessage={handleMapMessage} />
        )}
      </View>

      {/* Selected Zone Details Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        {selectedActiveZone ? (
          <View style={{ gap: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 15, fontWeight: "800", color: theme.primary }}>
                Zone Hub: {selectedActiveZone.name}
              </Text>
              <TouchableOpacity onPress={() => setSelectedActiveZone(null)}>
                <Text style={{ fontSize: 15, color: theme.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 12, color: theme.textSecondary }}>
              Allocated Region:{" "}
              <Text style={{ fontWeight: "700" }}>
                {parseZonePolygon(selectedActiveZone)}
              </Text>
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: theme.textSecondary,
                backgroundColor: theme.bgApp,
                padding: 10,
                borderRadius: 4,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              {cleanDescription(selectedActiveZone.description) ||
                "No description provided."}
            </Text>

            <View style={{ flexDirection: "row", gap: 24, paddingVertical: 4 }}>
              <View>
                <Text style={{ fontSize: 11, color: theme.textMuted }}>Linked Areas</Text>
                <Text style={{ fontSize: 16, fontWeight: "800", color: theme.textPrimary }}>
                  {areas.filter((a) => a.zoneId === selectedActiveZone.id).length}
                </Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, color: theme.textMuted }}>Active Drivers</Text>
                <Text style={{ fontSize: 16, fontWeight: "800", color: theme.textPrimary }}>
                  {
                    agents.filter(
                      (a) => a.agentProfile?.currentZoneId === selectedActiveZone.id
                    ).length
                  }
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
              <TouchableOpacity
                style={[
                  styles.secondaryBtn,
                  { flex: 1, justifyContent: "center", backgroundColor: theme.bgApp, borderColor: theme.border },
                ]}
                onPress={() => {
                  setEditingZoneId(selectedActiveZone.id);
                  setClickedPolygonId(parseZonePolygon(selectedActiveZone) || "");
                  setZoneForm({
                    name: selectedActiveZone.name,
                    description: cleanDescription(selectedActiveZone.description),
                  });
                  setErrorMessage("");
                  setZoneModalOpen(true);
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
                  Edit
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.secondaryBtn,
                  {
                    flex: 1,
                    justifyContent: "center",
                    backgroundColor: theme.status.FAILED.bg,
                    borderColor: "rgba(239,68,68,0.2)",
                  },
                ]}
                onPress={() => handleDeleteZone(selectedActiveZone.id)}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: theme.status.FAILED.text }}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ alignItems: "center", paddingVertical: 14, gap: 6 }}>
            <Map size={28} color={theme.primary} />
            <Text style={{ fontSize: 14, fontWeight: "800", color: theme.textPrimary }}>
              Fulfillment Hub Details
            </Text>
            <Text style={{ fontSize: 11, color: theme.textMuted, textAlign: "center" }}>
              Tap an active polygon on the map or pick a zone below to inspect areas and fleet drivers.
            </Text>
          </View>
        )}
      </View>

      {/* Hub Zones Directory */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.bgCard, borderColor: theme.border, gap: 12 },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <MapPin size={17} color={theme.primary} />
          <Text style={{ fontSize: 14, fontWeight: "900", color: theme.primary }}>
            HUB ZONES & COVERED AREAS DIRECTORY
          </Text>
        </View>

        {filteredZones.map((zone) => {
          const zoneAreas = areas.filter((a) => a.zoneId === zone.id);
          const polyId = parseZonePolygon(zone);
          return (
            <View
              key={zone.id}
              style={[
                styles.dirCard,
                { backgroundColor: theme.bgApp, borderColor: theme.border },
              ]}
            >
              <View style={[styles.rowBetween, { borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 8 }]}>
                <View>
                  <Text style={{ fontSize: 14, fontWeight: "800", color: theme.textPrimary }}>
                    {zone.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: theme.textMuted, textTransform: "uppercase" }}>
                    Region: {polyId || "Custom"}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.iconBtn, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
                  onPress={() => {
                    setSelectedActiveZone(zone);
                    const polygon = PREDEFINED_POLYGONS.find((p) => p.id === polyId);
                    if (polygon?.points?.[0]) {
                      setMapCenter(polygon.points[0]);
                      setMapZoom(13);
                    }
                  }}
                >
                  <Navigation size={13} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={{ fontSize: 11, fontWeight: "700", color: theme.textMuted }}>
                COVERED AREAS ({zoneAreas.length})
              </Text>
              {zoneAreas.length === 0 ? (
                <Text style={{ fontSize: 11, color: theme.textMuted, fontStyle: "italic" }}>
                  No coverage areas registered.
                </Text>
              ) : (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  {zoneAreas.map((area) => (
                    <View
                      key={area.id}
                      style={[
                        styles.areaPill,
                        { backgroundColor: theme.bgCard, borderColor: theme.border },
                      ]}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedActiveZone(zone);
                          if (area.latitude && area.longitude) {
                            setMapCenter([area.latitude, area.longitude]);
                            setMapZoom(14);
                          }
                        }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: "600", color: theme.textPrimary }}>
                          {area.name} ({area.pincode})
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteArea(area.id)}>
                        <Text style={{ fontSize: 11, fontWeight: "700", color: theme.status.FAILED.dot }}>
                          ✕
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Zone Modal */}
      <Modal
        visible={zoneModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setZoneModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.bgCard, borderColor: theme.border },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                {editingZoneId ? "Modify Hub Zone" : "Activate Predefined Zone Region"}
              </Text>
              <TouchableOpacity onPress={() => setZoneModalOpen(false)}>
                <Text style={{ fontSize: 16, color: theme.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={{ padding: 16, gap: 12 }}>
              {!!errorMessage && (
                <View style={[styles.errBox, { backgroundColor: theme.status.FAILED.bg }]}>
                  <Text style={{ color: theme.status.FAILED.text, fontSize: 12, fontWeight: "600" }}>
                    {errorMessage}
                  </Text>
                </View>
              )}

              <SelectField
                label="Predefined Polygon Region"
                placeholder="-- Choose Predefined Region --"
                valueLabel={clickedPolygonId}
                disabled={editingZoneId !== null}
                onPress={() => setActivePicker("polySelect")}
                theme={theme}
              />

              <View>
                <Text style={[styles.label, { color: theme.textSecondary }]}>Zone Name *</Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
                  ]}
                  placeholder="e.g. Pune West Hub"
                  placeholderTextColor={theme.textMuted}
                  value={zoneForm.name}
                  onChangeText={(v) => setZoneForm({ ...zoneForm, name: v })}
                />
              </View>

              <View>
                <Text style={[styles.label, { color: theme.textSecondary }]}>Description</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bgApp,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                      minHeight: 74,
                      textAlignVertical: "top",
                    },
                  ]}
                  multiline
                  placeholder="Hub warehouse description..."
                  placeholderTextColor={theme.textMuted}
                  value={zoneForm.description}
                  onChangeText={(v) => setZoneForm({ ...zoneForm, description: v })}
                />
              </View>
            </View>

            <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { backgroundColor: theme.bgApp, borderColor: theme.border }]}
                onPress={() => setZoneModalOpen(false)}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                onPress={handleZoneSubmit}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textActiveItem }}>
                  {editingZoneId ? "Save Changes" : "Activate Region"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Area Modal */}
      <Modal
        visible={areaModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAreaModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.bgCard, borderColor: theme.border },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                {editingAreaId ? "Modify Area Details" : "Register Area Coordinate"}
              </Text>
              <TouchableOpacity onPress={() => setAreaModalOpen(false)}>
                <Text style={{ fontSize: 16, color: theme.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={{ padding: 16, gap: 12 }}>
              {!!errorMessage && (
                <View style={[styles.errBox, { backgroundColor: theme.status.FAILED.bg }]}>
                  <Text style={{ color: theme.status.FAILED.text, fontSize: 12, fontWeight: "600" }}>
                    {errorMessage}
                  </Text>
                </View>
              )}

              <View>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Coordinates Placement (Lat, Lng)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textMuted },
                  ]}
                  editable={false}
                  value={
                    clickedCoords
                      ? `${clickedCoords.lat.toFixed(5)}, ${clickedCoords.lng.toFixed(5)}`
                      : "N/A"
                  }
                />
              </View>

              <View>
                <Text style={[styles.label, { color: theme.textSecondary }]}>Area Name *</Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
                  ]}
                  placeholder="e.g. Ideal Colony, Karve Road"
                  placeholderTextColor={theme.textMuted}
                  value={areaForm.name}
                  onChangeText={(v) => setAreaForm({ ...areaForm, name: v })}
                />
              </View>

              <View>
                <Text style={[styles.label, { color: theme.textSecondary }]}>Postal Pincode *</Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: theme.bgApp, borderColor: theme.border, color: theme.textPrimary },
                  ]}
                  placeholder="e.g. 411038"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="numeric"
                  value={areaForm.pincode}
                  onChangeText={(v) => setAreaForm({ ...areaForm, pincode: v })}
                />
              </View>
            </View>

            <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { backgroundColor: theme.bgApp, borderColor: theme.border }]}
                onPress={() => setAreaModalOpen(false)}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                onPress={handleAreaSubmit}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textActiveItem }}>
                  {editingAreaId ? "Save Changes" : "Link Area"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {pickerConfig && (
        <SelectPickerModal
          visible={!!activePicker}
          title={pickerConfig.title}
          options={pickerConfig.options}
          selectedValue={pickerConfig.selectedValue}
          onSelect={pickerConfig.onSelect}
          onClose={() => setActivePicker(null)}
          theme={theme}
        />
      )}
    </View>
  );
}

function ToggleChip({ label, active, onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 4,
        borderWidth: 1,
        backgroundColor: active ? theme.primary : theme.bgApp,
        borderColor: active ? theme.primary : theme.border,
      }}
    >
      <Text
        style={{
          fontSize: 11,
          fontWeight: "700",
          color: active ? theme.textActiveItem : theme.textSecondary,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  titleSection: { gap: 10 },
  pageTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  pageSub: { fontSize: 12, marginTop: 2 },
  card: { padding: 16, borderRadius: 8, borderWidth: 1 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  typeToggle: {
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13 },
  mapWrap: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  eyeFloatBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 20,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  dirCard: { padding: 12, borderRadius: 6, borderWidth: 1, gap: 8 },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  areaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 460,
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { fontSize: 15, fontWeight: "800" },
  modalFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  label: { fontSize: 12, fontWeight: "700", marginBottom: 6 },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 4,
    borderWidth: 1,
    fontSize: 13,
  },
  errBox: { padding: 10, borderRadius: 4 },
});
