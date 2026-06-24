// ===== SAI MANJU DRIVING SCHOOL — SCRIPT =====

// Reviews data
let reviews = [
    { name: "Ankit Bhadola", initials: "AB", text: "Got my license on the first attempt. Teachers are excellent — they start from absolute basics and guide you all the way.", rating: 5, context: "Four Wheeler Training" },
    { name: "Vamshi Gummadi", initials: "VG", text: "Learned driving within 25 days without any prior experience. Driving was made so easy by their well-trained tutors.", rating: 5, context: "Four Wheeler Training" },
    { name: "Sai Kumar Reddy", initials: "SK", text: "Best driving school in Attapur. I'm now a perfect driver — all the credit goes to Sai Manju and Raju sir.", rating: 5, context: "Local Guide" },
    { name: "Mihir Pagar", initials: "MP", text: "Had a great driving experience. Rocky did a phenomenal job teaching me. Patient, professional, and thorough.", rating: 5, context: "Four Wheeler Training" },
    { name: "Chamala Tanmaiyee Reddy", initials: "CT", text: "Very patient teaching style. Helps you learn quickly. I'd definitely recommend this to all learners.", rating: 5, context: "Car Training" },
    { name: "Shahanaz Shaik", initials: "SS", text: "Excellent driving school. I strongly recommend it for anyone looking for quality driving classes. Friendly, safe-driving focused.", rating: 5, context: "Two Wheeler Training" },
    { name: "Naresh Gajula", initials: "NG", text: "Very good instructor. Teaches practically from Day 1. Basics are solid after the first month.", rating: 5, context: "Local Guide · 239 Reviews" },
    { name: "Bhuvana Gubala", initials: "BG", text: "A great learning experience from start to finish. I rate them 5 stars as the best driving trainer in Attapur.", rating: 5, context: "Car Training" },
    { name: "Reddy Sudheer", initials: "RS", text: "Sai Manju was an amazing driving instructor. Patient, explains everything well. Highly recommend this school.", rating: 5, context: "Four Wheeler Training" },
    { name: "Bhargav Gupta", initials: "BG2", text: "Super car driving school. Very friendly and professional. Best place to learn driving in Hyderabad.", rating: 5, context: "Car Training" }
];

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== LOADER =====
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.classList.add('done');
            setTimeout(() => { loader.style.display = 'none'; }, 600);
        }
    }, 300);
});

// ===== SCROLL PROGRESS + FIXED SPEEDOMETER =====
const fixedSpeedo = document.getElementById('fixed-speedo');
window.addEventListener('scroll', () => {
    const s = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById('scroll-progress').style.width = (s / h * 100) + '%';
    // Header
    document.getElementById('header').classList.toggle('scrolled', s > 80);
    // Show/hide fixed speedo
    if (fixedSpeedo) {
        fixedSpeedo.classList.toggle('visible', s > 100);
    }
    // Fixed speedometer — speed based on scroll position
    const speed = Math.min(Math.round(s / 5), 220);
    const speedEl = document.getElementById('fs-speed');
    if (speedEl) speedEl.textContent = speed;
    // Circular arc: circumference = 2 * π * 52 ≈ 327
    const arc = document.getElementById('fs-arc');
    if (arc) {
        const filled = (speed / 220) * 327;
        arc.setAttribute('stroke-dashoffset', 327 - filled);
    }
    // Needle rotation: from -90 (top, 0km/h) to +180 (bottom, 220km/h)
    const needle = document.getElementById('fs-needle');
    if (needle) {
        const angle = (speed / 220) * 270;
        needle.setAttribute('transform', `rotate(${angle},60,60)`);
    }
    // Gear indicator
    const gear = document.getElementById('fs-gear');
    if (gear) {
        if (s < 50) gear.textContent = 'P';
        else if (s < 300) gear.textContent = '1';
        else if (s < 800) gear.textContent = '2';
        else if (s < 1500) gear.textContent = '3';
        else if (s < 2500) gear.textContent = '4';
        else gear.textContent = '5';
    }
});

// ===== ANIMATED COUNTERS =====
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.querySelectorAll('.trust-num').forEach(el => {
                const target = parseInt(el.dataset.target);
                const duration = 1800;
                const start = performance.now();
                const animate = (now) => {
                    const elapsed = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 4);
                    el.textContent = Math.round(eased * target);
                    if (progress < 1) requestAnimationFrame(animate);
                };
                requestAnimationFrame(animate);
            });
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });
const trustBar = document.getElementById('trust-bar');
if (trustBar) counterObserver.observe(trustBar);

