import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake-unicode/dist/pdfmake-unicode';

pdfMake.vfs = pdfFonts.pdfMake.vfs;
