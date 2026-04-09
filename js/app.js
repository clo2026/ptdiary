/* ============================================
   app.js — 앱 진입점 및 화면 전환 관리
   ============================================ */

const App = (() => {
    let currentScreen = 'dashboard';

    function init() {
        // 모듈 초기화
        Calendar.init(handleDateSelect);
        Workout.init();
        Stopwatch.init();

        // 하단 네비게이션
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const screen = btn.dataset.screen;
                if (screen === 'workout-today') {
                    navigateToWorkout(Calendar.getToday());
                } else {
                    showScreen(screen);
                }
            });
        });

        // 뒤로가기 버튼
        document.getElementById('btn-back').addEventListener('click', () => {
            showScreen('dashboard');
        });

        // 엑셀 내보내기 및 데이터 복사
        document.getElementById('btn-export-excel').addEventListener('click', () => {
            ExcelExport.exportAll();
        });
        document.getElementById('btn-copy-excel').addEventListener('click', () => {
            ExcelExport.copyToClipboard();
        });

        // ── 날짜 네비게이션 (화살표) ──
        document.getElementById('btn-prev-day').addEventListener('click', () => shiftDay(-1));
        document.getElementById('btn-next-day').addEventListener('click', () => shiftDay(1));

        // ── 날짜 네비게이션 (스와이프/드래그) ──
        setupDateSwipe();
    }

    /** 날짜를 N일 이동 */
    function shiftDay(offset) {
        const cur = Workout.getCurrentDate();
        if (!cur) return;
        const date = new Date(cur + 'T00:00:00');
        date.setDate(date.getDate() + offset);
        const newDate = formatDateStr(date);
        Workout.loadDate(newDate);
    }

    /** Date → "YYYY-MM-DD" */
    function formatDateStr(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    /** 날짜 헤더 스와이프/드래그 설정 */
    function setupDateSwipe() {
        const el = document.getElementById('workout-date-header');
        let startX = 0;
        let isDragging = false;
        const THRESHOLD = 50; // 최소 드래그 거리 (px)

        // 터치 이벤트 (모바일)
        el.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        }, { passive: true });

        el.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            const dx = e.touches[0].clientX - startX;
            el.classList.toggle('swiping-left', dx < -20);
            el.classList.toggle('swiping-right', dx > 20);
        }, { passive: true });

        el.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            isDragging = false;
            const dx = e.changedTouches[0].clientX - startX;
            el.classList.remove('swiping-left', 'swiping-right');
            if (dx < -THRESHOLD) shiftDay(1);   // 왼쪽 스와이프 → 다음 날
            else if (dx > THRESHOLD) shiftDay(-1); // 오른쪽 스와이프 → 이전 날
        });

        // 마우스 이벤트 (데스크톱)
        el.addEventListener('mousedown', (e) => {
            startX = e.clientX;
            isDragging = true;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            el.classList.toggle('swiping-left', dx < -20);
            el.classList.toggle('swiping-right', dx > 20);
        });

        document.addEventListener('mouseup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            const dx = e.clientX - startX;
            el.classList.remove('swiping-left', 'swiping-right');
            if (dx < -THRESHOLD) shiftDay(1);
            else if (dx > THRESHOLD) shiftDay(-1);
        });
    }

    function handleDateSelect(dateStr) {
        navigateToWorkout(dateStr);
    }

    function navigateToWorkout(dateStr) {
        Workout.loadDate(dateStr);
        Stopwatch.reset();
        showScreen('workout');
    }

    function showScreen(name) {
        currentScreen = name;

        // 모든 화면 비활성화
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

        // 네비게이션 활성화 상태
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

        if (name === 'dashboard') {
            document.getElementById('screen-dashboard').classList.add('active');
            document.getElementById('btn-back').classList.add('hidden');
            document.getElementById('header-title').textContent = '🏋️ 나만의 헬스';
            document.querySelector('[data-screen="dashboard"]').classList.add('active');
            Calendar.refresh();
        } else if (name === 'workout') {
            document.getElementById('screen-workout').classList.add('active');
            document.getElementById('btn-back').classList.remove('hidden');
            document.getElementById('header-title').textContent = '운동 기록';
            document.querySelector('[data-screen="workout-today"]').classList.add('active');
        }
    }

    /** 토스트 알림 띄우기 */
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 2500);
    }

    return { init, showToast, showScreen };
})();

// DOM 로딩 완료 후 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
