let map;
let currentCity      = 'salzburg';
let currentMode      = 'walkability';
let threshold        = 0.0;
let breakdownChart   = null;
let currentChartType = 'group';
let currentProps     = null;
let pinnedId         = null;
let pinnedProps      = null;
let lastHoverId      = null;
let hoverTimer       = null;
let pinMarker        = null;

// ══════════════════════════════════════════
// PROJECT SETTINGS: the part to edit when adding tiles or logos
// ══════════════════════════════════════════

// Each city reads one .pmtiles file from the NetAScore → tippecanoe workflow.
// A plain file name is looked up next to index.html; a full https:// address
// also works. A city without a file shows "coming soon" and goes live as soon
// as its file is uploaded. The layer name inside the file is read automatically.
// bbox is south,west,north,east and only steers the location search.
const CITIES = {
    salzburg: {
        label: 'Salzburg', country: 'Austria', role: 'Living Lab',
        tiles:  'https://urbanistamna.github.io/Dashboard-NetAScore4Teens/netascore.pmtiles',
        center: [13.055, 47.809], zoom: 12, bbox: '47.77,12.98,47.84,13.13',
        link:   'https://www.i-mobyl.eu/living-lab-salzburg/'
    },
    guildford: {
        label: 'Guildford', country: 'England', role: 'Living Lab',
        tiles:  'netascore_guildford.pmtiles',
        center: [-0.5704, 51.2362], zoom: 13, bbox: '51.20,-0.64,51.28,-0.50',
        link:   'https://www.i-mobyl.eu/living-lab-guildford/'
    },
    paris: {
        label: 'Paris', country: 'France', role: 'Living Lab',
        tiles:  'netascore_paris.pmtiles',
        center: [2.3488, 48.8566], zoom: 12, bbox: '48.81,2.22,48.91,2.47',
        link:   'https://www.i-mobyl.eu/living-lab-paris/'
    },
    eindhoven: {
        label: 'Eindhoven', country: 'Netherlands', role: 'Evidence Base City',
        tiles:  'netascore_eindhoven.pmtiles',
        center: [5.4697, 51.4416], zoom: 12, bbox: '51.38,5.37,51.50,5.56',
        link:   'https://www.i-mobyl.eu/researchinformation/'
    },
    basel: {
        label: 'Basel', country: 'Switzerland', role: 'Evidence Base City',
        tiles:  'netascore_basel.pmtiles',
        center: [7.5886, 47.5596], zoom: 13, bbox: '47.51,7.54,47.60,7.70',
        link:   'https://www.i-mobyl.eu/researchinformation/'
    }
};

// City notes shown between the indicator cards, taken from www.i-mobyl.eu.
// They describe the city, not the selected road. Each group can have one text
// for both modes (all) or separate ones (walk / bike). Leave a group out to show nothing.
const SITE = 'https://www.i-mobyl.eu/';
const CITY_NOTES = {
    salzburg: {
        safety: {
            walk: { text: 'At the Living Lab kick-off, young people discussed how safe they feel in public spaces.', url: SITE + 'kick-off-living-labs-salzburg/' },
            bike: { text: 'At the Living Lab kick-off, young people asked for more options for cycling, including S-Bike.', url: SITE + 'kick-off-living-labs-salzburg/' }
        },
        comfort: { all: { text: 'More green spaces and parks were among the ideas young people raised at the kick-off.', url: SITE + 'kick-off-living-labs-salzburg/' } },
        joy:     { all: { text: 'Young people also wanted better places for sport, such as football pitches.', url: SITE + 'kick-off-living-labs-salzburg/' } }
    },
    guildford: {
        safety: {
            walk: { text: 'Guildford depends strongly on cars. Students help find out what stops them from walking and cycling.', url: SITE + 'living-lab-guildford/' },
            bike: { text: 'The Living Lab works with local girls to close the gender gap in cycling.', url: SITE + 'living-lab-guildford/' }
        }
    },
    paris: {
        safety: {
            walk: { text: '300 school streets have been made pedestrian-only.', url: SITE + 'living-lab-paris/' },
            bike: { text: '180 km of new bike lanes are planned.', url: SITE + 'living-lab-paris/' }
        },
        comfort: { all: { text: 'On an urban walk, students mapped what they see, hear and feel while moving through the city.', url: SITE + 'kick-off-living-labs-paris/' } },
        joy:     { all: { text: 'Students imagined their own "dream routes" and ideal public spaces at the kick-off.', url: SITE + 'kick-off-living-labs-paris/' } }
    },
    eindhoven: {
        safety: {
            walk: { text: 'Walking and cycling habits differ between groups, shaped by opportunities and by cultural and parental attitudes.', url: SITE + 'researchinformation/' },
            bike: { text: 'Eindhoven has advanced cycling infrastructure and a high share of travel by bike.', url: SITE + 'researchinformation/' }
        }
    },
    basel: {
        safety: {
            walk: { text: 'How young people travel varies with where they live and their socio-economic background.', url: SITE + 'researchinformation/' },
            bike: { text: 'Cycling has a 21% mode share, and is used especially for school trips in the inner city.', url: SITE + 'researchinformation/' }
        }
    }
};

// Logos live in images/. Without a logo file, the name is shown as text.
// group: 'partner' = bottom bar and About panel
//        'funder'  = "Funded by" in the bottom bar and About panel
//        'other'   = named in the About panel only
const PARTNERS = [
    { group: 'partner', name: 'Eindhoven University of Technology', logo: 'tue.png',            url: 'https://www.tue.nl/en/' },
    { group: 'partner', name: 'University of Salzburg',             logo: 'uni-salzburg.png',   url: 'https://www.plus.ac.at/?lang=en' },
    { group: 'partner', name: 'University of Surrey',               logo: 'surrey.png',         url: 'https://www.surrey.ac.uk/' },
    { group: 'partner', name: 'FHNW University of Applied Sciences and Arts Northwestern Switzerland', logo: 'fhnw.png', url: 'https://www.fhnw.ch/en' },
    { group: 'partner', name: 'Télécom Paris',                      logo: 'telecom-paris.png',  url: 'https://www.telecom-paris.fr/en/home' },
    { group: 'partner', name: 'CAUE de Paris',                      logo: 'caue-paris.png',     url: 'https://www.caue75.fr/' },
    { group: 'partner', name: 'City of Salzburg',                   logo: 'stadt-salzburg.png', url: 'https://www.stadt-salzburg.at/home' },
    { group: 'partner', name: 'POINT&',                             logo: 'pointand.png',       url: 'https://www.pointand.eu/en/' },
    { group: 'partner', name: 'UWM.Mobilität',                      logo: 'uwm.png',            url: 'https://www.uwm.at/' },
    { group: 'partner', name: 'Tranquil City',                      logo: 'tranquil-city.png',  url: 'https://www.tranquilcity.co.uk/home' },

    { group: 'funder',  name: 'Driving Urban Transitions Partnership', logo: 'dut.png',         url: 'https://dutpartnership.eu/projects/i-mobyl' },
    { group: 'funder',  name: 'Co-funded by the European Union',    logo: 'eu-cofunded.png',    url: 'https://european-union.europa.eu/' },

    { group: 'other',   name: 'Guildford Borough Council',          url: 'https://guildford.gov.uk/article/26246/Meet-our-community-wellbeing-team' },
    { group: 'other',   name: 'Kings College Guildford',            url: 'https://www.kingscollegeguildford.com/' },
    { group: 'other',   name: 'Young Mobility Network',             url: 'https://www.young-mobility-network.com/' },
];

document.addEventListener('DOMContentLoaded', () => {
    function addLogos(containerId, className, group) {
        const box = document.getElementById(containerId);
        if (!box) return;
        PARTNERS.filter(p => p.group === group).forEach(p => {
            const a = document.createElement('a');
            a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
            a.className = className; a.title = p.name;
            box.appendChild(a);
            if (!p.logo) { a.textContent = p.name; return; }
            const img = document.createElement('img');
            img.alt = p.name;
            // Wide and compact logos get the same visual area (see --logo-unit in style.css)
            img.addEventListener('load',  () => a.style.setProperty('--r', Math.sqrt(img.naturalWidth / img.naturalHeight).toFixed(3)));
            img.addEventListener('error', () => { a.textContent = p.name; });
            img.src = 'images/' + encodeURIComponent(p.logo);
            a.appendChild(img);
        });
    }
    addLogos('footer-partners', 'footer-logo-link', 'partner');
    addLogos('footer-funders',  'footer-logo-link', 'funder');
    addLogos('partner-grid',    'partner-logo',     'partner');
    addLogos('funder-grid',     'partner-logo',     'funder');
    addLogos('partner-others',  'partner-other',    'other');
});

// ── INTRO OVERLAY ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const introOverlay = document.getElementById('intro-overlay');
    const introCta     = document.getElementById('intro-cta-btn');
    if (introCta && introOverlay) {
        introCta.addEventListener('click', () => {
            introOverlay.classList.add('hiding');
            setTimeout(() => {
                introOverlay.style.display = 'none';
                document.dispatchEvent(new CustomEvent('introDismissed'));
            }, 560);
        });
    }

    // Typewriter for "Small Steps Matter"
    const taglineEl = document.getElementById('intro-tagline-text');
    const cursorEl  = document.getElementById('intro-tagline-cursor');
    if (taglineEl) {
        const phrases = ['Small Steps Matter', 'Streets for Teens', 'Safer Routes, Happier Teens'];
        let pIdx = 0, cIdx = 0, deleting = false;
        function type() {
            const phrase = phrases[pIdx];
            if (!deleting) {
                taglineEl.textContent = phrase.slice(0, ++cIdx);
                if (cIdx === phrase.length) {
                    // pause at full word, then start deleting
                    setTimeout(() => { deleting = true; type(); }, 2200);
                    return;
                }
                setTimeout(type, 68);
            } else {
                taglineEl.textContent = phrase.slice(0, --cIdx);
                if (cIdx === 0) {
                    deleting = false;
                    pIdx = (pIdx + 1) % phrases.length;
                    setTimeout(type, 420);
                    return;
                }
                setTimeout(type, 38);
            }
        }
        setTimeout(type, 600); // small delay after card enters
    }

    // Rotating footer stats — shown quietly on the map
    const FOOTER_STATS = [
        { icon: 'ti-alert-triangle',      text: 'Road traffic injuries are the leading cause of death among children. - WHO',      color: '#B45309', bg: '#FEF3C7' },
        { icon: 'ti-building-skyscraper', text: 'By 2050, most urban residents will be children and young people. - UN-Habitat',   color: '#1D4ED8', bg: '#DBEAFE' },
        { icon: 'ti-road',                text: 'Streets are children\'s largest public space. - GDCI',                            color: '#6D28D9', bg: '#EDE9FE' },
        { icon: 'ti-heart',               text: 'Every child deserves safe journeys every day. - UNICEF',                         color: '#BE123C', bg: '#FFE4E6' },
        { icon: 'ti-shoe',                text: 'A child\'s world is often no bigger than the distance they can walk independently.', color: '#047857', bg: '#D1FAE5' },
        { icon: 'ti-star',                text: 'The best streets invite children to stay, not just pass through.',                color: '#B45309', bg: '#FFF7ED' },
        { icon: 'ti-walk',                text: 'A city can feel very different from the height of a child.',                     color: '#065F46', bg: '#ECFDF5' },
        { icon: 'ti-mood-sad',            text: 'Grey streets = grey feelings.',                                                  color: '#374151', bg: '#F3F4F6' },
        { icon: 'ti-palette',             text: 'Children see streets in colour, vibrancy, and motivation to walk & bike.',       color: '#5B21B6', bg: '#EDE9FE' },
        { icon: 'ti-ball-football',       text: 'Play is not an extra. It\'s essential.',                                        color: '#C2410C', bg: '#FFF7ED' },
        { icon: 'ti-school',              text: 'A street can be a playground, classroom, and a meeting place.',                  color: '#166534', bg: '#DCFCE7' },
    ];
    const statPill = document.getElementById('footer-stat-pill');
    const statIcon = document.getElementById('footer-stat-icon');
    const statText = document.getElementById('footer-stat-text');
    if (statPill && statIcon && statText) {
        let sIdx = 0;
        function showStat(idx) {
            statPill.classList.add('fading');
            setTimeout(() => {
                const s = FOOTER_STATS[idx];
                statIcon.innerHTML        = `<i class="ti ${s.icon}" style="color:${s.color}"></i>`;
                statText.textContent      = s.text;
                statPill.classList.remove('fading');
            }, 380);
        }
        showStat(0);
        setInterval(() => { sIdx = (sIdx + 1) % FOOTER_STATS.length; showStat(sIdx); }, 5000);
    }
});

