
declare global {
  interface Window {
    cornerstone: any;
    cornerstoneMath: any;
    cornerstoneTools: any;
    cornerstoneWADOImageLoader: any;
    dicomParser: any;
    Hammer: any;
  }
}

let isInitialized = false;
let initializationPromise: Promise<void> | null = null;

export default async function initCornerstone(): Promise<void> {
  if (isInitialized) return Promise.resolve();
  if (initializationPromise) return initializationPromise;

  initializationPromise = new Promise(async (resolve) => {
    // Wait for libraries to be available on window object
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds total

    const checkLibraries = () => {
      const { cornerstone, cornerstoneWADOImageLoader } = window;
      return !!(cornerstone && cornerstoneWADOImageLoader);
    };

    while (!checkLibraries() && attempts < maxAttempts) {
      await new Promise(r => setTimeout(r, 100));
      attempts++;
    }

    const {
      cornerstone,
      cornerstoneMath,
      cornerstoneTools,
      cornerstoneWADOImageLoader,
      dicomParser,
      Hammer
    } = window;

    if (!cornerstone || !cornerstoneWADOImageLoader) {
      console.error('❌ Cornerstone libraries not found in window object after waiting');
      resolve();
      return;
    }

    // 1. ربط المكتبات الخارجية بالمحرك
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    cornerstoneWADOImageLoader.external.dicomParser = dicomParser;
    
    cornerstoneTools.external.cornerstone = cornerstone;
    cornerstoneTools.external.Hammer = Hammer;
    cornerstoneTools.external.cornerstoneMath = cornerstoneMath;

    // 2. إعداد الـ Web Workers عبر CDN لضمان تحميل أجزاء فك التشفير (Codecs)
    const config = {
      maxWebWorkers: navigator.hardwareConcurrency || 1,
      startWebWorkersOnDemand: true,
      webWorkerPath: 'https://cdn.jsdelivr.net/npm/cornerstone-wado-image-loader@4.13.2/dist/cornerstoneWADOImageLoaderWebWorker.min.js',
      taskConfiguration: {
        decodeTask: {
          initializeCodecsOnIdle: true,
          codecsPath: 'https://cdn.jsdelivr.net/npm/cornerstone-wado-image-loader@4.13.2/dist/cornerstoneWADOImageLoaderCodecs.min.js',
        },
      },
    };

    try {
      cornerstoneWADOImageLoader.webWorkerManager.initialize(config);
    } catch (e) {
      console.warn('Cornerstone WebWorker initialization failed:', e);
    }

    // 3. تهيئة نظام الأدوات
    try {
      cornerstoneTools.init({
        showSVGCursors: true,
        globalToolSyncEnabled: true,
      });
    } catch (e) {
      console.warn('CornerstoneTools initialization failed:', e);
    }

    isInitialized = true;
    console.log('✅ PACS Engine: Global Cornerstone Initialized Successfully');
    resolve();
  });

  return initializationPromise;
}
