import React, { useEffect, useRef } from "react";
import { View, Platform, StyleSheet } from "react-native";

let NativeWebView = null;
if (Platform.OS !== "web") {
  NativeWebView = require("react-native-webview").WebView;
}

export default function LeafletMapView({ html, height = 340, onMessage, liveMessage }) {
  const webViewRef = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    if (Platform.OS !== "web" || !onMessage) return;

    const handleWindowMessage = (event) => {
      if (typeof event.data === "string") {
        try {
          const parsed = JSON.parse(event.data);
          onMessage(parsed);
        } catch {
          // Ignore unrelated postMessage events
        }
      }
    };

    window.addEventListener("message", handleWindowMessage);
    return () => window.removeEventListener("message", handleWindowMessage);
  }, [onMessage]);

  useEffect(() => {
    if (!liveMessage) return;
    const serialized = JSON.stringify(liveMessage);
    if (Platform.OS === "web") {
      try {
        iframeRef.current?.contentWindow?.postMessage(serialized, "*");
      } catch {
        // Ignore iframe timing errors
      }
    } else if (webViewRef.current) {
      webViewRef.current.injectJavaScript(
        `window.dispatchEvent(new MessageEvent('message', { data: ${JSON.stringify(
          serialized
        )} })); true;`
      );
    }
  }, [liveMessage]);

  if (Platform.OS === "web") {
    return (
      <View style={[styles.container, { height }]}>
        <iframe
          ref={iframeRef}
          title="leaflet-map"
          srcDoc={html}
          style={{
            width: "100%",
            height: "100%",
            border: "none",
            display: "block",
          }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <NativeWebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html }}
        style={{ flex: 1, backgroundColor: "transparent" }}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => {
          if (!onMessage) return;
          try {
            const parsed = JSON.parse(event.nativeEvent.data);
            onMessage(parsed);
          } catch {
            // Ignore malformed messages
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
  },
});
