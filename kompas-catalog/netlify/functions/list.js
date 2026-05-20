const { getStore } = require('@netlify/blobs');

exports.handler = async (event) => {
  try {
    const listStore = getStore('details-list');
    const data = await listStore.get('all');
    
    let details = [];
    if (data) {
      details = JSON.parse(data);
    }
    
    // Сортируем по дате (новые первые)
    details.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ details: details })
    };
  } catch (error) {
    console.error('List error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Внутренняя ошибка сервера' })
    };
  }
};