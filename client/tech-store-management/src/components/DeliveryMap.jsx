import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

const statusProgressMap = {
  "Order Confirmed": 0.03,
  Preparing: 0.08,
  Shipped: 0.25,
  "Out for Delivery": 0.75,
  Delivered: 1,
  Cancelled: 0,
};

const truckIcon = L.divIcon({
  html: `
    <div style="
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #0d6efd;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 20px;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
    ">
      🚚
    </div>
  `,
  className: "",
  iconSize: [38, 38],
  iconAnchor: [19, 19],
  popupAnchor: [0, -18],
});

const deliveredIcon = L.divIcon({
  html: `
    <div style="
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #16a34a;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 18px;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
    ">
      📦
    </div>
  `,
  className: "",
  iconSize: [38, 38],
  iconAnchor: [19, 19],
  popupAnchor: [0, -18],
});

function FitBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    const validPoints = points.filter(
      (point) =>
        Array.isArray(point) &&
        point.length === 2 &&
        point[0] !== null &&
        point[0] !== undefined &&
        point[1] !== null &&
        point[1] !== undefined
    );

    if (validPoints.length >= 2) {
      map.fitBounds(validPoints, { padding: [40, 40] });
    } else if (validPoints.length === 1) {
      map.setView(validPoints[0], 12);
    }
  }, [map, points]);

  return null;
}

function interpolatePosition(start, end, progress) {
  return [
    start[0] + (end[0] - start[0]) * progress,
    start[1] + (end[1] - start[1]) * progress,
  ];
}

function buildRoutePoints(start, end) {
  const mid1 = interpolatePosition(start, end, 0.22);
  const mid2 = interpolatePosition(start, end, 0.48);
  const mid3 = interpolatePosition(start, end, 0.72);

  return [start, mid1, mid2, mid3, end];
}

function flattenAnimatedRoute(routePoints, segmentsPerPart = 30) {
  const animatedPoints = [];

  for (let i = 0; i < routePoints.length - 1; i += 1) {
    const start = routePoints[i];
    const end = routePoints[i + 1];

    for (let step = 0; step < segmentsPerPart; step += 1) {
      const progress = step / segmentsPerPart;
      animatedPoints.push(interpolatePosition(start, end, progress));
    }
  }

  animatedPoints.push(routePoints[routePoints.length - 1]);
  return animatedPoints;
}

