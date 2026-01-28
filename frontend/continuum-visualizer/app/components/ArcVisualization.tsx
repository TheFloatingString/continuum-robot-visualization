'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function ArcVisualization() {
  const view3DRef = useRef<HTMLDivElement>(null);
  const viewXZRef = useRef<HTMLDivElement>(null);
  const viewXYRef = useRef<HTMLDivElement>(null);
  const viewYZRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!view3DRef.current || !viewXZRef.current || !viewXYRef.current || !viewYZRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);

    // Create arc curve in 3D space
    const arcPoints: THREE.Vector3[] = [];
    const segments = 100;
    const radius = 5;
    const arcAngle = Math.PI; // 180 degrees

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * arcAngle;

      // Create a 3D arc that curves in multiple dimensions
      const x = radius * Math.sin(angle);
      const y = radius * (1 - Math.cos(angle));
      const z = radius * Math.sin(angle * 0.5) * 0.5;

      arcPoints.push(new THREE.Vector3(x, y, z));
    }

    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const arcGeometry = new THREE.TubeGeometry(arcCurve, segments, 0.1, 8, false);
    const arcMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      metalness: 0.5,
      roughness: 0.3,
    });
    const arcMesh = new THREE.Mesh(arcGeometry, arcMaterial);
    scene.add(arcMesh);

    // Add coordinate axes with arrows and labels (X=red, Y=green, Z=blue)
    const arrowLength = 8;
    const arrowHeadLength = 0.6;
    const arrowHeadWidth = 0.4;

    // X-axis (Red)
    const xArrow = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      arrowLength,
      0xff0000,
      arrowHeadLength,
      arrowHeadWidth
    );
    scene.add(xArrow);

    // Y-axis (Green)
    const yArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      arrowLength,
      0x00ff00,
      arrowHeadLength,
      arrowHeadWidth
    );
    scene.add(yArrow);

    // Z-axis (Blue)
    const zArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, 0),
      arrowLength,
      0x0000ff,
      arrowHeadLength,
      arrowHeadWidth
    );
    scene.add(zArrow);

    // Add text labels for axes using sprites
    const createTextSprite = (text: string, color: string) => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return null;

      canvas.width = 128;
      canvas.height = 128;

      context.fillStyle = color;
      context.font = 'Bold 80px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, 64, 64);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(1, 1, 1);

      return sprite;
    };

    const xLabel = createTextSprite('X', '#ff0000');
    if (xLabel) {
      xLabel.position.set(arrowLength + 0.5, 0, 0);
      scene.add(xLabel);
    }

    const yLabel = createTextSprite('Y', '#00ff00');
    if (yLabel) {
      yLabel.position.set(0, arrowLength + 0.5, 0);
      scene.add(yLabel);
    }

    const zLabel = createTextSprite('Z', '#0000ff');
    if (zLabel) {
      zLabel.position.set(0, 0, arrowLength + 0.5);
      scene.add(zLabel);
    }

    // Add grid helper for better spatial reference
    const gridHelperXZ = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
    gridHelperXZ.position.y = 0;
    scene.add(gridHelperXZ);

    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Add directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);

    // Get viewport dimensions
    const width = view3DRef.current.clientWidth;
    const height = view3DRef.current.clientHeight;
    const aspect = width / height;

    // Create separate renderers for each viewport
    const renderer3D = new THREE.WebGLRenderer({ antialias: true });
    renderer3D.setPixelRatio(window.devicePixelRatio);
    renderer3D.setSize(width, height);
    view3DRef.current.appendChild(renderer3D.domElement);

    const rendererXZ = new THREE.WebGLRenderer({ antialias: true });
    rendererXZ.setPixelRatio(window.devicePixelRatio);
    rendererXZ.setSize(width, height);
    viewXZRef.current.appendChild(rendererXZ.domElement);

    const rendererXY = new THREE.WebGLRenderer({ antialias: true });
    rendererXY.setPixelRatio(window.devicePixelRatio);
    rendererXY.setSize(width, height);
    viewXYRef.current.appendChild(rendererXY.domElement);

    const rendererYZ = new THREE.WebGLRenderer({ antialias: true });
    rendererYZ.setPixelRatio(window.devicePixelRatio);
    rendererYZ.setSize(width, height);
    viewYZRef.current.appendChild(rendererYZ.domElement);

    // Camera configurations
    // Third person camera
    const camera3D = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    camera3D.position.set(10, 8, 10);
    camera3D.lookAt(0, 3, 0);

    // XZ plane camera (Top view - looking straight down Y axis)
    const cameraXZ = new THREE.OrthographicCamera(
      -10 * aspect,
      10 * aspect,
      10,
      -10,
      0.1,
      1000
    );
    cameraXZ.position.set(0, 20, 0);
    cameraXZ.up.set(0, 0, -1); // Set up vector so Z points up in the view
    cameraXZ.lookAt(0, 0, 0);

    // XY plane camera (Front view - looking straight along Z axis)
    const cameraXY = new THREE.OrthographicCamera(
      -10 * aspect,
      10 * aspect,
      10,
      -10,
      0.1,
      1000
    );
    cameraXY.position.set(0, 3, 20);
    cameraXY.up.set(0, 1, 0); // Y points up
    cameraXY.lookAt(0, 3, 0);

    // YZ plane camera (Side view - looking straight along X axis)
    const cameraYZ = new THREE.OrthographicCamera(
      -10 * aspect,
      10 * aspect,
      10,
      -10,
      0.1,
      1000
    );
    cameraYZ.position.set(-20, 3, 0);
    cameraYZ.up.set(0, 1, 0); // Y points up
    cameraYZ.lookAt(0, 3, 0);

    // Controls for each viewport
    const controls3D = new OrbitControls(camera3D, renderer3D.domElement);
    controls3D.enableDamping = true;
    controls3D.dampingFactor = 0.05;

    const controlsXZ = new OrbitControls(cameraXZ, rendererXZ.domElement);
    controlsXZ.enableRotate = false;
    controlsXZ.enableDamping = true;

    const controlsXY = new OrbitControls(cameraXY, rendererXY.domElement);
    controlsXY.enableRotate = false;
    controlsXY.enableDamping = true;

    const controlsYZ = new OrbitControls(cameraYZ, rendererYZ.domElement);
    controlsYZ.enableRotate = false;
    controlsYZ.enableDamping = true;

    // Handle window resize
    function onWindowResize() {
      if (!view3DRef.current || !viewXZRef.current || !viewXYRef.current || !viewYZRef.current) return;

      const width = view3DRef.current.clientWidth;
      const height = view3DRef.current.clientHeight;
      const aspect = width / height;

      camera3D.aspect = aspect;
      camera3D.updateProjectionMatrix();

      cameraXZ.left = -10 * aspect;
      cameraXZ.right = 10 * aspect;
      cameraXZ.updateProjectionMatrix();

      cameraXY.left = -10 * aspect;
      cameraXY.right = 10 * aspect;
      cameraXY.updateProjectionMatrix();

      cameraYZ.left = -10 * aspect;
      cameraYZ.right = 10 * aspect;
      cameraYZ.updateProjectionMatrix();

      renderer3D.setSize(width, height);
      rendererXZ.setSize(width, height);
      rendererXY.setSize(width, height);
      rendererYZ.setSize(width, height);
    }

    window.addEventListener('resize', onWindowResize);

    // Animation loop
    let animationFrameId: number;
    function animate() {
      animationFrameId = requestAnimationFrame(animate);

      controls3D.update();
      controlsXZ.update();
      controlsXY.update();
      controlsYZ.update();

      // Render each view to its own canvas
      renderer3D.render(scene, camera3D);
      rendererXZ.render(scene, cameraXZ);
      rendererXY.render(scene, cameraXY);
      rendererYZ.render(scene, cameraYZ);
    }

    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', onWindowResize);
      cancelAnimationFrame(animationFrameId);

      controls3D.dispose();
      controlsXZ.dispose();
      controlsXY.dispose();
      controlsYZ.dispose();

      renderer3D.dispose();
      rendererXZ.dispose();
      rendererXY.dispose();
      rendererYZ.dispose();

      arcGeometry.dispose();
      arcMaterial.dispose();

      // Dispose arrow helpers
      xArrow.dispose();
      yArrow.dispose();
      zArrow.dispose();

      // Dispose sprite materials and textures
      if (xLabel) {
        xLabel.material.map?.dispose();
        xLabel.material.dispose();
      }
      if (yLabel) {
        yLabel.material.map?.dispose();
        yLabel.material.dispose();
      }
      if (zLabel) {
        zLabel.material.map?.dispose();
        zLabel.material.dispose();
      }

      if (view3DRef.current && renderer3D.domElement.parentNode === view3DRef.current) {
        view3DRef.current.removeChild(renderer3D.domElement);
      }
      if (viewXZRef.current && rendererXZ.domElement.parentNode === viewXZRef.current) {
        viewXZRef.current.removeChild(rendererXZ.domElement);
      }
      if (viewXYRef.current && rendererXY.domElement.parentNode === viewXYRef.current) {
        viewXYRef.current.removeChild(rendererXY.domElement);
      }
      if (viewYZRef.current && rendererYZ.domElement.parentNode === viewYZRef.current) {
        viewYZRef.current.removeChild(rendererYZ.domElement);
      }
    };
  }, []);

  return (
    <div className="w-full h-screen relative overflow-hidden">
      <div ref={view3DRef} className="absolute top-0 left-0 w-1/2 h-1/2 border border-zinc-700">
        <div className="absolute top-2 left-2 text-white text-sm font-semibold bg-black/50 px-3 py-1 rounded z-10 pointer-events-none">
          Third Person View
        </div>
      </div>
      <div ref={viewXZRef} className="absolute top-0 right-0 w-1/2 h-1/2 border border-zinc-700">
        <div className="absolute top-2 left-2 text-white text-sm font-semibold bg-black/50 px-3 py-1 rounded z-10 pointer-events-none">
          XZ Plane (Top View)
        </div>
      </div>
      <div ref={viewXYRef} className="absolute bottom-0 left-0 w-1/2 h-1/2 border border-zinc-700">
        <div className="absolute top-2 left-2 text-white text-sm font-semibold bg-black/50 px-3 py-1 rounded z-10 pointer-events-none">
          XY Plane (Front View)
        </div>
      </div>
      <div ref={viewYZRef} className="absolute bottom-0 right-0 w-1/2 h-1/2 border border-zinc-700">
        <div className="absolute top-2 left-2 text-white text-sm font-semibold bg-black/50 px-3 py-1 rounded z-10 pointer-events-none">
          YZ Plane (Side View)
        </div>
      </div>
    </div>
  );
}
