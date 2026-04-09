/* ============================================
   storage.js — 로컬 스토리지 데이터 관리
   ============================================ */

const Storage = (() => {
    const KEYS = {
        WORKOUTS: 'ptdiary_workouts',
        SETTINGS: 'ptdiary_settings',
    };

    /** 운동 기록 전체 가져오기 (객체: { "2026-04-09": {...}, ... }) */
    function getAllWorkouts() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.WORKOUTS)) || {};
        } catch {
            return {};
        }
    }

    /** 특정 날짜의 운동 기록 가져오기 */
    function getWorkout(dateStr) {
        const all = getAllWorkouts();
        return all[dateStr] || null;
    }

    /** 특정 날짜의 운동 기록 저장 */
    function saveWorkout(dateStr, workoutData) {
        const all = getAllWorkouts();
        all[dateStr] = {
            ...workoutData,
            updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(all));
    }

    /** 특정 날짜의 운동 기록 삭제 */
    function deleteWorkout(dateStr) {
        const all = getAllWorkouts();
        delete all[dateStr];
        localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(all));
    }

    /** 특정 년/월에 운동이 있는 날짜 목록 반환 */
    function getWorkoutDays(year, month) {
        const all = getAllWorkouts();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
        return Object.keys(all).filter(d => d.startsWith(prefix));
    }

    /** 특정 년/월의 총 볼륨 계산 (kg 합산) */
    function getMonthlyVolume(year, month) {
        const all = getAllWorkouts();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
        let totalVolume = 0;

        Object.keys(all).forEach(dateStr => {
            if (!dateStr.startsWith(prefix)) return;
            const workout = all[dateStr];
            if (workout.exercises) {
                workout.exercises.forEach(ex => {
                    if (ex.sets) {
                        ex.sets.forEach(set => {
                            const weight = parseFloat(set.weight) || 0;
                            const reps = parseInt(set.reps) || 0;
                            totalVolume += weight * reps;
                        });
                    }
                });
            }
        });

        return totalVolume;
    }

    /** 설정 가져오기 */
    function getSettings() {
        try {
            return JSON.parse(localStorage.getItem(KEYS.SETTINGS)) || {
                showStopwatch: true,
                showYoutube: true,
                showCondition: true,
                showReview: true,
            };
        } catch {
            return { showStopwatch: true, showYoutube: true, showCondition: true, showReview: true };
        }
    }

    /** 설정 저장 */
    function saveSettings(settings) {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    }

    return {
        getAllWorkouts,
        getWorkout,
        saveWorkout,
        deleteWorkout,
        getWorkoutDays,
        getMonthlyVolume,
        getSettings,
        saveSettings,
    };
})();
