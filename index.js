/* ==========================================================================
   OneLife Nienburg JavaScript Logic
   Created by Scholz & Friese Webdesign-Agentur (UI/UX Pro Max)
   ========================================================================== */

// Expose global open/close modal functions immediately so inline onclick handlers never fail
window.openLeadModal = function(e) {
    if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
        e.stopPropagation();
    }
    const modal = document.getElementById('lead-funnel-modal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        
        // Close mobile overlay if active
        const mobileOverlay = document.getElementById('mobile-nav-overlay');
        const menuToggle = document.getElementById('mobile-menu-toggle');
        if (mobileOverlay && mobileOverlay.classList.contains('active')) {
            mobileOverlay.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
            document.body.classList.remove('overflow-hidden');
        }
        
        // Trigger modal Turnstile render if on step 3
        if (window.renderModalTurnstileIfStep3) {
            window.renderModalTurnstileIfStep3();
        }
    }
};

window.closeLeadModal = function(e) {
    if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
        e.stopPropagation();
    }
    const modal = document.getElementById('lead-funnel-modal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }
};

window.openFunnelModal = window.openLeadModal;
window.closeFunnelModal = window.closeLeadModal;

// ==========================================================================
// Global Legal Modal Functions (Impressum, Datenschutz, Barrierefreiheit)
// ==========================================================================
window.switchLegalTab = function(tabName) {
    const validTabs = ['impressum', 'datenschutz', 'barrierefreiheit'];
    const activeTab = validTabs.includes(tabName) ? tabName : 'impressum';

    validTabs.forEach(name => {
        const btn = document.getElementById(`tab-btn-${name}`);
        const panel = document.getElementById(`legal-panel-${name}`);
        if (btn) {
            if (name === activeTab) {
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
            }
        }
        if (panel) {
            if (name === activeTab) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        }
    });

    const modalBody = document.getElementById('legal-modal-body');
    if (modalBody) {
        modalBody.scrollTop = 0;
    }
};

window.openLegalModal = function(tabName, e) {
    if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
        e.stopPropagation();
    }
    const modal = document.getElementById('legal-modal-backdrop');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        
        // Close mobile nav overlay if open
        const mobileOverlay = document.getElementById('mobile-nav-overlay');
        const menuToggle = document.getElementById('mobile-menu-toggle');
        if (mobileOverlay && mobileOverlay.classList.contains('active')) {
            mobileOverlay.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
            document.body.classList.remove('overflow-hidden');
        }

        window.switchLegalTab(tabName || 'impressum');
    }
};

