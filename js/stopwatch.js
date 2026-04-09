/* ============================================
   stopwatch.js — 스톱워치 기능
   ============================================ */

const Stopwatch = (() => {
    let startTime = 0;
    let elapsed = 0;
    let timerInterval = null;
    let running = false;

    function init() {
        document.getElementById('btn-stopwatch-start').addEventListener('click', start);
        document.getElementById('btn-stopwatch-pause').addEventListener('click', pause);
        document.getElementById('btn-stopwatch-reset').addEventListener('click', reset);
    }

    function start() {
        if (running) return;
        running = true;
        startTime = Date.now() - elapsed;

        timerInterval = setInterval(() => {
            elapsed = Date.now() - startTime;
            updateDisplay();
        }, 100);

        document.getElementById('btn-stopwatch-start').classList.add('hidden');
        document.getElementById('btn-stopwatch-pause').classList.remove('hidden');
    }

    function pause() {
        if (!running) return;
        running = false;
        clearInterval(timerInterval);

        document.getElementById('btn-stopwatch-start').classList.remove('hidden');
        document.getElementById('btn-stopwatch-pause').classList.add('hidden');
    }

    function reset() {
        pause();
        elapsed = 0;
        updateDisplay();
    }

    function updateDisplay() {
        const totalSec = Math.floor(elapsed / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;

        const display = `${pad(h)}:${pad(m)}:${pad(s)}`;
        document.getElementById('stopwatch-time').textContent = display;
    }

    function pad(n) {
        return String(n).padStart(2, '0');
    }

    function getElapsedSeconds() {
        return Math.floor(elapsed / 1000);
    }

    function formatElapsed() {
        const totalSec = getElapsedSeconds();
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        if (h > 0) return `${h}시간 ${m}분 ${s}초`;
        if (m > 0) return `${m}분 ${s}초`;
        return `${s}초`;
    }

    return { init, start, pause, reset, getElapsedSeconds, formatElapsed };
})();
