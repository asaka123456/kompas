const { getStore } = require('@netlify/blobs');

exports.handler = async (event) => {
  // Разрешаем только POST запросы
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { code, name, fileName, fileData } = JSON.parse(event.body);

    if (!code || !fileData) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Не указан код или файл' })
      };
    }

    // Проверка валидности кода
    const codeRegex = /^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/;
    if (!codeRegex.test(code)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Недопустимые символы в коде' })
      };
    }

    const store = getStore('details');

    // Проверяем, не существует ли уже такой код
    const existing = await store.get(code);
    if (existing) {
      return {
        statusCode: 409,
        body: JSON.stringify({ error: `Код "${code}" уже занят` })
      };
    }

    // Сохраняем файл в хранилище
    const detail = {
      code: code,
      name: name || fileName.replace(/\.[^/.]+$/, ''),
      fileName: fileName,
      uploadDate: new Date().toISOString()
    };

    await store.set(code, JSON.stringify({
      ...detail,
      fileData: fileData
    }));

    // Также сохраняем метаданные для быстрого списка
    const listStore = getStore('details-list');
    let allItems = [];
    const existingList = await listStore.get('all');
    if (existingList) {
      allItems = JSON.parse(existingList);
    }
    
    // Добавляем новый элемент в начало списка
    allItems.unshift(detail);
    await listStore.set('all', JSON.stringify(allItems));

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ success: true, code: code, detail: detail })
    };
  } catch (error) {
    console.error('Upload error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Внутренняя ошибка сервера' })
    };
  }
};