import type { TransformState, Keyframe } from '../types';
import { jsEase } from './easingFunctions';
import type { ExportScene } from './codeExport';
import { createAnimationSampler } from './animationSampling';

type Key = keyof TransformState;
const literal = (v: Keyframe['value']) => JSON.stringify(v);
const spatial = /^(translate|rotate|scale|skew|transformOrigin|opacity|perspective)/;
const web = /^(blur|brightness|contrast|dropShadow|borderRadius|font|letter|textColor|imageWidth)/;
export function scriptExport({
  engine,
  transforms: base,
  animationData: data,
  timelineState: tl,
  engineConfig,
  size = [300, 380],
  stageElement,
}: ExportScene) {
  const three = engine === 'threejs',
    anime = engine === 'animejs';
  const keys = (Object.keys(base) as Key[]).filter(
    (k) => spatial.test(k) || (three ? k === 'modelWireframe' : web.test(k)),
  );
  const sample = createAnimationSampler(data, engineConfig);
  const start = { ...base, ...sample(0, tl.easing) };
  const tracks = keys.filter((k) => data[k]?.length);
  const pose = keys.filter(
    (k) =>
      tracks.includes(k) ||
      (typeof base[k] === 'number' && /^(translate|rotate|scale|skew|transformOrigin|perspective)/.test(k)),
  );
  const ref = (k: Key) => (pose.includes(k) ? 'pose.' + k : literal(base[k]));
  const unit = (k: Key) => '${' + ref(k) + '}';
  let code = anime ? "import anime from 'animejs';\n" : "import { gsap } from 'gsap';\n";
  if (three)
    code +=
      "import * as THREE from 'three';\n// Three.js has no equivalent for CSS filters, corners or shadows.\n// A shifted camera reproduces an existing CSS perspective origin.\n";
  const own = Object.keys(data).filter((k) => !keys.includes(k as Key));
  if (own.length) code += '// Preview only: ' + own.join(', ') + '\n';
  const curves = new Map<string, string>(),
    done = new Set<string>();
  const easing = (e: string) => {
    if (!e || e === 'linear') return anime ? "'linear'" : "'none'";
    if (!curves.has(e)) {
      const id = 'ease' + (curves.size + 1);
      curves.set(e, id);
      code += jsEase(e, id, done, engineConfig);
    }
    return (anime ? '() => ' : '') + curves.get(e);
  };
  const segments = tracks.map((k) => {
    let row = data[k]!;
    // Preserve the trajectory of a track trimmed by the duration flag.
    const cut = row.findIndex((q) => q.time > tl.duration);
    if (cut >= 0) {
      row = row.slice(0, cut);
      const last = row.at(-1);
      if (last && last.time < tl.duration) {
        row[row.length - 1] = { ...last, easing: 'linear' };
        for (let i = 1; i <= 240; i++) {
          const time = last.time + ((tl.duration - last.time) * i) / 240;
          row.push({ ...last, time, value: sample(time, tl.easing)[k]!, easing: 'linear' });
        }
      }
    }
    return {
      k,
      steps: row.slice(1).map((q, i) => ({
        start: row[i].time,
        duration: q.time - row[i].time,
        value: literal(q.value),
        ease: easing(row[i].easing || tl.easing),
      })),
    };
  });
  code += '\nconst pose = {\n' + pose.map((k) => `  ${k}: ${literal(start[k])},`).join('\n') + '\n};\n';
  if (three) {
    code += `// Add mover to your scene and a centered mesh to shape. One unit is one CSS pixel.
const mover = new THREE.Group();
const pivot = new THREE.Group();
const shape = new THREE.Group();
shape.matrixAutoUpdate = false;
pivot.add(shape);
mover.add(pivot);
const camera = new THREE.PerspectiveCamera(50, ${size[0] / size[1]}, 0.01, 100000);
const rad = THREE.MathUtils.degToRad;
const draw = () => {
  const eyeX = (pose.perspectiveOriginX / 100 - 0.5) * ${size[0]};
  const eyeY = (pose.perspectiveOriginY / 100 - 0.5) * ${size[1]};
  camera.position.set(eyeX, -eyeY, Math.max(1, pose.perspective));
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(${size[1] / 2} / camera.position.z));
  camera.setViewOffset(${size[0]}, ${size[1]}, -eyeX, -eyeY, ${size[0]}, ${size[1]});
  const ox = (pose.transformOriginX / 100 - 0.5) * ${size[0]};
  const oy = (pose.transformOriginY / 100 - 0.5) * ${size[1]};
  const oz = pose.transformOriginZ;
  mover.position.set(pose.translateX + ox, -pose.translateY - oy, pose.translateZ + oz);
  pivot.rotation.set(-rad(pose.rotateX), rad(pose.rotateY), -rad(pose.rotateZ), 'XYZ');
  pivot.scale.set(pose.scaleX, pose.scaleY, pose.scaleZ);
  const x = -Math.tan(rad(pose.skewX)), y = -Math.tan(rad(pose.skewY));
  shape.matrix.set(1, x, 0, -ox + x * oy, y, 1, 0, oy - y * ox, 0, 0, 1, -oz, 0, 0, 0, 1);
  shape.matrixWorldNeedsUpdate = true;
  shape.traverse(o => {
    if (o.material) for (const mat of [o.material].flat()) {
      mat.transparent = true;
      mat.wireframe = Boolean(${ref('modelWireframe')});
      mat.opacity = ${ref('opacityEnabled')} ? ${ref('opacity')} : 1;
    }
  });
};
`;
  } else {
    const filters = [
      [
        'dropShadowEnabled',
        `drop-shadow(${unit('dropShadowX')}px ${unit('dropShadowY')}px ${unit('dropShadowBlur')}px ${unit('dropShadowColor')})`,
      ],
      ['blurEnabled', `blur(${unit('blur')}px)`],
      ['brightnessEnabled', `brightness(${unit('brightness')}%)`],
      ['contrastEnabled', `contrast(${unit('contrast')}%)`],
    ] as const;
    code += `const el = document.querySelector('.element');
const parent = el.parentElement;
const draw = () => {
  parent.style.perspective = pose.perspective + 'px';
  parent.style.perspectiveOrigin = \`\${pose.perspectiveOriginX}% \${pose.perspectiveOriginY}%\`;
  el.style.transformOrigin = \`\${pose.transformOriginX}% \${pose.transformOriginY}% \${pose.transformOriginZ}px\`;
  el.style.transform = \`translate3d(\${pose.translateX}px, \${pose.translateY}px, \${pose.translateZ}px) rotateX(\${pose.rotateX}deg) rotateY(\${pose.rotateY}deg) rotateZ(\${pose.rotateZ}deg) scale3d(\${pose.scaleX}, \${pose.scaleY}, \${pose.scaleZ}) skew(\${pose.skewX}deg, \${pose.skewY}deg)\`;
  el.style.opacity = ${ref('opacityEnabled')} ? ${ref('opacity')} : 1;
  el.style.borderRadius = (${ref('borderRadiusEnabled')} ? ${ref('borderRadius')} : 0) + 'px';
  el.style.filter = [
${filters.map(([key, f]) => `    ${ref(key)} && \`${f}\`,`).join('\n')}
  ].filter(Boolean).join(' ') || 'none';
