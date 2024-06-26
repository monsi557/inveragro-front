import * as pdfMake from 'pdfmake/build/pdfmake';
import './vfs_fonts'; // Asegúrate de que la ruta sea correcta
import printjs from 'print-js';

// @ts-ignore

const createPdf = async (props, output = 'print', title) => {

  return new Promise((resolve, reject) => {
    try {
      const {
        pageSize = {
          width: 187.77,
          height: 541.88,
        },
        pageMargins = [0.66, 2.66, 2.66, 0.66],
        info = {
          title: 'F001-000001',
          author: 'maclode',
          subject: 'ticket',
          keywords: 'tck, sale',
        },
        styles = {
          header: {
            fontSize: 9,
            bold: true,
            alignment: 'center',
          },
          tHeaderLabel: {
            fontSize: 8,
            alignment: 'right',
          },
          tHeaderValue: {
            fontSize: 8,
            bold: true,
          },
          tProductsHeader: {
            fontSize: 8.5,
            bold: true,
          },
          tProductsBody: {
            fontSize: 8,
          },
          tTotals: {
            fontSize: 7,
            bold: true,
            alignment: 'right',
          },
          tClientLabel: {
            fontSize: 8,
            alignment: 'right',
          },
          tClientValue: {
            fontSize: 8,
            bold: true,
          },
          text: {
            fontSize: 8,
            alignment: 'center',
          },
          link: {
            fontSize: 8,
            bold: true,
            margin: [0, 0, 0, 4],
            alignment: 'center',
          },
          defaultStyle: {
            font: 'Roboto'
          },
        },
        content,
      } = props;

      const docDefinition = {
        pageSize, //TAMAÑO HOJA
        pageMargins, //MARGENES HOJA
        info, //METADATA PDF
        content, // CONTENIDO PDF
        styles, //ESTILOS PDF
      };

      if (output === 'b64') {
        //SI INDICAMOS QUE LA SALIDA SERA [b64] Base64
        const pdfMakeCreatePdf = pdfMake?.createPdf(docDefinition);
        pdfMakeCreatePdf.getBase64((data: any) => {
          resolve({
            success: true,
            content: data,
            message: 'Archivo generado correctamente.',
          });
        });
        return;
      }
      if (output === 'download') {
        const pdfMakeCreatePdf = pdfMake?.createPdf(docDefinition);
        // Descargar el PDF
        pdfMakeCreatePdf.download(title ? title : 'document.pdf');
      }

      //ENVIAR A IMPRESIÓN DIRECTA
      if (output === 'print') {
        const pdfMakeCreatePdf = pdfMake?.createPdf(docDefinition);
        pdfMakeCreatePdf.getBase64((data: any) => {
          printjs({
            printable: data,
            type: 'pdf',
            base64: true,
          });
          resolve({
            success: true,
            content: null,
            message: 'Documento enviado a impresión.',
          });
        });
        return;
      }

      reject({
        success: false,
        content: null,
        message: 'Debes enviar tipo salida.',
      });
    } catch (error) {
      reject({
        success: false,
        content: null,
        // @ts-ignore
        message: error?.message ?? 'No se pudo generar proceso.',
      });
    }
  });
};

export default createPdf;