// ── CURIOUS FACT BUTTON + POPUP CARD ─────────────────────────────
(function() {
    // Facts from www.i-mobyl.eu: icon, text and the page each one comes from.
    // They are shuffled, so the card starts with a different fact each time.
    const FACTS_BY_CITY = {
        salzburg: [
            { icon: 'ti-bike', text: 'Nearly every point in Salzburg is within 5 km of the inner city.', page: 'living-lab-salzburg/' },
            { icon: 'ti-users', text: 'About 120 young people joined the Living Lab kick-off in September 2026.', page: 'kick-off-living-labs-salzburg/' },
            { icon: 'ti-speakerphone', text: 'Young people presented their visions for Salzburg\'s future to local politicians.', page: 'kick-off-living-labs-salzburg/' },
            { icon: 'ti-route', text: 'The Living Lab is linked to the city\'s new Sustainable Urban Mobility Plan.', page: 'researchinformation/' },
            { icon: 'ti-leaf', text: 'Salzburg is striving to become climate neutral by 2040.', page: 'researchinformation/' },
            { icon: 'ti-car', text: 'Salzburg is compact, but still faces challenges from motor traffic and congestion.', page: 'blogbeitrag-living-labs-intro/' },
            { icon: 'ti-palette', text: 'In NetAScore4Teens workshops at a Salzburg school, students also valued green spaces, colours and play.', page: 'rethinking-mobility-through-young-peoples-eyes-3-questions-for-amna/' },
        ],
        guildford: [
            { icon: 'ti-home', text: 'Guildford is a peri-urban town with about 143,600 inhabitants.', page: 'living-lab-guildford/' },
            { icon: 'ti-map-2', text: 'The Living Lab focuses on neighbourhoods in north-west Guildford.', page: 'researchinformation/' },
            { icon: 'ti-school', text: 'Workshops at schools like Kings College explore what keeps students from walking and cycling.', page: 'living-lab-guildford/' },
            { icon: 'ti-bike', text: 'In the UK, girls are less likely than boys to cycle. The Living Lab wants to help change that.', page: 'blogbeitrag-living-labs-intro/' },
            { icon: 'ti-flask', text: 'The University of Surrey facilitates the Guildford Living Lab.', page: 'living-lab-guildford/' },
        ],
        paris: [
            { icon: 'ti-building-skyscraper', text: 'Paris is one of Europe\'s most densely populated metropolises.', page: 'living-lab-paris/' },
            { icon: 'ti-map-2', text: 'About 100 students mapped their daily journeys at the first Paris workshop.', page: 'blog/' },
            { icon: 'ti-mail', text: 'Students in Paris wrote postcards to students in Salzburg.', page: 'kick-off-living-labs-paris/' },
            { icon: 'ti-school', text: 'The "Rue aux écoles" programme has transformed streets around schools.', page: 'blogbeitrag-living-labs-intro/' },
            { icon: 'ti-clock', text: 'Paris is described as a European leader in 15-minute city policies.', page: 'researchinformation/' },
            { icon: 'ti-walk', text: 'Walking and cycling play an important role in everyday mobility in Paris.', page: 'blogbeitrag-living-labs-intro/' },
        ],
        eindhoven: [
            { icon: 'ti-users', text: 'Eindhoven has about 236,000 inhabitants and is known as a leading innovation hub.', page: 'researchinformation/' },
            { icon: 'ti-map-2', text: 'Research here includes neighbourhoods outside the city centre and expatriate families.', page: 'researchinformation/' },
            { icon: 'ti-school', text: 'Schools and youth centres help collect data on how young people travel.', page: 'researchinformation/' },
            { icon: 'ti-building', text: 'Eindhoven University of Technology coordinates the whole i-mobyl project.', page: 'team/' },
        ],
        basel: [
            { icon: 'ti-users', text: 'Basel has about 175,000 inhabitants, and about 867,400 in the metro area.', page: 'researchinformation/' },
            { icon: 'ti-train', text: 'Basel has a well-integrated public transport system that crosses borders.', page: 'researchinformation/' },
            { icon: 'ti-map-2', text: 'Researchers compare young people in the inner city with those in neighbouring towns.', page: 'researchinformation/' },
            { icon: 'ti-school', text: 'Schools and youth centres help collect data on how young people travel.', page: 'researchinformation/' },
        ],
    };
    const FACT_COLORS = ['rgba(45,115,175,0.9)', 'rgba(55,125,65,0.9)', 'rgba(110,85,190,0.9)', 'rgba(165,100,20,0.9)', 'rgba(180,75,70,0.9)'];

    function shuffledFacts(cityKey) {
        const list = [...FACTS_BY_CITY[cityKey]];
        for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
    }

    let FACTS   = shuffledFacts(currentCity);
    let current = 0;

    function renderFact(idx, animate) {
        const card = document.getElementById('map-fact-card');
        const icon = document.getElementById('map-fact-icon');
        const text = document.getElementById('map-fact-text');
        const dots = document.getElementById('map-fact-dots');
        if (!card) return;
        const f = FACTS[idx];

        if (animate) {
            text.classList.add('fading');
            setTimeout(() => apply(), 180);
        } else { apply(); }

        function apply() {
            icon.className   = 'ti ' + f.icon + ' map-fact-icon';
            icon.style.color = 'rgba(255,255,255,0.92)';
            text.textContent = f.text;
            card.style.background   = FACT_COLORS[idx % FACT_COLORS.length];
            document.getElementById('map-fact-link').href = SITE + f.page;
            card.style.backdropFilter = 'blur(14px)';
            card.style.webkitBackdropFilter = 'blur(14px)';
            card.style.borderColor  = 'rgba(255,255,255,0.18)';
            dots.innerHTML = '';
            FACTS.forEach((_, i) => {
                const d = document.createElement('span');
                d.className = 'map-fact-dot' + (i === idx ? ' active' : '');
                dots.appendChild(d);
            });
            if (animate) text.classList.remove('fading');
        }
    }

    const btn   = document.getElementById('map-curious-btn');
    const card  = document.getElementById('map-fact-card');
    const next  = document.getElementById('map-fact-next');
    const close = document.getElementById('map-fact-close');

    function openCard()  { renderFact(current, false); card.classList.add('open'); }
    function closeCard() { card.classList.remove('open'); }

    if (btn) btn.addEventListener('click', e => {
        e.stopPropagation();
        card.classList.contains('open') ? closeCard() : openCard();
    });
    if (next) next.addEventListener('click', e => {
        e.stopPropagation();
        current = (current + 1) % FACTS.length;
        renderFact(current, true);
    });
    if (close) close.addEventListener('click', e => {
        e.stopPropagation();
        closeCard();
    });
    if (card) card.addEventListener('click', e => e.stopPropagation());

    // Click outside closes the card
    document.addEventListener('click', () => closeCard());

    // Bridge for switchCity() (defined in a separate closure) to swap facts
    window.resetCityFacts = function(cityKey) {
        FACTS = shuffledFacts(cityKey);
        current = 0;
        closeCard();
    };
})();

// ── DARK MODE TOGGLE ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const btn   = document.getElementById('dark-toggle');
    const icon  = document.getElementById('dark-toggle-icon');
    const label = document.getElementById('dark-toggle-label');
    let dark    = false;

    function applyDark(on) {
        dark = on;
        document.body.classList.toggle('dark-mode', on);
        if (icon)  icon.className    = on ? 'ti ti-sun'  : 'ti ti-moon';
        if (label) label.textContent = on ? 'Light' : 'Dark';
        const style = on ? 'https://tiles.openfreemap.org/styles/dark' : 'https://tiles.openfreemap.org/styles/positron';
        if (map) {
            // setStyle works any time; layers are re-added via style.load handler
            // diff:false forces a full style replace — diffing between two unrelated
            // style JSONs (positron vs dark) can otherwise leave custom layers broken
            map.setStyle(style, { diff: false });
            // Guard: setStyle can occasionally cause MapLibre to re-insert its own
            // default attribution control, duplicating our custom .map-plain-attrib
            // div. Strip any native control if it appears.
            map.once('styledata', () => {
                document.querySelectorAll('.maplibregl-ctrl-attrib').forEach(el => el.remove());
            });
        }
        localStorage.setItem('imobyl-dark', on ? '1' : '0');
    }

    // Restore preference
    if (localStorage.getItem('imobyl-dark') === '1') applyDark(true);

    if (btn) btn.addEventListener('click', () => applyDark(!dark));
});

// ── ABOUT PILL — toggles Controls / About content in the left panel ──
document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn  = document.getElementById('about-toggle');
    const toggleIcon = document.getElementById('about-toggle-icon');
    const panels = {
        controls: document.getElementById('lp-panel-controls'),
        about:    document.getElementById('lp-panel-about'),
    };
    if (!toggleBtn || !panels.controls || !panels.about) return;

    let showingAbout = false;
    function render() {
        panels.controls.classList.toggle('active', !showingAbout);
        panels.about.classList.toggle('active', showingAbout);
        toggleBtn.classList.toggle('active', showingAbout);
        toggleBtn.setAttribute('aria-expanded', showingAbout ? 'true' : 'false');
        toggleBtn.title = showingAbout ? 'Back to controls' : 'About i-mobyl';
        if (toggleIcon) toggleIcon.className = showingAbout ? 'ti ti-x' : 'ti ti-info-circle';
    }
    toggleBtn.addEventListener('click', () => {
        showingAbout = !showingAbout;
        render();
    });
});

// ── ABOUT PANEL — expandable rows ───────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.about-row-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const row = toggle.closest('.about-row');
            if (!row) return;
            const open = row.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    });
});

