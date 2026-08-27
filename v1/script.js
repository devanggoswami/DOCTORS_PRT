document.addEventListener('DOMContentLoaded', () => {
  const video = document.getElementById('heroVideo');

  if (video) {
    // Ensure autoplay works across all modern browsers
    video.muted = true;
    video.playsInline = true;
    
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn('Autoplay prevented by browser:', error);
        // Fallback: play on first user interaction
        const enableVideoOnInteraction = () => {
          video.play();
          document.removeEventListener('click', enableVideoOnInteraction);
          document.removeEventListener('touchstart', enableVideoOnInteraction);
        };
        document.addEventListener('click', enableVideoOnInteraction, { once: true });
        document.addEventListener('touchstart', enableVideoOnInteraction, { once: true });
      });
    }

    // Ensure continuous seamless loop
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      video.play();
    });

    // Mobile menu toggle
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        mobileToggle.classList.toggle('active');
      });

      // Handle dropdown click on mobile
      const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
      dropdownItems.forEach((item) => {
        const link = item.querySelector('.nav-link');
        link.addEventListener('click', (e) => {
          if (window.innerWidth <= 1080) {
            e.preventDefault();
            item.classList.toggle('active-dropdown');
          }
        });
      });
    }
  }
});
