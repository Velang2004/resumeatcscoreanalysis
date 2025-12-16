
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const Background3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // SCENE SETUP
    const scene = new THREE.Scene();
    // Use a fog to hide the edges of the particle field smoothly
    scene.fog = new THREE.FogExp2(0x020617, 0.035); // Matches slate-950

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 25; // Moved back slightly to see more field

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // 1. MAIN GEOMETRIC SHAPE (Icosahedron)
    const geometry = new THREE.IcosahedronGeometry(8, 1);
    
    // Create a wireframe geometry from the icosahedron
    const wireframe = new THREE.WireframeGeometry(geometry);
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x3b82f6, // Blue-500
      transparent: true,
      opacity: 0.15,
    });
    const sphereLines = new THREE.LineSegments(wireframe, lineMaterial);
    scene.add(sphereLines);

    // Add vertices as points
    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x60a5fa, // Blue-400
      size: 0.15,
      transparent: true,
      opacity: 0.8
    });
    const spherePoints = new THREE.Points(geometry, pointsMaterial);
    scene.add(spherePoints);

    // 2. INNER CORE
    const coreGeo = new THREE.IcosahedronGeometry(3, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb, // Blue-600
      wireframe: true,
      transparent: true,
      opacity: 0.3
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);


    // 3. AMBIENT PARTICLES (Spread wider for full page feel)
    const particlesGeo = new THREE.BufferGeometry();
    const particleCount = 1000; // Increased count
    const posArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i++) {
      // Random spread, wider X axis
      posArray[i] = (Math.random() - 0.5) * 120; // Spread wide X
      if (i % 3 === 1) posArray[i] = (Math.random() - 0.5) * 80; // Spread Y
      if (i % 3 === 2) posArray[i] = (Math.random() - 0.5) * 80; // Spread Z
    }

    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.08,
      color: 0x93c5fd, // Blue-300
      transparent: true,
      opacity: 0.4,
    });
    const starField = new THREE.Points(particlesGeo, particlesMat);
    scene.add(starField);


    // LIGHTING (Subtle)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x3b82f6, 2, 50);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);


    // MOUSE INTERACTION
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    const onDocumentMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX - windowHalfX);
      mouseY = (event.clientY - windowHalfY);
    };

    document.addEventListener('mousemove', onDocumentMouseMove);

    // RESIZE HANDLER
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      
      renderer.setSize(width, height);
      
      // Update window half for mouse calculations
      // windowHalfX = width / 2;
      // windowHalfY = height / 2; 
    };
    window.addEventListener('resize', handleResize);

    // ANIMATION LOOP
    const animate = () => {
      requestAnimationFrame(animate);

      // Enhanced Rotation sensitivity based on mouse
      targetX = mouseX * 0.001; // Increased sensitivity
      targetY = mouseY * 0.001;

      // Rotate Main Sphere with dynamic feel
      sphereLines.rotation.y += 0.002;
      sphereLines.rotation.x += 0.001;
      
      // Interactive tilt - smoother and more pronounced
      sphereLines.rotation.y += 0.08 * (targetX - sphereLines.rotation.y);
      sphereLines.rotation.x += 0.08 * (targetY - sphereLines.rotation.x);
      
      // Move the camera slightly opposite to mouse for parallax "split" effect
      camera.position.x += (mouseX * 0.01 - camera.position.x) * 0.05;
      camera.position.y += (-mouseY * 0.01 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      // Sync points with lines
      spherePoints.rotation.copy(sphereLines.rotation);

      // Rotate Core faster
      coreMesh.rotation.y -= 0.01;
      coreMesh.rotation.z += 0.005;

      // Rotate Starfield very slowly
      starField.rotation.y += 0.0002;
      starField.rotation.x -= 0.0001;

      renderer.render(scene, camera);
    };

    animate();

    // CLEANUP
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', onDocumentMouseMove);
      if (mountRef.current && mountRef.current.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      lineMaterial.dispose();
      pointsMaterial.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0" />;
};

export default Background3D;
