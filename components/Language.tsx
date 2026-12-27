import { useSyncExternalStore } from 'react';

type Locale = 'en' | 'es';
const base = import.meta.env.BASE_URL;
const key = 'site.language';
function current(): Locale {
  return location.pathname === base + 'es/' ? 'es' : 'en';
}

function syncHead() {
  const lang = current();
  document.documentElement.lang = lang;
  for (const element of document.head.querySelectorAll<HTMLElement>('[data-en][data-es]')) {
    const value = element.dataset[lang]!;
    if (element instanceof HTMLTitleElement) element.text = value;
    else element.setAttribute(element instanceof HTMLLinkElement ? 'href' : 'content', value);
  }
}

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener);
  return () => window.removeEventListener('popstate', listener);
}
window.addEventListener('popstate', syncHead);
if (document.documentElement.lang !== current()) syncHead();

const english = (en: string, _es: string) => en;
const spanish = (_en: string, es: string) => es;

export function useText() {
  return useSyncExternalStore(subscribe, current) === 'es' ? spanish : english;
}

function remember(lang: Locale) {
  try {
    localStorage.setItem(key, lang);
  } catch {
    /* Storage may be disabled. */
  }
}
export function Language() {
  const t = useText();
  return (
    <nav className="site-language" aria-label={t('Language', 'Idioma')}>
      {(['en', 'es'] as const).map((lang) => (
        <a
          key={lang}
          lang={lang}
          hrefLang={lang}
          href={base + (lang === 'es' ? 'es/' : '') + location.search + location.hash}
          aria-label={lang === 'es' ? 'Español' : 'English'}
          aria-current={lang === current() ? 'page' : undefined}
          onClick={(event) => {
            if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            remember(lang);
            if (lang !== current()) {
              history.pushState(history.state, '', event.currentTarget.href);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
        >
          {lang.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}

const words = {
  's long': 's en total',
  'Ease in': 'Acelerar',
  'Ease out': 'Frenar',
  'Ease in out': 'Acelerar y frenar',
  Spring: 'Resorte',
  Snappy: 'Rápido',
  Bouncy: 'Con rebote',
  Springy: 'Elástico',
  Snap: 'Salto',
  Cubic: 'Cúbica',
  Quad: 'Cuadrática',
  Quint: 'Quíntica',
  Quart: 'Cuártica',
  Numbers: 'Valores',
  Time: 'Tiempo',
  Speed: 'Ritmo',
  Code: 'Código',
  'Use Three.js for 3D models. This code animates an HTML element.':
    'Usá Three.js para los modelos 3D. Este código anima un elemento HTML.',
  'Copy code': 'Copiar código',
  Easy: 'Simple',
  Full: 'Completo',
  Mode: 'Modo',
  'What dragging does': 'Acción al arrastrar',
  Close: 'Cerrar',
  'Find one': 'Buscar',
  Moves: 'Movimientos',
  'Start from a move': 'Elegí un movimiento',
  'No matching moves': 'No hay movimientos que coincidan',
  'Drag the object. Lift your finger to stop': 'Arrastrá el objeto. Levantá el dedo para terminar',
  'Grab the object and move it. Let go to stop': 'Agarrá el objeto y movelo. Soltalo para terminar',
  'Recording is ready. Hold the arrow keys to move the object, Enter to stop, Escape to cancel':
    'Todo listo para grabar. Mantené las flechas apretadas para mover el objeto, Enter para terminar o Esc para cancelar',
  Pause: 'Pausar',
  Play: 'Reproducir',
  Record: 'Grabar',
  'Record (R)': 'Grabar (R)',
  Stop: 'Parar',
  'A key on every row': 'Un fotograma clave por fila',
  'Arrows · Enter': 'Flechas · Enter',
  'Choose every key': 'Seleccionar todos los fotogramas clave',
  'Close this': 'Cerrar la ayuda',
  'Copy and paste a pose, or the chosen keys': 'Copiar y pegar una pose o los fotogramas seleccionados',
  'Cut the chosen keys': 'Cortar los fotogramas seleccionados',
  Delete: 'Supr',
  'Easy or full': 'Simple o completo',
  'First or last moment': 'Ir al inicio o al final',
  'Fit the stage': 'Ajustar el escenario',
  Grid: 'Grilla',
  'Hide panels': 'Ocultar paneles',
  'Key before or after': 'Fotograma clave anterior o siguiente',
  'Keyboard shortcuts': 'Atajos de teclado',
  Loop: 'Repetir',
  'Move while recording and finish': 'Mover durante la grabación y terminar',
  'Move, turn, scale, skew': 'Mover, girar, escalar, inclinar',
  'One frame back or forward': 'Retroceder o avanzar un cuadro',
  'Play or pause': 'Reproducir o pausar',
  'Record a movement': 'Grabar un movimiento',
  Redo: 'Rehacer',
  'Remove the chosen pose or keys': 'Borrar la pose o los fotogramas seleccionados',
  'Repeat the chosen keys': 'Repetir los fotogramas seleccionados',
  Space: 'Espacio',
  'Ten frames': 'Diez cuadros',
  Undo: 'Deshacer',
  Stage: 'Escenario',
  'Loading the model': 'Cargando el modelo',
  'Paper mechanism': 'Mecanismo de papel',
  'User uploaded content': 'Contenido que subiste',
  'Choose a model': 'Elegí un modelo',
  'Choose an image or video': 'Elegí una imagen o un video',
  'Drop a GLB or GLTF here': 'Soltá un GLB o GLTF acá',
  'Drop an image or WebM here': 'Soltá una imagen o un WebM acá',
  'Preview your 3D model': 'Vista previa del modelo 3D',
  'Switch to Three.js': 'Pasar a Three.js',
  ANIMATE: 'ANIMÁ',
  'That file could not be opened': 'No se pudo abrir el archivo',
  Backdrop: 'Fondo',
  Black: 'Negro',
  Card: 'Tarjeta',
  Cube: 'Cubo',
  'Keyboard shortcuts (?)': 'Atajos de teclado (?)',
  'Layers apart': 'Capas separadas',
  Object: 'Objeto',
  'Redo (Ctrl Shift Z)': 'Rehacer (Ctrl Shift Z)',
  'Seen from': 'Vista',
  'Source on GitHub': 'Código en GitHub',
  'Start over': 'Volver a empezar',
  Text: 'Texto',
  'Undo (Ctrl Z)': 'Deshacer (Ctrl Z)',
  'Your image or video': 'Tu imagen o video',
  '3D model': 'Modelo 3D',
  'As posed': 'Según la pose',
  'Your curve': 'Tu curva',
  'Length in seconds': 'Duración en segundos',
  Mute: 'Silenciar',
  'Poses in time': 'Poses en el tiempo',
  'Several speeds': 'Varios ritmos',
  'Show every property': 'Ver propiedades',
  'Show poses': 'Ver poses',
  'Back and forth': 'Ida y vuelta',
  'Add pose here': 'Agregar pose acá',
  'Copy pose': 'Copiar pose',
  Paste: 'Pegar',
  'Each dot is the same slice of time. Close together is slow, far apart is fast.':
    'Entre dos puntos pasa el mismo tiempo. Juntos indican un movimiento lento y separados, uno rápido.',
  'No poses yet. Press Record, or put the object where it starts and press Add pose here.':
    'Todavía no hay poses. Tocá Grabar o ubicá el objeto al inicio y tocá Agregar pose acá.',
  'Add a property': 'Agregar propiedad',
  'Between poses': 'Entre poses',
  Still: 'Sin movimiento',
  'Stop animating ': 'Dejar de animar ',
  'Add a key here': 'Agregar fotograma clave acá',
  Animate: 'Animar',
  'Remove this key': 'Borrar este fotograma clave',
  Eye: 'Vista',
  Pivot: 'Pivote',
  'Three.js has no equivalent': 'Sin equivalente en Three.js',
  Apart: 'Por separado',
  Blur: 'Desenfoque',
  'Center on it': 'Centrar',
  'Center on its eye': 'Centrar vista',
  Change: 'Cambiar',
  'Choose a file': 'Elegí un archivo',
  Front: 'Frente',
  Gap: 'Espacio',
  Shadow: 'Sombra',
  Side: 'Lado',
  Together: 'Unir',
  Top: 'Arriba',
  Wt: 'Peso',
  'Pull its layers apart': 'Separar capas',
  'Remove it': 'Quitar',
  'Random model': 'Modelo al azar',
  Amplitude: 'Amplitud',
  'Curve handle ': 'Control de curva ',
  'Curve of ': 'Curva de ',
  'Default speed': 'Ritmo base',
  Elasticity: 'Elasticidad',
  'Every stretch without its own': 'Se aplica a los tramos sin ritmo propio',
  Period: 'Período',
  'The last key has no speed after it': 'No hay otro tramo después del último fotograma',
  'Use the default speed': 'Usar el ritmo base',
  'Facing you': 'De frente',
  Fullscreen: 'Pantalla completa',
  'On the floor': 'En el piso',
  'Show panels': 'Ver paneles',
  'Zoom in': 'Acercar',
  'Zoom out': 'Alejar',
  Moments: 'Instantes',
  Guides: 'Guías',
  Fit: 'Ajustar',
  'Current time': 'Tiempo actual',
  'First moment (Home)': 'Inicio (Home)',
  Length: 'Duración',
  'Length · Alt stretches the animation': 'Duración · Alt estira la animación',
  'Next key (K)': 'Siguiente fotograma clave (K)',
  'One frame back (←)': 'Un cuadro atrás (←)',
  'One frame on (→)': 'Un cuadro adelante (→)',
  'Previous key (J)': 'Fotograma clave anterior (J)',
  'Resize time': 'Ajustar la línea de tiempo',
  'Zoom in on time': 'Ampliar la línea de tiempo',
  'Zoom out of time': 'Reducir la línea de tiempo',
  'Play when clicked': 'Al hacer clic',
  All: 'Todo',
  Copy: 'Copiar',
  Repeat: 'Duplicar',
  Remove: 'Borrar',
  'Key all': 'Marcar',
  Off: 'No',
  On: 'Sí',
  'Nothing moves yet. Press the diamond beside any number, or go to Easy and record it with your hand.':
    'Todavía nada se mueve. Tocá el rombo junto a un valor o pasá al modo simple y grabá el movimiento a mano.',
  'Back to the first movement': 'Volviste al movimiento inicial',
  'Easy mode. The animation is the same': 'Modo simple. Se conserva la animación',
  'Full mode. The animation is the same': 'Modo completo. Se conserva la animación',
  'Use a picture, a WebM video, or a GLTF or GLB model': 'Usá una imagen, un video WebM o un modelo GLTF o GLB',
  'Unable to read that file.': 'No se pudo leer el archivo.',
  'Nothing was recorded. Grab the object, move it, then let go': 'No se grabó nada. Agarrá el objeto, movelo y soltalo',
  'Nothing copied yet': 'Todavía no copiaste nada',
  'Pose pasted here': 'Pegaste la pose acá',
  'Pose removed. Ctrl Z brings it back': 'Borraste la pose. Recuperala con Ctrl Z',
  'Key removed. Ctrl Z brings it back': 'Borraste el fotograma clave. Recuperalo con Ctrl Z',
  'Pose copied. Go to another moment and paste it': 'Copiaste la pose. Pegala en otro momento',
  'Select the code and press Ctrl C to copy it': 'Seleccioná el código y apretá Ctrl C para copiarlo',
  Brightness: 'Brillo',
  Camera: 'Cámara',
  Contrast: 'Contraste',
  Corners: 'Esquinas',
  Filters: 'Filtros',
  Lens: 'Lente',
  Move: 'Mover',
  Opacity: 'Opacidad',
  Scale: 'Escalar',
  'Shadow blur': 'Desenfoque de sombra',
  'Shadow color': 'Color de sombra',
  Shape: 'Forma',
  Size: 'Tamaño',
  Skew: 'Inclinar',
  Spacing: 'Espaciado',
  Turn: 'Girar',
  Weight: 'Peso',
  Width: 'Ancho',
  Wireframe: 'Malla',
  Isometric: 'Isométrica',
  'Top Down': 'Desde arriba',
  'Side Look': 'De costado',
  'Golden Hour': 'Hora dorada',
  Monochrome: 'Monocromo',
  Blueprint: 'Plano',
  Standard: 'Estándar',
  Dynamic: 'Dinámica',
  Sine: 'Seno',
  Linear: 'Lineal',
  ' corner ': ' · esquina ',
  ' value': ' · valor',
  ' handle': ' · control',
  ' opacity': ' · opacidad',
  ' stretches': ' tramos',
  Grow: 'Crecer',
  Flip: 'Dar vuelta',
  'Drop In': 'Caer',
  Tada: 'Sorpresa',
  Heartbeat: 'Latido',
  ZoomIn: 'Acercamiento',
  Flash: 'Destello',
  'Pulse Glow': 'Pulso luminoso',
  'Material Pop': 'Aparición',
  'Neon Flash': 'Destello de neón',
  'Drift Away': 'Alejarse',
  Shutter: 'Obturador',
  Orbit: 'Órbita',
  Shake: 'Sacudida',
  Wobble: 'Bamboleo',
  Swing: 'Balanceo',
  Jello: 'Gelatina',
  RubberBand: 'Banda elástica',
  HeadShake: 'Negación',
  Jiggle: 'Temblor',
  'Fall Away': 'Caída',
  'Vortex In': 'Remolino',
  'Scan Reveal': 'Barrido',
  'Jigsaw Snap': 'Encaje',
  'Pixelate In': 'Pixelado',
  'Paper Fold': 'Plegado',
  'Fade In Up': 'Aparecer hacia arriba',
  'Slide In Left': 'Entrar desde la izquierda',
  'Bounce In': 'Entrar con rebote',
  'Shrink Out': 'Achicarse',
  'Swoop In': 'Entrar en picada',
  'Conveyor Belt': 'Cinta transportadora',
  'Focus Blur': 'Cambio de foco',
  'Rock On': 'Vaivén',
  'Swoosh In': 'Entrada rápida',
  'Pop Out': 'Saltar hacia afuera',
  'Slide Out Right': 'Salir por la derecha',
  'Perspective Shift': 'Cambio de perspectiva',
  'Iris In': 'Apertura de iris',
  Carousel: 'Carrusel',
  Stomp: 'Pisotón',
  Float: 'Flotar',
  Unfurl: 'Desplegar',
  Flicker: 'Parpadeo',
  Pendulum: 'Péndulo',
  Hinge: 'Bisagra',
  Tumble: 'Voltereta',
  Liquify: 'Derretirse',
  Spotlight: 'Reflector',
  Unroll: 'Desenrollar',
  Explode: 'Explotar',
  Squeeze: 'Apretar',
  Illuminate: 'Iluminar',
  Jitter: 'Vibración',
  'Move X': 'Mover X',
  'Move Y': 'Mover Y',
  'Move Z': 'Mover Z',
  'Turn X': 'Girar X',
  'Turn Y': 'Girar Y',
  'Turn Z': 'Girar Z',
  'Skew X': 'Inclinar X',
  'Skew Y': 'Inclinar Y',
  'Skew Z': 'Inclinar Z',
  'Scale X': 'Escalar X',
  'Scale Y': 'Escalar Y',
  'Scale Z': 'Escalar Z',
  'Shadow X': 'Sombra X',
  'Shadow Y': 'Sombra Y',
  'Shadow Z': 'Sombra Z',
  'Eye X': 'Vista X',
  'Eye Y': 'Vista Y',
  'Eye Z': 'Vista Z',
  'Pivot X': 'Pivote X',
  'Pivot Y': 'Pivote Y',
  'Pivot Z': 'Pivote Z',
} as const;
type Phrase = keyof typeof words;
function dynamic(value: string) {
  return (
    words[value as Phrase] ??
    value
      .replace(/^Ease in out /, 'Acelerar y frenar · ')
      .replace(/^Ease in /, 'Acelerar · ')
      .replace(/^Ease out /, 'Frenar · ')
      .replace(/ code copied$/, ' · código copiado')
      .replace(/^1 key copied$/, 'Copiaste un fotograma clave')
      .replace(/^1 key pasted$/, 'Pegaste un fotograma clave')
      .replace(/^(\d+) keys copied$/, 'Copiaste $1 fotogramas clave')
      .replace(/^(\d+) keys pasted$/, 'Pegaste $1 fotogramas clave')
      .replace(/^(\d+) keys removed\. Ctrl Z brings them back$/, 'Borraste $1 fotogramas clave. Recuperalos con Ctrl Z')
      .replace(/ s in (\d+) poses$/, ' s en $1 poses')
  );
}
const identity = (value: string) => value;
export function useWords() {
  const t = useText();
  return { word: (phrase: Phrase) => t(phrase, words[phrase]), term: t === spanish ? dynamic : identity };
}