// ===== WHY US — SCROLL REVEAL =====
const whyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Fill corresponding dot
            const items = document.querySelectorAll('.why-item');
            const idx = Array.from(items).indexOf(entry.target);
            const dots = document.querySelectorAll('.why-dot');
            if (dots[idx]) dots[idx].classList.add('filled');
        }
    });
}, { threshold: 0.3 });
document.querySelectorAll('.why-item').forEach(el => whyObserver.observe(el));

// Road line draw
const roadObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('drawn');
            roadObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
const roadLine = document.querySelector('.road-line-draw');
if (roadLine) roadObserver.observe(roadLine);

// ===== 3D TILT ON SERVICE CARDS =====
document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-8px) perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

// ===== TESTIMONIALS MARQUEE =====
function buildCardHTML(r) {
    const stars = '*'.repeat(r.rating || 5);
    const initials = (r.initials || r.name || 'SM').substring(0, 2);
    return `<div class="rev-card"><div class="rev-stars">${stars}</div><p class="rev-text">"${escapeHtml(r.text)}"</p><div class="rev-author"><div class="rev-avatar">${escapeHtml(initials)}</div><div><div class="rev-name">${escapeHtml(r.name)}</div><div class="rev-ctx">${escapeHtml(r.context || 'Student Review')}</div></div></div></div>`;
}
const mq1 = document.getElementById('mq1');
const mq2 = document.getElementById('mq2');
const spotlight = document.getElementById('spotlight');
let spotIdx = 0;
let spotlightTimer = null;

function renderReviews() {
    if (mq1 && mq2 && reviews.length) {
        const splitAt = Math.ceil(reviews.length / 2);
        const half1 = reviews.slice(0, splitAt);
        const half2 = reviews.slice(splitAt);
        const cards1 = [...half1, ...half1].map(buildCardHTML).join('');
        const source2 = half2.length ? half2 : half1;
        const cards2 = [...source2, ...source2].map(buildCardHTML).join('');
        mq1.innerHTML = cards1;
        mq2.innerHTML = cards2;
    }
    if (spotlight && reviews.length) {
        spotlight.style.transition = 'opacity 0.4s, transform 0.4s';
        if (spotlightTimer) clearInterval(spotlightTimer);
        spotIdx = 0;
        showSpotlight();
        spotlightTimer = setInterval(showSpotlight, 5000);
    }
}

function showSpotlight() {
    if (!spotlight || !reviews.length) return;
    const r = reviews[spotIdx % reviews.length];
    spotlight.style.opacity = '0';
    spotlight.style.transform = 'translateY(10px)';
    setTimeout(() => {
        spotlight.innerHTML = `<div class="spot-quote">"</div><p class="spot-text">${escapeHtml(r.text)}</p><div class="spot-stars">${'*'.repeat(r.rating || 5)}</div><div class="spot-name">${escapeHtml(r.name)}</div><div class="spot-ctx">${escapeHtml(r.context || 'Student Review')}</div>`;
        spotlight.style.opacity = '1';
        spotlight.style.transform = 'translateY(0)';
    }, 300);
    spotIdx = (spotIdx + 1) % reviews.length;
}

function loadLiveTestimonials() {
    try {
        const localTestimonials = JSON.parse(localStorage.getItem('sai_manju_local_testimonials') || '[]');
        if (localTestimonials.length) {
            reviews = [...localTestimonials, ...reviews].slice(0, 20);
            renderReviews();
        }
    } catch (_) { }
}

renderReviews();
loadLiveTestimonials();