function showMapLoadError() {
    const overlay  = document.getElementById('map-loading-overlay');
    const spinner  = document.getElementById('map-loading-spinner');
    const text     = document.getElementById('map-loading-text');
    const reloadBtn= document.getElementById('map-loading-reload-btn');
    if (overlay) overlay.classList.remove('hidden');
    if (spinner) spinner.style.display = 'none';
    if (text) text.textContent = 'Map failed to load. Please check your connection.';
    if (reloadBtn) reloadBtn.style.display = 'inline-block';
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.__mapScriptFailed || typeof maplibregl === 'undefined') {
        console.error('MapLibre GL JS not loaded');
        showMapLoadError();
        return;
    }

    try {

    // =========================================================
    // MOBILE LAYOUT: bottom sheet (road detail) + left icon rail (controls)
    // =========================================================
    // The bottom sheet's HTML/CSS already existed (handle, .expanded /
    // .dragging classes) but had NO JavaScript behind it at all — nothing
    // ever moved content into it or listened for touch drags. Controls
    // (city/mode/filter) now live behind a narrow left icon rail
    // instead of a second sheet tab, so the map and sheet can stay wider.
    const MOBILE_BREAKPOINT = 1024; // matches the CSS @media (max-width:1024px) block
    function isMobile() {
        return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
    }

    // Keeps the rail/popover's top offset in sync with the header's real
    // height (it can vary once the description is relocated into it),
    // instead of hardcoding a guessed pixel value in CSS.
    function syncMobileHeaderHeight() {
        const header = document.querySelector('.header-window');
        if (header) document.documentElement.style.setProperty('--mobile-header-h', header.offsetHeight + 'px');
    }

    let mobileSheetReady   = false;
    let expandMobileSheet  = null;
    let collapseMobileSheet = null;

    function initMobileSheet() {
        if (mobileSheetReady) return;
        const sheet   = document.getElementById('mobile-sheet');
        const handle  = document.getElementById('mobile-sheet-handle');
        const roadPane     = document.getElementById('mobile-pane-road');
        const detailPanel  = document.getElementById('detail-panel');
        const lpIntro      = document.querySelector('.lp-intro');
        const headerWindow = document.querySelector('.header-window');
        if (!sheet || !handle || !roadPane) return;
        mobileSheetReady = true;

        // ── 1) Physically relocate real desktop content (moved, not
        // cloned, so all the existing IDs that showDetail()/showEmpty()/
        // the controls read from keep working unchanged regardless of
        // which parent they live under). ──
        if (detailPanel && roadPane.childElementCount === 0) {
            while (detailPanel.firstChild) roadPane.appendChild(detailPanel.firstChild);
        }
        // "A Teen's Perspective" heading + quote go underneath the logo,
        // as their own row below the header's logo/title row (the dark
        // toggle that used to live inside this block moves to the rail
        // instead — see initMobileNavRail).
        if (lpIntro && headerWindow && lpIntro.parentElement !== headerWindow) {
            lpIntro.id = 'header-mobile-desc';
            headerWindow.appendChild(lpIntro);
        }
        syncMobileHeaderHeight();
        window.addEventListener('resize', syncMobileHeaderHeight);

        // ── 2) Expand / collapse ──
        function expand()   { sheet.classList.add('expanded'); }
        function collapse() { sheet.classList.remove('expanded'); }
        expandMobileSheet   = expand;
        collapseMobileSheet = collapse;

        // ── 3) Drag-to-resize from the handle (touch + mouse, so it also
        // works with mouse-emulated touch in devtools while testing) ──
        const COLLAPSED_VISIBLE = 40; // must match CSS: translateY(calc(100% - 40px))
        let dragStartY      = 0;
        let dragStartOffset = 0;
        let dragMoved       = false;
        let dragging        = false;

        function clientY(e) { return e.touches ? e.touches[0].clientY : e.clientY; }
        function maxOffset() { return sheet.offsetHeight - COLLAPSED_VISIBLE; }

        function dragStart(e) {
            dragging  = true;
            dragMoved = false;
            dragStartY = clientY(e);
            dragStartOffset = sheet.classList.contains('expanded') ? 0 : maxOffset();
            sheet.classList.add('dragging');
            document.addEventListener('touchmove', dragMove, { passive: false });
            document.addEventListener('touchend',  dragEnd);
            document.addEventListener('touchcancel', dragEnd);
            document.addEventListener('mousemove', dragMove);
            document.addEventListener('mouseup',   dragEnd);
        }

        function dragMove(e) {
            if (!dragging) return;
            const dy = clientY(e) - dragStartY;
            if (Math.abs(dy) > 6) dragMoved = true;
            if (e.cancelable) e.preventDefault();
            const next = Math.min(maxOffset(), Math.max(0, dragStartOffset + dy));
            sheet.style.transform = `translateY(${next}px)`;
        }

        function dragEnd() {
            if (!dragging) return;
            dragging = false;
            document.removeEventListener('touchmove', dragMove);
            document.removeEventListener('touchend',  dragEnd);
            document.removeEventListener('touchcancel', dragEnd);
            document.removeEventListener('mousemove', dragMove);
            document.removeEventListener('mouseup',   dragEnd);
            sheet.classList.remove('dragging');

            if (!dragMoved) {
                // A plain tap on the handle — just toggle open/closed.
                sheet.style.transform = '';
                sheet.classList.toggle('expanded');
                return;
            }
            // Snap to whichever end the drag ended closer to.
            const match   = /translateY\(([-\d.]+)px\)/.exec(sheet.style.transform);
            const current = match ? parseFloat(match[1]) : dragStartOffset;
            sheet.style.transform = '';
            sheet.classList.toggle('expanded', current < maxOffset() * 0.4);
        }

        handle.addEventListener('touchstart', dragStart, { passive: true });
        handle.addEventListener('mousedown',  dragStart);
    }

    // Left icon rail — the mobile replacement for the old "Controls" tab.
    // Each button relocates (not clones) one .panel-section from the
    // desktop panel into a shared popover, so all the section's existing
    // wiring (chip clicks, slider, etc.) keeps working unchanged.
    let mobileNavReady = false;
    function initMobileNavRail() {
        if (mobileNavReady) return;
        const rail    = document.getElementById('mobile-nav-rail');
        const popover = document.getElementById('mobile-nav-popover');
        const title   = document.getElementById('mobile-nav-popover-title');
        const body    = document.getElementById('mobile-nav-popover-body');
        const closeBtn = document.getElementById('mobile-nav-popover-close');
        if (!rail || !popover || !title || !body) return;
        mobileNavReady = true;

        // The dark-mode toggle moves in here too, above City — it's a
        // persistent control like the others, not tied to any one
        // popover section. Its click handler (in the DARK MODE TOGGLE
        // block near the top of this file) is bound to its #id, so it
        // keeps working unchanged regardless of which parent it's in.
        const darkToggle = document.getElementById('dark-toggle');
        if (darkToggle && darkToggle.parentElement !== rail) {
            darkToggle.classList.add('mobile-nav-btn');
            darkToggle.removeAttribute('title');
            rail.insertBefore(darkToggle, rail.firstChild);
        }

        const SECTIONS = {
            about:   { label: 'About',        selector: '.sec-about' },
            city:    { label: 'City',        selector: '.sec-city' },
            explore: { label: 'Mode',         selector: '.sec-explore' },
            filter:  { label: 'Filter by score', selector: '.sec-filter' },
        };
        const buttons = [...rail.querySelectorAll('.mobile-nav-btn[data-target]')];
        let openKey = null;

        // Each section's true original parent + next sibling, captured once
        // up front — not a single shared "panel-content" home. Some sections
        // (the Controls-tab ones) live nested inside #lp-panel-controls on
        // desktop; returning them to a blanket shared parent would flatten
        // them out of that wrapper and break the desktop Controls/About tab
        // switcher if the window is later resized back up past the mobile
        // breakpoint. Returning each section to its own recorded parent/
        // position keeps desktop structure intact no matter what mobile did.
        const originalHome = new Map();
        Object.keys(SECTIONS).forEach(key => {
            const el = document.querySelector(SECTIONS[key].selector);
            if (el) originalHome.set(key, { parent: el.parentNode, next: el.nextSibling });
        });

        function returnSection(key) {
            const home = originalHome.get(key);
            if (!home) return;
            const section = document.querySelector(SECTIONS[key].selector);
            if (!section) return;
            if (home.next && home.next.parentNode === home.parent) home.parent.insertBefore(section, home.next);
            else home.parent.appendChild(section);
        }

        function closePopover() {
            if (openKey) returnSection(openKey);
            popover.classList.remove('show');
            buttons.forEach(b => b.classList.remove('active'));
            openKey = null;
        }

        function openSection(key) {
            const cfg = SECTIONS[key];
            const section = document.querySelector(cfg.selector);
            if (!section) return;
            // Send back whatever was previously open before bringing the
            // new one in — this was the actual bug: sections were only
            // ever appended, never removed, so every section anyone had
            // opened stayed piled up in the popover together.
            if (openKey) returnSection(openKey);
            body.appendChild(section);
            title.textContent = cfg.label;
            buttons.forEach(b => b.classList.toggle('active', b.dataset.target === key));
            popover.classList.add('show');
            openKey = key;
        }

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.target;
                if (openKey === key) { closePopover(); return; }
                openSection(key);
            });
        });
        if (closeBtn) closeBtn.addEventListener('click', closePopover);
    }

    // Move content in only when we're actually on a mobile layout — the
    // desktop panels must keep their content when the sheet isn't in use.
    if (isMobile()) { initMobileSheet(); initMobileNavRail(); }
    let mobileLayoutState = isMobile();
    window.addEventListener('resize', () => {
        const nowMobile = isMobile();
        if (nowMobile && !mobileLayoutState) { initMobileSheet(); initMobileNavRail(); }
        mobileLayoutState = nowMobile;
    });

    // =========================================================
    // "WORKS BETTER ON DESKTOP" TIP
    // =========================================================
    // The banner and its .show CSS both already existed, but nothing ever
    // added the .show class or wired the close button — so it never
    // actually appeared.
    (function initDesktopTip() {
        const tip      = document.getElementById('map-desktop-tip');
        const closeBtn = document.getElementById('map-desktop-tip-close');
        const introOverlay = document.getElementById('intro-overlay');
        if (!tip) return;
        let dismissed = false;
        try { dismissed = sessionStorage.getItem('desktopTipDismissed') === '1'; } catch (e) {}

        function reveal() {
            if (isMobile() && !dismissed) tip.classList.add('show');
        }
        // If the intro overlay is already gone (or missing), show shortly
        // after load; otherwise wait for the user to actually dismiss it
        // first, so the tip doesn't fire while still hidden behind it.
        const introVisible = introOverlay && introOverlay.style.display !== 'none';
        if (introVisible) {
            document.addEventListener('introDismissed', () => setTimeout(reveal, 400), { once: true });
        } else {
            setTimeout(reveal, 1400);
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                tip.classList.remove('show');
                try { sessionStorage.setItem('desktopTipDismissed', '1'); } catch (e) {}
            });
        }
    })();

    // ── CITY TILES ────────────────────────────────────────────
    // cityData describes the current city's tile file once it has been checked.
    let cityData    = null;
    let cityRequest = 0;
    const cityCache = {};
    let clearPin    = () => {}; // replaced once the map has loaded

    async function checkCityTiles(cityKey) {
        if (cityCache[cityKey]) return cityCache[cityKey];
        const url = new URL(CITIES[cityKey].tiles, window.location.href).href;
        try {
            const archive = new pmtiles.PMTiles(url);
            await archive.getHeader();
            const meta   = await archive.getMetadata();
            const layers = ((meta && meta.vector_layers) || []).map(l => l.id);
            const layer  = layers.find(id => /edges/.test(id)) || layers[0];
            if (!layer) throw new Error('no vector layer in ' + url);
            window.pmtilesProtocol.add(archive);
            return (cityCache[cityKey] = { status: 'ready', url, layer });
        } catch (e) {
            console.warn('Tiles for ' + cityKey + ' not available:', e.message);
            return { status: /\b404\b/.test(e.message) ? 'missing' : 'error' };
        }
    }

    function setCityStatus(text) {
        const el = document.getElementById('city-status');
        if (!el) return;
        el.textContent   = text || '';
        el.style.display = text ? 'block' : 'none';
    }

    function renderCityInfo() {
        const cfg  = CITIES[currentCity];
        const note = document.getElementById('city-note');
        if (note) note.innerHTML = cfg.role +
            ' · <a href="' + cfg.link + '" target="_blank" rel="noopener">Learn more</a>';
        const hud = document.getElementById('fs-hud-city');
        if (hud) hud.textContent = cfg.label;
        document.getElementById('city-trigger-name').textContent    = cfg.label;
        document.getElementById('city-trigger-country').textContent = cfg.country;
        document.querySelectorAll('.city-option').forEach(o => {
            o.setAttribute('aria-selected', o.dataset.city === currentCity ? 'true' : 'false');
        });
    }

    // ── CITY MENU, grouped by each city's role in the project ──
    (function initCityMenu() {
        const picker  = document.getElementById('city-picker');
        const trigger = document.getElementById('city-trigger');
        const menu    = document.getElementById('city-menu');

        [['Living Lab', 'Living Labs'], ['Evidence Base City', 'Evidence Base Cities']].forEach(([role, heading]) => {
            const group = document.createElement('div');
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', heading);
            group.innerHTML = '<div class="city-group-title" aria-hidden="true">' + heading + '</div>' +
                Object.keys(CITIES).filter(k => CITIES[k].role === role).map(k =>
                    '<div class="city-option" role="option" id="city-option-' + k + '" data-city="' + k + '">' +
                        '<span class="city-text"><strong>' + CITIES[k].label + '</strong><small>' + CITIES[k].country + '</small></span>' +
                        '<i class="ti ti-check"></i>' +
                    '</div>').join('');
            menu.appendChild(group);
        });
        const options = [...menu.querySelectorAll('.city-option')];
        let active = 0;

        function setActive(i) {
            active = (i + options.length) % options.length;
            options.forEach((o, n) => o.classList.toggle('active', n === active));
            menu.setAttribute('aria-activedescendant', options[active].id);
            if (picker.classList.contains('open')) options[active].scrollIntoView({ block: 'nearest' });
        }
        function open() {
            picker.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
            setActive(options.findIndex(o => o.dataset.city === currentCity));
            menu.focus({ preventScroll: true });
        }
        function close(returnFocus) {
            picker.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            if (returnFocus) trigger.focus({ preventScroll: true });
        }
        function choose(option) {
            close(true);
            switchCity(option.dataset.city);
        }

        trigger.addEventListener('click', () => picker.classList.contains('open') ? close(true) : open());
        trigger.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
        });
        options.forEach((o, i) => {
            o.addEventListener('click', () => choose(o));
            o.addEventListener('mousemove', () => { if (i !== active) setActive(i); });
        });
        menu.addEventListener('keydown', e => {
            if      (e.key === 'ArrowDown') setActive(active + 1);
            else if (e.key === 'ArrowUp')   setActive(active - 1);
            else if (e.key === 'Home')      setActive(0);
            else if (e.key === 'End')       setActive(options.length - 1);
            else if (e.key === 'Enter' || e.key === ' ') choose(options[active]);
            else if (e.key === 'Escape')    close(true);
            else if (e.key === 'Tab')       { close(true); return; }
            else return;
            e.preventDefault();
        });
        document.addEventListener('pointerdown', e => { if (!picker.contains(e.target)) close(false); });
    })();
    renderCityInfo();

    // =========================================================
    // ALL INDICATORS — full list with definitions
    // =========================================================
    // =========================================================
    // INDICATOR DEFINITIONS — per mode, from YAML profiles
    // =========================================================

    // WALKABILITY (profile_walk_kids.yml) — all weighted indicators
    const WALK_INDICATORS = [
        // SAFETY
        { group:'safety',  key:'pedestrian_infrastructure_ft', label:'Foot Infrastructure', icon:'ti-walk',             color:'ind-slate',  weight:0.4,
          def:'Presence and type of pedestrian infrastructure ; footways, sidewalks, pedestrian areas. The single most important safety indicator for walking children.' },
        { group:'safety',  key:'road_category',                label:'Road Category',       icon:'ti-road',             color:'ind-pink',   weight:0.4,
          def:'Road classification from primary to pedestrian-only. Residential and calmed streets score highest for child pedestrian safety.' },
        { group:'safety',  key:'max_speed_greatest',           label:'Max Speed Nearby',    icon:'ti-gauge-2',          color:'ind-coral',  weight:0.3,
          def:'Highest speed on nearby roads. Adjacent fast roads affect how safe children feel even when walking on a quiet street. It is also proxy for traffic volume.' },
        { group:'safety',  key:'lighting',                     label:'Street lighting',     icon:'ti-bulb',             color:'ind-amber',  weight:0.3,
          def:'Presence of street lighting. Critical for safety at night and during dark winter mornings and evenings when children travel to and from school.' },
        { group:'safety',  key:'crossings',                    label:'Crossings',           icon:'ti-arrows-cross',     color:'ind-pink',   weight:0.2,
          def:'Number of pedestrian crossings nearby. Safe crossings are essential for children to reach school, parks and shops independently.' },
        { group:'safety',  key:'number_lanes_ft',              label:'Number of lanes',     icon:'ti-layout-columns',   color:'ind-slate',  weight:0.1,
          def:'Number of traffic lanes. More lanes mean longer crossing distances and more traffic ; both increase risk for child pedestrians.' },
        { group:'safety',  key:'traffic_calming',              label:'Traffic Calming',     icon:'ti-shield-check',     color:'ind-green',  weight:0,
          def:'Presence of traffic calming measures such as speed bumps, chicanes, or raised tables. These slow vehicles and make streets safer for children on foot.' },
        { group:'safety',  key:'designated_route_ft',          label:'Designated Route',    icon:'ti-route-square',     color:'ind-blue',   weight:0,
          def:'Whether this segment is part of an official pedestrian or school route. Designated routes are typically safer, better maintained and signposted.' },
        // COMFORT
        { group:'comfort', key:'gradient_ft',                  label:'Gradient',            icon:'ti-trending-up',      color:'ind-coral',  weight:0.3,
          def:'Steepness of the road. Steep slopes are demanding for young children and pushchairs. Flat routes strongly encourage active travel.' },
        { group:'comfort', key:'greenness',                    label:'Greenery',            icon:'ti-trees',            color:'ind-green',  weight:0.3,
          def:'Proportion of greenery surrounding the segment. Workshop findings show greenery is the top thing teens notice and want on streets.' },
        { group:'comfort', key:'noise',                        label:'Quietness',           icon:'ti-ear',              color:'ind-teal',   weight:0.3,
          def:'Ambient noise level. Nearly half of the teens from workshops identified noise as a negative aspect of their school journey.' },
        { group:'comfort', key:'water',                        label:'Water nearby',        icon:'ti-droplet',          color:'ind-blue',   weight:0.4,
          def:'Proximity to rivers, streams or fountains. Water features make streets more engaging and pleasant; children are naturally drawn to them.' },
        { group:'comfort', key:'buildings',                    label:'Buildings',           icon:'ti-building',         color:'ind-slate',  weight:0.1,
          def:'Density of surrounding buildings. Building density is used as a proxy for access to destinations, with higher values indicating a greater concentration of nearby services and activities.' },
        { group:'comfort', key:'width',                        label:'Path width',          icon:'ti-arrows-horizontal',color:'ind-teal',   weight:0,
          def:'Width of the footpath or road. Wider paths give children more space to walk side by side, pass others safely, and feel less crowded.' },
        { group:'comfort', key:'parking',                      label:'On-street parking',   icon:'ti-parking',          color:'ind-coral',  weight:0,
          def:'Presence of on-street parking. Parked cars reduce visibility at crossings and can make footpaths feel narrower and less safe for children.' },
        { group:'comfort', key:'pavement',                     label:'Pavement surface',    icon:'ti-road-off',         color:'ind-amber',  weight:0,
          def:'Surface quality of the footpath. Smooth, well-maintained surfaces are safer and more comfortable; especially for younger children and those with pushchairs.' },
        { group:'comfort', key:'comfort_facilities',           label:'Rest facilities',     icon:'ti-armchair',         color:'ind-blue',   weight:0.1,
          def:'Comfort facilities like benches, shades, rest spots and shelters. Rest spots give children and caregivers places to pause on longer routes.' },
        // JOY
        { group:'joy',     key:'play_and_outdoor',             label:'Play & outdoor',      icon:'ti-mood-kid',         color:'ind-green',  weight:0.2,
          def:'Number of play areas and outdoor activity spaces nearby. Play spots transform a boring route into an adventure; key finding from workshops.' },
        { group:'joy',     key:'sights',                       label:'Sights & landmarks',  icon:'ti-eye',              color:'ind-purple', weight:0,
          def:'Points of interest and landmarks along the route. Interesting streets feel shorter and more enjoyable.' },
        { group:'joy',     key:'eating_facilities',            label:'Eating spots',        icon:'ti-tools-kitchen',    color:'ind-amber',  weight:0.1,
          def:'Cafes, kiosks, supermarkets and food shops nearby. In workshops with Teens, a supermarket (SPAR) was the most cited positive landmark on the school street.' },
        { group:'joy',     key:'attractiveness',               label:'Attractiveness',      icon:'ti-sparkles',         color:'ind-purple', weight:0,
          def:'Overall visual and sensory attractiveness of the street environment. Attractive streets motivate children to walk and make journeys feel shorter and more enjoyable.' },
    ];

    // BIKEABILITY (profile_bike_kids.yml)
    const BIKE_INDICATORS = [
        // SAFETY
        { group:'safety',  key:'bicycle_infrastructure_ft',    label:'Bike infrastructure', icon:'ti-bike',             color:'ind-blue',   weight:0.2,
          def:'Type of cycling facility: dedicated cycle path, shared lane, or none. A protected bike way is essential for children to cycle independently.' },
        { group:'safety',  key:'road_category',                label:'Road category',       icon:'ti-road',             color:'ind-pink',   weight:0.3,
          def:'Road classification. Residential and calmed streets are safest for child cyclists — well separated from fast-moving traffic.' },
        { group:'safety',  key:'lighting',                     label:'Street lighting',     icon:'ti-bulb',             color:'ind-amber',  weight:0.3,
          def:'Presence of street lighting. Lit routes give children and parents confidence to cycle in darker conditions.' },
        { group:'safety',  key:'designated_route_ft',          label:'Designated route',    icon:'ti-route-square',     color:'ind-blue',   weight:0.1,
          def:'Whether this is part of an official cycling route. Designated routes are better maintained and signposted for cyclists.' },
        { group:'safety',  key:'max_speed_ft',                 label:'Speed limit',         icon:'ti-gauge',            color:'ind-coral',  weight:0.1,
          def:'Maximum permitted vehicle speed. At 30 km/h survival chances in a collision are far higher than at 50+ km/h.' },
        { group:'safety',  key:'traffic_calming',              label:'Traffic calming',     icon:'ti-shield-check',     color:'ind-green',  weight:0,
          def:'Traffic calming measures such as speed bumps or raised junctions. These reduce vehicle speeds and make cycling safer for children.' },
        { group:'safety',  key:'number_lanes_ft',              label:'Number of lanes',     icon:'ti-layout-columns',   color:'ind-slate',  weight:0,
          def:'Number of traffic lanes. More lanes mean more traffic streams to cross and a more intimidating environment for child cyclists.' },
        // COMFORT
        { group:'comfort', key:'parking',                      label:'On-street parking',   icon:'ti-parking',          color:'ind-coral',  weight:0.1,
          def:'Whether on-street parking is allowed. Parked cars block sightlines and open doors unexpectedly — a real hazard for child cyclists.' },
        { group:'comfort', key:'pavement',                     label:'Pavement surface',    icon:'ti-road-off',         color:'ind-amber',  weight:0.1,
          def:'Surface type. Smooth surfaces matter for child cyclists — rough cobbles slow them and can cause falls.' },
        { group:'comfort', key:'gradient_ft',                  label:'Gradient',            icon:'ti-trending-up',      color:'ind-coral',  weight:0.1,
          def:'Steepness of the road. Steep hills are hard to cycle up and dangerous to descend — flat routes are strongly preferred for children.' },
        { group:'comfort', key:'width',                        label:'Path width',          icon:'ti-arrows-horizontal',color:'ind-teal',   weight:0,
          def:'Width of the cycling infrastructure. Wider paths allow children to cycle side by side and overtake safely without veering into traffic.' },
        { group:'comfort', key:'buildings',                    label:'Buildings',           icon:'ti-building',         color:'ind-slate',  weight:0,
          def:'Density of surrounding buildings. Built-up areas can create wind tunnels and blind corners — less dense environments are more comfortable for cycling.' },
        { group:'comfort', key:'greenness',                    label:'Greenery',            icon:'ti-trees',            color:'ind-green',  weight:0,
          def:'Green surroundings alongside the route. Greenery makes cycling more pleasant and can provide shade on hot days.' },
        { group:'comfort', key:'water',                        label:'Water nearby',        icon:'ti-droplet',          color:'ind-blue',   weight:0,
          def:'Proximity to water features. Interesting environments make cycling feel less like effort — children report water as a highlight of their routes.' },
        { group:'comfort', key:'noise',                        label:'Quietness',           icon:'ti-ear',              color:'ind-teal',   weight:0,
          def:'Ambient noise level. Quieter streets are less stressful and make it easier for child cyclists to hear approaching vehicles.' },
        { group:'comfort', key:'comfort_facilities',           label:'Rest facilities',     icon:'ti-armchair',         color:'ind-blue',   weight:0,
          def:'Benches, shelters and rest spots. Useful for longer cycling trips so children can take breaks and stay hydrated.' },
        // JOY
        { group:'joy',     key:'sights',                       label:'Sights & landmarks',  icon:'ti-eye',              color:'ind-purple', weight:0.4,
          def:'Number of points of interest nearby. Interesting streets reduce boredom — the top finding from the SALIS workshops.' },
        { group:'joy',     key:'play_and_outdoor',             label:'Play & outdoor',      icon:'ti-mood-kid',         color:'ind-green',  weight:0,
          def:'Play areas and outdoor spaces along the route. For children, a bike ride is much more appealing if it passes interesting places to stop.' },
        { group:'joy',     key:'attractiveness',               label:'Attractiveness',      icon:'ti-sparkles',         color:'ind-purple', weight:0,
          def:'Overall visual attractiveness of the street. Beautiful, varied environments make cycling feel like an exploration rather than a chore.' },
        { group:'joy',     key:'eating_facilities',            label:'Eating spots',        icon:'ti-tools-kitchen',    color:'ind-amber',  weight:0,
          def:'Food shops and kiosks nearby. A bakery or kiosk on the route is a motivating landmark — children cited these as highlights in SALIS workshops.' },
    ];

    function getIndicators() {
        return currentMode === 'walkability' ? WALK_INDICATORS : BIKE_INDICATORS;
    }

    const GROUPS = [
        { id:'safety',  label:'Safety',  color:'#E24B4A' },
        { id:'comfort', label:'Comfort', color:'#EF9F27' },
        { id:'joy',     label:'Joy',     color:'#9B59B6' },
    ];

    // =========================================================
    // MODEL WEIGHTS — copied exactly from profile_walk_kids.yml / profile_bike_kids.yml
    // Used to reconstruct exact per-indicator sub-scores from the tile's
    // index_walk_ft_explanation / index_bike_ft_explanation fields.
    // =========================================================
    const MODEL_WEIGHTS = {
        walkability: {
            pedestrian_infrastructure: 0.4, road_category: 0.4, max_speed_greatest: 0.3,
            gradient: 0.3, number_lanes: 0.1, crossings: 0.2, buildings: 0.1,
            greenness: 0.3, water: 0.4, noise: 0.3, lighting: 0.3,
            play_and_outdoor: 0.2, attractiveness: 0.1, comfort_facilities: 0.1, eating_facilities: 0.1,
        },
        bikeability: {
            bicycle_infrastructure: 0.2, designated_route: 0.1, road_category: 0.3,
            max_speed: 0.1, parking: 0.1, pavement: 0.1, gradient: 0.1,
            sights: 0.4, lighting: 0.3, play_and_outdoor: 0.2, attractiveness: 0.1,
            comfort_facilities: 0.1, eating_facilities: 0.1,
        }
    };

    // Maps this dashboard's indicator keys (e.g. 'pedestrian_infrastructure_ft')
    // to the base name used in the YAML / tile explanation object (e.g. 'pedestrian_infrastructure').
    function toModelKey(key) {
        return key.replace(/_ft$/, '');
    }

    // Parses index_walk_ft_explanation / index_bike_ft_explanation for the
    // currently selected mode. Tolerates the field being a JSON string or
    // already a parsed object (tile encoding can vary).
    function getExplanationObj(props) {
        const field = currentMode === 'walkability' ? props.index_walk_ft_explanation : props.index_bike_ft_explanation;
        if (!field) return null;
        if (typeof field === 'object') return field;
        try { return JSON.parse(field); } catch (e) { return null; }
    }

    // Returns { value, source } where source is 'model' (exact, reconstructed
    // from the real NetAScore explanation field) or 'estimated' (fallback via
    // normaliseField for indicators the model doesn't report per-road).
    function getIndicatorScore(def, props) {
        const modelKey = toModelKey(def.key);
        const weights  = MODEL_WEIGHTS[currentMode];
        const expl     = getExplanationObj(props);

        if (expl && weights && Object.prototype.hasOwnProperty.call(expl, modelKey) && weights[modelKey]) {
            const totalActiveWeight = Object.keys(expl).reduce((sum, k) => sum + (weights[k] || 0), 0);
            const contribution = expl[modelKey];
            if (totalActiveWeight > 0 && typeof contribution === 'number') {
                const subscore = contribution * totalActiveWeight / weights[modelKey];
                return { value: Math.max(0, Math.min(1, subscore)), source: 'model' };
            }
        }
        const norm = normaliseField(def.key, props[def.key], props);
        return { value: norm, source: norm === null ? null : 'estimated' };
    }


    function normaliseField(key, raw, allProps) {
        if (raw === null || raw === undefined || raw === '') return null;
        const CAT = {
            bicycle_infrastructure_ft: {
                bicycle_way:1, mixed_way:0.9, mixed_way_non_designated:0.9,
                bicycle_road:0.85, bicycle_lane:0.75, bus_lane:0.75,
                shared_lane:0.5, undefined:0.2, no:0, no_separate:0
            },
            pedestrian_infrastructure_ft: {
                pedestrian_area:1, pedestrian_way:1, mixed_way:0.5,
                mixed_way_non_designated:0.5, stairs:0.3, sidewalk:0.85,
                no:0, no_separate:0
            },
            designated_route_ft: { international:1, national:0.9, regional:0.85, local:0.8, unknown:0.8, no:0 },
            road_category:       currentMode==='walkability'
                ? { no_mit:1, calmed:0.9, service:0.85, residential:0.8, secondary:0.2, primary:0, path:1 }
                : { no_mit:1, calmed:0.9, service:0.85, residential:0.8, secondary:0.2, primary:0 },
            parking:             { forbidden:1, implicit:0.5, allowed:0 },
            pavement:            { asphalt:1, gravel:0.75, soft:0.4, cobble:0 },
            lighting:            { yes:1, intermittent:0.5, no:0 },
        };
        if (CAT[key]) {
            const v = String(raw).toLowerCase().trim().replace(/ /g,'_');
            const m = CAT[key][v];
            return m !== undefined ? m : null;
        }
        if (['bridge','tunnel','stairs','access_bicycle_ft','access_pedestrian_ft'].includes(key))
            return (raw === true || raw === 'true') ? 1 : 0;
        const num = parseFloat(raw);
        if (isNaN(num)) return null;
        switch (key) {
            case 'greenness':        return num > 75 ? 1 : num > 50 ? 0.9 : num > 25 ? 0.8 : num > 0 ? 0.7 : 0;
            case 'water':            return num > 0 ? 1 : 0;
            case 'sights':           return num > 0 ? 1 : 0;
            case 'attractiveness':   return num > 0 ? 1 : 0;
            case 'traffic_calming': return num > 0 ? Math.min(1, num/3)  : 0; // not in official YAML profile yet — placeholder pending model support
            case 'play_and_outdoor': return num > 0 ? 1 : 0;
            case 'eating_facilities':return num > 0 ? 1 : 0;
            case 'facilities':       return num > 0 ? 1 : 0;
            case 'comfort_facilities':return num > 0 ? 1 : 0;
            case 'benches':          return num > 0 ? 1 : 0;
            case 'crossings': {
                // YAML: >0 crossings -> 1. At 0 crossings, the real model looks at
                // road_category instead: primary/secondary/missing -> 0, residential -> 0.5, else -> 1.
                if (num > 0) return 1;
                const rc = String((allProps && allProps.road_category) || '').toLowerCase();
                if (rc === 'primary' || rc === 'secondary' || rc === '') return 0;
                if (rc === 'residential') return 0.5;
                return 1;
            }
            case 'noise':            return num > 70 ? 0 : num > 55 ? 0.6 : num > 10 ? 0.8 : 1;
            case 'max_speed_ft': case 'max_speed_greatest':
                return num >= 100 ? 0 : num >= 80 ? 0.2 : num >= 70 ? 0.3 : num >= 60 ? 0.4 : num >= 50 ? 0.6 : num >= 30 ? 0.85 : num > 0 ? 0.9 : 1;
            case 'gradient_ft': {
                // Walk profile: 0,1→1; 2→0.7; 3→0.5; 4→0.25 (gentler penalty)
                // Bike profile: 0→0.9; -1→1; 1→0.5; 2→0.4; 3→0.25; 4→0
                const gWalk = {4:0.25, 3:0.5, 2:0.7, 1:1, 0:1, '-1':1, '-2':0.7, '-3':0.5, '-4':0.25};
                const gBike = {4:0, 3:0.25, 2:0.4, 1:0.5, 0:0.9, '-1':1, '-2':0.95, '-3':0.35, '-4':0};
                const gMap  = currentMode === 'walkability' ? gWalk : gBike;
                const r = gMap[String(Math.round(num))];
                return r !== undefined ? r : 0.5;
            }
            case 'width':           return num > 5 ? 1 : num > 4 ? 0.9 : num > 3 ? 0.85 : num > 2 ? 0.5 : 0;
            case 'number_lanes_ft': return num > 4 ? 0 : num > 3 ? 0.1 : num > 2 ? 0.2 : num > 1 ? 0.5 : 1;
            case 'buildings':       return num >= 80 ? 0 : num > 60 ? 0.2 : num > 40 ? 0.4 : num > 20 ? 0.6 : num > 0 ? 0.8 : 1;
            default: return null;
        }
    }

    function fmtValue(key, raw) {
        if (raw === null || raw === undefined || raw === '') return '–';
        if (raw === true  || raw === 'true')  return 'Yes';
        if (raw === false || raw === 'false') return 'No';
        const CAT = ['bicycle_infrastructure_ft','pedestrian_infrastructure_ft','designated_route_ft','road_category','parking','pavement','lighting'];
        if (CAT.includes(key)) return String(raw).replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase());
        const num = parseFloat(raw); if (isNaN(num)) return String(raw);
        if (['max_speed_ft','max_speed_greatest'].includes(key)) return num + ' km/h';
        if (key === 'width')       return num.toFixed(1) + ' m';
        if (key === 'noise')       return num.toFixed(0) + ' dB';
        if (['greenness','water','buildings'].includes(key)) return num + '%';
        if (key === 'gradient_ft') return (num > 0 ? '+' : '') + num;
        if (key === 'traffic_calming') return num > 0 ? num + ' measures' : 'None';
        return num % 1 === 0 ? String(num) : num.toFixed(1);
    }

    function scoreColor(v) {
        if (v === null || v === undefined || isNaN(v)) return '#9ca3af';
        if (v <= 0.20) return '#E24B4A'; if (v <= 0.40) return '#EF9F27';
        if (v <= 0.60) return '#F5C518'; if (v <= 0.80) return '#97C459';
        return '#378ADD';
    }

    function scoreLabel(v) {
        if (v === null || v === undefined || isNaN(v)) return 'No data';
        if (v <= 0.20) return 'Poor'; if (v <= 0.40) return 'Average';
        if (v <= 0.60) return 'Moderate'; if (v <= 0.80) return 'Good';
        return 'Excellent';
    }

    // =========================================================
    // THRESHOLD — gradient slider + 5 emoji chips
    // =========================================================
    // True tier boundaries — deliberately matching scoreColor()/scoreLabel()'s
    // own <=0.20/<=0.40/<=0.60/<=0.80 classification EXACTLY. Each tier's
    // filter is built as (min, max] — exclusive lower bound (except Poor,
    // which starts at 0 inclusive), inclusive upper bound — so a road is
    // never colored one tier while the filter counts it as a different one
    // (the earlier bug: 0.605 passed the "< 0.61" filter for Moderate but
    // scoreColor colored it Good, since 0.605 > 0.60).
    const CHIP_RANGES = [
        { min:0.0,  max:0.20, label:'0.00 – 0.20' },  // Poor
        { min:0.20, max:0.40, label:'0.21 – 0.40' },  // Average
        { min:0.40, max:0.60, label:'0.41 – 0.60' },  // Moderate
        { min:0.60, max:0.80, label:'0.61 – 0.80' },  // Good
        { min:0.80, max:1.00, label:'0.81 – 1.00' },  // Excellent
    ];
    let thresholdMax  = 1.0;
    let thresholdLabel = null; // set when a chip/snap is active, for exact display text

    function applyThreshold() {
        const el = document.getElementById('threshold-value');
        if (el) el.textContent = (threshold === 0.0 && thresholdMax === 1.0)
            ? 'All routes'
            : (thresholdLabel || (threshold.toFixed(2) + ' – ' + thresholdMax.toFixed(2)));
        const mk = document.getElementById('legend-marker');
        if (mk) mk.style.left = (threshold * 100).toFixed(1) + '%';
        const lid  = currentMode === 'walkability' ? 'walkability-layer' : 'bikeability-layer';
        const prop = currentMode === 'walkability' ? 'index_walk_ft' : 'index_bike_ft';
        if (map && map.getLayer(lid)) {
            if (threshold === 0.0 && thresholdMax === 1.0) map.setFilter(lid, null);
            else if (thresholdMax < 1.0) {
                // Exclusive lower bound (>) except for the Poor tier, whose
                // true min is 0 and must stay inclusive (>=).
                const lowerOp = threshold === 0.0 ? '>=' : '>';
                map.setFilter(lid, ['all', [lowerOp,['get',prop],threshold], ['<=',['get',prop],thresholdMax]]);
            }
            else map.setFilter(lid, ['>=', ['get', prop], threshold]);
        }
    }

    document.querySelectorAll('.face-chip').forEach((chip, i) => {
        chip.addEventListener('click', () => {
            const already = chip.classList.contains('fc-active');
            document.querySelectorAll('.face-chip').forEach(c => c.classList.remove('fc-active'));
            if (already) {
                threshold = 0.0; thresholdMax = 1.0; thresholdLabel = null;
                document.getElementById('clear-filter').style.display = 'none';
            } else {
                chip.classList.add('fc-active');
                threshold      = CHIP_RANGES[i].min;
                thresholdMax   = CHIP_RANGES[i].max;
                thresholdLabel = CHIP_RANGES[i].label;
                document.getElementById('clear-filter').style.display = 'block';
            }
            applyThreshold();
            // Deselect pinned road when filter changes — it may no longer be visible
            clearPin();
        });
    });

    document.getElementById('clear-filter-btn').addEventListener('click', () => {
        document.querySelectorAll('.face-chip').forEach(c => c.classList.remove('fc-active'));
        threshold = 0.0; thresholdMax = 1.0; thresholdLabel = null;
        document.getElementById('clear-filter').style.display = 'none';
        applyThreshold();
        clearPin();
    });

    let thresholdTimer = null;
    function applyThresholdDebounced() {
        clearTimeout(thresholdTimer);
        thresholdTimer = setTimeout(applyThreshold, 80);
    }

    const qualityTrack = document.getElementById('quality-track');
    if (qualityTrack) {
        let dragging = false;
        function handleSlider(e) {
            const r = qualityTrack.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            threshold = Math.round(Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * 100) / 100;
            thresholdMax = 1.0;
            thresholdLabel = null;
            document.querySelectorAll('.face-chip').forEach(c => c.classList.remove('fc-active'));
            document.getElementById('clear-filter').style.display = 'none';
            // update thumb position immediately, debounce the map filter
            const mk = document.getElementById('legend-marker');
            if (mk) mk.style.left = (threshold * 100).toFixed(1) + '%';
            const el = document.getElementById('threshold-value');
            if (el) el.textContent = threshold === 0.0 ? 'All routes' : threshold.toFixed(2) + ' – 1.00';
            applyThresholdDebounced();
        }
        qualityTrack.addEventListener('click',      handleSlider);
        qualityTrack.addEventListener('mousedown',  () => { dragging = true; });
        document.addEventListener('mousemove', e => { if (dragging) handleSlider(e); });
        document.addEventListener('mouseup',   () => { if (dragging) { dragging = false; applyThreshold(); } });
    }

    document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode; if (mode === currentMode) return;
            currentMode = mode;
            threshold = 0.0; thresholdMax = 1.0; thresholdLabel = null; // show all routes for the new mode
            document.querySelectorAll('.face-chip').forEach(c => c.classList.remove('fc-active'));
            document.getElementById('clear-filter').style.display = 'none';
            document.querySelectorAll('.mode-btn[data-mode]').forEach(b => b.classList.remove('active-walk','active-bike'));
            btn.classList.add(mode === 'walkability' ? 'active-walk' : 'active-bike');
            // Update fullscreen HUD mode label
            const fsMode = document.getElementById('fs-hud-mode');
            if (fsMode) fsMode.innerHTML = mode === 'walkability'
                ? '<i class="ti ti-walk"></i> Walkability'
                : '<i class="ti ti-bike"></i> Bikeability';
            if (map && map.getLayer('walkability-layer')) {
                map.setLayoutProperty('walkability-layer', 'visibility', mode === 'walkability' ? 'visible' : 'none');
                map.setLayoutProperty('bikeability-layer', 'visibility', mode === 'bikeability' ? 'visible' : 'none');
            }
            if (map && map.getLayer('highlight-layer-inner')) {
                map.setPaintProperty('highlight-layer-inner', 'line-color', highlightColorExpr());
            }
            applyThreshold();
            if (currentProps) showDetail(currentProps);
        });
    });

    document.querySelectorAll('.chart-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active'); currentChartType = tab.dataset.chart;
            if (currentProps) renderChart(currentProps);
        });
    });

    // ── RIGHT PANEL TAB SWITCHER ──
    let rpTab = 'metrics';
    document.querySelectorAll('.rp-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            rpTab = btn.dataset.tab;
            document.querySelectorAll('.rp-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('rp-panel-metrics').style.display    = rpTab === 'metrics'    ? '' : 'none';
            document.getElementById('rp-panel-experience').style.display = rpTab === 'experience' ? '' : 'none';
        });
    });

    // =========================================================
    // PANEL
    // =========================================================
    function showEmpty() {
        document.getElementById('detail-empty').style.display  = 'flex';
        document.getElementById('detail-loaded').style.display = 'none';
        if (breakdownChart) { breakdownChart.destroy(); breakdownChart = null; }
        currentProps = null;
        setHighlight(null);
    }

    function showDetail(props) {
        currentProps = props;
        document.getElementById('detail-empty').style.display  = 'none';
        document.getElementById('detail-loaded').style.display = 'block';
        document.getElementById('map-hint').classList.add('hidden');

        // Score
        const ik    = currentMode === 'walkability' ? 'index_walk_ft' : 'index_bike_ft';
        const score = parseFloat(props[ik]);
        const sc    = isNaN(score) ? null : score;
        const color = scoreColor(sc);
        const arc   = document.getElementById('ring-arc');
        const C     = 2 * Math.PI * 26;
        if (arc) { arc.style.strokeDashoffset = sc === null ? C : C*(1-sc); arc.style.stroke = color; }
        const rv = document.getElementById('ring-value');
        if (rv) rv.textContent = sc === null ? '-' : sc.toFixed(2);
        const sl = document.getElementById('detail-score-label');
        if (sl) { sl.textContent = scoreLabel(sc); sl.style.color = color; }

        const TIERS = [
            { max:0.2, key:'poor',      icon:'ti-mood-sad',    hero:'This street is Not Teens-Friendly',   svg:'<svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="10" r="1.2" fill="white"/><path d="M8.5 16 Q12 13 15.5 16" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>' },
            { max:0.4, key:'average',   icon:'ti-mood-empty',  hero:'This street Needs Improvement',       svg:'<svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="10" r="1.2" fill="white"/><line x1="9" y1="15.5" x2="15" y2="15.5" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>' },
            { max:0.6, key:'moderate',  icon:'ti-mood-smile',  hero:'This street is Fair for Teens',    svg:'<svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="10" r="1.2" fill="white"/><path d="M8.5 14 Q12 17 15.5 14" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>' },
            { max:0.8, key:'good',      icon:'ti-mood-happy',  hero:'This street is Teen-Friendly',       svg:'<svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill="white"/><circle cx="15" cy="10" r="1.2" fill="white"/><path d="M8 13.5 Q12 18 16 13.5" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>' },
            { max:1.0, key:'excellent', icon:'ti-mood-wink',   hero:'A great Street for Teens',  svg:'<svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><circle cx="12" cy="12" r="10"/><path d="M8 10 Q9 9 10 10" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="15" cy="10" r="1.2" fill="white"/><path d="M8 13.5 Q12 18 16 13.5" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>' },
        ];
        const tier = sc === null ? TIERS[2] : TIERS.find(t => sc <= t.max) || TIERS[4];
        const isDark = document.body.classList.contains('dark-mode');
        const hBg  = color;
        const hCol = '#ffffff';

        // Hero strip
        const heroEl   = document.getElementById('rp-hero');
        const heroText = document.getElementById('rp-hero-text');
        if (heroEl)   { heroEl.style.background = hBg; }
        if (heroText) { heroText.textContent = tier.hero; heroText.style.color = hCol; }

        // Mood icon — filled SVG face, score-colored
        const moodIcon = document.getElementById('rp-mood-icon');
        if (moodIcon) {
            const svgEl = tier.svg.replace('fill="currentColor"', 'fill="' + color + '"');
            moodIcon.innerHTML = svgEl;
            moodIcon.style.background = 'transparent';
            moodIcon.style.color = color;
        }

        const rt = document.getElementById('detail-road-type');
        if (rt) { rt.textContent = (props.road_category || props.net_type || '').replace(/_/g, ' '); }
        const dl = document.getElementById('detail-length');
        const len = parseFloat(props.length);
        if (dl) dl.textContent = isNaN(len) ? '' : (len < 1000 ? len.toFixed(0) + ' m' : (len/1000).toFixed(2) + ' km');

        // Metrics tab content
        renderChart(props);

        const indList = document.getElementById('indicator-list');
        indList.innerHTML = '';
        indList.className = 'indicator-grid';
        let lastGroup = null;
        getIndicators().forEach(def => {
            if (def.group !== lastGroup) {
                lastGroup = def.group;
                const g   = GROUPS.find(gr => gr.id === def.group);
                const hdr = document.createElement('div');
                hdr.className = 'ind-grid-group-header';
                hdr.innerHTML = '<span class="ind-group-dot" style="background:' + g.color + '"></span>' + g.label;
                indList.appendChild(hdr);
                const notes = (CITY_NOTES[currentCity] || {})[def.group];
                const note  = notes && (notes.all || notes[currentMode === 'walkability' ? 'walk' : 'bike']);
                if (note) {
                    const el = document.createElement('div');
                    el.className = 'city-card';
                    el.innerHTML = '<strong><i class="ti ti-map-pin"></i> In ' + CITIES[currentCity].label + '</strong>' +
                        '<p>' + note.text + '</p>' +
                        '<a href="' + note.url + '" target="_blank" rel="noopener">Read more on i-mobyl.eu</a>';
                    indList.appendChild(el);
                }
            }
            const raw    = props[def.key];
            const { value: norm } = getIndicatorScore(def, props);
            const isNull = norm === null;
            const isZeroWeight = def.weight === 0;
            const barPct   = isNull ? 0 : Math.max(0, Math.min(1, norm));
            const barColor = isNull ? '#d1d5db' : scoreColor(barPct);
            const valTxt   = fmtValue(def.key, raw);
            const card = document.createElement('div');
            card.className = 'ind-flip' + (isNull ? (isZeroWeight ? ' ind-pending' : ' ind-null') : '');
            card.innerHTML =
                '<div class="ind-flip-inner">' +
                  '<div class="ind-flip-front ' + (isNull ? 'ind-front-null' : def.color + ' ind-front-active') + '">' +
                    (def.key === 'traffic_calming' && isNull ? '<div class="ind-pending-badge">Soon</div>' : '') +
                    '<div class="ind-flip-front-icon"><i class="ti ' + def.icon + '"></i></div>' +
                    '<div class="ind-flip-front-label">' + def.label + '</div>' +
                    '<div class="ind-flip-front-val">' + valTxt + '</div>' +
                    '<div class="ind-flip-front-bar"><div class="ind-flip-front-bar-fill" style="width:' + (barPct*100).toFixed(1) + '%;background:' + barColor + '"></div></div>' +
                  '</div>' +
                  '<div class="ind-flip-back">' +
                    '<div class="ind-flip-back-title">' + def.label + '</div>' +
                    '<div class="ind-flip-back-scroll"><p class="ind-flip-back-text">' + def.def + '</p></div>' +
                  '</div>' +
                '</div>';
            card.addEventListener('click', () => card.classList.toggle('flipped'));
            indList.appendChild(card);
        });

        // Experience tab — always render so data is ready
        renderExperience(props, tier);
    }

    // =========================================================
    // EXPERIENCE TAB
    // =========================================================
    function renderExperience(props, tier) {
        const isWalk = currentMode === 'walkability';
        const overall = parseFloat(isWalk ? props.index_walk_ft : props.index_bike_ft);
        const sc = isNaN(overall) ? null : overall;

        // Derive tier key
        const TIERS = [
            { max:0.2, key:'poor'      },
            { max:0.4, key:'average'   },
            { max:0.6, key:'moderate'  },
            { max:0.8, key:'good'      },
            { max:1.0, key:'excellent' },
        ];
        if (!tier) tier = sc === null ? TIERS[2] : TIERS.find(t => sc <= t.max) || TIERS[4];
        const tierKey = tier.key || (sc === null ? 'moderate'
            : sc > 0.8 ? 'excellent' : sc > 0.6 ? 'good'
            : sc > 0.4 ? 'moderate'  : sc > 0.2 ? 'average' : 'poor');

        // ── 1. QUOTE BOX — colour changes with score tier ──
        const TIER_THEME = {
            excellent: { bg:'rgba(55,138,221,0.08)',  border:'rgba(55,138,221,0.22)',  text:'#185FA5', textDark:'#93c5fd', bgDark:'rgba(55,138,221,0.12)',  borderDark:'rgba(55,138,221,0.3)'  },
            good:      { bg:'rgba(59,109,17,0.07)',   border:'rgba(59,109,17,0.2)',    text:'#3B6D11', textDark:'#86c83c', bgDark:'rgba(59,109,17,0.12)',   borderDark:'rgba(59,109,17,0.3)'   },
            moderate:  { bg:'rgba(180,83,9,0.07)',    border:'rgba(180,83,9,0.2)',     text:'#92400e', textDark:'#fdba74', bgDark:'rgba(180,83,9,0.12)',    borderDark:'rgba(180,83,9,0.3)'    },
            average:   { bg:'rgba(239,159,39,0.08)',  border:'rgba(239,159,39,0.22)',  text:'#78350f', textDark:'#fbbf24', bgDark:'rgba(239,159,39,0.12)',  borderDark:'rgba(239,159,39,0.3)'  },
            poor:      { bg:'rgba(226,75,74,0.07)',   border:'rgba(226,75,74,0.2)',    text:'#991b1b', textDark:'#fca5a5', bgDark:'rgba(226,75,74,0.12)',   borderDark:'rgba(226,75,74,0.3)'   },
        };
        const isDark = document.body.classList.contains('dark-mode');
        const theme  = TIER_THEME[tierKey] || TIER_THEME.moderate;
        const qWrap  = document.getElementById('exp-quote-wrap');
        if (qWrap) {
            qWrap.style.background   = isDark ? theme.bgDark   : theme.bg;
            qWrap.style.borderColor  = isDark ? theme.borderDark: theme.border;
            const qMark = qWrap.querySelector('.exp-quote-mark');
            if (qMark) qMark.style.color = isDark ? theme.textDark : theme.text;
        }
        const quoteIcon = document.querySelector('.exp-quote-icon');
        if (quoteIcon) { quoteIcon.style.color = isDark ? theme.textDark : theme.text; }
        const qByline = document.querySelector('.exp-quote-byline');
        if (qByline) { qByline.style.color = isDark ? theme.textDark : theme.text; }

        // ── 2. CHILD VOICE QUOTE (no italic) ──
        const QUOTES = {
            excellent: "I love this street. I would totally come here by myself.",
            good:      "Pretty good. I feel safe here, even if it is not super exciting.",
            moderate:  "It is okay. Not scary, but not really fun either.",
            average:   "I do not love this street. The cars go too fast.",
            poor:      "This street makes me nervous. I would not want to walk here alone.",
        };
        const CONTEXT = {
            excellent: 'This street scores highly across safety, comfort, and joy. One of the best for teens to travel independently.',
            good:      'This street is easy to navigate and mostly safe for teens, with some room to improve on comfort or interest.',
            moderate:  'This street is accessible for teens but has some limitations. Higher traffic levels may make independent travel more challenging.',
            average:   'This street has gaps in safety or comfort. Teens would benefit from adult accompaniment here.',
            poor:      'This street scores poorly for teens mobility. Infrastructure improvements are needed before it is suitable for independent teen travel.',
        };
        const quoteEl = document.getElementById('exp-quote');
        if (quoteEl) {
            quoteEl.textContent = QUOTES[tierKey];
            quoteEl.style.color = isDark ? theme.textDark : theme.text;
        }
        const ctxEl = document.getElementById('exp-context');
        if (ctxEl) {
            ctxEl.textContent = CONTEXT[tierKey];
            ctxEl.style.color = isDark ? theme.textDark : theme.text;
        }

        // ── 3. STREET MOOD PILL ──
        // Mood maps directly to the score colour band (mirrors the map colour scale):
        // Red   (0.0-0.2) = Dangerous
        // Orange(0.2-0.4) = Busy
        // Yellow(0.4-0.6) = Dull  ... unless greenness is high, then Relaxing
        // Green (0.6-0.8) = Relaxing
        // Blue  (0.8-1.0) = Welcoming
        const safeSc  = null;
        const comfSc  = null;
        const joySc   = null;
        const greenRaw = parseFloat(props['greenness']);
        const hasGreenery = !isNaN(greenRaw) && greenRaw > 40;

        let mood;
        if (sc === null || sc <= 0.2) {
            mood = { label:'Dangerous',  icon:'ti-alert-triangle', color:'#dc2626' };
        } else if (sc <= 0.4) {
            mood = { label:'Busy',       icon:'ti-car',            color:'#ea580c' };
        } else if (sc <= 0.6) {
            mood = hasGreenery
                 ? { label:'Relaxing',   icon:'ti-trees',          color:'#16a34a' }
                 : { label:'Dull',       icon:'ti-zzz',            color:'#ca8a04' };
        } else if (sc <= 0.8) {
            mood = hasGreenery
                 ? { label:'Relaxing',   icon:'ti-trees',          color:'#16a34a' }
                 : { label:'Welcoming',  icon:'ti-sun',            color:'#2563eb' };
        } else {
            mood = { label:'Welcoming',  icon:'ti-sun',            color:'#2563eb' };
        }

        const moodPill = document.getElementById('exp-mood-pill');
        if (moodPill) {
            moodPill.innerHTML = '<i class="ti ' + mood.icon + '" style="color:' + mood.color + '"></i> ' + mood.label;
            moodPill.style.color = mood.color;
        }

        // ── 5. CHILD-FRIENDLY CHECKLIST ──
        const CHECKLIST_ITEMS = [
            { key: isWalk ? 'pedestrian_infrastructure_ft' : 'bicycle_infrastructure_ft',
              label: isWalk ? 'Dedicated footway' : 'Dedicated bike lane',
              icon: isWalk ? 'ti-walk' : 'ti-bike',
              passTest: v => v >= 0.5 },
            { key: 'lighting',        label: 'Street lighting',   icon: 'ti-bulb',          passTest: v => v >= 0.5 },
            { key: 'max_speed_ft',    label: 'Safe speed limit',  icon: 'ti-gauge',         passTest: v => v >= 0.6 },
            { key: 'crossings',       label: 'Crossings',         icon: 'ti-arrows-cross',  passTest: v => v > 0, walkOnly: true },
            { key: 'greenness',       label: 'Greenery',          icon: 'ti-trees',         passTest: v => v >= 0.7 },
            { key: 'noise',           label: 'Quiet environment', icon: 'ti-ear',           passTest: v => v >= 0.6 },
            { key: 'play_and_outdoor',label: 'Play areas',        icon: 'ti-mood-kid',      passTest: v => v > 0 },
            { key: 'eating_facilities',   label: 'Eating spots',          icon: 'ti-tools-kitchen', passTest: v => v > 0 },
            { key: 'comfort_facilities',  label: 'Comfort facilities',    icon: 'ti-armchair',  passTest: v => v > 0 },
        ];
        const expChecklist = document.getElementById('exp-checklist');
        if (expChecklist) {
            expChecklist.innerHTML = '';
            CHECKLIST_ITEMS.filter(item => !item.walkOnly || isWalk).forEach(item => {
                const raw    = props[item.key];
                const { value: norm } = getIndicatorScore(item, props);
                const isNull = norm === null;
                const pass   = !isNull && item.passTest(norm);
                const rowClass   = isNull ? 'row-miss' : (pass ? 'row-pass' : 'row-fail');
                const statusClass= isNull ? 'miss'     : (pass ? 'pass'     : 'fail');
                const statusIcon = isNull ? 'ti-minus' : (pass ? 'ti-check' : 'ti-x');
                const row = document.createElement('div');
                row.className = 'exp-check-row ' + rowClass;
                row.innerHTML =
                    '<i class="ti ' + item.icon + ' exp-check-ind-icon"></i>' +
                    '<span class="exp-check-label">' + item.label + '</span>' +
                    '<div class="exp-check-status ' + statusClass + '"><i class="ti ' + statusIcon + '"></i></div>';
                expChecklist.appendChild(row);
            });
        }

        // ── 7. IMPROVEMENT IDEAS — only where data exists and score is low ──
        const IMPROVE_MAP = [
            { key: isWalk ? 'pedestrian_infrastructure_ft' : 'bicycle_infrastructure_ft',
              threshold: 0.5, icon: isWalk ? 'ti-walk' : 'ti-bike',
              text: isWalk ? 'Add a dedicated footway' : 'Add a protected cycle lane',
              color: '#2563eb' },
            { key: 'greenness',          threshold: 0.7, icon: 'ti-trees',         text: 'Plant street trees and greenery',               color: '#16a34a' },
            { key: 'crossings',          threshold: 0.3, icon: 'ti-arrows-cross',  text: 'Add pedestrian crossings', walkOnly: true,       color: '#ca8a04' },
            { key: 'comfort_facilities', threshold: 0.1, icon: 'ti-armchair',      text: 'Add seating and rest spots',                    color: '#7c3aed' },
            { key: 'lighting',           threshold: 0.5, icon: 'ti-bulb',          text: 'Improve street lighting',                       color: '#f59e0b' },
            { key: 'noise',              threshold: 0.5, icon: 'ti-ear',           text: 'Reduce traffic noise',                          color: '#6b7280' },
            { key: 'max_speed_ft',       threshold: 0.6, icon: 'ti-gauge',         text: 'Enforce lower speed limits',                    color: '#dc2626' },
            { key: 'play_and_outdoor',   threshold: 0.1, icon: 'ti-mood-kid',      text: 'Add nearby play spaces',                        color: '#db2777' },
            { key: 'eating_facilities',  threshold: 0.05,icon: 'ti-tools-kitchen', text: 'Attract food kiosks or cafes',                  color: '#ea580c' },
            { key: 'road_category',      threshold: 0.8, icon: 'ti-road',          text: 'Improve road classification for children',      color: '#0891b2' },
        ];

        const ideas = [];
        IMPROVE_MAP.filter(item => !item.walkOnly || isWalk).forEach(item => {
            const raw  = props[item.key];
            const { value: norm } = getIndicatorScore(item, props);
            if (norm !== null && norm < item.threshold) ideas.push(item);
        });

        const improveWrap = document.getElementById('exp-improve-wrap');
        if (improveWrap) {
            if (ideas.length === 0) {
                improveWrap.style.display = 'none';
                const prevTitle = document.getElementById('exp-improve-title-el');
                if (prevTitle) prevTitle.style.display = 'none';
            } else {
                improveWrap.style.display = '';
                let titleEl = document.getElementById('exp-improve-title-el');
                if (!titleEl) {
                    titleEl = document.createElement('h3');
                    titleEl.id = 'exp-improve-title-el';
                    titleEl.className = 'detail-section-title sec-exp-improve';
                    titleEl.innerHTML = '<i class="ti ti-tool"></i> Improvement Ideas';
                    improveWrap.parentNode.insertBefore(titleEl, improveWrap);
                }
                titleEl.style.display = '';
                improveWrap.innerHTML =
                    '<div class="exp-improve-list">' +
                      ideas.slice(0, 5).map(x =>
                        '<div class="exp-improve-item" style="color:' + x.color + ';border-color:' + x.color + '22;background:' + x.color + '0d">' +
                          '<i class="ti ' + x.icon + '" style="color:' + x.color + '"></i>' + x.text +
                        '</div>'
                      ).join('') +
                    '</div>';
            }
        }
    }

    // =========================================================
    // CHART — only weighted indicators that have data
    // =========================================================
    function renderChart(props) {
        if (breakdownChart) { breakdownChart.destroy(); breakdownChart = null; }
        const ctx = document.getElementById('breakdown-chart').getContext('2d');
        const labels=[], data=[], bg=[], bd=[];

        const indMeta = []; // parallel array to store def for tooltip

        GROUPS.forEach(g => {
            getIndicators()
                .filter(i => i.group === g.id && i.weight > 0) // only weighted indicators
                .forEach(ind => {
                    const { value: norm, source } = getIndicatorScore(ind, props);
                    if (norm === null) return; // only show indicators with real data
                    const col = scoreColor(norm);
                    labels.push(ind.label);
                    data.push(+(norm * 100).toFixed(1));
                    bg.push(col + 'cc');
                    bd.push(col);
                    indMeta.push({ key: ind.key, raw: props[ind.key], norm, source });
                });
        });

        // Set height before creating chart so canvas is sized correctly
        const chartWrap = document.querySelector('.chart-wrap');
        if (chartWrap) chartWrap.style.height = Math.max(80, labels.length * 18) + 'px';

        breakdownChart = new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets:[{
                data,
                backgroundColor: bg,
                borderColor: bd,
                borderWidth: 1,
                borderRadius: 3,
                borderSkipped: false,
                barPercentage: 0.55,
                categoryPercentage: 0.85,
            }]},
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 400 },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const m = indMeta[ctx.dataIndex];
                                if (!m) return '';
                                const raw  = fmtValue(m.key, m.raw);
                                const qual = scoreLabel(m.norm);
                                return '  ' + raw + '  ·  ' + qual;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        min: 0, max: 100,
                        grid: { color: document.body.classList.contains('dark-mode') ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
                        ticks: {
                            font: { family:'Nunito', size:8 },
                            color: document.body.classList.contains('dark-mode') ? '#6b7280' : '#9ca3af',
                            callback: v => v + '%',
                            maxTicksLimit: 5
                        }
                    },
                    y: {
                        grid: { display: false },
                        ticks: {
                            font: { family:'Nunito', size:9, weight:'600' },
                            color: document.body.classList.contains('dark-mode') ? '#d1d5db' : '#374151',
                            crossAlign: 'far',
                            autoSkip: false, // always label every bar
                        }
                    }
                },
                layout: { padding: { right: 4 } }
            }
        });

        // Webfonts (Nunito, loaded with display:swap) can finish downloading
        // *after* Chart.js has already measured label metrics using a fallback
        // font. If that happens, tick labels end up laid out against the wrong
        // font's line-height/baseline and visually drift from their bars. Once
        // the real font is confirmed ready, force one re-layout to correct it.
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                if (breakdownChart) breakdownChart.update();
            });
        }
    }

    // =========================================================
    // FLOATING TOOLTIP
    // =========================================================
    const tooltip = document.createElement('div');
    tooltip.style.cssText = 'position:absolute;pointer-events:none;z-index:9999;border-radius:14px;padding:10px 13px;box-shadow:0 8px 28px rgba(15,23,42,0.14);font-family:Nunito,sans-serif;min-width:180px;display:none;backdrop-filter:blur(12px);transition:background 0.2s,border-color 0.2s;';
    const mapWrapperEl = document.querySelector('.map-wrapper');
    if (mapWrapperEl) mapWrapperEl.appendChild(tooltip);
    else document.body.appendChild(tooltip);

    function updateTooltipTheme() {
        const dark = document.body.classList.contains('dark-mode');
        tooltip.style.background   = dark ? 'rgba(30,40,55,0.97)' : 'rgba(255,252,248,0.97)';
        tooltip.style.border       = dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(120,110,95,0.18)';
        tooltip.style.color        = dark ? '#e5e7eb' : '#1f2937';
    }
    updateTooltipTheme();

    // Keep tooltip theme in sync when dark mode toggles
    const darkToggleBtn = document.getElementById('dark-toggle');
    if (darkToggleBtn) darkToggleBtn.addEventListener('click', () => setTimeout(updateTooltipTheme, 20));

    function buildTooltip(props, clientX, clientY) {
        const isWalk = currentMode === 'walkability';
        const score  = parseFloat(isWalk ? props.index_walk_ft : props.index_bike_ft);
        const iconHtml = isWalk
            ? '<i class="ti ti-walk" style="font-size:18px;color:#3B6D11"></i>'
            : '<i class="ti ti-bike" style="font-size:18px;color:#185FA5"></i>';
        const road   = (props.road_category || props.net_type || '').replace(/_/g, ' ');
        const len    = parseFloat(props.length);
        const lenTxt = isNaN(len) ? '' : (len < 1000 ? len.toFixed(0) + ' m' : (len/1000).toFixed(2) + ' km');

        const v = isNaN(score) ? null : score;
        const c = scoreColor(v);
        const lbl = scoreLabel(v);
        const filled = Math.round((v || 0) * 10);
        const empty  = 10 - filled;

        updateTooltipTheme();
        const isDark = document.body.classList.contains('dark-mode');
        const textColor   = isDark ? '#f9fafb' : '#1f2937';
        const mutedColor  = isDark ? '#9ca3af' : '#6b7280';
        const dividerColor= isDark ? 'rgba(255,255,255,0.08)' : 'rgba(120,110,95,0.12)';
        const emptyBarClr = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)';

        tooltip.innerHTML =
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:' + (road||lenTxt?'6':'0') + 'px">' +
              '<span style="display:flex;align-items:center">' + iconHtml + '</span>' +
              '<div style="flex:1">' +
                '<div style="display:flex;align-items:baseline;gap:6px;margin-bottom:2px">' +
                  '<span style="font-size:15px;font-weight:700;color:' + textColor + '">' + (v !== null ? v.toFixed(2) : '–') + '<span style="font-size:9px;color:' + mutedColor + '"> /1.0</span></span>' +
                  '<span style="font-size:9px;font-weight:700;padding:2px 7px;border-radius:99px;background:' + c + '22;color:' + c + '">' + lbl + '</span>' +
                '</div>' +
                '<div style="font-size:12px;letter-spacing:1px;color:' + c + '">' + '█'.repeat(filled) + '<span style="color:' + emptyBarClr + '">' + '█'.repeat(empty) + '</span></div>' +
              '</div>' +
            '</div>' +
            (road || lenTxt ? '<div style="padding-top:5px;border-top:1px solid ' + dividerColor + ';font-size:10px;color:' + mutedColor + ';text-transform:capitalize">' + road + (road && lenTxt ? ' · ' : '') + lenTxt + '</div>' : '');

        // Position relative to map-wrapper
        const mapWrapper = document.querySelector('.map-wrapper');
        const rect = mapWrapper ? mapWrapper.getBoundingClientRect() : { left:0, top:0, width: window.innerWidth, height: window.innerHeight };
        const tw = 200, th = 120;
        const vw = rect.width;
        const vh = rect.height;
        // cursor position relative to map-wrapper
        let tx = clientX - rect.left + 16;
        let ty = clientY - rect.top  - 18;
        if (tx + tw > vw - 10) tx = (clientX - rect.left) - tw - 10;
        if (ty < 0) ty = 8;
        if (ty + th > vh - 10) ty = (clientY - rect.top) - th - 8;
        tooltip.style.left = tx + 'px';
        tooltip.style.top  = ty + 'px';
        tooltip.style.display = 'block';
    }

    // =========================================================
    // MAP
    // =========================================================
    map = new maplibregl.Map({
        container: 'map',
        style: 'https://tiles.openfreemap.org/styles/' + (document.body.classList.contains('dark-mode') ? 'dark' : 'positron'),
        center: CITIES[currentCity].center,
        zoom: CITIES[currentCity].zoom,
        attributionControl: false,
        preserveDrawingBuffer: true   // required for canvas export to work
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.FullscreenControl({ container: document.querySelector('.map-wrapper') }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-left');

    // Surface any hard map error (e.g. unreachable basemap style) visibly instead of silent blank
    map.on('error', e => {
        console.error('Map error:', e && e.error);
    });
    // Absolute last-resort safety net: if the map has still never fired 'load' after
    // 20s (style unreachable, network completely blocked, etc.) show a clear error
    // with a reload option instead of an endless spinner or silent blank map.
    let mapDidLoad = false;
    map.once('load', () => { mapDidLoad = true; });
    setTimeout(() => { if (!mapDidLoad) showMapLoadError(); }, 20000);

    function addMapLayers() {
        if (!cityData || cityData.status !== 'ready') return;
        const SOURCE_LAYER = cityData.layer;
        if (!map.getSource('netascore')) {
            map.addSource('netascore', { type:'vector', url:'pmtiles://' + cityData.url });
        }

        const sharedPaint = prop => {
            const val = ['coalesce', ['get', prop], -1]; // -1 = safe "no data" sentinel, never null
            return {
                'line-width': ['interpolate',['linear'],['zoom'],10,0.6,12,1.4,14,2.2,16,4.0],
                'line-opacity': 0.85, 'line-blur': 0.1,
                'line-color': ['case',
                    ['<',  val, 0],    '#d1d5db',
                    ['<=', val, 0.20], '#E24B4A',
                    ['<=', val, 0.40], '#EF9F27',
                    ['<=', val, 0.60], '#F5C518',
                    ['<=', val, 0.80], '#97C459',
                    ['<=', val, 1.0],  '#378ADD',
                    '#9ca3af']
            };
        };

        const walkVis = currentMode === 'walkability' ? 'visible' : 'none';
        const bikeVis = currentMode === 'bikeability'  ? 'visible' : 'none';

        if (!map.getLayer('walkability-layer'))
            map.addLayer({ id:'walkability-layer', type:'line', source:'netascore', 'source-layer':SOURCE_LAYER, layout:{'line-cap':'round','line-join':'round', visibility: walkVis}, paint:sharedPaint('index_walk_ft') });
        if (!map.getLayer('bikeability-layer'))
            map.addLayer({ id:'bikeability-layer', type:'line', source:'netascore', 'source-layer':SOURCE_LAYER, layout:{'line-cap':'round','line-join':'round', visibility: bikeVis}, paint:sharedPaint('index_bike_ft') });
        if (!map.getLayer('highlight-layer'))
            map.addLayer({ id:'highlight-layer', type:'line', source:'netascore', 'source-layer':SOURCE_LAYER,
                layout:{'line-cap':'round','line-join':'round'},
                paint:{
                    'line-width':    ['interpolate',['linear'],['zoom'],10,4,12,6,14,9,16,13],
                    'line-color':    '#ffffff',
                    'line-opacity':  1,
                },
                filter:['==',['literal',false],true]} );
        if (!map.getLayer('highlight-layer-inner'))
            map.addLayer({ id:'highlight-layer-inner', type:'line', source:'netascore', 'source-layer':SOURCE_LAYER,
                layout:{'line-cap':'round','line-join':'round'},
                paint:{
                    'line-width':    ['interpolate',['linear'],['zoom'],10,2,12,3.5,14,5.5,16,8],
                    'line-color':    highlightColorExpr(),
                    'line-opacity':  1,
                },
                filter:['==',['literal',false],true]} );

        applyThreshold();
    }

    // Reads currentMode live at call time — used both when the highlight layer
    // is first created and again every time the mode toggle changes, so the
    // selected-road highlight color always matches whichever score (walk or
    // bike) is currently on screen instead of being frozen to page-load mode.
    function highlightColorExpr() {
        const prop = currentMode === 'walkability' ? 'index_walk_ft' : 'index_bike_ft';
        const val  = ['coalesce', ['get', prop], -1]; // -1 = safe "no data" sentinel, never null
        return ['case',
            ['<',  val, 0],    '#9ca3af',
            ['<=', val, 0.20], '#E24B4A',
            ['<=', val, 0.40], '#EF9F27',
            ['<=', val, 0.60], '#F5C518',
            ['<=', val, 0.80], '#97C459',
            '#378ADD'];
    }

    function setHighlight(osmId) {
        const f = osmId
            ? ['==', ['to-string', ['get','osm_id']], String(osmId)]
            : ['==', ['literal', false], true];
        if (map && map.getLayer('highlight-layer'))       map.setFilter('highlight-layer',       f);
        if (map && map.getLayer('highlight-layer-inner')) map.setFilter('highlight-layer-inner', f);
    }

    // Checks the current city's tile file, then draws its roads. The loading
    // overlay goes away when roads are visible, or after 15s at the latest.
    async function loadCity() {
        const request = ++cityRequest;
        const cfg     = CITIES[currentCity];
        const overlay = document.getElementById('map-loading-overlay');
        cityData = null;
        setCityStatus('');
        if (overlay) overlay.classList.remove('hidden');

        const result = await checkCityTiles(currentCity);
        if (request !== cityRequest) return; // another city was picked meanwhile
        cityData = result;

        if (result.status !== 'ready') {
            if (overlay) overlay.classList.add('hidden');
            setCityStatus(result.status === 'missing'
                ? 'Street scores for ' + cfg.label + ' are coming soon'
                : 'Street scores for ' + cfg.label + ' could not be loaded. Please try again.');
            return;
        }

        // If the basemap style is still loading this throws, and the
        // style.load handler below adds the layers instead.
        try { addMapLayers(); } catch (e) { /* handled by style.load */ }

        function done() {
            map.off('render', checkRoadsVisible);
            if (request === cityRequest && overlay) overlay.classList.add('hidden');
        }
        function checkRoadsVisible() {
            if (request !== cityRequest) { done(); return; }
            if (!map.getLayer('walkability-layer')) return;
            if (map.queryRenderedFeatures({ layers: ['walkability-layer', 'bikeability-layer'] }).length) done();
        }
        map.on('render', checkRoadsVisible);
        setTimeout(done, 15000);
    }

    function switchCity(cityKey) {
        if (cityKey === currentCity || !CITIES[cityKey]) return;
        currentCity = cityKey;

        // Remove the previous city's roads and any selected road
        clearPin();
        showEmpty();
        if (collapseMobileSheet) collapseMobileSheet();
        ['highlight-layer-inner','highlight-layer','bikeability-layer','walkability-layer'].forEach(id => {
            if (map.getLayer(id)) map.removeLayer(id);
        });
        if (map.getSource('netascore')) map.removeSource('netascore');

        // Every city opens on walkability with no score filter
        currentMode = 'walkability';
        threshold = 0.0; thresholdMax = 1.0; thresholdLabel = null;
        document.querySelectorAll('.face-chip').forEach(c => c.classList.remove('fc-active'));
        document.getElementById('clear-filter').style.display = 'none';
        document.querySelectorAll('.mode-btn[data-mode]').forEach(b => {
            b.classList.remove('active-bike');
            b.classList.toggle('active-walk', b.dataset.mode === 'walkability');
        });
        const fsMode = document.getElementById('fs-hud-mode');
        if (fsMode) fsMode.innerHTML = '<i class="ti ti-walk"></i> Walkability';
        applyThreshold();

        renderCityInfo();
        window.resetCityFacts(cityKey);
        map.jumpTo({ center: CITIES[cityKey].center, zoom: CITIES[cityKey].zoom });
        loadCity();
    }

    // Re-add layers whenever style reloads (e.g. light ↔ dark swap)
    map.on('style.load', () => {
        addMapLayers();
        // Restore pinned highlight
        if (pinnedId) setHighlight(pinnedId);
        // Re-render chart with correct dark/light colours
        if (currentProps) setTimeout(() => renderChart(currentProps), 100);
    });

    loadCity();

    map.on('load', () => {
        document.querySelectorAll('.maplibregl-ctrl-attrib').forEach(el => el.remove());

        // Legend toggle — minimized by default, click to expand
        const mlToggle  = document.getElementById('ml-toggle');
        const mlBody    = document.getElementById('ml-body');
        const mlChevron = document.getElementById('ml-chevron');
        if (mlToggle) {
            mlToggle.addEventListener('click', () => {
                const isOpen = mlBody.style.display !== 'none';
                mlBody.style.display = isOpen ? 'none' : 'block';
                mlChevron.classList.toggle('open', !isOpen);
            });
        }

        function setPinned(props) {
            pinnedId    = props ? String(props.osm_id) : null;
            pinnedProps = props || null;
            const badge = document.getElementById('pin-badge');
            if (badge) badge.style.display = props ? 'flex' : 'none';
            if (pinMarker) { pinMarker.remove(); pinMarker = null; }
        }

        // Clears the pin, highlight, and resets the panel to empty
        clearPin = function () {
            if (!pinnedId) return;
            setPinned(null);
            setHighlight(null);
            showEmpty();
        };

        // Snap slider + chip to match the score tier of a clicked road
        function snapSliderToScore(score) {
            // <= boundaries, matching scoreColor()/scoreLabel() exactly — using
            // strict < here previously meant a score of exactly e.g. 0.60 could
            // get labeled "Moderate" by scoreLabel but snap to the "Good" chip.
            const chipIndex = score <= 0.2 ? 0 : score <= 0.4 ? 1 : score <= 0.6 ? 2 : score <= 0.8 ? 3 : 4;
            const range = CHIP_RANGES[chipIndex];
            threshold      = range.min;
            thresholdMax   = range.max;
            thresholdLabel = range.label;
            // Activate the matching chip
            document.querySelectorAll('.face-chip').forEach((c, i) => {
                c.classList.toggle('fc-active', i === chipIndex);
            });
            document.getElementById('clear-filter').style.display = 'block';
            applyThreshold();
            // Move slider thumb to the road's actual score (not the tier's
            // minimum). Must run AFTER applyThreshold(), since applyThreshold()
            // itself repositions the thumb to `threshold` (the tier's min) —
            // setting this before it would just get overwritten.
            const mk = document.getElementById('legend-marker');
            if (mk) mk.style.left = (score * 100).toFixed(1) + '%';
        }

        // Straight-line distance from a screen point to a segment, in
        // screen pixels — used to find which candidate road a tap was
        // actually closest to.
        function distPointToSegment(px, py, x1, y1, x2, y2) {
            const dx = x2 - x1, dy = y2 - y1;
            const lenSq = dx * dx + dy * dy;
            let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
            t = Math.max(0, Math.min(1, t));
            return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
        }

        // Closest distance (screen px) from a point to a feature's line
        // geometry — projects each vertex to screen space and checks every
        // segment. Cheap enough for the handful of features a small query
        // box returns.
        function distToFeature(point, feature) {
            const geom = feature.geometry;
            const lines = geom.type === 'LineString' ? [geom.coordinates]
                        : geom.type === 'MultiLineString' ? geom.coordinates
                        : [];
            let min = Infinity;
            lines.forEach(line => {
                for (let i = 0; i < line.length - 1; i++) {
                    const p1 = map.project(line[i]);
                    const p2 = map.project(line[i + 1]);
                    const d = distPointToSegment(point.x, point.y, p1.x, p1.y, p2.x, p2.y);
                    if (d < min) min = d;
                }
            });
            return min;
        }

        // A single-pixel query almost never lands exactly on a thin road
        // line from a fingertip tap (no cursor precision like a mouse has).
        // Query a generous box around the point instead — but a bigger box
        // can catch several nearby roads at once, especially zoomed out in
        // a dense street network, so always resolve to whichever candidate
        // is geometrically closest to the actual tap point rather than
        // just taking whatever the renderer returned first.
        function queryRoadFeatures(point, generous) {
            if (!map.getLayer('walkability-layer')) return []; // city without tiles
            const pad = generous ? 18 : 3;
            const feats = map.queryRenderedFeatures(
                [[point.x - pad, point.y - pad], [point.x + pad, point.y + pad]],
                { layers: ['walkability-layer', 'bikeability-layer'] }
            );
            if (feats.length <= 1) return feats;
            let best = feats[0], bestDist = Infinity;
            feats.forEach(f => {
                const d = distToFeature(point, f);
                if (d < bestDist) { bestDist = d; best = f; }
            });
            return [best];
        }

        // HOVER — always update panel and tooltip
        map.on('mousemove', e => {
            const feats = queryRoadFeatures(e.point, false);
            if (!feats.length) {
                clearTimeout(hoverTimer); tooltip.style.display = 'none'; map.getCanvas().style.cursor = '';
                hoverTimer = setTimeout(() => {
                    if (!pinnedId) showEmpty();
                    else showDetail(pinnedProps);
                    lastHoverId = null;
                }, 150);
                return;
            }
            map.getCanvas().style.cursor = 'crosshair';
            const props = feats[0].properties; const osmId = String(props.osm_id);
            buildTooltip(props, e.originalEvent.clientX, e.originalEvent.clientY);
            if (osmId === lastHoverId) return;
            clearTimeout(hoverTimer); lastHoverId = osmId;
            hoverTimer = setTimeout(() => {
                showDetail(props);
                document.getElementById('map-hint').classList.add('hidden');
            }, 50);
        });

        map.on('mouseleave', () => {
            clearTimeout(hoverTimer); tooltip.style.display = 'none'; map.getCanvas().style.cursor = ''; lastHoverId = null;
            hoverTimer = setTimeout(() => {
                if (pinnedId) showDetail(pinnedProps);
                else showEmpty();
            }, 200);
        });

        // CLICK — pin/unpin to keep panel on mouseleave
        map.on('click', e => {
            const feats = queryRoadFeatures(e.point, isMobile());
            if (!feats.length) { setPinned(null); setHighlight(null); showEmpty(); return; }
            const props = feats[0].properties; const osmId = String(props.osm_id);
            if (pinnedId === osmId) {
                // Second click on same road = deselect
                setPinned(null);
                setHighlight(null);
                showEmpty();
                if (isMobile() && collapseMobileSheet) collapseMobileSheet();
            } else {
                setPinned(props);
                setHighlight(osmId);
                // Show it right away on tap — don't rely solely on the
                // desktop-only mousemove/hover handler below, which is what
                // previously left touch devices with a tap that "did nothing".
                showDetail(props);
                // Snap slider to the score tier of the clicked road
                const scoreVal = props[currentMode === 'walkability' ? 'index_walk_ft' : 'index_bike_ft'];
                if (scoreVal !== null && scoreVal !== undefined) snapSliderToScore(scoreVal);
                // Pop the sheet open to 40% of the screen for every newly
                // selected road, per request — the rail stays clear since
                // the sheet only spans from its left edge rightward.
                if (isMobile() && expandMobileSheet) expandMobileSheet();
            }
            document.getElementById('map-hint').classList.add('hidden');
        });

        ['walkability-layer','bikeability-layer'].forEach(id => {
            map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'crosshair'; });
            map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
        });

        // =========================================================
        // LOCATION SEARCH (OpenStreetMap Nominatim)
        // =========================================================
        // The search box's HTML/CSS already existed but had no JS behind
        // it at all, so typing into it never produced suggestions.
        (function initMapSearch() {
            const wrap     = document.getElementById('map-search-wrap');
            const input    = document.getElementById('map-search-input');
            const clearBtn = document.getElementById('map-search-clear');
            const results  = document.getElementById('map-search-results');
            if (!wrap || !input || !results) return;

            let debounceTimer = null;
            let activeIndex   = -1;
            let currentItems  = [];
            let searchMarker  = null;
            let requestSeq    = 0;

            // Bias (not hard-restrict) results toward whichever city is
            // currently shown.
            // CITIES bbox is south,west,north,east — Nominatim's viewbox wants
            // left,top,right,bottom (minLon,maxLat,maxLon,minLat).
            function cityViewbox() {
                const bbox = CITIES[currentCity].bbox;
                if (!bbox) return null;
                const [south, west, north, east] = bbox.split(',').map(Number);
                return `${west},${north},${east},${south}`;
            }

            function escapeHtml(str) {
                const div = document.createElement('div');
                div.textContent = str == null ? '' : str;
                return div.innerHTML;
            }

            function iconForResult(d) {
                const cls = (d.class || '') + ' ' + (d.type || '');
                if (/^highway|road|street|residential|pedestrian/.test(cls)) return 'ti-road';
                if (/park|wood|forest|natural|leisure/.test(cls)) return 'ti-trees';
                if (/amenity|shop|building|tourism/.test(cls)) return 'ti-building';
                return 'ti-map-pin';
            }

            function setResultsHTML(html) {
                results.innerHTML = html;
                results.style.display = 'block';
            }

            function hideResults() {
                results.style.display = 'none';
                results.innerHTML = '';
                activeIndex  = -1;
                currentItems = [];
            }

            function highlightActive() {
                results.querySelectorAll('.map-search-result-item').forEach((el, i) => {
                    el.classList.toggle('active', i === activeIndex);
                });
            }

            function renderResults(items) {
                currentItems = items;
                activeIndex  = -1;
                if (!items.length) {
                    setResultsHTML('<div class="map-search-result-empty">No matches found</div>');
                    return;
                }
                setResultsHTML(items.map((item, i) =>
                    `<div class="map-search-result-item" data-index="${i}">
                        <i class="ti ${item.icon}"></i>
                        <div>
                            <div class="map-search-result-main">${item.mainText}</div>
                            ${item.subText ? `<div class="map-search-result-sub">${item.subText}</div>` : ''}
                        </div>
                    </div>`
                ).join(''));
                results.querySelectorAll('.map-search-result-item').forEach(el => {
                    el.addEventListener('click', () => selectResult(parseInt(el.dataset.index, 10)));
                });
            }

            async function runSearch(query) {
                const seq = ++requestSeq;
                setResultsHTML('<div class="map-search-result-loading">Searching…</div>');
                try {
                    const params = new URLSearchParams({
                        format: 'jsonv2',
                        q: query,
                        addressdetails: '1',
                        limit: '6',
                    });
                    const viewbox = cityViewbox();
                    if (viewbox) {
                        params.set('viewbox', viewbox);
                        params.set('bounded', '0'); // bias only, don't exclude matches outside it
                    }
                    const resp = await fetch('https://nominatim.openstreetmap.org/search?' + params.toString(), {
                        headers: { 'Accept-Language': 'en' },
                    });
                    if (seq !== requestSeq) return; // superseded by a newer keystroke
                    if (!resp.ok) throw new Error('status ' + resp.status);
                    const data = await resp.json();
                    if (seq !== requestSeq) return;
                    renderResults(data.map(d => {
                        const parts = (d.display_name || '').split(',').map(s => s.trim());
                        return {
                            lat: parseFloat(d.lat),
                            lon: parseFloat(d.lon),
                            mainText: escapeHtml(parts[0] || d.display_name),
                            subText: escapeHtml(parts.slice(1, 4).join(', ')),
                            icon: iconForResult(d),
                            boundingbox: d.boundingbox,
                        };
                    }));
                } catch (err) {
                    if (seq !== requestSeq) return;
                    console.warn('Location search failed:', err.message);
                    setResultsHTML('<div class="map-search-result-empty">Search unavailable — try again</div>');
                }
            }

            function selectResult(index) {
                const item = currentItems[index];
                if (!item) return;
                input.value = item.mainText;
                hideResults();
                clearBtn.style.display = 'flex';

                if (searchMarker) { searchMarker.remove(); searchMarker = null; }
                const el = document.createElement('div');
                el.className = 'map-search-marker';
                searchMarker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
                    .setLngLat([item.lon, item.lat])
                    .addTo(map);

                const bb = item.boundingbox;
                if (bb && bb.length === 4) {
                    const [south, north, west, east] = bb.map(Number);
                    map.fitBounds([[west, south], [east, north]], { padding: 70, maxZoom: 17, duration: 900 });
                } else {
                    map.flyTo({ center: [item.lon, item.lat], zoom: 16, essential: true });
                }
            }

            input.addEventListener('input', () => {
                const q = input.value.trim();
                clearBtn.style.display = q ? 'flex' : 'none';
                clearTimeout(debounceTimer);
                if (q.length < 3) { hideResults(); return; }
                debounceTimer = setTimeout(() => runSearch(q), 350);
            });

            input.addEventListener('focus', () => {
                wrap.classList.add('focused');
                if (currentItems.length) results.style.display = 'block';
            });

            input.addEventListener('keydown', e => {
                const items = results.querySelectorAll('.map-search-result-item');
                if (results.style.display !== 'block' || !items.length) return;
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    activeIndex = Math.min(activeIndex + 1, items.length - 1);
                    highlightActive();
                    items[activeIndex].scrollIntoView({ block: 'nearest' });
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    activeIndex = Math.max(activeIndex - 1, 0);
                    highlightActive();
                    items[activeIndex].scrollIntoView({ block: 'nearest' });
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    selectResult(activeIndex >= 0 ? activeIndex : 0);
                } else if (e.key === 'Escape') {
                    hideResults();
                    input.blur();
                }
            });

            clearBtn.addEventListener('click', () => {
                input.value = '';
                clearBtn.style.display = 'none';
                hideResults();
                if (searchMarker) { searchMarker.remove(); searchMarker = null; }
                input.focus();
            });

            document.addEventListener('click', e => {
                if (!wrap.contains(e.target)) {
                    wrap.classList.remove('focused');
                    hideResults();
                }
            });
        })();
    });

    } catch (e) {
        console.error('Dashboard initialization failed:', e);
        showMapLoadError();
    }
});
// ══════════════════════════════════════════
// EXPORT MAP FEATURE
// ══════════════════════════════════════════
(function () {

    // ── DOM refs ───────────────────────────
    const openBtn   = document.getElementById('map-export-btn');
    const panel     = document.getElementById('export-panel');
    const closeBtn  = document.getElementById('export-panel-close');
    const btnPdf    = document.getElementById('export-btn-pdf');
    const btnPng    = document.getElementById('export-btn-png');

    if (!openBtn || !panel) return;

    // ── Open / close ───────────────────────
    function openPanel() {
        panel.classList.add('open');
    }
    function closePanel() { panel.classList.remove('open'); }

    openBtn.addEventListener('click', e => {
        e.stopPropagation();
        panel.classList.contains('open') ? closePanel() : openPanel();
    });
    closeBtn.addEventListener('click', closePanel);
    document.addEventListener('click', e => {
        if (!panel.contains(e.target) && e.target !== openBtn) closePanel();
    });
    panel.addEventListener('click', e => e.stopPropagation());

    // ── Format buttons ─────────────────────
    btnPdf.addEventListener('click', () => doExport('pdf'));
    btnPng.addEventListener('click', () => doExport('png'));

    // ══════════════════════════════════════
    // CORE EXPORT FUNCTION
    // ══════════════════════════════════════
    async function doExport(format) {
        // Export always mirrors exactly what's currently shown on the live map —
        // no separate mode or road-filter choice in the export panel.
        const isWalk   = currentMode === 'walkability';
        const city     = CITIES[currentCity];
        const mapTitle = 'NetAScore4Teens ' + city.label + ' ' + (isWalk ? 'Walkability' : 'Bikeability');

        // 1. Grab the map canvas as-is (whatever filters are already live on the map)
        const mapCanvas = map.getCanvas();
        // Lay out in screen pixels and scale up, so text stays readable on
        // high-resolution displays
        const W     = mapCanvas.clientWidth;
        const H     = mapCanvas.clientHeight;
        const ratio = mapCanvas.width / W;

        // 2. Build the output canvas with map elements
        const canvas  = document.createElement('canvas');
        const HEADER  = 72;   // px — dark blue header bar
        const FOOTER  = 48;   // px — attribution footer
        canvas.width  = Math.round(W * ratio);
        canvas.height = Math.round((H + HEADER + FOOTER) * ratio);
        const ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);

        // ── Draw map image ──────────────────
        ctx.drawImage(mapCanvas, 0, HEADER, W, H);

        // ── HEADER ──────────────────────────
        ctx.fillStyle = '#1a3a5c';
        ctx.fillRect(0, 0, W, HEADER);

        // Draw logo — load from img tag already in DOM
        const logoImg = document.querySelector('.header-logo');
        const LOGO_MAX_H = 44;
        const LOGO_X     = 18;

        // Preserve the logo's natural aspect ratio instead of forcing a square,
        // otherwise non-square logos get squashed/compacted in the export.
        let logoDrawW = 0;
        if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
            const aspect = logoImg.naturalWidth / logoImg.naturalHeight;
            logoDrawW = Math.min(150, LOGO_MAX_H * aspect);
            const logoDrawH = logoDrawW / aspect;
            // White plate so the logo stays visible on the dark header
            ctx.fillStyle = '#ffffff';
            roundRect(ctx, LOGO_X - 6, (HEADER - LOGO_MAX_H) / 2 - 4, logoDrawW + 12, LOGO_MAX_H + 8, 8);
            ctx.fill();
            try {
                ctx.drawImage(logoImg, LOGO_X, (HEADER - logoDrawH) / 2, logoDrawW, logoDrawH);
            } catch(e) { /* cross-origin fallback — skip logo */ }
        }
        const TEXT_X = LOGO_X + logoDrawW + (logoDrawW ? 18 : 0);

        // Main title
        ctx.fillStyle = '#ffffff';
        ctx.font      = 'bold 16px Nunito, sans-serif';
        ctx.fillText('NetAScore4Teens · ' + city.label + ', ' + city.country, TEXT_X, 20);

        // Mode subheading — Walkability / Bikeability
        const modeLabel = isWalk ? 'Walkability' : 'Bikeability';
        ctx.font      = '12px Nunito, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.70)';
        ctx.fillText(modeLabel, TEXT_X, 35);

        // Subtitle — two lines
        ctx.font      = '10px Nunito, sans-serif';
        ctx.fillStyle = '#7aaace';
        ctx.fillText('i-mobyl: Inclusive Mobility Interventions for Young Adolescents and Livable Urban Spaces', TEXT_X, 52);
        ctx.fillText('Developed by Amna Azeem · www.i-mobyl.eu', TEXT_X, 65);

        // ── LEGEND (top-left of map area) ───
        const LX = 18, LY = HEADER + 16;
        const LW = 170, LH = 142;
        // Frosted background
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRect(ctx, LX, LY, LW, LH, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#111827';
        ctx.font      = 'bold 11px Nunito, sans-serif';
        const legendTitle = isWalk ? 'Walk score (teens)' : 'Bike score (teens)';
        ctx.fillText(legendTitle, LX + 10, LY + 18);

        const rows = [
            { label: 'Poor (0.0 – 0.20)',     color: '#E24B4A' },
            { label: 'Average (0.21 – 0.40)',  color: '#EF9F27' },
            { label: 'Moderate (0.41 – 0.60)', color: '#F5C518' },
            { label: 'Good (0.61 – 0.80)',     color: '#97C459' },
            { label: 'Excellent (0.81 – 1.0)', color: '#378ADD' },
        ];
        rows.forEach((row, i) => {
            const ry = LY + 30 + i * 19;
            ctx.fillStyle = row.color;
            ctx.beginPath();
            ctx.arc(LX + 18, ry, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#374151';
            ctx.font = '11px Nunito, sans-serif';
            ctx.fillText(row.label, LX + 29, ry + 4);
        });

        // Source note under legend
        ctx.fillStyle = '#9ca3af';
        ctx.font      = '9px Nunito, sans-serif';
        ctx.fillText('Source: NetAScore4Teens · OSM', LX + 10, LY + LH - 8);

        // ── SCALE BAR (bottom-left of map) ──
        // Real ground distance at the current latitude and zoom
        const mPerPx = 40075016.686 * Math.cos(map.getCenter().lat * Math.PI / 180) / (512 * Math.pow(2, map.getZoom()));
        const target = mPerPx * 110;
        const pow10  = Math.pow(10, Math.floor(Math.log10(target)));
        const dist   = [5, 2, 1].map(n => n * pow10).find(d => d <= target);
        const barW   = dist / mPerPx;
        const distTxt = dist >= 1000 ? (dist / 1000) + ' km' : dist + ' m';
        const SX = 18, SY = HEADER + H - 42;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRect(ctx, SX, SY, barW + 46, 30, 6);
        ctx.fill();
        ctx.fillStyle = '#333';
        ctx.fillRect(SX + 8, SY + 7, barW / 2, 6);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(SX + 8, SY + 7, barW, 6);
        ctx.fillStyle = '#374151';
        ctx.font      = '9px Nunito, sans-serif';
        ctx.fillText('0', SX + 8, SY + 24);
        ctx.fillText(distTxt, SX + 8 + barW - 6, SY + 24);

        // ── NORTH ARROW (top-right of map) ──
        const NX = W - 38, NY = HEADER + 16;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(NX, NY + 11, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#1a3a5c';
        ctx.font      = 'bold 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('N', NX, NY + 16);
        ctx.textAlign = 'left';

        // ── FOOTER ──────────────────────────
        ctx.fillStyle = '#f5f5f3';
        ctx.fillRect(0, HEADER + H, W, FOOTER);
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(0, HEADER + H, W, 1);

        ctx.fillStyle = '#6b7280';
        ctx.font      = '10px Nunito, sans-serif';
        ctx.fillText('i-mobyl is funded under the Driving Urban Transitions (DUT) Partnership, co-funded by the European Commission', 16, HEADER + H + 18);
        ctx.fillText('Map © OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors · Exported ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 16, HEADER + H + 34);

        // Right side of footer — filter note
        const shown      = document.getElementById('threshold-value').textContent.trim();
        const filterNote = shown === 'All routes' ? 'All roads shown' : 'Scores shown: ' + shown;
        ctx.textAlign = 'right';
        ctx.fillText(filterNote, W - 16, HEADER + H + 18);
        ctx.fillText(isWalk ? 'Walking mode' : 'Cycling mode', W - 16, HEADER + H + 34);
        ctx.textAlign = 'left';

        // ── Export ──────────────────────────
        const slug = mapTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        if (format === 'png') {
            canvas.toBlob(blob => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = slug + '.png';
                a.click();
            }, 'image/png');
        } else {
            // PDF via browser print — open canvas in new tab
            canvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                const win = window.open('', '_blank');
                win.document.write(`
                    <!DOCTYPE html><html><head><title>${mapTitle}</title>
                    <style>
                        * { margin:0; padding:0; box-sizing:border-box; }
                        body { background:#fff; display:flex; align-items:center; justify-content:center; min-height:100vh; }
                        img  { max-width:100%; display:block; }
                        @media print {
                            body { min-height:auto; }
                            img  { width:100%; }
                            @page { margin:0; size: landscape; }
                        }
                    </style></head><body>
                    <img src="${url}" alt="${mapTitle}">
                    <script>window.onload = function() { window.print(); }<\/script>
                    </body></html>
                `);
                win.document.close();
            }, 'image/png');
        }

        closePanel();
    }

    // ── Utility: rounded rect path ─────────
    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

})();
