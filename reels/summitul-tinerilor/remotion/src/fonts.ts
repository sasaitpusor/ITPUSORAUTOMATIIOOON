import '@fontsource/barlow-condensed/800.css';
import '@fontsource/barlow-condensed/800-italic.css';
import '@fontsource/barlow-condensed/900.css';
import '@fontsource/barlow-condensed/900-italic.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/baloo-2/800.css';
import {continueRender, delayRender} from 'remotion';
import {T} from './tokens';

let promise: Promise<void> | null = null;

// Încarcă fiecare față de font cu textul de test, ca să intre și subsetul latin-ext (Ă, Ș, Ț).
export const waitForFonts = () => {
  if (promise) return promise;
  const handle = delayRender('fonturi');
  promise = Promise.all(T.fontFaces.map((f) => document.fonts.load(f, T.fontTest)))
    .then(() => document.fonts.ready)
    .then(() => {
      const missing = T.fontFaces.filter((f) => !document.fonts.check(f, T.fontTest));
      if (missing.length) throw new Error('Fonturi neîncărcate: ' + missing.join(', '));
      continueRender(handle);
    });
  return promise;
};
