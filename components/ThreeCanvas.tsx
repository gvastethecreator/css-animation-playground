import { useWords } from '@/components/Language';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { documentToThreePose } from '../utils/threeTransform';
import type { TransformState } from '../types';
interface Props {
  url: string;
  onError: () => void;
  pose: TransformState;
  w: number;
  h: number;
  x: number;
  y: number;
  s: number;
}
function dispose(group: THREE.Object3D) {
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
  });
}
export default function ThreeCanvas({ url, onError, pose: v, w, h, x, y, s }: Props) {
  const { word } = useWords();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, set] = useState<'loading' | 'ready' | 'error'>('loading');
  const view = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    mover: THREE.Group;
    pivot: THREE.Group;
    shape: THREE.Group;
  } | null>(null);
  useEffect(() => {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, alpha: true });
    } catch {
      set('error');
      onError();
      return;
    }
    let closed = false;
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(50, 1, 0.01, 100000);
    const mover = new THREE.Group(),
      pivot = new THREE.Group(),
      shape = new THREE.Group();
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(2, 4, 5);
    scene.add(mover, sun, new THREE.HemisphereLight(0xffffff, 0x888888, 2));
    mover.add(pivot);
    pivot.add(shape);
    shape.matrixAutoUpdate = false;
    view.current = { renderer, scene, camera, mover, pivot, shape };
    set('loading');
    new GLTFLoader().load(
      url,
      ({ scene: model }) => {
        if (closed) {
          dispose(model);
          return;
        }
        const box = new THREE.Box3().setFromObject(model, true),
          size = box.getSize(new THREE.Vector3());
        if (box.isEmpty()) {
          dispose(model);
          onError();
          return;
        }
        const center = box.getCenter(new THREE.Vector3());
        const object = new THREE.Group();
        object.add(model);
        model.position.sub(center);
        object.scale.setScalar(200 / Math.max(0.00001, size.x, size.y, size.z));
        shape.add(object);
        set('ready');
      },
      undefined,
      () => {
        if (!closed) {
          set('error');
          onError();
        }
      },
    );
    return () => {
      closed = true;
      view.current = null;
      dispose(scene);
      renderer.dispose();
    };
  }, [url, onError]);
  useEffect(() => {
    if (!view.current || !w || !h || state !== 'ready') return;
    const { renderer, scene, camera, mover, pivot, shape } = view.current;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(w, h, false);
    const z = Math.max(1, v.perspective);
    const eyeX = (v.perspectiveOriginX - 50) * 2,
      eyeY = (v.perspectiveOriginY - 50) * 2;
    camera.position.set(eyeX, -eyeY, z);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / s / z));
    camera.setViewOffset(w, h, -x - eyeX * s, -y - eyeY * s, w, h);
    const { position, rotationRad, scale } = documentToThreePose(v);
    const ox = (v.transformOriginX - 50) * 2,
      oy = (v.transformOriginY - 50) * 2,
      oz = v.transformOriginZ;
    mover.position.set(position.x + ox, position.y - oy, position.z + oz);
    pivot.rotation.set(rotationRad.x, rotationRad.y, rotationRad.z, 'XYZ');
    pivot.scale.set(scale.x, scale.y, scale.z);
    const kx = -Math.tan(THREE.MathUtils.degToRad(v.skewX)),
      ky = -Math.tan(THREE.MathUtils.degToRad(v.skewY));
    shape.matrix.set(1, kx, 0, -ox + kx * oy, ky, 1, 0, oy - ky * ox, 0, 0, 1, -oz, 0, 0, 0, 1);
    shape.matrixWorldNeedsUpdate = true;
    shape.traverse((o) => {
      if (o instanceof THREE.Mesh)
        for (const m of [o.material].flat()) {
          m.wireframe = v.modelWireframe;
          m.transparent = true;
          m.opacity = v.opacityEnabled ? v.opacity : 1;
        }
    });
    renderer.render(scene, camera);
  }, [state, v, w, h, x, y, s]);
  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full pointer-events-none" />
      {state !== 'ready' && (
        <p className="model-status">
          {state === 'loading' ? word('Loading the model') : word('That file could not be opened')}
        </p>
      )}
    </>
  );
}
