import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import {
  getAnnotations,
  createAnnotation,
  deleteAnnotation,
} from "./api/annotations";

function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const pointCloudRef = useRef(null);
  const raycasterRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  const [annotations, setAnnotations] = useState([]);
  const [showInput, setShowInput] = useState(false);
  const [inputPosition, setInputPosition] = useState({ x: 0, y: 0 });
  const [annotationText, setAnnotationText] = useState("");
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!containerRef.current || sceneRef.current) return;

    const timer = setTimeout(() => {
      try {
        const THREE = window.THREE;
        if (!THREE) {
          setError("Three.js not loaded");
          setIsLoading(false);
          return;
        }

        const container = containerRef.current;
        if (!container) return;

        console.log("Initializing Three.js viewer...");
        console.log(
          "Container dimensions:",
          container.clientWidth,
          container.clientHeight
        );

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1a1a2e);
        sceneRef.current = scene;

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const camera = new THREE.PerspectiveCamera(
          75,
          width / height,
          0.1,
          1000
        );
        camera.position.set(5, 5, 5);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        console.log("Renderer created and added to DOM");

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 10);
        scene.add(directionalLight);

        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        const size = 3;
        const points = 50000;

        for (let i = 0; i < points; i++) {
          const x = (Math.random() - 0.5) * size;
          const y = (Math.random() - 0.5) * size;
          const z = (Math.random() - 0.5) * size;

          positions.push(x, y, z);

          const color = new THREE.Color();
          color.setHSL(y / size + 0.5, 1.0, 0.5);
          colors.push(color.r, color.g, color.b);
        }

        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(positions, 3)
        );
        geometry.setAttribute(
          "color",
          new THREE.Float32BufferAttribute(colors, 3)
        );

        const material = new THREE.PointsMaterial({
          size: 0.02,
          vertexColors: true,
        });

        const pointCloud = new THREE.Points(geometry, material);
        scene.add(pointCloud);
        pointCloudRef.current = pointCloud;

        const raycaster = new THREE.Raycaster();
        raycaster.params.Points.threshold = 0.1;
        raycasterRef.current = raycaster;

        console.log("Point cloud created with", points, "points");

        // Animation loop
        const animate = () => {
          requestAnimationFrame(animate);
          renderer.render(scene, camera);
        };
        animate();

        console.log("Animation loop started");
        setIsLoading(false);

        const handleResize = () => {
          if (!containerRef.current) return;
          const width = containerRef.current.clientWidth;
          const height = containerRef.current.clientHeight;
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height);
        };
        window.addEventListener("resize", handleResize);

        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };

        const onMouseDown = (e) => {
          if (e.button === 2) {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
          }
        };

        const onMouseMove = (e) => {
          if (isDragging) {
            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;

            camera.position.x += deltaX * 0.01;
            camera.position.y -= deltaY * 0.01;
            camera.lookAt(0, 0, 0);

            previousMousePosition = { x: e.clientX, y: e.clientY };
          }
        };

        const onMouseUp = () => {
          isDragging = false;
        };

        const onWheel = (e) => {
          e.preventDefault();
          const delta = e.deltaY * 0.001;
          camera.position.multiplyScalar(1 + delta);
        };

        renderer.domElement.addEventListener("mousedown", onMouseDown);
        renderer.domElement.addEventListener("mousemove", onMouseMove);
        renderer.domElement.addEventListener("mouseup", onMouseUp);
        renderer.domElement.addEventListener("wheel", onWheel);
        renderer.domElement.addEventListener("contextmenu", (e) =>
          e.preventDefault()
        );

        renderer.domElement.addEventListener("click", handleViewerClick);

        return () => {
          console.log("Cleaning up Three.js viewer");
          window.removeEventListener("resize", handleResize);
          renderer.domElement.removeEventListener("mousedown", onMouseDown);
          renderer.domElement.removeEventListener("mousemove", onMouseMove);
          renderer.domElement.removeEventListener("mouseup", onMouseUp);
          renderer.domElement.removeEventListener("wheel", onWheel);
          renderer.domElement.removeEventListener("click", handleViewerClick);
          if (
            containerRef.current &&
            renderer.domElement &&
            containerRef.current.contains(renderer.domElement)
          ) {
            containerRef.current.removeChild(renderer.domElement);
          }
        };
      } catch (err) {
        console.error("Error initializing viewer:", err);
        setError("Failed to initialize 3D viewer");
        setIsLoading(false);
      }
    }, 100);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    loadAnnotations();
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;

    const scene = sceneRef.current;
    const THREE = window.THREE;

    const markersToRemove = [];
    scene.children.forEach((child) => {
      if (child.userData && child.userData.isAnnotationMarker) {
        markersToRemove.push(child);
      }
    });
    markersToRemove.forEach((marker) => scene.remove(marker));

    annotations.forEach((ann) => {
      const geometry = new THREE.SphereGeometry(0.05, 16, 16);
      const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
      const marker = new THREE.Mesh(geometry, material);

      marker.position.set(ann.position.x, ann.position.y, ann.position.z);
      marker.userData = { isAnnotationMarker: true, id: ann.id };

      scene.add(marker);
    });
  }, [annotations]);

  const loadAnnotations = async () => {
    try {
      const data = await getAnnotations();
      setAnnotations(data);
    } catch (err) {
      console.error("Error loading annotations:", err);
      setError("Failed to load annotations");
    }
  };

  const handleViewerClick = (event) => {
    if (
      !raycasterRef.current ||
      !cameraRef.current ||
      !pointCloudRef.current ||
      !containerRef.current
    )
      return;

    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);

    const intersects = raycasterRef.current.intersectObject(
      pointCloudRef.current
    );

    if (intersects.length > 0) {
      const point = intersects[0].point;
      setSelectedPoint({
        x: point.x,
        y: point.y,
        z: point.z,
      });

      setInputPosition({ x: event.clientX, y: event.clientY });
      setShowInput(true);
      setAnnotationText("");
    }
  };

  const handleSaveAnnotation = async () => {
    if (!annotationText.trim() || !selectedPoint) return;

    // Check max 256 bytes
    const textBytes = new TextEncoder().encode(annotationText).length;
    if (textBytes > 256) {
      alert("Annotation text must be 256 bytes or less");
      return;
    }

    try {
      const newAnnotation = await createAnnotation({
        position: selectedPoint,
        text: annotationText,
      });

      setAnnotations([...annotations, newAnnotation]);
      setShowInput(false);
      setAnnotationText("");
      setSelectedPoint(null);
    } catch (err) {
      console.error("Error creating annotation:", err);
      alert("Failed to save annotation");
    }
  };

  const handleDeleteAnnotation = async (id) => {
    try {
      await deleteAnnotation(id);
      setAnnotations(annotations.filter((ann) => ann.id !== id));
    } catch (err) {
      console.error("Error deleting annotation:", err);
      alert("Failed to delete annotation");
    }
  };

  const handleCancelAnnotation = () => {
    setShowInput(false);
    setAnnotationText("");
    setSelectedPoint(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Point Cloud Annotator</h1>
        <p>Click on any point to add an annotation</p>
      </header>

      <div ref={containerRef} className="potree-container" />

      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Loading point cloud...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {showInput && (
        <div
          className="annotation-input-dialog"
          style={{
            position: "absolute",
            left: `${inputPosition.x}px`,
            top: `${inputPosition.y}px`,
          }}
        >
          <h3>Add Annotation</h3>
          <textarea
            value={annotationText}
            onChange={(e) => setAnnotationText(e.target.value)}
            placeholder="Enter annotation text (max 256 bytes)"
            maxLength={256}
            autoFocus
          />
          <div className="button-group">
            <button onClick={handleSaveAnnotation} className="btn-save">
              Save
            </button>
            <button onClick={handleCancelAnnotation} className="btn-cancel">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="annotations-panel">
        <h3>Annotations ({annotations.length})</h3>
        <div className="annotations-list">
          {annotations.map((ann) => (
            <div key={ann.id} className="annotation-item">
              <div className="annotation-content">
                <p className="annotation-text">{ann.text}</p>
                <small className="annotation-coords">
                  Position: ({ann.position.x.toFixed(2)},{" "}
                  {ann.position.y.toFixed(2)}, {ann.position.z.toFixed(2)})
                </small>
              </div>
              <button
                onClick={() => handleDeleteAnnotation(ann.id)}
                className="btn-delete"
                title="Delete annotation"
              >
                ✕
              </button>
            </div>
          ))}
          {annotations.length === 0 && (
            <p className="no-annotations">
              No annotations yet. Click on the point cloud to add one.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
