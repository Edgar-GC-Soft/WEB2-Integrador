import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Arranca Angular con la configuración de BookFlix.
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