`;
    for (const k of ['fontSize', 'letterSpacing', 'fontWeight', 'textColor', 'imageWidth'] as const) {
      if (tracks.includes(k) || stageElement === (k === 'imageWidth' ? 'image' : 'text'))
        code += `  el.style.${k === 'imageWidth' ? 'width' : k === 'textColor' ? 'color' : k} = ${ref(k)}${k === 'textColor' || k === 'fontWeight' ? '' : " + 'px'"};\n`;
    }
    code += '};\n';
  }
  if (anime) {
    const fields = segments
      .filter((s) => s.steps.length)
      .map(({ k, steps }) => {
        const keyframes = steps.map(({ start, duration, value, ease }, i) => {
          const delay = i === 0 && start ? ` delay: ${start},` : '';
          return `    { value: ${value}, duration: ${duration},${delay} easing: ${ease} },`;
        });
        return `  ${k}: [\n${keyframes.join('\n')}\n  ],`;
      });
    code += `const animation = anime({
  targets: pose,
${fields.join('\n')}
  loop: ${tl.isLooping},
  direction: '${tl.isLooping ? tl.direction : 'normal'}',
  endDelay: ${tl.duration - Math.max(0, ...segments.flatMap((s) => s.steps.map((q) => q.start + q.duration)))},
  update: draw,
});
`;
  } else {
    code += `const tl = gsap.timeline({ onUpdate: draw${tl.isLooping ? ', repeat: -1' + (tl.direction === 'alternate' ? ', yoyo: true' : '') : ''} });\n`;
    for (const { k, steps } of segments)
      for (const q of steps)
        code += `tl.to(pose, { ${k}: ${q.value}, duration: ${q.duration / 1000}, ease: ${q.ease} }, ${q.start / 1000});\n`;
    code += `tl.set({}, {}, ${tl.duration / 1000});\n`;
  }
  return code + 'draw();';
}
