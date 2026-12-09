/**
 * Map Tile Utility
 * Configures tile layers for Leaflet maps across the application.
 * 
 * Supports:
 * 1. Geoapify basemaps (osm-bright, positron, dark-matter) using the configured API key.
 * 2. CARTO basemaps if a VITE_CARTO_API_KEY is supplied.
 * 3. OpenStreetMap standard tiles as a 100% free, zero-config fallback.
 */

export const getTileLayerConfig = (theme = "default") => {
  const geoapifyKey =
    import.meta.env.VITE_GEOAPIFY_API_KEY ||
    import.meta.env.GEOAPIFY_API_KEY ||
    "9d7c017bac494c5f8d1596ee55618fe2";
  const cartoKey = import.meta.env.VITE_CARTO_API_KEY;

  // 1. CARTO Basemaps (if explicit API key is provided)
  if (cartoKey) {
    if (theme === "dark" || theme === "dark_all") {
      return {
        url: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${cartoKey}`,
        options: {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 20,
        },
      };
    }
    if (theme === "light" || theme === "positron") {
      return {
        url: `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${cartoKey}`,
        options: {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 20,
        },
      };
    }
    return {
      url: `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoKey}`,
      options: {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      },
    };
  }

  // 2. Geoapify Basemaps (crisp, professional, no watermark with valid key)
  if (geoapifyKey) {
    let style = "osm-bright";
    if (theme === "dark" || theme === "dark_all") {
      style = "dark-matter";
    } else if (theme === "light" || theme === "positron") {
      style = "positron";
    } else if (theme === "voyager" || theme === "default") {
      style = "osm-bright";
    }

    return {
      url: `https://maps.geoapify.com/v1/tile/${style}/{z}/{x}/{y}.png?apiKey=${geoapifyKey}`,
      options: {
        attribution: 'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
        maxZoom: 20,
        crossOrigin: true,
      },
    };
  }

  // 3. Fallback: Standard OpenStreetMap (Free, open-source, no key needed)
  return {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    },
  };
};

/**
 * Creates and attaches a Leaflet TileLayer instance
 * @param {Object} L_instance - The Leaflet instance (L or window.L)
 * @param {string} theme - 'default' | 'voyager' | 'light' | 'positron' | 'dark'
 * @returns {Object} Leaflet TileLayer
 */
export const createTileLayer = (L_instance, theme = "default") => {
  const { url, options } = getTileLayerConfig(theme);
  return L_instance.tileLayer(url, options);
};