function DeliveryMap({
  warehouseLat,
  warehouseLng,
  customerLat,
  customerLng,
  currentLat,
  currentLng,
  currentLocation,
  customerAddress,
  orderStatus,
}) {
  const warehousePosition = useMemo(() => {
    if (
      warehouseLat === null ||
      warehouseLat === undefined ||
      warehouseLng === null ||
      warehouseLng === undefined
    ) {
      return null;
    }
    return [Number(warehouseLat), Number(warehouseLng)];
  }, [warehouseLat, warehouseLng]);

  const customerPosition = useMemo(() => {
    if (
      customerLat === null ||
      customerLat === undefined ||
      customerLng === null ||
      customerLng === undefined
    ) {
      return null;
    }
    return [Number(customerLat), Number(customerLng)];
  }, [customerLat, customerLng]);

  const explicitTruckPosition = useMemo(() => {
    if (
      currentLat === null ||
      currentLat === undefined ||
      currentLng === null ||
      currentLng === undefined
    ) {
      return null;
    }
    return [Number(currentLat), Number(currentLng)];
  }, [currentLat, currentLng]);

  const routePoints = useMemo(() => {
    if (!warehousePosition || !customerPosition) return [];
    return buildRoutePoints(warehousePosition, customerPosition);
  }, [warehousePosition, customerPosition]);

  const smoothRoutePoints = useMemo(() => {
    if (routePoints.length < 2) return [];
    return flattenAnimatedRoute(routePoints, 24);
  }, [routePoints]);

  const simulatedTruckPosition = useMemo(() => {
    if (!warehousePosition || !customerPosition) return null;
    const progress = statusProgressMap[orderStatus] ?? 0.1;
    return interpolatePosition(warehousePosition, customerPosition, progress);
  }, [warehousePosition, customerPosition, orderStatus]);

  const [animatedTruckPosition, setAnimatedTruckPosition] = useState(
    explicitTruckPosition || simulatedTruckPosition
  );

  const animationIndexRef = useRef(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!warehousePosition || !customerPosition) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (explicitTruckPosition) {
      setAnimatedTruckPosition(explicitTruckPosition);
      return;
    }

    if (orderStatus === "Delivered") {
      setAnimatedTruckPosition(customerPosition);
      return;
    }

    if (orderStatus === "Cancelled") {
      setAnimatedTruckPosition(null);
      return;
    }

    if (orderStatus === "Out for Delivery" && smoothRoutePoints.length > 0) {
      animationIndexRef.current = 0;
      setAnimatedTruckPosition(smoothRoutePoints[0]);

      intervalRef.current = setInterval(() => {
        animationIndexRef.current += 1;

        if (animationIndexRef.current >= smoothRoutePoints.length) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setAnimatedTruckPosition(customerPosition);
          return;
        }

        setAnimatedTruckPosition(smoothRoutePoints[animationIndexRef.current]);
      }, 180);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }

    if (orderStatus === "Shipped") {
      setAnimatedTruckPosition(simulatedTruckPosition);
      return;
    }

    setAnimatedTruckPosition(null);
  }, [
    orderStatus,
    explicitTruckPosition,
    simulatedTruckPosition,
    smoothRoutePoints,
    warehousePosition,
    customerPosition,
  ]);

  const fitPoints = [warehousePosition, customerPosition, animatedTruckPosition].filter(
    Boolean
  );

  const fullRoute =
    warehousePosition && customerPosition ? [warehousePosition, customerPosition] : [];

  const completedRoute =
    warehousePosition && animatedTruckPosition
      ? [warehousePosition, animatedTruckPosition]
      : [];

  const remainingRoute =
    animatedTruckPosition && customerPosition
      ? [animatedTruckPosition, customerPosition]
      : [];

  const showTruck =
    orderStatus === "Shipped" ||
    orderStatus === "Out for Delivery" ||
    orderStatus === "Delivered";

  if (!warehousePosition) {
    return (
      <div className="text-muted">
        Map cannot load because warehouse coordinates are missing.
      </div>
    );
  }

  return (
    <div
      style={{
        height: "350px",
        width: "100%",
        borderRadius: "16px",
        overflow: "hidden",
      }}
    >
      <MapContainer
        center={warehousePosition}
        zoom={11}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds points={fitPoints.length ? fitPoints : [warehousePosition]} />

        <Marker position={warehousePosition}>
          <Popup>
            <strong>Warehouse</strong>
            <br />
            Zahle Distribution Center
          </Popup>
        </Marker>

        {customerPosition && (
          <Marker position={customerPosition}>
            <Popup>
              <strong>Customer Destination</strong>
              <br />
              {customerAddress || "Customer address"}
            </Popup>
          </Marker>
        )}

        {fullRoute.length === 2 && (
          <Polyline
            positions={fullRoute}
            pathOptions={{
              color: "#60a5fa",
              weight: 3,
              opacity: 0.35,
              dashArray: "8 8",
            }}
          />
        )}

        {completedRoute.length === 2 && showTruck && (
          <Polyline
            positions={completedRoute}
            pathOptions={{
              color: "#0d6efd",
              weight: 5,
              opacity: 0.9,
            }}
          />
        )}

        {remainingRoute.length === 2 && orderStatus === "Out for Delivery" && (
          <Polyline
            positions={remainingRoute}
            pathOptions={{
              color: "#22c55e",
              weight: 4,
              opacity: 0.8,
              dashArray: "10 6",
            }}
          />
        )}

        {showTruck && animatedTruckPosition && (
          <Marker
            position={animatedTruckPosition}
            icon={orderStatus === "Delivered" ? deliveredIcon : truckIcon}
          >
            <Popup>
              <strong>
                {orderStatus === "Delivered" ? "Delivered Package" : "Delivery Truck"}
              </strong>
              <br />
              {currentLocation || "In transit"}
              <br />
              <small>Status: {orderStatus || "-"}</small>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      <div className="mt-3">
        <small className="text-muted d-block">
          Current location: {currentLocation || "Unknown"}
        </small>
        <small className="text-muted d-block">
          Destination: {customerAddress || "Not available"}
        </small>
        <small className="text-muted d-block">
          Status: {orderStatus || "-"}
        </small>
      </div>
    </div>
  );
}

export default DeliveryMap;