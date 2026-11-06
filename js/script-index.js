/* ================================
   JAVASCRIPT ESPECÍFICO DE INDEX.HTML
   ================================ */

document.addEventListener('DOMContentLoaded', function () {
    // ================================
    // INICIALIZAR SWIPER DE CLIENTES
    // ================================
    const swiperElement = document.querySelector('.client-swiper');
    if (swiperElement && typeof Swiper !== 'undefined') {
        new Swiper('.client-swiper', {
            loop: true,
            slidesPerView: 2,
            spaceBetween: 20,
            autoplay: {
                delay: 2500,
                disableOnInteraction: false,
            },
            breakpoints: {
                768: {
                    slidesPerView: 4,
                    spaceBetween: 40,
                },
                1024: {
                    slidesPerView: 5,
                    spaceBetween: 50,
                },
            },
        });
    }

});
