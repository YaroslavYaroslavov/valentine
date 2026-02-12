// ============================
// ЛОГИКА ВСТРЯХИВАНИЯ И КОМПЛИМЕНТОВ
// ============================

class ValentineShake {
  constructor() {
      this.compliments = [
          "Твоя улыбка освещает всё вокруг ✨",
          "С тобой каждый день особенный 🌟",
          "Ты — самое лучшее, что со мной случалось 💫",
          "Твои глаза как звёзды на небе ⭐",
          "Спасибо, что ты есть в моей жизни 💝",
          "Ты делаешь этот мир прекраснее 🌸",
          "Моё сердце бьётся чаще, когда я думаю о тебе 💓",
          "Ты — моё любимое утро и спокойный вечер 🌙",
          "Рядом с тобой я самый счастливый человек 🦋",
          "Твоя доброта бесконечна 🌺",
          "Каждый момент с тобой — маленькое чудо ✨",
          "Ты вдохновляешь меня становиться лучше 🚀",
          "Твой смех — моя любимая мелодия 🎵",
          "Ты — причина моей улыбки сегодня 😊",
          "С тобой даже обычный день становится праздником 🎉"
      ];
      
      this.currentIndex = 0;
      this.isPermissionGranted = false;
      this.shakeThreshold = 45;
      this.lastShakeTime = 0;
      this.shakeDelay = 800;
      this.lastX = null;
      this.lastY = null;
      this.lastZ = null;
      
      // Элементы DOM
      this.welcomeScreen = document.getElementById('welcome-screen');
      this.mainScreen = document.getElementById('main-screen');
      this.permissionBtn = document.getElementById('request-permission-btn');
      this.heartElement = document.getElementById('heart');
      this.complimentText = document.getElementById('compliment-text');
      this.shakeCounter = document.getElementById('shake-counter');
      this.totalCompliments = document.getElementById('total-compliments');
      this.shakeNotification = document.getElementById('shake-notification');
      
      // Инициализация
      this.init();
  }
  
  init() {
      // Устанавливаем общее количество комплиментов
      if (this.totalCompliments) {
          this.totalCompliments.textContent = this.compliments.length;
      }
      
      // Запрашиваем разрешение при клике
      if (this.permissionBtn) {
          this.permissionBtn.addEventListener('click', () => this.requestPermission());
      }
      
      // Предзагрузка первого комплимента
      this.updateCompliment();
  }
  
  // Запрос разрешения на iOS 13+
  async requestPermission() {
      try {
          if (typeof DeviceMotionEvent?.requestPermission === 'function') {
              const state = await DeviceMotionEvent.requestPermission();
              
              if (state === 'granted') {
                  this.isPermissionGranted = true;
                  this.startValentine();
              } else {
                  alert('💔 Без доступа к датчикам встряхивание не работает. Пожалуйста, разрешите доступ в настройках Safari.');
              }
          } else {
              // Android или старые iOS
              this.isPermissionGranted = true;
              this.startValentine();
          }
      } catch (error) {
          console.error('Ошибка при запросе разрешения:', error);
          alert('Произошла ошибка при запросе доступа к датчикам');
      }
  }
  
  // Запуск валентинки
  startValentine() {
      // Переключаем экраны
      this.welcomeScreen.classList.add('hidden');
      this.mainScreen.classList.remove('hidden');
      
      // Запускаем детектор встряхивания
      this.startShakeDetection();
      
      // Показываем первый комплимент
      this.showNextCompliment();
  }
  
  // Детектор встряхивания
  startShakeDetection() {
      window.addEventListener('devicemotion', (event) => {
          if (!this.isPermissionGranted) return;
          
          const acc = event.accelerationIncludingGravity;
          if (!acc) return;
          
          const now = Date.now();
          
          // Инициализация
          if (this.lastX === null) {
              this.lastX = acc.x;
              this.lastY = acc.y;
              this.lastZ = acc.z;
              return;
          }
          
          // Вычисляем изменения
          const deltaX = Math.abs(acc.x - this.lastX);
          const deltaY = Math.abs(acc.y - this.lastY);
          const deltaZ = Math.abs(acc.z - this.lastZ);
          const totalDelta = deltaX + deltaY + deltaZ;
          
          // Проверяем встряхивание
          if (totalDelta > this.shakeThreshold) {
              if (now - this.lastShakeTime > this.shakeDelay) {
                  this.handleShake();
                  this.lastShakeTime = now;
              }
          }
          
          this.lastX = acc.x;
          this.lastY = acc.y;
          this.lastZ = acc.z;
      });
  }
  
  // Обработка встряхивания
  handleShake() {
      // Анимация сердца
      this.heartElement.classList.add('shake-animation');
      setTimeout(() => {
          this.heartElement.classList.remove('shake-animation');
      }, 500);
      
      // Показываем уведомление
      this.showNotification();
      
      // Следующий комплимент
      this.showNextCompliment();
  }
  
  // Показать следующий комплимент
  showNextCompliment() {
      this.currentIndex = (this.currentIndex + 1) % this.compliments.length;
      this.updateCompliment();
      
      // Обновляем счетчик
      if (this.shakeCounter) {
          this.shakeCounter.textContent = this.currentIndex + 1;
      }
      
      // Добавляем дополнительную анимацию
      this.animateCompliment();
  }
  
  // Обновление текста комплимента
  updateCompliment() {
      if (this.complimentText) {
          this.complimentText.textContent = this.compliments[this.currentIndex];
      }
  }
  
  // Анимация появления комплимента
  animateCompliment() {
      const card = document.querySelector('.compliment-card');
      if (card) {
          card.style.animation = 'none';
          card.offsetHeight; // Форсируем reflow
          card.style.animation = 'fadeIn 0.5s ease';
      }
  }
  
  // Показать уведомление о встряхивании
  showNotification() {
      if (this.shakeNotification) {
          this.shakeNotification.classList.remove('hidden');
          
          clearTimeout(this.notificationTimeout);
          this.notificationTimeout = setTimeout(() => {
              this.shakeNotification.classList.add('hidden');
          }, 1000);
      }
  }
  
  // Добавить новый комплимент (можно расширить)
  addCompliment(text) {
      if (text && typeof text === 'string') {
          this.compliments.push(text);
          this.totalCompliments.textContent = this.compliments.length;
      }
  }
}

// ============================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ============================

// Ждем полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  // Создаем экземпляр приложения
  window.valentine = new ValentineShake();
  
  // Добавляем эффект градиента для iOS
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
      document.body.style.background = 'linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)';
  }
});

// Обработка ошибок для iOS
window.addEventListener('devicemotion', (event) => {
  // Пустой обработчик для активации датчиков на некоторых версиях iOS
}, false);