import React, { useEffect, useRef } from "react";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils";
import "@arcgis/core/assets/esri/themes/light/main.css";

export default function WorldMap() {
  const mapDiv = useRef(null);

  useEffect(() => {
    // Создаём карту
    const map = new Map({
      basemap: "gray-vector"
    });

    // Добавляем слой стран (Natural Earth)
    const countriesLayer = new FeatureLayer({
      url: "https://services.arcgis.com/P3ePLMYs2RVChkJx/ArcGIS/rest/services/ne_50m_admin_0_countries/FeatureServer/0",
      outFields: ["*"],
      popupEnabled: false
    });

    map.add(countriesLayer);

    // Создаём MapView
    const view = new MapView({
      container: mapDiv.current,
      map,
      center: [0, 20],
      zoom: 2
    });

    // Добавляем обработчик клика по стране
    view.on("click", async (event) => {
      const response = await view.hitTest(event);

      const graphic = response.results.find(
        (r) => r.graphic.layer === countriesLayer
      )?.graphic;

      if (graphic) {
        // Сбрасываем прошлый выбор
        countriesLayer.renderer = null;

        // Подсвечиваем выбранную страну
        countriesLayer.definitionExpression = `FID = ${graphic.attributes.FID}`;

        countriesLayer.renderer = {
          type: "simple",
          symbol: {
            type: "simple-fill",
            color: [255, 100, 100, 0.7], // подсветка
            outline: { color: "white", width: 1 }
          }
        };

        // Плавный zoom на выбранную страну
        view.goTo(graphic.geometry, { duration: 1500, easing: "ease-in-out" });
      } else {
        // Если кликнули не по стране → сброс
        countriesLayer.definitionExpression = "1=1";
        countriesLayer.renderer = null;
      }
    });

    return () => view.destroy();
  }, []);

  return (
    <div
      style={{ height: "100vh", width: "100%" }}
      ref={mapDiv}
    ></div>
  );
}
