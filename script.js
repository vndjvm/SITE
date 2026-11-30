/* 1. 스크롤 기능: 섹션 위치 보정 */
function scrollToSection(id) {
    const section = document.getElementById(id);
    if (section) {
        const offset = section.getBoundingClientRect().top + window.pageYOffset - (window.innerHeight / 2) + (section.offsetHeight / 2);
        window.scrollTo({ top: offset, behavior: 'smooth' });
    }
}

/* 3. 개별 카드 슬라이더 (Character Arts 등) */
const cardSlideStates = {};
function moveCardSlide(sliderId, n) {
    const slider = document.getElementById(sliderId);
    if (!slider) return;
    const imgs = slider.querySelectorAll('img');
    if (cardSlideStates[sliderId] === undefined) cardSlideStates[sliderId] = 0;
    cardSlideStates[sliderId] = (cardSlideStates[sliderId] + n + imgs.length) % imgs.length;
    slider.style.transform = `translateX(-${cardSlideStates[sliderId] * 100}%)`;
}

/* 4. 배경 아트 인터랙션 (4구역 확장) */
function toggleExpandCard(element) {
    const container = document.getElementById('bg-container');
    const isActive = element.classList.contains('active');
    document.querySelectorAll('.bg-stack-card').forEach(card => card.classList.remove('active'));
    
    if (!isActive) {
        element.classList.add('active');
        container.classList.add('pushing');
    } else {
        container.classList.remove('pushing');
    }
}

/* 5. 스토리보드 시스템 (휠 + 도트) */
const storyboardCount = 38; 
const storyboardContainer = document.getElementById('story-slider');
const dotsContainer = document.getElementById('story-dots');
let storyIdx = 0;

function initStoryboard() {
    if (!storyboardContainer) return;
    storyboardContainer.innerHTML = "";
    dotsContainer.innerHTML = "";
    for (let i = 1; i <= storyboardCount; i++) {
        const img = document.createElement('img');
        img.src = `images/Storyboard/${String(i).padStart(2, '0')}.jpg`; 
        img.className = 'zoomable';
        storyboardContainer.appendChild(img);

        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.onclick = (e) => { e.stopPropagation(); storyIdx = i - 1; updateStoryPosition(); };
        dotsContainer.appendChild(dot);
    }
    updateStoryPosition();
}

function moveStorySlide(n) {
    const slides = storyboardContainer.querySelectorAll('img');
    if(!slides.length) return;
    storyIdx = (storyIdx + n + slides.length) % slides.length;
    updateStoryPosition();
}

function updateStoryPosition() {
    if (!storyboardContainer) return;
    storyboardContainer.style.transform = `translateX(-${storyIdx * 100}%)`;
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach((dot, i) => dot.classList.toggle('active', i === storyIdx));
}

// 스토리보드 휠 스크롤 제어
const wheelZone = document.getElementById('story-wheel-zone');
if (wheelZone) {
    wheelZone.addEventListener('wheel', (e) => {
        e.preventDefault(); 
        if (e.deltaY > 0) moveStorySlide(1); else moveStorySlide(-1);
    }, { passive: false });
}

/* 6. 이미지 모달 시스템 (좌우 화살표) */
const modal = document.getElementById('imageModal');
const modalImg = document.getElementById('modalImg');
let currentGroupImages = [];
let currentModalIdx = 0;

document.addEventListener('click', function(e) {
    const target = e.target.closest('.zoomable');
    if (!target || e.target.closest('.modal-nav, .dot, .nav-btn')) return;
    
    // 확대 불가능한 상태(배경 카드 닫혀있을 때) 체크
    if (target.closest('.bg-stack-card') && !target.closest('.bg-stack-card.active')) return;

    modal.style.display = 'flex';
    const group = target.closest('#slider') || target.closest('.gallery-grid') || 
                  target.closest('.card-slides') || target.closest('.card-expanded-part') || 
                  target.closest('#story-slider');
    
    if (group) {
        currentGroupImages = Array.from(group.querySelectorAll('img')).map(img => img.src);
        currentModalIdx = currentGroupImages.indexOf(target.src);
        modalImg.src = currentGroupImages[currentModalIdx];
    }
});

