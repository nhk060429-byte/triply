// ==========================================================================
// Triply 트리플리 - 메인 애플리케이션 제어 (main.js)
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // --- 1. 상태 변수 정의 ---
  let currentQuestionIndex = 0;
  let userAnswers = {};
  let selectedDuration = "2"; // 기본값: 1박 2일
  let currentResult = null;

  // --- 2. HTML 엘리먼트 셀렉터 ---
  const screens = {
    landing: document.getElementById("screen-landing"),
    quiz: document.getElementById("screen-quiz"),
    duration: document.getElementById("screen-duration"),
    loading: document.getElementById("screen-loading"),
    result: document.getElementById("screen-result")
  };

  const buttons = {
    start: document.getElementById("btn-start"),
    back: document.getElementById("btn-back"),
    durationBack: document.getElementById("btn-duration-back"),
    getResult: document.getElementById("btn-get-result"),
    restart: document.getElementById("btn-restart"),
    share: document.getElementById("btn-share"),
    viewAlternative: document.getElementById("btn-view-alternative")
  };

  // 퀴즈 관련 엘리먼트
  const quizElements = {
    progressBar: document.getElementById("quiz-progress"),
    questionNumber: document.getElementById("quiz-question-number"),
    progressPercent: document.getElementById("quiz-progress-percent"),
    dimensionBadge: document.getElementById("quiz-dimension-badge"),
    questionText: document.getElementById("quiz-question-text"),
    optionButtons: document.querySelectorAll(".option-btn"),
    optionTexts: [
      document.getElementById("option-a-text"),
      document.getElementById("option-b-text")
    ],
    optionDescs: [
      document.getElementById("option-a-desc"),
      document.getElementById("option-b-desc")
    ]
  };

  // 기간 선택 엘리먼트
  const durationCards = document.querySelectorAll(".duration-card");

  // 결과 화면 엘리먼트
  const resultElements = {
    userMbti: document.getElementById("result-user-mbti"),
    primaryName: document.getElementById("result-primary-name"),
    primaryTagline: document.getElementById("result-primary-tagline"),
    primaryImage: document.getElementById("result-primary-image"),
    tagsContainer: document.getElementById("result-tags-container"),
    primaryDesc: document.getElementById("result-primary-desc"),
    foodContainer: document.getElementById("result-food-container"),
    primaryTips: document.getElementById("result-primary-tips"),
    durationText: document.getElementById("result-duration-text"),
    planningBadge: document.getElementById("result-planning-badge"),
    planningComment: document.getElementById("result-planning-comment"),
    timelineContainer: document.getElementById("result-timeline-container"),
    secondaryName: document.getElementById("result-secondary-name"),
    secondaryTagline: document.getElementById("result-secondary-tagline"),
    shareToast: document.getElementById("share-toast")
  };

  // 로딩 상태 메시지 목록 (위트 있는 피드백 제공)
  const loadingMessages = [
    "사용자님의 여행 DNA를 디코딩하고 있습니다...",
    "강원도 양양 서핑 보드에 바람을 넣는 중...",
    "전남 여수 밤바다의 노을빛 온도를 세팅 중...",
    "전북 군산 초원사진관의 필름을 인화하는 중...",
    "경북 안동 하회마을 전통 찜닭의 맵기를 조절 중...",
    "강원 정선 오지 산속의 맑은 공기를 수집하는 중...",
    "당신의 완벽한 일정을 타임라인에 연결하는 중..."
  ];

  // --- 3. 유틸리티 함수 ---

  // 화면 전환 함수
  function navigateTo(targetScreenId) {
    Object.keys(screens).forEach(key => {
      screens[key].classList.remove("active");
    });
    screens[targetScreenId].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --- 4. 질문 출력 및 퀴즈 흐름 제어 ---

  function showQuestion(index) {
    if (index < 0 || index >= questions.length) return;

    const q = questions[index];
    
    // 차원 배지 매핑
    const dimensionLabels = {
      location: "자연 vs 도시 🌲🏙️",
      activity: "활동 vs 휴식 🚶‍♂️🛌",
      priority: "맛집 vs 감성 🍴📸",
      popularity: "핫플 vs 숨은명소 👥🤫",
      planning: "계획 vs 즉흥 📝🧭"
    };
    
    quizElements.dimensionBadge.textContent = dimensionLabels[q.dimension] || "";
    quizElements.questionText.textContent = q.question;

    // 옵션 렌더링
    q.options.forEach((opt, idx) => {
      quizElements.optionTexts[idx].textContent = opt.text;
      quizElements.optionDescs[idx].textContent = opt.desc;
    });

    // 프로그레스 바 업데이트
    const progressPercent = Math.round(((index + 1) / questions.length) * 100);
    quizElements.progressBar.style.width = `${progressPercent}%`;
    quizElements.questionNumber.textContent = `질문 ${index + 1} / ${questions.length}`;
    quizElements.progressPercent.textContent = `${progressPercent}%`;

    // 이전 버튼 제어 (첫 질문에서는 숨김)
    if (index === 0) {
      buttons.back.style.display = "none";
    } else {
      buttons.back.style.display = "inline-flex";
    }
  }

  function handleOptionSelect(optionIdx) {
    const q = questions[currentQuestionIndex];
    const selectedOption = q.options[optionIdx];
    
    // 답변 저장
    userAnswers[q.dimension] = selectedOption.value;

    // 다음 질문으로 이동
    if (currentQuestionIndex < questions.length - 1) {
      currentQuestionIndex++;
      showQuestion(currentQuestionIndex);
    } else {
      // 모든 질문 완료 -> 기간 선택 화면으로
      navigateTo("duration");
    }
  }

  // --- 5. 결과 계산 및 렌더링 ---

  // 사용자의 MBTI 여행자 명칭 생성기
  function generateUserMbtiTitle(answers) {
    let title = "";
    
    // 자연(N) vs 도시(C)
    if (answers.location === "N") {
      title += "대자연을 사랑하는 ";
    } else {
      title += "세련된 시티 라이프 ";
    }

    // 활동형(A) vs 휴식형(R)
    if (answers.activity === "A") {
      title += "열정 가득 탐험가";
    } else {
      title += "여유만만 힐러";
    }

    // 맛집형(F) vs 감성형(E)
    if (answers.priority === "F") {
      title += " 🍴";
    } else {
      title += " 📸";
    }

    return title;
  }

  function displayResult(result) {
    currentResult = result;
    const pDest = result.primary;
    const sDest = result.secondary;

    // 1. 뱃지 및 메인 타이틀
    resultElements.userMbti.textContent = generateUserMbtiTitle(userAnswers);
    resultElements.primaryName.textContent = pDest.name;
    resultElements.primaryTagline.textContent = pDest.tagline;

    // 2. 대표 이미지 및 태그
    const placeholder = document.getElementById("result-image-placeholder");
    
    // 이미지 상태 초기화
    resultElements.primaryImage.style.display = "block";
    if (placeholder) {
      placeholder.style.display = "none";
      placeholder.innerHTML = `<span>🌳 ${pDest.name} 여행 🌳</span>`;
    }

    resultElements.primaryImage.src = pDest.image;
    
    // 이미지 로드 실패 시 도시별 맞춤형 플랫 SVG 일러스트 플레이스홀더 렌더링 (MindMarket 스타일)
    resultElements.primaryImage.onerror = () => {
      resultElements.primaryImage.style.display = "none";
      if (placeholder) {
        placeholder.style.display = "flex";
        
        let svgIcon = "";
        const c = pDest.name;
        
        if (c === "태안") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M 0 95 Q 50 80 100 95 T 200 95 L 200 120 L 0 120 Z" fill="#2ba0ff"/>
              <path d="M 0 102 Q 60 90 120 102 T 200 102 L 200 120 L 0 120 Z" fill="#ff705d"/>
              <path d="M 45 95 Q 55 35 70 95 Z" fill="#2c2e2a" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 75 95 Q 82 55 90 95 Z" fill="#80827f" stroke="#2c2e2a" stroke-width="2"/>
              <circle cx="150" cy="40" r="16" fill="#f5e211" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "속초") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M 10 110 L 45 40 L 75 80 L 110 30 L 150 90 L 175 60 L 195 110 Z" fill="#e0dbce" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 45 40 L 60 110" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 110 30 L 125 110" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 60 25 Q 70 15 85 25 Q 95 15 105 25 Q 110 35 85 35 Z" fill="#ffffff" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 0 105 C 50 100 150 110 200 105 L 200 120 L 0 120 Z" fill="#2ba0ff" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "포항") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M 0 95 C 40 90 120 100 200 95 L 200 120 L 0 120 Z" fill="#2ba0ff"/>
              <path d="M 75 100 Q 73 45 82 47 Q 85 65 88 45 Q 90 35 95 37 Q 97 65 100 43 Q 102 37 106 39 Q 108 67 111 50 Q 112 45 116 47 Q 118 73 124 100 Z" fill="#8ed462" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 30 30 Q 35 25 40 30 Q 45 25 50 30" fill="none" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 140 25 Q 143 21 146 25 Q 149 21 152 25" fill="none" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "안동") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <circle cx="150" cy="38" r="18" fill="#f5e211" stroke="#2c2e2a" stroke-width="2"/>
              <rect x="40" y="70" width="110" height="35" fill="#ffffff" stroke="#2c2e2a" stroke-width="2"/>
              <rect x="65" y="80" width="20" height="25" fill="#e0dbce" stroke="#2c2e2a" stroke-width="2"/>
              <rect x="110" y="80" width="20" height="25" fill="#e0dbce" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 30 70 Q 95 45 160 70 L 150 78 L 40 78 Z" fill="#2c2e2a" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "고창") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <circle cx="60" cy="45" r="20" fill="#ff705d" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M -20 120 Q 50 65 120 100 T 230 90 L 230 130 L -20 130 Z" fill="#8ed462" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 80 120 Q 140 75 220 110 L 220 130 L 80 130 Z" fill="#e0dbce" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 40 85 L 43 75 M 43 75 L 40 70 M 43 75 L 47 72" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 150 90 L 152 80 M 152 80 L 149 75 M 152 80 L 156 77" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "영주") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M -10 110 Q 50 70 120 100 T 220 90 L 220 130 L -10 130 Z" fill="#80827f" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 60 110 Q 130 65 210 100 L 210 130 L 60 130 Z" fill="#2c2e2a" stroke="#2c2e2a" stroke-width="2"/>
              <circle cx="100" cy="65" r="15" fill="#ff705d" stroke="#2c2e2a" stroke-width="2"/>
              <line x1="25" y1="20" x2="25" y2="110" stroke="#2c2e2a" stroke-width="4"/>
              <line x1="175" y1="20" x2="175" y2="110" stroke="#2c2e2a" stroke-width="4"/>
              <path d="M 15 25 Q 100 15 185 25" stroke="#2c2e2a" stroke-width="4" fill="none"/>
            </svg>
          `;
        } else if (c === "영덕") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M 0 100 Q 50 85 100 100 T 200 100 L 200 120 L 0 120 Z" fill="#2ba0ff"/>
              <rect x="75" y="40" width="16" height="60" fill="#ffffff" stroke="#2c2e2a" stroke-width="2"/>
              <polygon points="70,40 83,25 96,40" fill="#ff705d" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 94 95 Q 110 50 115 55 Q 120 40 128 42 Q 135 60 97 100 Z" fill="#ff705d" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "문경") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M 0 110 Q 100 80 200 110 L 200 120 L 0 120 Z" fill="#e0dbce" stroke="#2c2e2a" stroke-width="2"/>
              <rect x="40" y="55" width="120" height="45" fill="#80827f" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 85 100 A 15 15 0 0 1 115 100 Z" fill="#f5f1e4" stroke="#2c2e2a" stroke-width="2"/>
              <polygon points="35,55 100,42 165,55" fill="#2c2e2a" stroke="#2c2e2a" stroke-width="2"/>
            </svg>
          `;
        } else if (c === "태백") {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <path d="M -10 115 Q 80 75 210 110 L 210 120 L -10 120 Z" fill="#8ed462" stroke="#2c2e2a" stroke-width="2"/>
              <line x1="120" y1="95" x2="120" y2="45" stroke="#2c2e2a" stroke-width="3"/>
              <circle cx="120" cy="45" r="4" fill="#2c2e2a"/>
              <path d="M 120 45 Q 100 35 105 45 Q 120 45 120 45 Z" fill="#ffffff" stroke="#2c2e2a" stroke-width="1.5"/>
              <path d="M 120 45 Q 130 25 125 30 Q 120 45 120 45 Z" fill="#ffffff" stroke="#2c2e2a" stroke-width="1.5"/>
              <path d="M 120 45 Q 135 60 130 55 Q 120 45 120 45 Z" fill="#ffffff" stroke="#2c2e2a" stroke-width="1.5"/>
            </svg>
          `;
        } else {
          svgIcon = `
            <svg viewBox="0 0 200 120" class="svg-placeholder" style="width:100%; height:100%;">
              <rect width="100%" height="100%" fill="#f5f1e4"/>
              <circle cx="100" cy="50" r="24" fill="#8ed462" stroke="#2c2e2a" stroke-width="2"/>
              <path d="M 94 50 L 106 50 M 100 44 L 100 56" stroke="#2c2e2a" stroke-width="3"/>
              <text x="100" y="94" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2c2e2a">🌳 ${pDest.name} 여행 🌳</text>
            </svg>
          `;
        }
        
        placeholder.innerHTML = svgIcon;
      }
    };

    resultElements.tagsContainer.innerHTML = "";
    pDest.tags.forEach(tag => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = `#${tag}`;
      resultElements.tagsContainer.appendChild(span);
    });

    // 3. 설명, 음식, 꿀팁
    resultElements.primaryDesc.textContent = pDest.description;
    
    resultElements.foodContainer.innerHTML = "";
    pDest.signature_food.split(", ").forEach(food => {
      const span = document.createElement("span");
      span.className = "food-badge";
      span.textContent = food;
      resultElements.foodContainer.appendChild(span);
    });

    resultElements.primaryTips.textContent = pDest.tips;

    // 4. 기간 및 일정 코스 렌더링
    const durationLabels = { "1": "당일치기 코스", "2": "1박 2일 코스", "3": "2박 3일 코스" };
    resultElements.durationText.textContent = durationLabels[result.duration];
    
    // 계획/즉흥 여부 뱃지 및 설명
    resultElements.planningBadge.classList.remove("planning-badge-p", "planning-badge-i");
    if (result.planningStyle === "P") {
      resultElements.planningBadge.textContent = "계획형(P) 맞춤 일정";
      resultElements.planningBadge.classList.add("planning-badge-p");
    } else {
      resultElements.planningBadge.textContent = "즉흥형(I) 꿀벌 일정";
      resultElements.planningBadge.classList.add("planning-badge-i");
    }
    resultElements.planningComment.textContent = result.planningComment;

    // 일정 타임라인 생성
    resultElements.timelineContainer.innerHTML = "";
    
    // 선택 기간에 맞춰 가져올 일정 키 배열 정의
    let itineraryKeys = ["day1"];
    if (result.duration === "2") itineraryKeys = ["day1", "day2"];
    if (result.duration === "3") itineraryKeys = ["day1", "day2", "day3"];

    itineraryKeys.forEach((key, dayIdx) => {
      // 1박2일 이상이면 일자 구분 배지 삽입
      if (itineraryKeys.length > 1) {
        const dayHeader = document.createElement("div");
        dayHeader.className = "timeline-day-header";
        dayHeader.innerHTML = `<i class="fa-regular fa-calendar"></i> DAY ${dayIdx + 1}`;
        resultElements.timelineContainer.appendChild(dayHeader);
      }

      const items = pDest.itineraries[key] || [];
      items.forEach(item => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "timeline-item";
        itemDiv.innerHTML = `
          <div class="timeline-marker"></div>
          <div class="timeline-content">${item}</div>
        `;
        resultElements.timelineContainer.appendChild(itemDiv);
      });
    });

    // 5. 대안 추천 여행지 설정
    resultElements.secondaryName.textContent = sDest.name;
    resultElements.secondaryTagline.textContent = sDest.tagline;

    navigateTo("result");
  }

  // --- 6. 이벤트 리스너 등록 ---

  // 테스트 시작
  const startQuiz = () => {
    currentQuestionIndex = 0;
    userAnswers = {};
    showQuestion(currentQuestionIndex);
    navigateTo("quiz");
  };

  buttons.start.addEventListener("click", startQuiz);

  const navBtnStart = document.getElementById("nav-btn-start");
  const navBtnCta = document.getElementById("nav-btn-cta");
  if (navBtnStart) {
    navBtnStart.addEventListener("click", (e) => {
      e.preventDefault();
      startQuiz();
    });
  }
  if (navBtnCta) {
    navBtnCta.addEventListener("click", startQuiz);
  }

  // 이전 질문
  buttons.back.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--;
      showQuestion(currentQuestionIndex);
    }
  });

  // 이지선다 클릭 선택
  quizElements.optionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-index"));
      handleOptionSelect(idx);
    });
  });

  // 기간 카드 클릭
  durationCards.forEach(card => {
    card.addEventListener("click", () => {
      durationCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      selectedDuration = card.getAttribute("data-duration");
    });
  });

  // 기간 화면 -> 이전 질문으로
  buttons.durationBack.addEventListener("click", () => {
    currentQuestionIndex = questions.length - 1;
    showQuestion(currentQuestionIndex);
    navigateTo("quiz");
  });

  // 최종 결과 도출 (로딩 화면 경유)
  buttons.getResult.addEventListener("click", () => {
    navigateTo("loading");

    // 로딩 문구 순차 전환 타이머
    const loadingTextElement = document.getElementById("loading-message-text");
    let msgIdx = 0;
    
    const intervalId = setInterval(() => {
      msgIdx = (msgIdx + 1) % loadingMessages.length;
      loadingTextElement.textContent = loadingMessages[msgIdx];
    }, 600);

    // 2초의 가상 로딩 분석 기간 후 렌더링
    setTimeout(() => {
      clearInterval(intervalId);
      const result = getRecommendation(userAnswers, selectedDuration);
      displayResult(result);
    }, 2200);
  });

  // 처음으로 돌아가기
  buttons.restart.addEventListener("click", () => {
    // 쿼리 파라미터 삭제 후 초기화
    history.pushState(null, "", window.location.pathname);
    navigateTo("landing");
  });

  // 대안 여행지 자세히 보기 클릭 시 대안 여행지를 메인으로 스왑
  buttons.viewAlternative.addEventListener("click", () => {
    if (!currentResult) return;

    // 주/부 여행지 정보 변경
    const nextPrimary = currentResult.secondary;
    const nextSecondary = currentResult.primary;

    const swappedResult = {
      primary: nextPrimary,
      secondary: nextSecondary,
      planningStyle: currentResult.planningStyle,
      planningComment: currentResult.planningComment,
      duration: currentResult.duration
    };

    displayResult(swappedResult);
  });

  // 결과 공유 (클립보드 복사)
  buttons.share.addEventListener("click", () => {
    if (!currentResult) return;

    // 공유용 파라미터가 포함된 단축 URL 생성
    const params = new URLSearchParams();
    params.set("share", "true");
    params.set("dest", currentResult.primary.name);
    params.set("dur", currentResult.duration);
    params.set("plan", currentResult.planningStyle);

    // 5대 차원 데이터 인코딩
    Object.keys(userAnswers).forEach(key => {
      params.set(key, userAnswers[key]);
    });

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    
    // 클립보드 복사 API
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        // 복사 성공 토스트 팝업 띄우기
        resultElements.shareToast.classList.add("show");
        setTimeout(() => {
          resultElements.shareToast.classList.remove("show");
        }, 2500);
      })
      .catch(err => {
        console.error("클립보드 복사 실패: ", err);
        alert("링크 복사에 실패했습니다. 브라우저 주소창의 링크를 직접 복사해 주세요!");
      });
  });

  // --- 7. 외부 링크 접속 또는 공유받은 파라미터 파싱 ---
  function parseShareLink() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get("share") === "true") {
      const destName = urlParams.get("dest");
      const durationVal = urlParams.get("dur") || "2";
      const planningStyle = urlParams.get("plan") || "P";

      // 5대 차원 복구
      userAnswers = {
        location: urlParams.get("location") || "N",
        activity: urlParams.get("activity") || "R",
        priority: urlParams.get("priority") || "E",
        popularity: urlParams.get("popularity") || "S",
        planning: urlParams.get("planning") || "P"
      };

      selectedDuration = durationVal;

      // 데이터 풀에서 공유된 여행지 찾기
      const primaryDest = destinations.find(d => d.name === destName);
      if (primaryDest) {
        // 대안 추천 검색
        const secondaryDest = destinations.find(d => d.name !== destName && d.profile.location === userAnswers.location) || destinations[0];
        
        let planningComment = "";
        if (userAnswers.planning === "P") {
          planningComment = "체계적인 계획형(P)이신 사용자님을 위해 각 시간대별 최적 동선과 소요시간을 꼼꼼하게 정리한 코스입니다. 그대로 따라가기만 하면 빈틈없는 완벽한 여행이 완성됩니다!";
        } else {
          planningComment = "자유로운 즉흥형(I)이신 사용자님을 위해 마련된 맞춤 코스입니다. 일정에 너무 얽매이지 마시고, 마음에 드는 장소가 있다면 충분히 머무르며 유동적으로 즐겨보세요!";
        }

        const sharedResult = {
          primary: primaryDest,
          secondary: secondaryDest,
          planningStyle: userAnswers.planning,
          planningComment: planningComment,
          duration: selectedDuration
        };

        displayResult(sharedResult);
      }
    }
  }

  // 실행 시 공유 파라미터 체크
  parseShareLink();
});
