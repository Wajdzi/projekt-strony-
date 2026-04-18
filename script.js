document.addEventListener('DOMContentLoaded', () => {
    // Prevent auto-scroll/restore on refresh
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Carousel logic
    const track = document.querySelector('.carousel__track');
    const slides = Array.from(track.children);
    const nextButton = document.querySelector('.carousel__button--right');
    const prevButton = document.querySelector('.carousel__button--left');
    const dotsNav = document.querySelector('.carousel__nav');
    const dots = Array.from(dotsNav.children);

    const slideWidth = slides[0].getBoundingClientRect().width;

    // Remove manual positioning loop - use flexbox natural layout
    // const setSlidePosition = (slide, index) => {
    //    slide.style.left = slideWidth * index + 'px';
    // };
    // slides.forEach(setSlidePosition);

    const moveToSlide = (track, currentSlide, targetSlide) => {
        track.style.transform = 'translateX(-' + targetSlide.offsetLeft + 'px)';
        currentSlide.classList.remove('current-slide');
        targetSlide.classList.add('current-slide');
    };

    const updateDots = (currentDot, targetDot) => {
        currentDot.classList.remove('current-slide');
        targetDot.classList.add('current-slide');
    };

    const moveRight = () => {
        const currentSlide = track.querySelector('.current-slide');
        const nextSlide = currentSlide.nextElementSibling || slides[0];
        const currentDot = dotsNav.querySelector('.current-slide');
        const nextDot = currentDot.nextElementSibling || dots[0];

        moveToSlide(track, currentSlide, nextSlide);
        updateDots(currentDot, nextDot);
    };

    const moveLeft = () => {
        const currentSlide = track.querySelector('.current-slide');
        const prevSlide = currentSlide.previousElementSibling || slides[slides.length - 1];
        const currentDot = dotsNav.querySelector('.current-slide');
        const prevDot = currentDot.previousElementSibling || dots[dots.length - 1];

        moveToSlide(track, currentSlide, prevSlide);
        updateDots(currentDot, prevDot);
    };

    // Click left
    prevButton.addEventListener('click', e => {
        moveLeft();
        resetTimer();
    });

    // Click right
    nextButton.addEventListener('click', e => {
        moveRight();
        resetTimer();
    });

    // Click indicators
    dotsNav.addEventListener('click', e => {
        const targetDot = e.target.closest('button');

        if (!targetDot) return;

        const currentSlide = track.querySelector('.current-slide');
        const currentDot = dotsNav.querySelector('.current-slide');
        const targetIndex = dots.findIndex(dot => dot === targetDot);
        const targetSlide = slides[targetIndex];

        moveToSlide(track, currentSlide, targetSlide);
        updateDots(currentDot, targetDot);
        resetTimer();
    });

    // Auto-scroll logic
    let scrollTimer = setInterval(moveRight, 5000);

    const resetTimer = () => {
        clearInterval(scrollTimer);
        scrollTimer = setInterval(moveRight, 5000);
    };

    // Form logic
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {

        // input error reset logic
        const inputs = signupForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', function () {
                this.classList.remove('error');

                // Remove error message if next sibling
                if (this.nextElementSibling && this.nextElementSibling.classList.contains('error-message')) {
                    this.nextElementSibling.remove();
                }

                // specific for checkbox/radio wrappers
                if (this.type === 'checkbox' || this.type === 'radio') {
                    const wrapper = this.closest('.form__checkbox-label') || this.closest('.form__radio-group');
                    if (wrapper) {
                        wrapper.classList.remove('error');
                        if (wrapper.nextElementSibling && wrapper.nextElementSibling.classList.contains('error-message')) {
                            wrapper.nextElementSibling.remove();
                        }
                    }
                }
            });
        });

        // Phone formatter
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, ''); // Remove non-digits

                // If user deletes everything, let it be empty (required check will catch it)
                if (value.length === 0) {
                    e.target.value = '';
                    return;
                }

                // If starts with 48, strip it to avoid duplication if we add +48
                if (value.startsWith('48')) value = value.substring(2);

                // Limit to 9 digits (standard PL mobile/landline without country code)
                value = value.substring(0, 9);

                let formatted = '+48';
                if (value.length > 0) formatted += ' ' + value.substring(0, 3);
                if (value.length > 3) formatted += ' ' + value.substring(3, 6);
                if (value.length > 6) formatted += ' ' + value.substring(6, 9);

                e.target.value = formatted;
            });
        }

        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Clear previous errors
            const errorMessages = signupForm.querySelectorAll('.error-message');
            errorMessages.forEach(msg => msg.remove());
            const errorInputs = signupForm.querySelectorAll('.error');
            errorInputs.forEach(input => input.classList.remove('error'));
            const fillMarkers = signupForm.querySelectorAll('.required-fill');
            fillMarkers.forEach(marker => marker.remove());

            let isValid = true;
            const requiredFields = signupForm.querySelectorAll('[required]');

            requiredFields.forEach(field => {
                if (field.type === 'radio') return; // Skip individual radio check, handle group below
                if (!field.value.trim() || (field.type === 'checkbox' && !field.checked)) {
                    isValid = false;
                    field.classList.add('error');

                    const errorMessage = document.createElement('span');
                    errorMessage.className = 'error-message';
                    errorMessage.textContent = 'Proszę uzupełnić to pole';

                    if (field.type === 'checkbox') {
                        const labelWrapper = field.closest('.form__checkbox-label');
                        if (labelWrapper) labelWrapper.classList.add('error');
                        labelWrapper.after(errorMessage);
                    } else {
                        field.after(errorMessage);
                    }

                    // Append "wypełnij" to label
                    const label = signupForm.querySelector(`label[for="${field.id}"]`);
                    if (label) {
                        const fillMarker = document.createElement('span');
                        fillMarker.className = 'required-fill';
                        fillMarker.textContent = 'wypełnij';
                        label.appendChild(fillMarker);
                    }
                }
            });

            // Specific check for radio group
            const radioGroup = signupForm.querySelector('.form__radio-group');
            if (radioGroup) {
                const radios = signupForm.querySelectorAll('input[name="previous"]');
                const isRadioChecked = Array.from(radios).some(radio => radio.checked);

                // Check if the group is actually required
                if (!isRadioChecked) {
                    isValid = false;
                    radioGroup.classList.add('error'); // Add error to wrapper

                    // Check if message already exists
                    if (!radioGroup.nextElementSibling || !radioGroup.nextElementSibling.classList.contains('error-message')) {
                        const errorMessage = document.createElement('span');
                        errorMessage.className = 'error-message';
                        errorMessage.textContent = 'Proszę uzupełnić to pole';
                        radioGroup.after(errorMessage);
                    }
                }
            }

            if (!isValid) {
                // Create or update summary box
                let summaryBox = signupForm.querySelector('.error-summary');
                if (!summaryBox) {
                    summaryBox = document.createElement('div');
                    summaryBox.className = 'error-summary';
                    signupForm.prepend(summaryBox);
                }

                // Get names/labels of missing fields
                const missingFields = [];
                const errorInputs = signupForm.querySelectorAll('.error');

                errorInputs.forEach(input => {
                    const label = signupForm.querySelector(`label[for="${input.id}"]`);
                    if (label) {
                        // Extract text content without the "wypełnij" part or other spans
                        const cleanLabel = label.childNodes[0].textContent.replace('(wymagane)', '').trim();
                        missingFields.push(cleanLabel);
                    }
                });

                if (missingFields.length > 0) {
                    summaryBox.innerHTML = `
                        <strong>Proszę uzupełnić następujące pola:</strong>
                        <ul>
                            ${missingFields.map(field => `<li>${field}</li>`).join('')}
                        </ul>
                    `;
                }

                // Scroll to summary box
                summaryBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            } else {
                // Remove summary box if it exists (though normally we submit)
                const summaryBox = signupForm.querySelector('.error-summary');
                if (summaryBox) summaryBox.remove();
            }

            const formData = new FormData(signupForm);
            console.log('Form submitted:', Object.fromEntries(formData));

            alert('Dziękujemy za zgłoszenie! Bilet w formacie PDF został wysłany na Twój adres e-mail.');
            signupForm.reset();
        });
    }
});