/* 6. 이미지 모달 시스템 수정 */
document.addEventListener('click', function(e) {
    const target = e.target.closest('.zoomable');
    if (!target || e.target.closest('.modal-nav, .dot, .nav-btn, .card-nav')) return;
    
    // 확대 불가능한 상태 체크 (배경 카드)
    if (target.closest('.bg-stack-card') && !target.closest('.bg-stack-card.active')) return;

    modal.style.display = 'flex';

    // [수정 핵심] 그룹 범위를 더 좁고 정확하게 탐색합니다.
    // 1. 개별 슬라이더 박스 2. 개별 카드 3. 갤러리 그리드 순으로 체크
    const group = target.closest('.card-slider-wrap') || 
                  target.closest('.card-image-wrap') || 
                  target.closest('.slider-wrap') || 
                  target.closest('.gallery-grid') || 
                  target.closest('.card-expanded-part') || 
                  target.closest('#story-slider');
    
    if (group) {
        // 해당 그룹 내의 이미지들만 배열로 만듭니다.
        currentGroupImages = Array.from(group.querySelectorAll('img')).map(img => img.src);
        currentModalIdx = currentGroupImages.indexOf(target.src);
        modalImg.src = currentGroupImages[currentModalIdx];
    } else {
        // 그룹이 없는 단독 이미지인 경우
        currentGroupImages = [target.src];
        currentModalIdx = 0;
        modalImg.src = target.src;
    }
});

function changeModalImg(n) {
    if (!currentGroupImages.length) return;
    currentModalIdx = (currentModalIdx + n + currentGroupImages.length) % currentGroupImages.length;
    modalImg.src = currentGroupImages[currentModalIdx];
}

if (modal) {
    modal.onclick = (e) => {
        if (!e.target.closest('.modal-nav, .modal-content-box')) modal.style.display = 'none';
    };
}

window.onload = initStoryboard;

const charGroups = [
    {
        title: "MAIN CHARACTER",
        desc: "Male Protagonist Concept Art",
        images: [
            "images/Character/05.jpg",
            "images/Character/01.jpg",
            "images/Character/02.jpg"
        ] 
    },
    {
        title: "SUB CHARACTER",
        desc: "Female Protagonist Concept Art",
        images: [
            "images/Character/06.jpg",
            "images/Character/03.jpg",
            "images/Character/02.png"
        ]
    },
    {
        title: "MONSTER",
        desc: "Supporting Character Concept Art",
        images: [
            "images/Character/07.jpg",
            "images/Character/08.jpg",
            "images/Character/09.jpg",
            "images/Character/10.jpg",
            "images/Character/11.jpg",
            "images/Character/12.jpg",
            "images/Character/13.jpg"

        ]
    }
];

let activeGroupIdx = 0;
let activeSlideIdx = 0;

function updateCharGroup(index, element) {
    activeGroupIdx = index;
    activeSlideIdx = 0;

    document.querySelectorAll('.char-thumb').forEach(t => t.classList.remove('active'));
    element.classList.add('active');

    const track = document.getElementById('char-slider-track');
    track.innerHTML = ""; 

    charGroups[index].images.forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.className = "zoomable";
        // 로드 오류 시 대체 텍스트나 로그
        img.onerror = () => { img.src = "https://via.placeholder.com/800x600?text=Image+Not+Found"; };
        track.appendChild(img);
    });

    document.getElementById('main-char-title').innerText = charGroups[index].title;
    document.getElementById('main-char-desc').innerText = charGroups[index].desc;

    refreshCharSlider();
}

function moveCharSubSlide(n) {
    const images = charGroups[activeGroupIdx].images;
    if (images.length <= 1) return;
    activeSlideIdx = (activeSlideIdx + n + images.length) % images.length;
    refreshCharSlider();
}

function refreshCharSlider() {
    const track = document.getElementById('char-slider-track');
    track.style.transform = `translateX(-${activeSlideIdx * 100}%)`;
}

// 초기화
window.addEventListener('load', () => {
    const first = document.querySelector('.char-thumb');
    if(first) updateCharGroup(0, first);
});

function playVideo() {
    const container = document.getElementById("video-container");

    container.innerHTML = `
        <iframe
            src="https://www.youtube.com/embed/yV5bCybS7aw?autoplay=1"
            title="Portfolio Video"
            allow="autoplay; encrypted-media"
            allowfullscreen>
        </iframe>
    `;
}