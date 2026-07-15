// main.ts (PRIMERA LÍNEA)
(window as any).pdfWorkerSrc =
  'https://unpkg.com/pdfjs-dist@2.16.105/build/pdf.worker.min.js';

import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
