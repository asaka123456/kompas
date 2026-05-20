const { getStore } = require('@netlify/blobs');

exports.handler = async (event) => {
  const code = event.queryStringParameters.code;

  if (!code) {
    return {
      statusCode: 400,
      body: 'Не указан код детали'
    };
  }

  try {
    const store = getStore('details');
    const data = await store.get(code);

    if (!data) {
      return {
        statusCode: 404,
        body: `Деталь с кодом "${code}" не найдена`
      };
    }

    const detail = JSON.parse(data);
    const fileData = detail.fileData;

    // Определяем MIME тип
    let mimeType = 'application/octet-stream';
    if (detail.fileName.endsWith('.m3d')) {
      mimeType = 'application/x-ko-compas';
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(detail.fileName)}"`,
        'Cache-Control': 'public, max-age=86400'
      },
      body: fileData,
      isBase64Encoded: true
    };
  } catch (error) {
    console.error('Download error:', error);
    return {
      statusCode: 500,
      body: 'Внутренняя ошибка сервера'
    };
  }
};