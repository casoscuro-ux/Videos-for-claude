import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Local copies of Google Fonts (OFL): the render browser has no route to fonts.gstatic.com.
export const TYPE = 'Special Elite';
export const SERIF = 'Libre Baskerville';
export const SANS = 'Oswald';

loadFont({family: TYPE, url: staticFile('fonts/typewriter.woff2')});
loadFont({family: SERIF, url: staticFile('fonts/serif.woff2'), style: 'normal'});
loadFont({family: SERIF, url: staticFile('fonts/serif-italic.woff2'), style: 'italic'});
loadFont({family: SANS, url: staticFile('fonts/oswald.woff2'), weight: '700'});