// ===== TESTIMONIAL SUBMIT =====
const testimonialForm = document.getElementById('testimonial-form');
const testimonialMsg = document.getElementById('testimonial-msg');
if (testimonialForm) {
    testimonialForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(testimonialForm);
        const name = (fd.get('name') || '').trim();
        const phone = (fd.get('phone') || '').trim();
        const rating = Number(fd.get('rating') || 0);
        const text = (fd.get('text') || '').trim();

        if (!name || !rating || text.length < 10) {
            if (testimonialMsg) {
                testimonialMsg.textContent = 'Please fill all required testimonial details.';
                testimonialMsg.className = 'testi-msg err';
            }
            return;
        }

        const payload = {
            access_key: "8bb72781-4d32-4a8b-a791-27ea5cdd295d",
            subject: `New Student Testimonial - ${name}`,
            from_name: "Sai Manju Driving School Bot",
            name,
            phone: phone || 'Not Provided',
            rating: `${rating} Stars`,
            text
        };

        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Unable to submit testimonial.');
            }
            
            // Save locally so it renders immediately
            const localTestimonials = JSON.parse(localStorage.getItem('sai_manju_local_testimonials') || '[]');
            localTestimonials.unshift({
                name,
                initials: (name || 'SM').split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase(),
                text,
                rating,
                context: 'Recent Student'
            });
            localStorage.setItem('sai_manju_local_testimonials', JSON.stringify(localTestimonials));

            testimonialForm.reset();
            if (testimonialMsg) {
                testimonialMsg.textContent = 'Thank you! Your testimonial has been submitted successfully.';
                testimonialMsg.className = 'testi-msg ok';
            }
            loadLiveTestimonials();
        } catch (err) {
            if (testimonialMsg) {
                testimonialMsg.textContent = err.message || 'Unable to submit testimonial.';
                testimonialMsg.className = 'testi-msg err';
            }
        }
    });
}
// ===== BOOKING FORM =====
const form = document.getElementById('booking-form');
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = (fd.get('name') || '').trim();
        const phone = (fd.get('phone') || '').trim();
        const course = (fd.get('course') || '').trim();
        const timing = (fd.get('timing') || '').trim();
        const area = (fd.get('area') || '').trim();

        // Validate phone
        if (!/^[6-9]\d{9}$/.test(phone)) {
            alert('Please enter a valid 10-digit Indian mobile number');
            return;
        }
        if (!name || !course || !timing) {
            alert('Please fill all required booking details');
            return;
        }

        const payload = {
            access_key: "8bb72781-4d32-4a8b-a791-27ea5cdd295d",
            subject: `New Demo Booking - ${name}`,
            from_name: "Sai Manju Driving School Bot",
            name,
            phone,
            course_type: course,
            preferred_time: timing,
            area: area || 'Not Specified'
        };

        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Booking failed. Please try again.');
            }

            const bookingId = `SMDS-${Math.floor(100000 + Math.random() * 900000)}`;
            window.location.href = `receipt.html?booking_id=${bookingId}&name=${encodeURIComponent(name)}&phone=${encodeURIComponent(phone)}&course=${encodeURIComponent(course)}&timing=${encodeURIComponent(timing)}`;
        } catch (err) {
            alert(err.message || 'Unable to submit booking right now.');
        }
    });
}

// ===== EXIT INTENT POPUP =====
let popupShown = false;
function showPopup() {
    if (popupShown || sessionStorage.getItem('popup_shown')) return;
    popupShown = true;
    sessionStorage.setItem('popup_shown', '1');
    document.getElementById('exit-popup').style.display = 'block';
}
function closePopup() {
    document.getElementById('exit-popup').style.display = 'none';
}
document.addEventListener('mouseleave', (e) => {
    if (e.clientY < 0) showPopup();
});
setTimeout(() => { showPopup(); }, 15000);

// ===== GENERAL SCROLL ANIMATIONS =====
const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            fadeObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });
document.querySelectorAll('.svc-card, .loc-card, .area-pill').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    fadeObserver.observe(el);
});

// ===== RAIN PARTICLES (Desktop only) =====
if (window.innerWidth > 768) {
    const rainContainer = document.querySelector('.rain');
    if (rainContainer) {
        for (let i = 0; i < 40; i++) {
            const drop = document.createElement('div');
            drop.style.cssText = `position:absolute;width:1px;height:${12 + Math.random() * 20}px;background:rgba(168,216,234,0.15);left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation:rainFall ${0.4 + Math.random() * 0.4}s linear infinite;animation-delay:${Math.random() * 2}s;`;
            rainContainer.appendChild(drop);
        }
    }
}

