/* ============================================
   workout.js — 운동 기록 컴포넌트
   ============================================ */

const Workout = (() => {
    let currentDate = null;
    let exercises = [];
    let activeCategory = null;
    let pendingExercises = new Set(); // 모달에서 선택한 종목 목록

    // 대분류 → 소분류 운동 카테고리
    const CATEGORIES = {
        '가슴': {
            icon: '🫁',
            exercises: ['벤치프레스', '인클라인 벤치프레스', '디클라인 벤치프레스', '덤벨프레스', '인클라인 덤벨프레스', '덤벨플라이', '케이블 크로스오버', '펙덱 플라이', '딥스', '푸쉬업'],
        },
        '하체': {
            icon: '🦵',
            exercises: ['스쿼트', '프론트 스쿼트', '레그프레스', '레그컬', '레그익스텐션', '런지', '불가리안 스플릿 스쿼트', '힙쓰러스트', '카프레이즈', '데드리프트'],
        },
        '등': {
            icon: '🔙',
            exercises: ['바벨로우', '덤벨로우', '시티드 케이블로우', '티바로우', '펜들레이로우', '백 익스텐션'],
        },
        '광배': {
            icon: '🪽',
            exercises: ['랫풀다운', '풀업', '친업', '케이블 풀오버', '스트레이트 암 풀다운', '시티드 랫풀다운'],
        },
        '어깨': {
            icon: '💪',
            exercises: ['오버헤드프레스', '덤벨 숄더프레스', '아놀드프레스', '사이드 레터럴레이즈', '프론트레이즈', '페이스풀', '리어델트 플라이', '업라이트로우', '슈러그'],
        },
        '팔': {
            icon: '🤳',
            exercises: ['바벨컬', '덤벨컬', '해머컬', '프리처컬', '컨센트레이션컬', '트라이셉 푸쉬다운', '오버헤드 익스텐션', '클로즈그립 벤치프레스', '킥백', '리스트컬'],
        },
        '코어': {
            icon: '🧱',
            exercises: ['크런치', '플랭크', '러시안 트위스트', '레그레이즈', '행잉 레그레이즈', '사이드 플랭크', '앱 롤아웃'],
        },
    };

    function init() {
        // 운동 종목 추가 모달
        const modal = document.getElementById('modal-add-exercise');
        const btnAdd = document.getElementById('btn-add-exercise');
        const btnClose = document.getElementById('btn-close-modal');
        const btnConfirmCustom = document.getElementById('btn-confirm-custom-exercise');
        const inputCustom = document.getElementById('input-custom-exercise');
        const btnBatchAdd = document.getElementById('btn-batch-add');

        btnAdd.addEventListener('click', () => {
            pendingExercises.clear();
            updateSelectionBar();
            modal.classList.remove('hidden');
            const firstCategory = Object.keys(CATEGORIES)[0];
            selectCategory(firstCategory);
        });

        btnClose.addEventListener('click', () => {
            pendingExercises.clear();
            modal.classList.add('hidden');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                pendingExercises.clear();
                modal.classList.add('hidden');
            }
        });

        // 카테고리 탭 렌더링
        renderCategoryTabs();

        // 직접 입력 → pending에 담기
        btnConfirmCustom.addEventListener('click', () => {
            const name = inputCustom.value.trim();
            if (!name) return;
            if (isExerciseDuplicate(name)) {
                App.showToast(`'${name}'은(는) 이미 추가된 종목입니다`, 'error');
                return;
            }
            pendingExercises.add(name);
            inputCustom.value = '';
            updateSelectionBar();
            refreshPresetButtons();
            App.showToast(`'${name}' 담김`, 'info');
        });

        inputCustom.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') btnConfirmCustom.click();
        });

        // 일괄 추가 버튼
        btnBatchAdd.addEventListener('click', () => {
            if (pendingExercises.size === 0) return;
            let addedCount = 0;
            pendingExercises.forEach(name => {
                if (!isExerciseDuplicate(name)) {
                    exercises.push({
                        name: name,
                        sets: [{ weight: '', reps: '' }],
                        youtubeUrl: '',
                    });
                    addedCount++;
                }
            });
            pendingExercises.clear();
            modal.classList.add('hidden');
            renderExercises();
            if (addedCount > 0) {
                App.showToast(`${addedCount}개 종목이 추가되었습니다! 💪`, 'success');
            }
        });

        // 저장 버튼
        document.getElementById('btn-save-workout').addEventListener('click', saveWorkout);
    }

    /** 이미 추가된 운동인지 확인 (기존 exercises + pending 모두 체크) */
    function isExerciseDuplicate(name) {
        return exercises.some(ex => ex.name === name);
    }

    /** 선택 현황 바 업데이트 */
    function updateSelectionBar() {
        const count = pendingExercises.size;
        document.getElementById('selected-count').textContent = `${count}개 선택됨`;
        const btn = document.getElementById('btn-batch-add');
        btn.disabled = count === 0;
        btn.textContent = count > 0 ? `${count}개 종목 추가` : '선택 종목 추가';
    }

    /** 대분류 카테고리 탭 렌더링 */
    function renderCategoryTabs() {
        const tabsContainer = document.getElementById('category-tabs');
        tabsContainer.innerHTML = '';

        Object.keys(CATEGORIES).forEach(catName => {
            const cat = CATEGORIES[catName];
            const tab = document.createElement('button');
            tab.className = 'category-tab';
            tab.dataset.category = catName;
            tab.innerHTML = `<span class="cat-icon">${cat.icon}</span><span class="cat-name">${catName}</span>`;
            tab.addEventListener('click', () => selectCategory(catName));
            tabsContainer.appendChild(tab);
        });
    }

    /** 카테고리 선택 → 소분류 운동 표시 */
    function selectCategory(catName) {
        activeCategory = catName;

        // 탭 활성화 상태 업데이트
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === catName);
        });

        refreshPresetButtons();
    }

    /** 프리셋 버튼 렌더링 (선택 상태 및 중복 상태 반영) */
    function refreshPresetButtons() {
        const presetList = document.getElementById('preset-list');
        presetList.innerHTML = '';

        const cat = CATEGORIES[activeCategory];
        if (!cat) return;

        cat.exercises.forEach(name => {
            const btn = document.createElement('button');
            const alreadyAdded = isExerciseDuplicate(name);
            const isPending = pendingExercises.has(name);

            if (alreadyAdded) {
                btn.className = 'preset-btn disabled';
                btn.textContent = `${name} ✓`;
                btn.disabled = true;
            } else if (isPending) {
                btn.className = 'preset-btn selected';
                btn.textContent = `${name} ✓`;
                btn.addEventListener('click', () => {
                    pendingExercises.delete(name);
                    updateSelectionBar();
                    refreshPresetButtons();
                });
            } else {
                btn.className = 'preset-btn';
                btn.textContent = name;
                btn.addEventListener('click', () => {
                    pendingExercises.add(name);
                    updateSelectionBar();
                    refreshPresetButtons();
                });
            }

            presetList.appendChild(btn);
        });
    }

    function loadDate(dateStr) {
        currentDate = dateStr;
        exercises = [];

        // 날짜 표시
        const date = new Date(dateStr + 'T00:00:00');
        const days = ['일', '월', '화', '수', '목', '금', '토'];
        const title = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${days[date.getDay()]})`;
        document.getElementById('workout-date-title').textContent = title;

        // 기존 데이터 불러오기
        const saved = Storage.getWorkout(dateStr);
        if (saved && saved.exercises) {
            exercises = saved.exercises.map(ex => ({ ...ex, sets: ex.sets.map(s => ({ ...s })) }));
        }

        renderExercises();
    }

    function addExercise(name) {
        exercises.push({
            name: name,
            sets: [{ weight: '', reps: '' }],
            youtubeUrl: '',
        });
        renderExercises();
        App.showToast(`${name} 추가됨`, 'success');
    }

    function removeExercise(index) {
        exercises.splice(index, 1);
        renderExercises();
    }

    function addSet(exerciseIndex) {
        exercises[exerciseIndex].sets.push({ weight: '', reps: '' });
        renderExercises();
    }

    function removeSet(exerciseIndex, setIndex) {
        if (exercises[exerciseIndex].sets.length <= 1) return;
        exercises[exerciseIndex].sets.splice(setIndex, 1);
        renderExercises();
    }

    function renderExercises() {
        const list = document.getElementById('exercise-list');
        list.innerHTML = '';

        exercises.forEach((ex, exIdx) => {
            const card = document.createElement('div');
            card.className = 'exercise-card';

            card.innerHTML = `
                <div class="exercise-card-header">
                    <span class="exercise-name">${ex.name}</span>
                    <button class="btn-remove-exercise" data-idx="${exIdx}" aria-label="삭제">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <div class="exercise-sets">
                    <div class="set-row header">
                        <span class="set-label">세트</span>
                        <span class="set-label">무게(kg)</span>
                        <span class="set-label">횟수</span>
                        <span></span>
                    </div>
                    ${ex.sets.map((set, setIdx) => `
                        <div class="set-row">
                            <div class="set-number">${setIdx + 1}</div>
                            <input type="number" class="set-input weight-input" data-ex="${exIdx}" data-set="${setIdx}"
                                   value="${set.weight}" placeholder="0" inputmode="decimal" min="0" step="0.5">
                            <input type="number" class="set-input reps-input" data-ex="${exIdx}" data-set="${setIdx}"
                                   value="${set.reps}" placeholder="0" inputmode="numeric" min="0">
                            <button class="btn-remove-set" data-ex="${exIdx}" data-set="${setIdx}" aria-label="세트 삭제">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                            </button>
                        </div>
                    `).join('')}
                    <button class="btn-add-set" data-ex="${exIdx}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        세트 추가
                    </button>
                </div>
                <div class="exercise-extras">
                    <input type="url" class="extra-input youtube-input" data-ex="${exIdx}"
                           value="${ex.youtubeUrl || ''}" placeholder="📺 유튜브 참고 영상 URL (선택사항)">
                </div>
            `;

            list.appendChild(card);
        });

        // 이벤트 바인딩
        list.querySelectorAll('.btn-remove-exercise').forEach(btn => {
            btn.addEventListener('click', () => removeExercise(parseInt(btn.dataset.idx)));
        });

        list.querySelectorAll('.btn-add-set').forEach(btn => {
            btn.addEventListener('click', () => addSet(parseInt(btn.dataset.ex)));
        });

        list.querySelectorAll('.btn-remove-set').forEach(btn => {
            btn.addEventListener('click', () => removeSet(parseInt(btn.dataset.ex), parseInt(btn.dataset.set)));
        });

        // 입력값 실시간 반영
        list.querySelectorAll('.weight-input').forEach(input => {
            input.addEventListener('input', () => {
                exercises[input.dataset.ex].sets[input.dataset.set].weight = input.value;
            });
        });

        list.querySelectorAll('.reps-input').forEach(input => {
            input.addEventListener('input', () => {
                exercises[input.dataset.ex].sets[input.dataset.set].reps = input.value;
            });
        });

        list.querySelectorAll('.youtube-input').forEach(input => {
            input.addEventListener('input', () => {
                exercises[input.dataset.ex].youtubeUrl = input.value;
            });
        });
    }

    function saveWorkout() {
        if (!currentDate) return;

        // 입력값을 최신 상태로 동기화
        syncInputValues();

        if (exercises.length === 0) {
            App.showToast('운동 종목을 추가해주세요', 'error');
            return;
        }

        const workoutData = {
            date: currentDate,
            exercises: exercises,
            totalTime: Stopwatch.getElapsedSeconds(),
        };

        Storage.saveWorkout(currentDate, workoutData);
        Calendar.refresh();
        App.showToast('운동 기록이 저장되었습니다! 💪', 'success');
    }

    function syncInputValues() {
        document.querySelectorAll('.weight-input').forEach(input => {
            exercises[input.dataset.ex].sets[input.dataset.set].weight = input.value;
        });
        document.querySelectorAll('.reps-input').forEach(input => {
            exercises[input.dataset.ex].sets[input.dataset.set].reps = input.value;
        });
        document.querySelectorAll('.youtube-input').forEach(input => {
            exercises[input.dataset.ex].youtubeUrl = input.value;
        });
    }

    function getExercises() {
        syncInputValues();
        return exercises;
    }

    function getCurrentDate() {
        return currentDate;
    }

    return { init, loadDate, getExercises, getCurrentDate };
})();
