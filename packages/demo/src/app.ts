// Demo UI in plain DOM. The quantization itself is in controller/usage.ts.
import { QuantizationUsage } from './controller/usage';
import { imageList } from './data/imageList';

type Result = ReturnType<QuantizationUsage['quantize']>;

const $ = <T extends Element>(
  selector: string,
  root: ParentNode = document,
) => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`missing element: ${selector}`);
  return element;
};

let selectedImage: HTMLImageElement | null = null;

function addGroup(name: string, sources: string[], first = false) {
  const details = document.createElement('details');
  details.open = true;
  const summary = document.createElement('summary');
  summary.textContent = name;
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';
  details.append(summary, thumbs);
  if (first) $('#image-list').prepend(details);
  else $('#image-list').append(details);
  sources.forEach((src) => addThumb(thumbs, src));
  return thumbs;
}

function addThumb(thumbs: HTMLElement, src: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  const img = document.createElement('img');
  img.src = src;
  img.alt = src.split('/').pop() ?? '';
  img.loading = 'lazy';
  button.append(img);
  button.addEventListener('click', () => select(button, img));
  thumbs.append(button);
  return button;
}

function select(button: HTMLButtonElement, img: HTMLImageElement) {
  document
    .querySelectorAll('.thumbs button[aria-pressed="true"]')
    .forEach((b) => b.setAttribute('aria-pressed', 'false'));
  button.setAttribute('aria-pressed', 'true');
  selectedImage = img;
  update();
}

function readOptions() {
  const form = $<HTMLFormElement>('#options');
  const value = (name: string) =>
    parseInt((form.elements.namedItem(name) as HTMLSelectElement).value, 10);
  return {
    colors: value('colors'),
    palette: value('palette'),
    // 1 = nearest color (-1), 11 = Riemersma (9), otherwise an ErrorDiffusionArray kernel
    image: value('image') - 2,
    distance: value('distance'),
  };
}

function update() {
  if (!selectedImage) return;
  const status = $<HTMLElement>('#status');
  status.textContent = 'Quantizing…';
  status.dataset.state = 'busy';
  // Load a fresh copy so the full-size image is used, not the lazy thumbnail
  const img = new Image();
  img.onload = () => {
    // Let the status text paint before the synchronous quantization blocks the page
    requestAnimationFrame(() =>
      setTimeout(() => {
        try {
          const o = readOptions();
          const result = new QuantizationUsage().quantize(
            img,
            o.colors,
            o.palette,
            o.image,
            o.distance,
          );
          show(result);
        } catch (error) {
          status.textContent = `Error: ${(error as Error).message}`;
          status.dataset.state = 'error';
          throw error;
        }
      }),
    );
  };
  img.src = selectedImage.src;
}

const drawImage = (container: PointContainer) => {
  const canvas = QuantizationUsage.drawPixels(container, container.getWidth());
  canvas.className = 'checker';
  return canvas;
};
type PointContainer = Result['image'];

function show(result: Result) {
  const status = $<HTMLElement>('#status');
  status.dataset.state = 'done';
  status.textContent =
    `${result.palette.getPointContainer().getPointArray().length} colors · ` +
    `SSIM ${result.ssim.toFixed(3)} · ${result.time} ms`;

  document.querySelectorAll('.palette').forEach((container) => {
    container.replaceChildren(
      QuantizationUsage.drawPixels(result.palette.getPointContainer(), 16, 128),
    );
  });

  // Click to compare: show the original while the pointer is held down
  const compare = $<HTMLElement>('.compare');
  const original = drawImage(result.original);
  const quantized = drawImage(result.image);
  original.hidden = true;
  compare.replaceChildren(original, quantized);
  const hold = (showOriginal: boolean) => () => {
    original.hidden = !showOriginal;
    quantized.hidden = showOriginal;
  };
  compare.onpointerdown = hold(true);
  compare.onpointerup = hold(false);
  compare.onpointerleave = hold(false);

  $('#view-side .original').replaceChildren(drawImage(result.original));
  $('#view-side .quantized').replaceChildren(drawImage(result.image));
}

function setupTabs() {
  const tabs = document.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        $(`#${t.getAttribute('aria-controls')}`).toggleAttribute(
          'hidden',
          !selected,
        );
      });
    }),
  );
}

// The user's own images (file picker or drag and drop), read in the browser
let ownImages: HTMLElement | null = null;
function addFiles(files: Iterable<File>) {
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    const reader = new FileReader();
    reader.onload = () => {
      ownImages ??= addGroup('your images', [], true);
      const button = addThumb(ownImages, reader.result as string);
      button.click();
    };
    reader.readAsDataURL(file);
  }
}

function setupOwnImages() {
  const input = $<HTMLInputElement>('#file-input');
  input.addEventListener('change', () => {
    addFiles(Array.from(input.files ?? []));
    input.value = ''; // allow picking the same file again
  });
  document.body.addEventListener('dragover', (event) => event.preventDefault());
  document.body.addEventListener('drop', (event) => {
    event.preventDefault();
    addFiles(Array.from(event.dataTransfer?.files ?? []));
  });
}

for (const [folder, files] of Object.entries(imageList)) {
  addGroup(
    folder,
    files.map((file) => `images/${folder}/${file}`),
  );
}
$<HTMLFormElement>('#options').addEventListener('submit', (event) => {
  event.preventDefault();
  update();
});
setupTabs();
setupOwnImages();
