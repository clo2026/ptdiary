/* ============================================
   calendar.js — 달력 컴포넌트
   ============================================ */

const Calendar = (() => {
    let currentYear, currentMonth;
    let selectedDate = null;
    let onDateSelect = null;

    const DAYS_KR = ['일', '월', '화', '수', '목', '금', '토'];
    const MONTHS_KR = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

    function init(callback) {
        const now = new Date();
        currentYear = now.getFullYear();
        currentMonth = now.getMonth();
        onDateSelect = callback;

        document.getElementById('btn-prev-month').addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) { currentMonth = 11; currentYear--; }
            render();
        });

        document.getElementById('btn-next-month').addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) { currentMonth = 0; currentYear++; }
            render();
        });

        render();
    }

    function render() {
        const titleEl = document.getElementById('calendar-title');
        titleEl.textContent = `${currentYear}년 ${MONTHS_KR[currentMonth]}`;

        const grid = document.getElementById('calendar-grid');
        grid.innerHTML = '';

        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

        const today = new Date();
        const todayStr = formatDate(today);

        // 운동이 기록된 날짜 목록
        const workoutDays = Storage.getWorkoutDays(currentYear, currentMonth);

        // 이전 달 날짜
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const btn = createDayBtn(day, 'other-month');
            grid.appendChild(btn);
        }

        // 현재 달 날짜
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const classes = [];

            if (dateStr === todayStr) classes.push('today');
            if (workoutDays.includes(dateStr)) classes.push('has-workout');
            if (dateStr === selectedDate) classes.push('selected');

            const btn = createDayBtn(d, classes.join(' '));
            btn.dataset.date = dateStr;
            btn.addEventListener('click', () => handleDayClick(dateStr));
            grid.appendChild(btn);
        }

        // 다음 달 날짜 (6줄 맞춤)
        const totalCells = firstDay + daysInMonth;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let d = 1; d <= remaining; d++) {
            const btn = createDayBtn(d, 'other-month');
            grid.appendChild(btn);
        }

        // 요약 업데이트
        updateSummary();
    }

    function createDayBtn(day, className) {
        const btn = document.createElement('button');
        btn.className = `cal-day ${className}`;
        btn.textContent = day;
        return btn;
    }

    function handleDayClick(dateStr) {
        selectedDate = dateStr;
        render();
        if (onDateSelect) onDateSelect(dateStr);
    }

    function updateSummary() {
        const workoutDays = Storage.getWorkoutDays(currentYear, currentMonth);
        const volume = Storage.getMonthlyVolume(currentYear, currentMonth);

        document.getElementById('monthly-count').textContent = `${workoutDays.length}일`;
        document.getElementById('monthly-volume').textContent = volume >= 1000
            ? `${(volume / 1000).toFixed(1)}t`
            : `${Math.round(volume)} kg`;
    }

    function formatDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function getToday() {
        return formatDate(new Date());
    }

    function refresh() {
        render();
    }

    return { init, refresh, getToday, formatDate };
})();