window.closeLegalModal = function(e) {
    if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
        e.stopPropagation();
    }
    const modal = document.getElementById('legal-modal-backdrop');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        
        // Only remove modal-open if lead modal is not active
        const leadModal = document.getElementById('lead-funnel-modal');
        if (!leadModal || !leadModal.classList.contains('active')) {
            document.body.classList.remove('modal-open');
        }
    }
};

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        window.closeLeadModal();
        window.closeLegalModal();
        if (typeof window.closeUspFlipModal === 'function') {
            window.closeUspFlipModal();
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. Header Scroll & Active Nav Indicator
    // ==========================================================================
    const header = document.getElementById('main-header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        // Toggle header backdrop-blur on scroll
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active nav state based on scroll position
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === currentSection) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================================================
    // 2. Mobile Menu Navigation Overlay
    // ==========================================================================
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileOverlay = document.getElementById('mobile-nav-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    
    function toggleMobileMenu() {
        menuToggle.classList.toggle('active');
        mobileOverlay.classList.toggle('active');
        document.body.classList.toggle('overflow-hidden'); // Disable scroll when overlay is active
    }
    
    if (menuToggle && mobileOverlay) {
        menuToggle.addEventListener('click', toggleMobileMenu);
        
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMobileMenu();
            });
        });
    }

    // ==========================================================================
    // 3. Editorial Problems Section (Clean Interaction)
    // ==========================================================================
    // Smooth scrolling already handled by global anchor listener

    // ==========================================================================
    // 4. Testimonial Sliderrondell (3D video carousel)
    // ==========================================================================
    const slides = Array.from(document.querySelectorAll('.slide-card'));
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const dotsContainer = document.getElementById('slider-dots');
    const dots = Array.from(document.querySelectorAll('.dot'));
    
    let currentIndex = 0;
    let activeVideo = null;
    
    function updateSlider() {
        const totalSlides = slides.length;
        
        // Pause active video when switching slides
        if (activeVideo) {
            activeVideo.pause();
            activeVideo.currentTime = 0;
            const playingCard = activeVideo.closest('.slide-card');
            if (playingCard) {
                playingCard.classList.remove('playing');
            }
            activeVideo = null;
        }
        
        slides.forEach((slide, index) => {
            // Clean up old classes
            slide.classList.remove('active', 'prev', 'next', 'prev-prev', 'next-next');
            slide.style.display = ''; // reset displays
            
            // Calculate relative index in a circular list
            let relativeIndex = (index - currentIndex + totalSlides) % totalSlides;
            
            if (relativeIndex === 0) {
                slide.classList.add('active');
            } else if (relativeIndex === 1) {
                slide.classList.add('next');
            } else if (relativeIndex === totalSlides - 1) {
                slide.classList.add('prev');
            } else if (relativeIndex === 2) {
                slide.classList.add('next-next');
            } else if (relativeIndex === totalSlides - 2) {
                slide.classList.add('prev-prev');
            } else {
                slide.style.display = 'none'; // hide slides far away
            }
        });
        
        // Update Dots
        dots.forEach((dot, index) => {
            dot.classList.remove('active');
            if (index === currentIndex) {
                dot.classList.add('active');
            }
        });
    }
    
    function slideNext() {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlider();
    }
    
    function slidePrev() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlider();
    }
    
    if (nextBtn && prevBtn) {
        nextBtn.addEventListener('click', slideNext);
        prevBtn.addEventListener('click', slidePrev);
    }
    
    if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
            const dot = e.target.closest('.dot');
            if (dot) {
                currentIndex = parseInt(dot.getAttribute('data-index'), 10);
                updateSlider();
            }
        });
    }
    
    // Video Custom Player Logic
    slides.forEach(slide => {
        const video = slide.querySelector('.testimonial-video');
        const playOverlay = slide.querySelector('.video-play-overlay');
        
        if (playOverlay && video) {
            playOverlay.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Only allow playing video on the active card
                if (!slide.classList.contains('active')) {
                    // If clicked a side slide, navigate to it instead
                    currentIndex = parseInt(slide.getAttribute('data-slide-index'), 10);
                    updateSlider();
                    return;
                }
                
                if (video.paused) {
                    // Play active video
                    video.play();
                    slide.classList.add('playing');
                    activeVideo = video;
                } else {
                    // Pause active video
                    video.pause();
                    slide.classList.remove('playing');
                    activeVideo = null;
                }
            });
            
            // Add click listener to the video container itself to pause on click
            video.addEventListener('click', () => {
                if (slide.classList.contains('playing')) {
                    video.pause();
                    slide.classList.remove('playing');
                    activeVideo = null;
                }
            });
        }
    });
    
    // Swipe gestures on mobile devices
    let touchStartX = 0;
    let touchEndX = 0;
    const sliderTrackContainer = document.querySelector('.slider-track-container');
    
    if (sliderTrackContainer) {
        sliderTrackContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        sliderTrackContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }
    
    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchStartX - touchEndX > swipeThreshold) {
            slideNext(); // Swiped left, go next
        } else if (touchEndX - touchStartX > swipeThreshold) {
            slidePrev(); // Swiped right, go prev
        }
    }
    
    // Initial Slider Layout Setup
    updateSlider();

    // ==========================================================================
    // 5. Interactive Funnel Form & Lead Funnel Modal Window (Scholz & Friese)
    // ==========================================================================
    const TURNSTILE_SITEKEY = window.TURNSTILE_SITEKEY || '0x4AAAAAAFUDZqh1b9LI6Wja';

    const GOAL_LABELS = {
        'ruecken': 'Rückenschmerzen lindern',
        'gewicht': 'Abnehmen & Körper straffen',
        'muskeln': 'Muskeln aufbauen',
        'energie': 'Mehr Energie im Alltag'
    };

    const CORPORATE_LABELS = {
        'hansefit': 'Hansefit Firmenfitness',
        'egym': 'EGYM Wellpass Firmenfitness',
        'epassi': 'EPassi Firmenfitness',
        'epassy': 'EPassi Firmenfitness',
        'nein': 'Nein, Privatzahler / Selbstzahler'
    };

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function initFunnelInstance(cfg) {
        const container = document.getElementById(cfg.containerId);
        if (!container) return;

        const form = document.getElementById(cfg.formId);
        const steps = Array.from(container.querySelectorAll('.funnel-step'));
        const progressFill = document.getElementById(cfg.progressFillId);
        const successView = document.getElementById(cfg.successViewId);
        const formErrorMsg = document.getElementById(cfg.errorMsgId);
        const submitBtn = document.getElementById(cfg.submitBtnId);

        let currentStep = 1;
        let turnstileWidgetId = null;
        let turnstileToken = '';

        function renderTurnstile() {
            const turnstileBox = document.getElementById(cfg.turnstileContainerId);
            if (!turnstileBox || !window.turnstile) return;
            if (turnstileWidgetId !== null) return;

            try {
                turnstileBox.innerHTML = '';
                turnstileWidgetId = window.turnstile.render(turnstileBox, {
                    sitekey: TURNSTILE_SITEKEY,
                    theme: 'dark',
                    callback: function(token) {
                        turnstileToken = token;
                        if (formErrorMsg) formErrorMsg.style.display = 'none';
                    },
                    'expired-callback': function() {
                        turnstileToken = '';
                    },
                    'error-callback': function() {
                        console.warn('Turnstile challenge error in ' + cfg.containerId);
                    }
                });
            } catch (err) {
                console.warn('Turnstile render exception:', err);
            }
        }

        if (cfg.isModal) {
            window.renderModalTurnstileIfStep3 = function() {
                if (currentStep === 3) {
                    renderTurnstile();
                }
            };
        }

        function updateSteps() {
            steps.forEach(step => {
                const sNum = parseInt(step.getAttribute('data-step'), 10);
                if (sNum === currentStep) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });

            if (progressFill && steps.length > 0) {
                const percentage = (currentStep / steps.length) * 100;
                progressFill.style.width = `${percentage}%`;
            }

            if (currentStep === 3) {
                if (window.turnstile) {
                    renderTurnstile();
                } else {
                    let attempts = 0;
                    const interval = setInterval(() => {
                        attempts++;
                        if (window.turnstile) {
                            renderTurnstile();
                            clearInterval(interval);
                        } else if (attempts > 30) {
                            clearInterval(interval);
                        }
                    }, 100);
                }
            }
        }

        function validateStep(stepNum) {
            const stepEl = container.querySelector(`.funnel-step[data-step="${stepNum}"]`);
            if (!stepEl) return true;
            if (formErrorMsg) formErrorMsg.style.display = 'none';

            const radios = stepEl.querySelectorAll('input[type="radio"]');
            if (radios.length > 0) {
                let checked = false;
                radios.forEach(r => { if (r.checked) checked = true; });
                if (!checked) {
                    alert('Bitte wähle eine Option aus, um fortzufahren.');
                    return false;
                }
                return true;
            }

            const requiredInputs = stepEl.querySelectorAll('input[required]');
            let valid = true;
            requiredInputs.forEach(input => {
                if (input.type === 'checkbox') {
                    if (!input.checked) {
                        valid = false;
                        const group = input.closest('.form-checkbox-group');
                        if (group) group.style.outline = '1px solid var(--color-danger)';
                    } else {
                        const group = input.closest('.form-checkbox-group');
                        if (group) group.style.outline = 'none';
                    }
                } else {
                    if (!input.value.trim()) {
                        valid = false;
                        input.style.borderColor = 'var(--color-danger)';
                    } else {
                        input.style.borderColor = '';
                    }
                }
            });

            if (!valid) {
                if (formErrorMsg) {
                    formErrorMsg.textContent = 'Bitte fülle alle Pflichtfelder aus und bestätige die Datenschutzerklärung.';
                    formErrorMsg.style.display = 'block';
                }
                return false;
            }
            return true;
        }

        const nextBtns = container.querySelectorAll('.btn-next');
        nextBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (validateStep(currentStep)) {
                    currentStep++;
                    updateSteps();
                }
            });
        });

        const prevBtns = container.querySelectorAll('.btn-prev');
        prevBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                currentStep--;
                updateSteps();
            });
        });

        const radioInputs = container.querySelectorAll('input[type="radio"]');
        radioInputs.forEach(radio => {
            radio.addEventListener('change', () => {
                if (currentStep < 3) {
                    setTimeout(() => {
                        currentStep++;
                        updateSteps();
                    }, 220);
                }
            });
        });

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!validateStep(currentStep)) return;

                const originalBtnContent = submitBtn ? submitBtn.innerHTML : '';
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.style.opacity = '0.75';
                    submitBtn.innerHTML = `
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 0.8s linear infinite; margin-right: 8px; vertical-align: middle;">
                            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
                            <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"/>
                        </svg>
                        <span>Wird gesichert übertragen...</span>
                    `;
                }
                if (formErrorMsg) formErrorMsg.style.display = 'none';

                const goalInput = form.querySelector(`input[name="${cfg.radioGoalName}"]:checked`);
                const corpInput = form.querySelector(`input[name="${cfg.radioCorpName}"]:checked`);
                const nameInput = document.getElementById(cfg.nameInputId);
                const emailInput = document.getElementById(cfg.emailInputId);
                const phoneInput = document.getElementById(cfg.phoneInputId);

                const goalVal = goalInput ? goalInput.value : '';
                const corpVal = corpInput ? corpInput.value : '';
                const nameVal = nameInput ? nameInput.value.trim() : '';
                const emailVal = emailInput ? emailInput.value.trim() : '';
                const phoneVal = phoneInput ? phoneInput.value.trim() : '';

                const formattedGoal = GOAL_LABELS[goalVal] || goalVal || 'Nicht angegeben';
                const formattedCorp = CORPORATE_LABELS[corpVal] || corpVal || 'Nicht angegeben';
                const requestDate = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'full', timeStyle: 'short' });

                const emailSubject = `⚡ Neue Anfrage Probetraining (${cfg.isModal ? 'Modal-Fenster' : 'Website-Formular'}): ${nameVal} (${formattedGoal})`;
                const emailHtml = `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>Neue Probetraining-Anfrage</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0e14; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0b0e14; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #121824; border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.08); overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);">
          
          <!-- Top Accent Bar -->
          <tr>
            <td style="background: linear-gradient(90deg, #00C853, #10B981, #FACC15); height: 5px;"></td>
          </tr>
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px 32px 24px 32px; text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.06);">
              <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #00C853; margin-bottom: 8px;">
                OneLife Nienburg • Lead Management (${cfg.isModal ? 'Sleek Modal Window' : 'Website Formular'})
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #ffffff; line-height: 1.3;">
                Neue Anfrage für ein Probetraining
              </h1>
              <p style="margin: 8px 0 0 0; font-size: 14px; color: #94A3B8;">
                Eingegangen am ${requestDate} Uhr
              </p>
            </td>
          </tr>
          
          <!-- Lead Summary Card -->
          <tr>
            <td style="padding: 28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                
                <!-- Contact Details Header -->
                <tr>
                  <td colspan="2" style="padding-bottom: 14px;">
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #FACC15;">
                      👤 Kontaktdaten des Interessenten
                    </div>
                  </td>
                </tr>

                <!-- Name -->
                <tr>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 14px; color: #94A3B8; width: 140px;">
                    Name:
                  </td>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 16px; font-weight: 700; color: #ffffff;">
                    ${escapeHtml(nameVal)}
                  </td>
                </tr>

                <!-- Phone -->
                <tr>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 14px; color: #94A3B8;">
                    Telefonnummer:
                  </td>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 16px; font-weight: 700; color: #00C853;">
                    <a href="tel:${escapeHtml(phoneVal.replace(/\s+/g, ''))}" style="color: #00C853; text-decoration: none;">
                      📞 ${escapeHtml(phoneVal)}
                    </a>
                  </td>
                </tr>

                <!-- Email -->
                <tr>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 14px; color: #94A3B8;">
                    E-Mail:
                  </td>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 15px; color: #60A5FA;">
                    <a href="mailto:${escapeHtml(emailVal)}" style="color: #60A5FA; text-decoration: underline;">
                      ${escapeHtml(emailVal)}
                    </a>
                  </td>
                </tr>

                <!-- Sportliches Ziel -->
                <tr>
                  <td style="padding: 14px 0 10px; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 14px; color: #94A3B8;">
                    Trainingsziel:
                  </td>
                  <td style="padding: 14px 0 10px; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 15px; font-weight: 600; color: #FACC15;">
                    🎯 ${escapeHtml(formattedGoal)}
                  </td>
                </tr>

                <!-- Firmenfitness Partner -->
                <tr>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 14px; color: #94A3B8;">
                    Firmenfitness:
                  </td>
                  <td style="padding: 10px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 15px; font-weight: 600; color: #38BDF8;">
                    🏢 ${escapeHtml(formattedCorp)}
                  </td>
                </tr>

              </table>
              
              <!-- Action Call-to-Action Buttons -->
              <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
                <a href="tel:${escapeHtml(phoneVal.replace(/\s+/g, ''))}" style="display: inline-block; background-color: #00C853; color: #080a0f; text-decoration: none; font-weight: 800; font-size: 15px; padding: 12px 24px; border-radius: 8px; margin: 4px; box-shadow: 0 4px 14px rgba(0, 200, 83, 0.35);">
                  📞 Jetzt anrufen (${escapeHtml(phoneVal)})
                </a>
                <a href="mailto:${escapeHtml(emailVal)}?subject=Dein%20kostenloses%20Probetraining%20bei%20OneLife%20Nienburg" style="display: inline-block; background-color: rgba(255, 255, 255, 0.08); color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 20px; border-radius: 8px; margin: 4px; border: 1px solid rgba(255, 255, 255, 0.15);">
                  ✉️ E-Mail antworten
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #0a0d14; padding: 20px 32px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.06); font-size: 12px; color: #64748B;">
              OneLife Nienburg • Hannoversche Str. 60, 31582 Nienburg/Weser<br>
              Lead-System engineered by Scholz &amp; Friese Webdesign
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

                const payload = {
                    from: "OneLife Nienburg <noreply@scholz-friese-webdesign.de>",
                    to: ["friese.scholz@gmail.com"],
                    reply_to: emailVal,
                    subject: emailSubject,
                    html: emailHtml
                };

                try {
                    const response = await fetch('https://resend-mailer.friese-scholz.workers.dev', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    const data = await response.json().catch(() => ({}));

                    if (response.ok || (data && data.id)) {
                        form.style.display = 'none';
                        if (progressFill) progressFill.style.width = '100%';
                        const pctEl = container.querySelector('.progress-pct-badge');
                        if (pctEl) pctEl.textContent = '100%';
                        const stepBadge = container.querySelector('.step-badge');
                        if (stepBadge) stepBadge.textContent = 'Abgeschlossen';
                        if (successView) successView.classList.add('active');

                        if (window.turnstile && turnstileWidgetId !== null) {
                            try { window.turnstile.reset(turnstileWidgetId); } catch (e) {}
                        }

                        if (!cfg.isModal) {
                            const leadSection = document.getElementById('lead-form');
                            if (leadSection) {
                                window.scrollTo({
                                    top: leadSection.offsetTop - 80,
                                    behavior: 'smooth'
                                });
                            }
                        }
                    } else {
                        throw new Error(data.message || data.error || 'Fehler beim Senden');
                    }
                } catch (err) {
                    console.error('Mail dispatch error:', err);
                    if (formErrorMsg) {
                        formErrorMsg.textContent = 'Es gab ein Problem beim Absenden deiner Anfrage. Bitte überprüfe deine Angaben oder kontaktiere uns direkt telefonisch.';
                        formErrorMsg.style.display = 'block';
                    }
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.style.opacity = '1';
                        submitBtn.innerHTML = originalBtnContent;
                    }
                }
            });
        }

        updateSteps();
    }

    // 1. Initialize In-Page Funnel Form (on the main page)
    initFunnelInstance({
        containerId: 'inpage-funnel-container',
        formId: 'probetraining-funnel-form',
        progressFillId: 'progress-fill',
        turnstileContainerId: 'cf-turnstile-container',
        errorMsgId: 'form-error-msg',
        submitBtnId: 'submit-btn',
        successViewId: 'funnel-success',
        isModal: false,
        radioGoalName: 'goal',
        radioCorpName: 'corporate',
        nameInputId: 'client-name',
        emailInputId: 'client-email',
        phoneInputId: 'client-phone',
        privacyInputId: 'client-privacy'
    });

    // 2. Initialize Modal Funnel Form (in the popup window)
    initFunnelInstance({
        containerId: 'modal-funnel-container',
        formId: 'modal-funnel-form',
        progressFillId: 'modal-progress-fill',
        turnstileContainerId: 'modal-cf-turnstile-container',
        errorMsgId: 'modal-form-error-msg',
        submitBtnId: 'modal-submit-btn',
        successViewId: 'modal-funnel-success',
        isModal: true,
        radioGoalName: 'modal_goal',
        radioCorpName: 'modal_corporate',
        nameInputId: 'modal-client-name',
        emailInputId: 'modal-client-email',
        phoneInputId: 'modal-client-phone',
        privacyInputId: 'modal-client-privacy'
    });

    // Wire all CTA triggers across the page to open the sleek modal window
    const ctaTriggers = document.querySelectorAll(
        '.open-funnel-modal-btn, .btn-special-cta, a[href="#lead-form"], .problem-cta-link, .btn-nav, .mobile-nav-btn'
    );

    ctaTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Never hijack the form submit button inside the funnel
            if (btn.type === 'submit' || btn.id === 'submit-btn' || btn.id === 'modal-submit-btn' || btn.closest('.funnel-form')) return;
            e.preventDefault();
            window.openLeadModal(e);
        });
    });

    // Wire all legal links (Impressum, Datenschutz, Barrierefreiheit) to open the sleek legal modal window
    document.querySelectorAll('a[href*="impressum.html"]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            window.openLegalModal('impressum', e);
        });
    });
    document.querySelectorAll('a[href*="datenschutz.html"]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            window.openLegalModal('datenschutz', e);
        });
    });
    document.querySelectorAll('a[href*="barrierefreiheit.html"]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            window.openLegalModal('barrierefreiheit', e);
        });
    });

    // ==========================================================================
    // 6. Award Video Player Interaction (Instagram Reel / Trophy Video)
    // ==========================================================================
    const awardVideoBox = document.querySelector('.award-video-box');
    if (awardVideoBox) {
        const awardVideo = awardVideoBox.querySelector('video');
        const awardPlayBtn = awardVideoBox.querySelector('.award-play-btn');
        const awardMuteBtn = document.getElementById('award-mute-toggle');

        if (awardVideo) {
            const togglePlay = () => {
                if (awardVideo.paused) {
                    awardVideo.play().then(() => {
                        awardVideoBox.classList.add('is-playing');
                    }).catch(err => {
                        console.log('Video autoplay prevented:', err);
                    });
                } else {
                    awardVideo.pause();
                    awardVideoBox.classList.remove('is-playing');
                }
            };

            if (awardPlayBtn) {
                awardPlayBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    togglePlay();
                });
            }

            awardVideo.addEventListener('click', (e) => {
                e.stopPropagation();
                togglePlay();
            });

            awardVideo.addEventListener('pause', () => {
                awardVideoBox.classList.remove('is-playing');
            });

            awardVideo.addEventListener('ended', () => {
                awardVideoBox.classList.remove('is-playing');
            });

            // Mute / Unmute toggle
            if (awardMuteBtn) {
                awardMuteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    awardVideo.muted = !awardVideo.muted;
                    const unmutedIcon = awardMuteBtn.querySelector('.icon-unmuted');
                    const mutedIcon = awardMuteBtn.querySelector('.icon-muted');
                    if (awardVideo.muted) {
                        if (mutedIcon) mutedIcon.style.display = 'block';
                        if (unmutedIcon) unmutedIcon.style.display = 'none';
                    } else {
                        if (mutedIcon) mutedIcon.style.display = 'none';
                        if (unmutedIcon) unmutedIcon.style.display = 'block';
                    }
                });
            }
        }
    }

    // ==========================================================================
    // 7. FAQ Accordion Interaction
    // ==========================================================================
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close other open FAQ items for a clean editorial feel
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherBtn = otherItem.querySelector('.faq-question');
                        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                    }
                });

                // Toggle current item
                if (isActive) {
                    item.classList.remove('active');
                    questionBtn.setAttribute('aria-expanded', 'false');
                } else {
                    item.classList.add('active');
                    questionBtn.setAttribute('aria-expanded', 'true');
                }
            });
        }
    });

    // ==========================================================================
    // 8. Hero Featured Video (Right Column) Interaction
    // Autoplays muted. Minimal controls: Replay (spins & restarts) & Sound (mute/unmute)
    // ==========================================================================
    const heroCard = document.getElementById('hero-featured-card');
    const heroVideo = document.getElementById('hero-featured-video');
    const replayBtn = document.getElementById('hero-replay-btn');
    const soundBtn = document.getElementById('hero-sound-btn');
    const mutedIcon = document.querySelector('.icon-sound-muted');
    const activeIcon = document.querySelector('.icon-sound-active');
    const progressBar = document.getElementById('hero-video-progress');

    if (heroCard && heroVideo) {
        // Update sound icon state
        const updateSoundState = (unmuted) => {
            if (unmuted) {
                if (mutedIcon) mutedIcon.style.display = 'none';
                if (activeIcon) activeIcon.style.display = 'block';
                if (soundBtn) {
                    soundBtn.classList.add('is-active');
                    soundBtn.setAttribute('title', 'Ton stummschalten');
                    soundBtn.setAttribute('aria-label', 'Ton stummschalten');
                }
                heroCard.classList.add('has-sound');
            } else {
                if (mutedIcon) mutedIcon.style.display = 'block';
                if (activeIcon) activeIcon.style.display = 'none';
                if (soundBtn) {
                    soundBtn.classList.remove('is-active');
                    soundBtn.setAttribute('title', 'Ton einschalten');
                    soundBtn.setAttribute('aria-label', 'Ton einschalten');
                }
                heroCard.classList.remove('has-sound');
            }
        };

        // Replay Button: spins smoothly and restarts video
        if (replayBtn) {
            replayBtn.addEventListener('click', (e) => {
                e.stopPropagation();

                // Trigger smooth rotation animation
                replayBtn.classList.remove('is-spinning');
                void replayBtn.offsetWidth; // force reflow
                replayBtn.classList.add('is-spinning');
                setTimeout(() => replayBtn.classList.remove('is-spinning'), 650);

                // Restart video from 0
                heroVideo.currentTime = 0;
                heroVideo.play().catch(err => console.log('Replay error:', err));
            });
        }

        // Sound Toggle Button: switches between muted and unmuted
        if (soundBtn) {
            soundBtn.addEventListener('click', (e) => {
                e.stopPropagation();

                heroVideo.muted = !heroVideo.muted;
                if (!heroVideo.muted) {
                    heroVideo.volume = 1.0;
                    heroVideo.play().catch(err => console.log('Sound play error:', err));
                }
                updateSoundState(!heroVideo.muted);
            });
        }

        // Clicking the video card itself (outside the buttons)
        heroCard.addEventListener('click', () => {
            if (heroVideo.muted) {
                // If currently muted, unmute and play from beginning
                heroVideo.currentTime = 0;
                heroVideo.muted = false;
                heroVideo.volume = 1.0;
                heroVideo.play().catch(err => console.log('Video card play error:', err));
                updateSoundState(true);
            } else {
                // Toggle play/pause if already unmuted
                if (heroVideo.paused) {
                    heroVideo.play();
                    heroCard.classList.remove('is-paused');
                } else {
                    heroVideo.pause();
                    heroCard.classList.add('is-paused');
                }
            }
        });

        heroCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                heroCard.click();
            }
        });

        // Track video progress bar
        heroVideo.addEventListener('timeupdate', () => {
            if (progressBar && heroVideo.duration) {
                const percent = (heroVideo.currentTime / heroVideo.duration) * 100;
                progressBar.style.width = `${percent}%`;
            }
        });

        // Reset progress on loop/ended
        heroVideo.addEventListener('ended', () => {
            if (progressBar) progressBar.style.width = '0%';
        });
    }

    // ==========================================================================
    // 10. Slow-Gliding Expandable USP Marquee + FLIP Card Detail Overlay
    // ==========================================================================
    const marqueeViewport = document.getElementById('usp-marquee-viewport');
    const marqueeTrack = document.getElementById('usp-marquee-track');
    const flipBackdrop = document.getElementById('usp-flip-backdrop');
    const flipDialog = document.getElementById('usp-flip-dialog');
    const flipMedia = document.getElementById('usp-flip-media');
    const flipBody = document.getElementById('usp-flip-body');
    const flipCloseBtn = document.getElementById('usp-flip-close');

    let pausedByModal = false;
    let pausedByInteraction = false;
    let resumeTimer = null;
    let activeFlipSource = null;
    let isFlipAnimating = false;
    let didMarqueeDrag = false;

    function buildFlipContent(sourceEl) {
        if (!flipMedia || !flipBody) return;
        flipMedia.innerHTML = '';
        flipBody.innerHTML = '';

        // 1. Media (single image or BLACKROLL 2x2 mosaic)
        const mosaic = sourceEl.querySelector('.usp-blackroll-mosaic');
        if (mosaic) {
            flipMedia.appendChild(mosaic.cloneNode(true));
        } else {
            const srcImg = sourceEl.querySelector('.usp-card-media img, .usp-ihht-media img');
            if (srcImg) {
                const imgClone = srcImg.cloneNode(true);
                imgClone.loading = 'eager';
                flipMedia.appendChild(imgClone);
            }
        }

        // 2. Body details
        const fullDetails = sourceEl.querySelector('.usp-full-details');
        if (fullDetails) {
            if (!fullDetails.querySelector('.usp-category-kicker')) {
                const kicker = sourceEl.querySelector('.usp-category-kicker');
                if (kicker) flipBody.appendChild(kicker.cloneNode(true));
            }
            Array.from(fullDetails.children).forEach((child) => {
                const clone = child.cloneNode(true);
                if (clone.tagName === 'H3') clone.id = 'usp-flip-title';
                flipBody.appendChild(clone);
            });
        } else {
            const kicker = sourceEl.querySelector('.usp-category-kicker');
            const title = sourceEl.querySelector('.usp-visual-title');
            const text = sourceEl.querySelector('.usp-visual-text');
            const list = sourceEl.querySelector('.usp-visual-list');
            const nobel = sourceEl.querySelector('.usp-ihht-nobel');
            if (kicker) flipBody.appendChild(kicker.cloneNode(true));
            if (title) {
                const t = title.cloneNode(true);
                t.id = 'usp-flip-title';
                flipBody.appendChild(t);
            }
            if (text) flipBody.appendChild(text.cloneNode(true));
            if (list) flipBody.appendChild(list.cloneNode(true));
            if (nobel) flipBody.appendChild(nobel.cloneNode(true));
        }

        // 3. Action CTA inside expanded card
        const ctaWrap = document.createElement('div');
        ctaWrap.className = 'usp-flip-cta-wrap';
        const ctaBtn = document.createElement('a');
        ctaBtn.href = '#lead-form';
        ctaBtn.className = 'btn btn-special-cta';
        ctaBtn.innerHTML = '<span>Jetzt kostenloses Probetraining sichern</span> <span>➔</span>';
        ctaBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.closeUspFlipModal(true);
            setTimeout(() => window.openLeadModal(), 220);
        });
        ctaWrap.appendChild(ctaBtn);
        flipBody.appendChild(ctaWrap);
    }

    function openUspFlipModal(sourceEl) {
        if (!flipBackdrop || !flipDialog || isFlipAnimating) return;
        isFlipAnimating = true;
        pausedByModal = true;
        activeFlipSource = sourceEl;

        buildFlipContent(sourceEl);

        const firstRect = sourceEl.getBoundingClientRect();

        flipBackdrop.classList.add('is-open');
        flipBackdrop.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');

        // Force layout measurement of target centered dialog
        const lastRect = flipDialog.getBoundingClientRect();

        const dx = (firstRect.left + firstRect.width / 2) - (lastRect.left + lastRect.width / 2);
        const dy = (firstRect.top + firstRect.height / 2) - (lastRect.top + lastRect.height / 2);
        const sx = Math.max(0.28, firstRect.width / lastRect.width);
        const sy = Math.max(0.24, firstRect.height / lastRect.height);

        flipBackdrop.offsetHeight; // reflow
        flipBackdrop.classList.add('is-visible');

        const anim = flipDialog.animate([
            {
                transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
                opacity: 0.6
            },
            {
                transform: 'translate3d(0, 0, 0) scale(1, 1)',
                opacity: 1
            }
        ], {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });

        anim.onfinish = () => {
            isFlipAnimating = false;
        };
    }

    window.closeUspFlipModal = function(immediateResume = false) {
        if (!flipBackdrop || !flipBackdrop.classList.contains('is-open') || isFlipAnimating) return;
        isFlipAnimating = true;

        flipBackdrop.classList.remove('is-visible');

        const finishClose = () => {
            flipBackdrop.classList.remove('is-open');
            flipBackdrop.setAttribute('aria-hidden', 'true');
            const leadModal = document.getElementById('lead-funnel-modal');
            const legalModal = document.getElementById('legal-modal-backdrop');
            if ((!leadModal || !leadModal.classList.contains('active')) &&
                (!legalModal || !legalModal.classList.contains('active'))) {
                document.body.classList.remove('modal-open');
            }
            activeFlipSource = null;
            isFlipAnimating = false;
            pausedByModal = false;
        };

        if (!activeFlipSource || immediateResume) {
            finishClose();
            return;
        }

        const targetRect = activeFlipSource.getBoundingClientRect();
        const modalRect = flipDialog.getBoundingClientRect();

        // Only morph back if target card is still within/near viewport
        const inView = targetRect.width > 0 && targetRect.bottom > -100 && targetRect.top < window.innerHeight + 100;
        if (!inView) {
            const fadeOut = flipDialog.animate([
                { transform: 'scale(1)', opacity: 1 },
                { transform: 'scale(0.92)', opacity: 0 }
            ], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
            fadeOut.onfinish = () => {
                fadeOut.cancel();
                finishClose();
            };
            return;
        }

        const dx = (targetRect.left + targetRect.width / 2) - (modalRect.left + modalRect.width / 2);
        const dy = (targetRect.top + targetRect.height / 2) - (modalRect.top + modalRect.height / 2);
        const sx = Math.max(0.28, targetRect.width / modalRect.width);
        const sy = Math.max(0.24, targetRect.height / modalRect.height);

        const anim = flipDialog.animate([
            {
                transform: 'translate3d(0, 0, 0) scale(1, 1)',
                opacity: 1
            },
            {
                transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
                opacity: 0
            }
        ], {
            duration: 360,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards'
        });

        anim.onfinish = () => {
            anim.cancel();
            finishClose();
        };
    };

    if (flipCloseBtn) {
        flipCloseBtn.addEventListener('click', () => window.closeUspFlipModal());
    }
    if (flipBackdrop) {
        flipBackdrop.addEventListener('click', (e) => {
            if (e.target === flipBackdrop) {
                window.closeUspFlipModal();
            }
        });
    }

    // Bind Mobile-Only Marquee Infinite Slow Scroll & Click-to-Expand
    if (marqueeViewport && marqueeTrack) {
        const originalCards = Array.from(marqueeTrack.children);
        // Append 2 seamless clone sets for infinite mobile scrolling
        for (let pass = 0; pass < 2; pass++) {
            originalCards.forEach((card) => {
                const clone = card.cloneNode(true);
                clone.setAttribute('data-clone', 'true');
                clone.setAttribute('aria-hidden', 'true');
                clone.removeAttribute('tabindex');
                marqueeTrack.appendChild(clone);
            });
        }

        let setWidth = 0;
        let virtualX = 0;
        let lastTime = 0;

        function measureSetWidth() {
            if (window.innerWidth > 768) {
                setWidth = 0;
                virtualX = 0;
                marqueeViewport.scrollLeft = 0;
                if (flipBackdrop && flipBackdrop.classList.contains('is-open')) {
                    window.closeUspFlipModal(true);
                }
                return;
            }
            const totalW = marqueeTrack.scrollWidth;
            if (totalW > 0) {
                setWidth = totalW / 3;
            }
        }
        measureSetWidth();
        window.addEventListener('load', measureSetWidth);
        window.addEventListener('resize', measureSetWidth);

        function pauseBriefly(delayMs = 1700) {
            pausedByInteraction = true;
            if (resumeTimer) clearTimeout(resumeTimer);
            resumeTimer = setTimeout(() => {
                pausedByInteraction = false;
                virtualX = marqueeViewport.scrollLeft;
            }, delayMs);
        }

        function tickMarquee(now) {
            if (!lastTime) lastTime = now;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;

            if (window.innerWidth <= 768 && !pausedByModal && !pausedByInteraction && setWidth > 0) {
                const speed = 22; // slow, readable mobile px/sec
                virtualX += speed * dt;
                if (virtualX >= setWidth * 2) {
                    virtualX -= setWidth;
                }
                marqueeViewport.scrollLeft = virtualX;
            }
            requestAnimationFrame(tickMarquee);
        }
        requestAnimationFrame(tickMarquee);

        // Sync seamless wrap when user manually scrolls via touch
        marqueeViewport.addEventListener('scroll', () => {
            if (window.innerWidth > 768 || (!pausedByInteraction && !pausedByModal)) return;
            virtualX = marqueeViewport.scrollLeft;
            if (setWidth > 0) {
                if (marqueeViewport.scrollLeft >= setWidth * 2) {
                    marqueeViewport.scrollLeft -= setWidth;
                    virtualX = marqueeViewport.scrollLeft;
                } else if (marqueeViewport.scrollLeft <= 4 && virtualX > 0) {
                    marqueeViewport.scrollLeft += setWidth;
                    virtualX = marqueeViewport.scrollLeft;
                }
            }
        }, { passive: true });

        marqueeViewport.addEventListener('touchstart', () => {
            if (window.innerWidth > 768) return;
            pausedByInteraction = true;
            didMarqueeDrag = false;
            if (resumeTimer) clearTimeout(resumeTimer);
        }, { passive: true });

        marqueeViewport.addEventListener('touchmove', () => {
            didMarqueeDrag = true;
        }, { passive: true });

        marqueeViewport.addEventListener('touchend', () => {
            if (window.innerWidth > 768) return;
            pauseBriefly(1800);
            setTimeout(() => { didMarqueeDrag = false; }, 120);
        }, { passive: true });

        // Prev / Next arrow controls (mobile)
        const scrollPrevBtn = document.getElementById('usp-scroll-prev');
        const scrollNextBtn = document.getElementById('usp-scroll-next');
        if (scrollPrevBtn) {
            scrollPrevBtn.addEventListener('click', () => {
                pauseBriefly(2200);
                if (marqueeViewport.scrollLeft < 280 && setWidth > 0) {
                    marqueeViewport.scrollLeft += setWidth;
                }
                marqueeViewport.scrollBy({ left: -275, behavior: 'smooth' });
            });
        }
        if (scrollNextBtn) {
            scrollNextBtn.addEventListener('click', () => {
                pauseBriefly(2200);
                marqueeViewport.scrollBy({ left: 275, behavior: 'smooth' });
            });
        }

        // Open FLIP modal on card tap (Mobile only)
        marqueeTrack.addEventListener('click', (e) => {
            if (window.innerWidth > 768 || didMarqueeDrag) return;
            const card = e.target.closest('.usp-marquee-card');
            if (card) {
                openUspFlipModal(card);
            }
        });
        marqueeTrack.addEventListener('keydown', (e) => {
            if (window.innerWidth > 768) return;
            if (e.key === 'Enter' || e.key === ' ') {
                const card = e.target.closest('.usp-marquee-card');
                if (card) {
                    e.preventDefault();
                    openUspFlipModal(card);
                }
            }
        });
    }

    // Bind FLIP expand on Mobile #specials cards (IHHT & BLACKROLL)
    document.querySelectorAll('[data-special-card]').forEach((specialCard) => {
        specialCard.addEventListener('click', (e) => {
            if (window.innerWidth > 768) {
                // On desktop keep full inline showcase; only trigger FLIP modal if expand trigger explicitly clicked
                if (!e.target.closest('.usp-special-expand-trigger')) return;
            }
            openUspFlipModal(specialCard);
        });
        specialCard.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && window.innerWidth <= 768) {
                e.preventDefault();
                openUspFlipModal(specialCard);
            }
        });
    });

    // ==========================================================================
    // 11. Interactive Mobile Swipeable Card Decks (#problems & #erfolgsbausteine)
    // ==========================================================================
    function setupMobileCardDeck(deckKey) {
        const container = document.querySelector(`[data-mobile-deck="${deckKey}"]`);
        const controls = document.querySelector(`[data-deck-controls="${deckKey}"]`);
        if (!container || !controls) return;

        const cards = Array.from(container.children);
        if (cards.length < 2) return;

        const counterEl = controls.querySelector('.deck-counter');
        const prevDeckBtn = controls.querySelector('.deck-prev');
        const nextDeckBtn = controls.querySelector('.deck-next');

        let currentIdx = 0;
        let isDeckActive = false;
        let isAnimatingCard = false;

        function renderDeckPositions() {
            const total = cards.length;
            cards.forEach((card, i) => {
                const offset = (i - currentIdx + total) % total;
                if (offset === 0) card.setAttribute('data-deck-pos', '0');
                else if (offset === 1) card.setAttribute('data-deck-pos', '1');
                else if (offset === 2) card.setAttribute('data-deck-pos', '2');
                else card.setAttribute('data-deck-pos', 'hidden');
            });
            if (counterEl) {
                counterEl.textContent = `${currentIdx + 1} / ${total}`;
            }
        }

        function measureAndApplyDeckMode() {
            const shouldBeDeck = window.innerWidth <= 768;
            if (shouldBeDeck && !isDeckActive) {
                isDeckActive = true;
                container.classList.add('mobile-deck-active');
                renderDeckPositions();
            } else if (!shouldBeDeck && isDeckActive) {
                isDeckActive = false;
                container.classList.remove('mobile-deck-active');
                container.style.height = '';
                cards.forEach((c) => {
                    c.removeAttribute('data-deck-pos');
                    c.style.transform = '';
                });
                return;
            }

            if (isDeckActive) {
                // Measure tallest card at mobile width so deck never clips
                let maxH = 0;
                cards.forEach((c) => {
                    const h = c.offsetHeight;
                    if (h > maxH) maxH = h;
                });
                if (maxH > 0) {
                    container.style.height = `${maxH + 18}px`;
                }
            }
        }

        function advanceCard(direction = 1, flickDir = 'left') {
            if (!isDeckActive || isAnimatingCard) return;
            isAnimatingCard = true;
            const topCard = cards[currentIdx];
            topCard.classList.add(flickDir === 'right' ? 'is-swiping-right' : 'is-swiping-left');

            setTimeout(() => {
                topCard.classList.remove('is-swiping-left', 'is-swiping-right');
                topCard.style.transform = '';
                currentIdx = (currentIdx + direction + cards.length) % cards.length;
                renderDeckPositions();
                isAnimatingCard = false;
            }, 240);
        }

        if (prevDeckBtn) {
            prevDeckBtn.addEventListener('click', () => advanceCard(-1, 'right'));
        }
        if (nextDeckBtn) {
            nextDeckBtn.addEventListener('click', () => advanceCard(1, 'left'));
        }

        // Touch drag physics with clean vertical-scroll preservation
        let startX = 0;
        let startY = 0;
        let deltaX = 0;
        let lockAxis = null; // null | 'h' | 'v'
        let draggingCard = null;
        let suppressTapAfterSwipe = false;

        container.addEventListener('touchstart', (e) => {
            if (!isDeckActive || isAnimatingCard || e.touches.length !== 1) return;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            deltaX = 0;
            lockAxis = null;
            draggingCard = cards[currentIdx];
        }, { passive: true });

        container.addEventListener('touchmove', (e) => {
            if (!isDeckActive || !draggingCard || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - startX;
            const dy = e.touches[0].clientY - startY;

            if (!lockAxis) {
                if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
                lockAxis = Math.abs(dx) > Math.abs(dy) + 3 ? 'h' : 'v';
                if (lockAxis === 'h') {
                    draggingCard.classList.add('is-dragging');
                }
            }

            if (lockAxis === 'v') {
                draggingCard = null;
                return;
            }

            if (e.cancelable) e.preventDefault();
            deltaX = dx;
            suppressTapAfterSwipe = true;
            const rot = dx * 0.045;
            const liftY = Math.min(18, Math.abs(dx) * 0.08);
            draggingCard.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${rot}deg)`;

            // Subtle scale-up of the card behind
            const nextCard = cards[(currentIdx + 1) % cards.length];
            const progress = Math.min(1, Math.abs(dx) / 150);
            if (nextCard) {
                const tx = 12 * (1 - progress);
                const ty = 6 * (1 - progress);
                const sc = 0.955 + 0.045 * progress;
                const rt = 1.6 * (1 - progress);
                nextCard.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotate(${rt}deg)`;
            }
        }, { passive: false });

        function endTouchDrag() {
            if (!draggingCard) return;
            const cardRef = draggingCard;
            cardRef.classList.remove('is-dragging');
            const nextCard = cards[(currentIdx + 1) % cards.length];
            if (nextCard) nextCard.style.transform = '';

            if (lockAxis === 'h' && Math.abs(deltaX) > 60) {
                const flickDir = deltaX < 0 ? 'left' : 'right';
                cardRef.style.transform = '';
                advanceCard(1, flickDir);
            } else {
                cardRef.style.transform = '';
            }
            draggingCard = null;
            lockAxis = null;
            setTimeout(() => { suppressTapAfterSwipe = false; }, 120);
        }

        container.addEventListener('touchend', endTouchDrag, { passive: true });
        container.addEventListener('touchcancel', endTouchDrag, { passive: true });

        container.addEventListener('click', (e) => {
            if (suppressTapAfterSwipe) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);

        measureAndApplyDeckMode();
        window.addEventListener('resize', measureAndApplyDeckMode);
    }

    setupMobileCardDeck('problems');
    setupMobileCardDeck('pillars');

});
