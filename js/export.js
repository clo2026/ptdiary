/* ============================================
   export.js — 엑셀 내보내기 (SheetJS)
   ============================================ */

const ExcelExport = (() => {

    function exportAll() {
        const allWorkouts = Storage.getAllWorkouts();
        const dates = Object.keys(allWorkouts).sort();

        if (dates.length === 0) {
            App.showToast('내보낼 운동 기록이 없습니다', 'error');
            return;
        }

        const rows = [];

        dates.forEach(dateStr => {
            const workout = allWorkouts[dateStr];
            if (!workout.exercises) return;

            workout.exercises.forEach(ex => {
                ex.sets.forEach((set, setIdx) => {
                    const weight = parseFloat(set.weight) || 0;
                    const reps = parseInt(set.reps) || 0;
                    rows.push({
                        '날짜': dateStr,
                        '총 운동시간(초)': workout.totalTime || 0,
                        '운동 종목': ex.name,
                        '세트': setIdx + 1,
                        '무게(kg)': weight,
                        '횟수': reps,
                        '볼륨(kg)': weight * reps,
                        '유튜브 링크': ex.youtubeUrl || '',
                    });
                });
            });
        });

        if (rows.length === 0) {
            App.showToast('내보낼 세트 데이터가 없습니다', 'error');
            return;
        }

        // SheetJS로 엑셀 파일 생성
        const ws = XLSX.utils.json_to_sheet(rows);

        // 컬럼 너비 자동 조정
        ws['!cols'] = [
            { wch: 12 }, // 날짜
            { wch: 14 }, // 총 운동시간
            { wch: 20 }, // 운동 종목
            { wch: 6 },  // 세트
            { wch: 10 }, // 무게
            { wch: 6 },  // 횟수
            { wch: 10 }, // 볼륨
            { wch: 40 }, // 유튜브 링크
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, '운동기록');

        // 파일 다운로드
        const now = new Date();
        const filename = `나만의헬스_${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}.xlsx`;
        XLSX.writeFile(wb, filename);

        App.showToast(`엑셀 파일이 다운로드됩니다! 📊`, 'success');
    }

    /** 클립보드로 TSV 복사 (엑셀 붙여넣기용) */
    async function copyToClipboard() {
        const allWorkouts = Storage.getAllWorkouts();
        const dates = Object.keys(allWorkouts).sort();

        if (dates.length === 0) {
            App.showToast('복사할 운동 기록이 없습니다', 'error');
            return;
        }

        const headers = ['날짜', '총 운동시간(초)', '운동 종목', '세트', '무게(kg)', '횟수', '볼륨(kg)', '유튜브 링크'];
        let tsvString = headers.join('\t') + '\n';
        let rowCount = 0;

        dates.forEach(dateStr => {
            const workout = allWorkouts[dateStr];
            if (!workout.exercises) return;

            workout.exercises.forEach(ex => {
                ex.sets.forEach((set, setIdx) => {
                    const weight = parseFloat(set.weight) || 0;
                    const reps = parseInt(set.reps) || 0;
                    const row = [
                        dateStr,
                        workout.totalTime || 0,
                        ex.name,
                        setIdx + 1,
                        weight,
                        reps,
                        weight * reps,
                        ex.youtubeUrl || ''
                    ];
                    tsvString += row.join('\t') + '\n';
                    rowCount++;
                });
            });
        });

        if (rowCount === 0) {
            App.showToast('복사할 세트 데이터가 없습니다', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(tsvString);
            App.showToast('엑셀 데이터가 복사되었습니다! 엑셀 빈 화면에 Ctrl+V 하세요 📋', 'success');
        } catch (err) {
            console.error('클립보드 복사 실패:', err);
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = tsvString;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            App.showToast('엑셀 데이터가 복사되었습니다! 빈 셀에 붙여넣으세요 📋', 'success');
        }
    }

    return { exportAll, copyToClipboard };
})();
