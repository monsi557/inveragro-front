import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake-unicode/dist/pdfmake-unicode';


if (pdfFonts && pdfFonts.pdfMake) {
  pdfMake.vfs = pdfFonts.pdfMake.vfs;
} else {
  console.error('No se pudo encontrar pdfMake en pdfFonts');
}

pdfMake.vfs = pdfFonts.pdfMake.vfs;
