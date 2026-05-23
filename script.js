/**
 * Masama Training Institute - Core Interaction Controller
 * Handles Navigation, Mobile Toggles, Viewport Statistics Counter, Form Validation,
 * Course Pre-selection, and Premium Toast Notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. DYNAMIC NAVIGATION & SCROLL TRACKING
    // ==========================================================================
    const header = document.getElementById('header');
    const scrollProgress = document.getElementById('scrollProgress');
    const navMenu = document.getElementById('navMenu');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    
    // Sticky Header & Scroll Progress
    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        // Update Scroll Progress Bar
        if (docHeight > 0) {
            const scrolled = (scrollTop / docHeight) * 100;
            scrollProgress.style.width = `${scrolled}%`;
        }
        
        // Sticky Header Shadow & Sizing
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active Nav Link Tracker
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call
    
    // Mobile Hamburg Toggle & Menu Drawer
    const toggleMobileMenu = () => {
        hamburgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent body scrolling when mobile menu is active
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };
    
    hamburgerBtn.addEventListener('click', toggleMobileMenu);
    
    // Close mobile menu on clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close mobile menu on window resize if larger than tablet
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            hamburgerBtn.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Smooth scroll for scroll-indicator and logo
    document.getElementById('scrollIndicator').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
    });

    // ==========================================================================
    // 2. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve after animating once
                observer.unobserve(entry.target);
            }
        });
    };
    
    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null, // viewport
        threshold: 0.15, // Trigger when 15% is visible
        rootMargin: '0px 0px -50px 0px' // Margins around viewport
    });
    
    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // ==========================================================================
    // 3. STATISTICAL COUNTER ANIMATION
    // ==========================================================================
    const statNumbers = document.querySelectorAll('.hero-stat-number');
    
    const animateCounter = (element) => {
        const target = parseInt(element.getAttribute('data-target'), 10);
        const duration = 2000; // Animation duration in ms
        const stepTime = Math.max(Math.floor(duration / target), 15);
        let current = 0;
        
        const timer = setInterval(() => {
            current += Math.ceil(target / (duration / stepTime));
            if (current >= target) {
                element.textContent = `${target}+`;
                clearInterval(timer);
            } else {
                element.textContent = `${current}+`;
            }
        }, stepTime);
    };
    
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(num => {
        statsObserver.observe(num);
    });

    // ==========================================================================
    // 4. COURSE SELECTION INTEGRATION (TRIGGER FROM CARDS)
    // ==========================================================================
    const courseTriggers = document.querySelectorAll('.register-course-trigger');
    const regCourseSelect = document.getElementById('regCourse');
    
    courseTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            const selectedCourseName = this.getAttribute('data-course');
            
            // Highlight course selection field
            if (regCourseSelect) {
                regCourseSelect.value = selectedCourseName;
                regCourseSelect.classList.add('active');
            }
            
            // Scroll smoothly to registration section
            const registrationSection = document.getElementById('register');
            if (registrationSection) {
                registrationSection.scrollIntoView({ behavior: 'smooth' });
                
                // Set temporary highlight animation to input select
                setTimeout(() => {
                    regCourseSelect.focus();
                    regCourseSelect.style.outline = '2px solid var(--color-secondary)';
                    regCourseSelect.style.boxShadow = '0 0 0 4px rgba(37, 99, 219, 0.2)';
                }, 800);
                
                setTimeout(() => {
                    regCourseSelect.style.outline = '';
                    regCourseSelect.style.boxShadow = '';
                }, 2200);
            }
        });
    });

    // ==========================================================================
    // 5. REGISTRATION FORM VALIDATION & SUCCESS HANDLER
    // ==========================================================================
    const form = document.getElementById('registrationForm');
    const nameInput = document.getElementById('regName');
    const phoneInput = document.getElementById('regPhone');
    const emailInput = document.getElementById('regEmail');
    const courseInput = document.getElementById('regCourse');
    const locationInput = document.getElementById('regLocation');
    const msgInput = document.getElementById('regMessage');
    
    // Realtime error display toggles
    const showError = (input, msgElementId) => {
        input.classList.add('error');
        const errSpan = document.getElementById(msgElementId);
        if (errSpan) errSpan.style.display = 'block';
    };
    
    const hideError = (input, msgElementId) => {
        input.classList.remove('error');
        const errSpan = document.getElementById(msgElementId);
        if (errSpan) errSpan.style.display = 'none';
    };
    
    // Live Input Event Listeners to remove errors on typing
    nameInput.addEventListener('input', () => {
        if (nameInput.value.trim().length >= 3) hideError(nameInput, 'regNameError');
    });
    
    phoneInput.addEventListener('input', () => {
        // Simple regex matching basic Somali/International styles:
        // Fits +252..., 090..., 90..., 77..., etc.
        const phoneRegex = /^(\+?252|0)?\s?[6-9]\d\s?\d{6,7}$/;
        if (phoneRegex.test(phoneInput.value.replace(/\s+/g, ''))) {
            hideError(phoneInput, 'regPhoneError');
        }
    });
    
    emailInput.addEventListener('input', () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(emailInput.value.trim())) hideError(emailInput, 'regEmailError');
    });
    
    courseInput.addEventListener('change', () => {
        if (courseInput.value !== '') hideError(courseInput, 'regCourseError');
    });
    
    locationInput.addEventListener('change', () => {
        if (locationInput.value !== '') hideError(locationInput, 'regLocationError');
    });
    
    // Form Submission Handling
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // 1. Name Validation
        if (nameInput.value.trim().length < 3) {
            showError(nameInput, 'regNameError');
            isValid = false;
        } else {
            hideError(nameInput, 'regNameError');
        }
        
        // 2. Phone Validation
        const phoneVal = phoneInput.value.replace(/\s+/g, '');
        const phoneRegex = /^(\+?252|0)?\s?[6-9]\d\s?\d{6,7}$/;
        if (!phoneRegex.test(phoneVal)) {
            showError(phoneInput, 'regPhoneError');
            isValid = false;
        } else {
            hideError(phoneInput, 'regPhoneError');
        }
        
        // 3. Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            showError(emailInput, 'regEmailError');
            isValid = false;
        } else {
            hideError(emailInput, 'regEmailError');
        }
        
        // 4. Course Select Validation
        if (courseInput.value === '') {
            showError(courseInput, 'regCourseError');
            isValid = false;
        } else {
            hideError(courseInput, 'regCourseError');
        }
        
        // 5. Location Select Validation
        if (locationInput.value === '') {
            showError(locationInput, 'regLocationError');
            isValid = false;
        } else {
            hideError(locationInput, 'regLocationError');
        }
        
        // If form checks pass
        if (isValid) {
            const studentName = nameInput.value.trim();
            const studentCourse = courseInput.value;
            const studentLocation = locationInput.value;
            const studentPhone = phoneInput.value.trim();
            
            // Show Success Notification Toast
            showToast(
                'Registration Submitted!', 
                `Thank you ${studentName}. You are registered for ${studentCourse} at our ${studentLocation} Campus.`, 
                'success'
            );
            
            // Build Custom Dynamic WhatsApp message for optional direct confirmation!
            // It allows the student to immediately ping administration with pre-filled registration data.
            setTimeout(() => {
                const waBaseUrl = 'https://wa.me/252907000000';
                const waText = encodeURIComponent(
                    `*NEW REGISTRATION CONFIRMATION*\n\n` +
                    `*Name:* ${studentName}\n` +
                    `*Phone:* ${studentPhone}\n` +
                    `*Email:* ${emailInput.value.trim()}\n` +
                    `*Course:* ${studentCourse}\n` +
                    `*Location:* ${studentLocation} Campus\n` +
                    `*Message:* ${msgInput.value.trim() || 'None'}\n\n` +
                    `Please verify my seat. Thank you!`
                );
                const waCompleteUrl = `${waBaseUrl}?text=${waText}`;
                
                // Append Toast with WhatsApp confirmation link for high-end conversion
                showToast(
                    'Speed up Admission!',
                    `<a href="${waCompleteUrl}" target="_blank" style="color: var(--color-accent); font-weight: 700; text-decoration: underline;">Click here to confirm instantly via WhatsApp <i class="fa-solid fa-square-share-nodes"></i></a>`,
                    'info'
                );
            }, 1500);
            
            // Reset the form
            form.reset();
        }
    });

    // ==========================================================================
    // 6. PREMIUM TOAST NOTIFICATION ALERTS SYSTEM
    // ==========================================================================
    const toastContainer = document.getElementById('toastContainer');
    
    const showToast = (title, message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        // Icon matching toast type
        let iconClass = 'fa-solid fa-circle-check';
        if (type === 'info') {
            iconClass = 'fa-solid fa-circle-info';
            toast.style.borderLeftColor = 'var(--color-secondary)';
        } else if (type === 'error') {
            iconClass = 'fa-solid fa-circle-exclamation';
            toast.style.borderLeftColor = '#EF4444';
        }
        
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="toast-content">
                <h5>${title}</h5>
                <p>${message}</p>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        // Trigger show slide in
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        // Auto remove toast after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 7000); // Keep open for 7 seconds to let them click link if info type
    };

    // ==========================================================================
    // 7. UTILS & DYNAMIC DATA METRICS
    // ==========================================================================
    // Auto Update Copyright Year
    const copyrightYearEl = document.getElementById('copyrightYear');
    if (copyrightYearEl) {
        copyrightYearEl.textContent = new Date().getFullYear();
    }
});
