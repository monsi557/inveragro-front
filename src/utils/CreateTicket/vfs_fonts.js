import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake-unicode/dist/pdfmake-unicode';

pdfMake.vfs = pdfFonts.pdfMake.vfs;
