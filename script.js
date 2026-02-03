const mainGallery = document.getElementById("mainGallery");
const modal = document.getElementById("imageModal");
const modalContent = document.getElementById("modalContent");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalCat = document.getElementById("modalCat");
const relatedGrid = document.getElementById("relatedGrid");
const relatedTitle = document.getElementById("relatedTitle");

document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector("header");
    const musicWidget = document.getElementById("musicWidget");
    const bgMusic = document.getElementById("bgMusic");
    const musicStatus = document.getElementById("musicStatus");
    const floatingSketch = document.getElementById("floatingSketch"); // 获取插画元素

    // 自动判断是首页的 hero 还是颜色页的 hero
    const heroSection = document.querySelector(".hero-section") || document.querySelector(".color-hero");

    // A. 滚动监听 (Header 变色 + 底部插画显示)
    function checkScroll() {
        const scrollY = window.scrollY;

        // --- 1. Header & Widget ---
        if (heroSection) {
            const triggerPoint = heroSection.offsetHeight - 300;
            if (scrollY > triggerPoint) {
                if (header) header.classList.add("light-theme");
                if (musicWidget) musicWidget.classList.add("light-theme");
            } else {
                if (header) header.classList.remove("light-theme");
                if (musicWidget) musicWidget.classList.remove("light-theme");
            }
        }

        // --- 2. 底部插画 ---
        if (floatingSketch) {
            // 计算距离底部的距离
            const distanceToBottom = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);

            // 当距离底部小于 100px 时显示
            if (distanceToBottom < 100) {
                floatingSketch.classList.add("active");
            } else {
                floatingSketch.classList.remove("active");
            }
        }
    }

    window.addEventListener("scroll", checkScroll);
    checkScroll();

    // B. 音乐播放器
    if (musicWidget && bgMusic) {
        let isPlaying = false;
        bgMusic.volume = 0.5;

        // 如果不是首页(没有大按钮)，延迟1秒显示悬浮窗
        if (!document.getElementById("startMusicBtn")) {
            setTimeout(() => {
                musicWidget.classList.add("active");
            }, 1000);
        }

        musicWidget.addEventListener("click", () => {
            if (isPlaying) {
                bgMusic.pause();
                isPlaying = false;
                musicStatus.textContent = "PAUSED";
                musicWidget.classList.remove("playing");
            } else {
                bgMusic.play().then(() => {
                    isPlaying = true;
                    musicStatus.textContent = "PLAYING";
                    musicWidget.classList.add("playing");
                }).catch(e => console.log("Auto-play prevented", e));
            }
        });
    }
});


// --- 3. gallery ---
if (typeof galleryData !== 'undefined' && mainGallery) {

    // 随机打乱数组
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // 画廊
    function initGallery() {
        mainGallery.innerHTML = "";
        let visibleIndices = [];
        galleryData.forEach((item, index) => {
            if (!item.hidden) visibleIndices.push(index);
        });
        shuffleArray(visibleIndices);
        visibleIndices.forEach(originalIndex => {
            const item = galleryData[originalIndex];
            const div = document.createElement("div");
            div.className = "gallery-item";
            div.onclick = () => openModal(originalIndex);
            div.innerHTML = `<img src="${item.src}" class="gallery-img" loading="lazy">`;
            mainGallery.appendChild(div);
        });
    }

    // --- 打开模态窗口 ---
    window.openModal = function (index) {
        const data = galleryData[index];
        document.body.style.overflow = "hidden"; // 禁止背景滚动
        modal.style.display = "block";

        modalImg.src = data.src;
        modalTitle.textContent = data.title;
        modalDesc.textContent = data.desc;
        modalCat.textContent = data.category;

        modalContent.classList.remove("fade-in-up");
        void modalContent.offsetWidth;
        modalContent.classList.add("fade-in-up");
        modal.scrollTop = 0;

        renderRelated(index, data.category);

        // 打开弹窗时播放器变成深色文字
        const mw = document.getElementById("musicWidget");
        if (mw) {
            mw.classList.add("light-theme");
        }
    }

    // 相关推荐
    function renderRelated(currentIndex, currentCategory) {
        relatedGrid.innerHTML = "";
        const relatedItems = galleryData.filter((item, idx) => item.category === currentCategory && idx !== currentIndex);
        relatedTitle.textContent = "RELATED SHOTS";
        if (relatedItems.length === 0) {
            relatedGrid.innerHTML = "<p style='color:#999; grid-column:1/-1;'>No related shots found.</p>";
            return;
        }
        relatedItems.forEach((item) => {
            const originalIndex = galleryData.indexOf(item);
            const div = document.createElement("div");
            div.className = "related-item";
            div.innerHTML = `<img src="${item.src}" class="related-img">`;
            div.onclick = (e) => {
                e.stopPropagation();
                openModal(originalIndex);
            };
            relatedGrid.appendChild(div);
        });
    }

    // --- 关闭模态窗口 ---
    window.closeModal = function () {
        document.body.style.overflow = "";
        modal.style.display = "none";

        // 关闭弹窗时，检查当前滚动位置
        const mw = document.getElementById("musicWidget");
        const hero = document.querySelector(".hero-section") || document.querySelector(".color-hero");

        if (mw && hero) {
            // 触发点
            const triggerPoint = hero.offsetHeight - 300;
            const currentScroll = window.scrollY;

            // 如果当前在顶部深色区域，把播放器变回白色
            if (currentScroll <= triggerPoint) {
                mw.classList.remove("light-theme");
            }
        }
    }

    window.onclick = function (event) { if (event.target == modal) closeModal(); }
    document.addEventListener('keydown', function (e) { if (e.key === "Escape") closeModal(); });

    initGallery();
}