// ===== CITY LIGHTS BOKEH (add random circles) =====
const cityLights = document.querySelector('.city-lights');
if (cityLights && window.innerWidth > 768) {
    for (let i = 0; i < 30; i++) {
        const light = document.createElement('div');
        const size = 3 + Math.random() * 12;
        const colors = ['rgba(251,191,36,0.12)', 'rgba(254,240,138,0.08)', 'rgba(245,158,11,0.07)', 'rgba(251,191,36,0.1)'];
        light.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:${colors[i % 4]};left:${Math.random() * 100}%;top:${10 + Math.random() * 60}%;filter:blur(${2 + Math.random() * 4}px);animation:starTwinkle ${3 + Math.random() * 4}s ease-in-out infinite alternate;animation-delay:${Math.random() * 3}s;`;
        cityLights.appendChild(light);
    }
}

// ===== VIDEO SHOWCASE PLAYER =====
const vid = document.getElementById('showcase-video');
const vidOverlay = document.getElementById('vid-play-overlay');
const vidPlayBtn = document.getElementById('vid-play-btn');
const vidProgress = document.getElementById('vid-progress');
const vidProgressBar = document.getElementById('vid-progress-bar');
const vidFrame = vid ? vid.closest('.vid-frame') : null;
const vidScreen = document.getElementById('vid-screen');
const vidTabs = document.querySelectorAll('.vid-tab');

if (vid && vidOverlay && vidPlayBtn) {
    function resetPlayerUI() {
        vidOverlay.classList.remove('hidden');
        if (vidFrame) vidFrame.classList.remove('playing');
        if (vidProgress) vidProgress.classList.remove('active');
        if (vidProgressBar) vidProgressBar.style.width = '0%';
    }

    function selectVideoTab(tabEl) {
        if (!tabEl) return;
        vidTabs.forEach(tab => {
            const isActive = tab === tabEl;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
    }

    function switchVideo(src, tabEl) {
        if (!src) return;
        const currentSource = vid.querySelector('source');
        if (currentSource && currentSource.getAttribute('src') === src) {
            selectVideoTab(tabEl);
            return;
        }
        vid.pause();
        if (currentSource) {
            currentSource.setAttribute('src', src);
        } else {
            vid.src = src;
        }
        vid.load();
        resetPlayerUI();
        selectVideoTab(tabEl);
    }

    // Play/Pause toggle
    function toggleVideo() {
        if (vid.paused) {
            vid.play();
            vidOverlay.classList.add('hidden');
            if (vidFrame) vidFrame.classList.add('playing');
            if (vidProgress) vidProgress.classList.add('active');
        } else {
            vid.pause();
            vidOverlay.classList.remove('hidden');
            if (vidFrame) vidFrame.classList.remove('playing');
        }
    }

    vidPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleVideo();
    });

    // Click on video to toggle
    if (vidScreen) {
        vidScreen.addEventListener('click', (e) => {
            if (e.target === vidPlayBtn || vidPlayBtn.contains(e.target)) return;
            toggleVideo();
        });
    }

    // Progress bar update
    vid.addEventListener('timeupdate', () => {
        if (vid.duration && vidProgressBar) {
            const pct = (vid.currentTime / vid.duration) * 100;
            vidProgressBar.style.width = pct + '%';
        }
    });

    // Click to seek on progress bar
    if (vidProgress) {
        vidProgress.addEventListener('click', (e) => {
            e.stopPropagation();
            const rect = vidProgress.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            vid.currentTime = pct * vid.duration;
        });
    }

    // On video end — show overlay again
    vid.addEventListener('ended', () => {
        resetPlayerUI();
    });

    // Auto-pause when scrolled out of view
    const vidObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && !vid.paused) {
                vid.pause();
                resetPlayerUI();
            }
        });
    }, { threshold: 0.2 });
    vidObserver.observe(vid);

    if (vidTabs.length) {
        vidTabs.forEach(tab => {
            tab.addEventListener('click', () => switchVideo(tab.dataset.videoSrc, tab));
        });
    }
}

// ===== 3D CARD TILT EFFECT =====
document.addEventListener('DOMContentLoaded', () => {
    const tiltElements = document.querySelectorAll('[data-tilt]');
    tiltElements.forEach(el => {
        el.style.transformStyle = 'preserve-3d';
        
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left; 
            const y = e.clientY - rect.top;  
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Subtle 3D rotate angles
            const rotateX = ((centerY - y) / centerY) * 8; 
            const rotateY = ((x - centerX) / centerX) * 8;
            
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            el.style.transition = 'none';
            
            // Move ambient glow dynamically
            const glow = el.querySelector('.car-glow, .vid-ambient');
            if (glow) {
                const glowX = (x / rect.width) * 100;
                const glowY = (y / rect.height) * 100;
                glow.style.background = `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(217, 119, 6, 0.15) 0%, transparent 60%)`;
            }
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            el.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
            
            const glow = el.querySelector('.car-glow, .vid-ambient');
            if (glow) {
                glow.style.background = '';
            }
        });
    });
});


