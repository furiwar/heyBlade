(() => {
  const views = {
    map: ['art/map.webp','Рисованная карта Тереборы с тропами, лесами и горными хребтами','Лес Тереборы. Фрагмент рисованной карты.'],
    road: ['art/road.webp','Туманный горный овраг с водопадом, одна из арен дорожных стычек','Туманный овраг. Одна из арен дорожных стычек.'],
    citadel: ['art/citadel.webp','Экран Цитадели Элабора в тестовой версии ХейБлейда','Цитадель Элабора. Экран тестовой версии.']
  };
  const buttons = [...document.querySelectorAll('[data-scene]')];
  const image = document.querySelector('#scene-image');
  const caption = document.querySelector('#scene-caption');
  buttons.forEach(button => button.addEventListener('click', () => {
    const [src, alt, label] = views[button.dataset.scene];
    image.src = src;
    image.alt = alt;
    caption.textContent = label;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
})();
