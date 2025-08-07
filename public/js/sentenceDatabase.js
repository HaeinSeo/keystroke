class SentenceDatabase {
    constructor() {
        this.sentences = [
            // 짧은 문장들 (5-10 단어)
            "오늘 날씨가 정말 좋네요.",
            "커피 한 잔 마시러 갈까요?",
            "새로운 영화가 개봉했어요.",
            "주말에 친구들과 만나요.",
            "책을 읽는 것이 좋아요.",
            "음악을 들으며 휴식을 취해요.",
            "운동을 하면 건강해져요.",
            "요리를 배우고 싶어요.",
            "여행을 가는 것이 즐거워요.",
            "학습은 평생의 과업이에요.",
            
            // 중간 길이 문장들 (10-15 단어)
            "인공지능 기술이 우리 삶을 변화시키고 있어요.",
            "건강한 식습관이 몸에 좋은 영향을 미쳐요.",
            "독서는 지식을 넓히는 좋은 방법이에요.",
            "친구와의 대화가 마음을 편안하게 해줘요.",
            "자연 속에서 힐링을 찾을 수 있어요.",
            "새로운 언어를 배우는 것이 재미있어요.",
            "음악은 감정을 표현하는 예술이에요.",
            "가족과 함께하는 시간이 가장 소중해요.",
            "사진 촬영으로 아름다운 순간을 담아요.",
            "정원 가꾸기가 마음을 평화롭게 해줘요.",
            
            // 긴 문장들 (15-20 단어)
            "기술의 발전으로 우리의 일상생활이 더욱 편리해지고 있어요.",
            "건강한 생활습관을 유지하는 것이 장수하는 비결이에요.",
            "지속적인 학습과 자기계발이 성공의 열쇠가 될 수 있어요.",
            "자연과 조화를 이루며 살아가는 것이 지속가능한 삶이에요.",
            "창의적인 사고와 혁신적인 아이디어가 미래를 만들어가요.",
            "진정한 행복은 작은 것들에서 찾을 수 있다고 생각해요.",
            "다양한 문화를 이해하고 존중하는 것이 중요해요.",
            "과학 기술의 발전이 인류의 삶을 향상시키고 있어요.",
            "예술 작품을 감상하는 것이 영혼을 풍요롭게 해줘요.",
            "환경 보호를 위한 작은 실천이 큰 변화를 만들어요.",
            
            // 기술 관련 문장들
            "머신러닝 알고리즘이 대용량 데이터에서 패턴을 찾아내요.",
            "인공지능이 우리가 기술과 상호작용하는 방식을 변화시켜요.",
            "사이버 보안이 디지털 정보를 보호하는 데 필수적이에요.",
            "클라우드 컴퓨팅이 현대 애플리케이션에 확장 가능한 솔루션을 제공해요.",
            "데이터 과학이 통계, 프로그래밍, 전문 지식을 결합해요.",
            "사물인터넷이 전 세계의 기기들을 연결하고 있어요.",
            "블록체인 기술이 안전하고 투명한 거래를 보장해요.",
            "가상현실이 몰입감 있는 디지털 경험을 만들어요.",
            "양자 컴퓨팅이 전례 없는 계산 능력을 약속해요.",
            "로봇 자동화가 제조 공정의 효율성을 향상시켜요.",
            
            // 일상 생활 문장들
            "여가 시간에 책을 읽으며 지식을 넓히는 것이 좋아요.",
            "집에서 건강한 식사를 요리하면 균형 잡힌 식단을 유지할 수 있어요.",
            "규칙적인 운동이 신체적, 정신적 건강에 중요해요.",
            "새로운 곳을 여행하며 삶에 대한 관점을 넓혀요.",
            "새로운 언어를 배우면 다양한 문화의 문이 열려요.",
            "음악이 감정과 기억을 불러일으키는 힘을 가지고 있어요.",
            "가족과 친구들과 함께하는 시간이 오래 지속되는 추억을 만들어요.",
            "자연이 바쁜 도시 생활에서 평화로운 탈출구를 제공해요.",
            "사진 촬영이 말로는 설명할 수 없는 순간들을 담아내요.",
            "정원 가꾸기가 인내심과 삶의 순환을 가르쳐줘요.",
            
            // 비즈니스 관련 문장들
            "효과적인 의사소통이 성공적인 비즈니스 관계에 중요해요.",
            "혁신이 시장에서 성장과 경쟁 우위를 주도해요.",
            "고객 만족이 모든 비즈니스의 주요 목표가 되어야 해요.",
            "전략적 계획이 조직이 장기 목표를 달성하는 데 도움을 줘요.",
            "팀 협업이 직장에서 생산성과 창의성을 향상시켜요.",
            "재무 관리가 지속 가능한 비즈니스 운영을 보장해요.",
            "마케팅 전략이 변화하는 소비자 선호도에 적응해야 해요.",
            "품질 관리 프로세스가 제품 표준과 고객 신뢰를 유지해요.",
            "리더십 기술이 팀을 효과적으로 관리하는 데 필수적이에요.",
            "지속적인 학습이 전문가들이 분야에서 경쟁력을 유지하게 해요."
        ];
        
        this.usedSentences = new Set();
    }

    // 가상 키스트로크 데이터 생성
    generateVirtualKeystrokeData(userId = 'user0', count = 250) {
        const virtualData = [];
        
        for (let i = 0; i < count; i++) {
            const sentence = this.getRandomSentence();
            const keystrokeData = this.generateKeystrokeEvents(sentence);
            const features = this.extractFeaturesFromEvents(keystrokeData, sentence);
            
            virtualData.push({
                id: i + 1,
                userId: userId,
                sentence: sentence,
                keystrokeEvents: keystrokeData,
                features: features,
                timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(), // 최근 30일 내 랜덤 시간
                accuracy: this.calculateAccuracy(keystrokeData, sentence),
                typingSpeed: this.calculateTypingSpeed(keystrokeData, sentence)
            });
        }
        
        return virtualData;
    }

    // 키스트로크 이벤트 생성 (한국어에 맞게 수정)
    generateKeystrokeEvents(sentence) {
        const events = [];
        let currentTime = Date.now();
        let currentIndex = 0;
        
        // 각 문자에 대해 키다운과 키업 이벤트 생성
        for (let i = 0; i < sentence.length; i++) {
            const char = sentence[i];
            
            // 키다운 이벤트
            const keyDownTime = currentTime + this.generateRandomDelay(50, 200);
            events.push({
                type: 'keydown',
                key: char,
                timestamp: keyDownTime,
                index: currentIndex++
            });
            
            // 키업 이벤트 (홀드 타임)
            const holdTime = this.generateRandomHoldTime(char);
            const keyUpTime = keyDownTime + holdTime;
            events.push({
                type: 'keyup',
                key: char,
                timestamp: keyUpTime,
                index: currentIndex++
            });
            
            currentTime = keyUpTime + this.generateRandomDelay(30, 150);
        }
        
        // 오타 및 수정 패턴 추가 (5-15% 확률)
        if (Math.random() < 0.1) {
            this.addTypoPattern(events, sentence);
        }
        
        return events;
    }

    // 랜덤 지연 시간 생성
    generateRandomDelay(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 문자별 홀드 타임 생성 (한국어에 맞게 수정)
    generateRandomHoldTime(char) {
        const baseHoldTime = {
            // 한글 자음
            'ㄱ': 90, 'ㄴ': 85, 'ㄷ': 90, 'ㄹ': 95, 'ㅁ': 100,
            'ㅂ': 95, 'ㅅ': 85, 'ㅇ': 80, 'ㅈ': 90, 'ㅊ': 95,
            'ㅋ': 100, 'ㅌ': 95, 'ㅍ': 100, 'ㅎ': 90,
            // 한글 모음
            'ㅏ': 80, 'ㅑ': 85, 'ㅓ': 80, 'ㅕ': 85, 'ㅗ': 80,
            'ㅛ': 85, 'ㅜ': 80, 'ㅠ': 85, 'ㅡ': 80, 'ㅣ': 80,
            // 영문 소문자
            'a': 80, 'b': 120, 'c': 100, 'd': 90, 'e': 70,
            'f': 85, 'g': 95, 'h': 80, 'i': 75, 'j': 110,
            'k': 105, 'l': 85, 'm': 130, 'n': 85, 'o': 80,
            'p': 115, 'q': 125, 'r': 85, 's': 90, 't': 80,
            'u': 85, 'v': 120, 'w': 125, 'x': 115, 'y': 110, 'z': 120,
            // 특수문자
            ' ': 60, '.': 150, ',': 140, '!': 160, '?': 155,
            'ㅇ': 80, 'ㅈ': 90, 'ㅉ': 95, 'ㅊ': 95, 'ㅋ': 100,
            'ㅌ': 95, 'ㅍ': 100, 'ㅎ': 90, 'ㄲ': 100, 'ㄸ': 105,
            'ㅃ': 105, 'ㅆ': 90, 'ㅉ': 95
        };
        
        const baseTime = baseHoldTime[char] || 100;
        const variation = Math.floor(Math.random() * 40) - 20; // ±20ms 변동
        return Math.max(50, baseTime + variation);
    }

    // 오타 패턴 추가 (한국어에 맞게 수정)
    addTypoPattern(events, sentence) {
        const typoIndex = Math.floor(Math.random() * sentence.length);
        const typoChar = this.getRandomTypoChar(sentence[typoIndex]);
        
        // 오타 입력
        const typoTime = events[typoIndex * 2].timestamp + 50;
        events.push({
            type: 'keydown',
            key: typoChar,
            timestamp: typoTime,
            index: events.length
        });
        events.push({
            type: 'keyup',
            key: typoChar,
            timestamp: typoTime + this.generateRandomHoldTime(typoChar),
            index: events.length
        });
        
        // 백스페이스로 삭제
        const backspaceTime = typoTime + 200;
        events.push({
            type: 'keydown',
            key: 'Backspace',
            timestamp: backspaceTime,
            index: events.length
        });
        events.push({
            type: 'keyup',
            key: 'Backspace',
            timestamp: backspaceTime + 80,
            index: events.length
        });
        
        // 올바른 문자 입력
        const correctTime = backspaceTime + 150;
        events.push({
            type: 'keydown',
            key: sentence[typoIndex],
            timestamp: correctTime,
            index: events.length
        });
        events.push({
            type: 'keyup',
            key: sentence[typoIndex],
            timestamp: correctTime + this.generateRandomHoldTime(sentence[typoIndex]),
            index: events.length
        });
    }

    // 오타 문자 생성 (한국어에 맞게 수정)
    getRandomTypoChar(correctChar) {
        const typoMap = {
            // 한글 자음 오타
            'ㄱ': ['ㄴ', 'ㅅ', 'ㅈ'], 'ㄴ': ['ㄱ', 'ㄷ', 'ㅁ'], 'ㄷ': ['ㄴ', 'ㄹ', 'ㅅ'],
            'ㄹ': ['ㄷ', 'ㅁ', 'ㅂ'], 'ㅁ': ['ㄴ', 'ㄹ', 'ㅂ'], 'ㅂ': ['ㅁ', 'ㅅ', 'ㅈ'],
            'ㅅ': ['ㄱ', 'ㄷ', 'ㅂ'], 'ㅇ': ['ㅈ', 'ㅊ', 'ㅋ'], 'ㅈ': ['ㄱ', 'ㅂ', 'ㅅ'],
            'ㅊ': ['ㅈ', 'ㅋ', 'ㅌ'], 'ㅋ': ['ㅇ', 'ㅊ', 'ㅌ'], 'ㅌ': ['ㅋ', 'ㅍ', 'ㅎ'],
            'ㅍ': ['ㅌ', 'ㅎ'], 'ㅎ': ['ㅌ', 'ㅍ'],
            // 한글 모음 오타
            'ㅏ': ['ㅑ', 'ㅓ', 'ㅕ'], 'ㅑ': ['ㅏ', 'ㅕ', 'ㅛ'], 'ㅓ': ['ㅏ', 'ㅕ', 'ㅜ'],
            'ㅕ': ['ㅑ', 'ㅓ', 'ㅠ'], 'ㅗ': ['ㅛ', 'ㅜ', 'ㅠ'], 'ㅛ': ['ㅑ', 'ㅗ', 'ㅠ'],
            'ㅜ': ['ㅓ', 'ㅗ', 'ㅠ'], 'ㅠ': ['ㅕ', 'ㅛ', 'ㅜ'], 'ㅡ': ['ㅣ'],
            'ㅣ': ['ㅡ'],
            // 영문 오타
            'a': ['s', 'q', 'z'], 'b': ['v', 'g', 'n'], 'c': ['x', 'v', 'f'],
            'd': ['s', 'e', 'r', 'f'], 'e': ['w', 's', 'd', 'r'], 'f': ['d', 'r', 't', 'g'],
            'g': ['f', 't', 'y', 'h'], 'h': ['g', 'y', 'u', 'j'], 'i': ['u', 'j', 'k', 'o'],
            'j': ['h', 'u', 'i', 'k'], 'k': ['j', 'i', 'o', 'l'], 'l': ['k', 'o', 'p'],
            'm': ['n', 'j', 'k'], 'n': ['b', 'h', 'j', 'm'], 'o': ['i', 'k', 'l', 'p'],
            'p': ['o', 'l'], 'q': ['w', 'a', 's'], 'r': ['e', 'd', 'f', 't'],
            's': ['a', 'w', 'e', 'd', 'z'], 't': ['r', 'f', 'g', 'y'], 'u': ['y', 'h', 'j', 'i'],
            'v': ['c', 'x', 'b'], 'w': ['q', 'a', 's', 'e'], 'x': ['z', 's', 'd', 'c'],
            'y': ['t', 'g', 'h', 'u'], 'z': ['a', 's', 'x']
        };
        
        const lowerChar = correctChar.toLowerCase();
        const typoOptions = typoMap[lowerChar] || typoMap[correctChar] || ['ㅇ', 'ㅈ', 'ㅊ', 'ㅋ'];
        return typoOptions[Math.floor(Math.random() * typoOptions.length)];
    }

    // 이벤트에서 특징 추출
    extractFeaturesFromEvents(events, sentence) {
        try {
            const keyDownEvents = events.filter(e => e.type === 'keydown');
            const keyUpEvents = events.filter(e => e.type === 'keyup');
            
            // 다이그래프 계산
            const digraphs = this.calculateDigraphsFromEvents(keyDownEvents);
            
            // 트라이그래프 계산
            const trigraphs = this.calculateTrigraphsFromEvents(keyDownEvents);
            
            // 홀드 타임 계산
            const holdTimes = this.calculateHoldTimesFromEvents(keyDownEvents, keyUpEvents);
            
            // 오타 패턴 분석
            const errorPattern = this.analyzeErrorPatternFromEvents(events, sentence);
            
            // 정확도 계산
            const accuracy = this.calculateAccuracyFromEvents(events, sentence);
            
            // 타이핑 속도 계산
            const typingSpeed = this.calculateTypingSpeedFromEvents(events, sentence);
            
            return {
                digraphs: digraphs,
                trigraphs: trigraphs,
                holdTimes: holdTimes,
                errorPattern: errorPattern,
                accuracy: accuracy,
                typingSpeed: typingSpeed,
                totalEvents: events.length,
                sentenceLength: sentence.length
            };
        } catch (error) {
            console.warn('가상 데이터 특징 추출 중 오류:', error);
            return this.getDefaultFeatures();
        }
    }

    // 다이그래프 계산
    calculateDigraphsFromEvents(keyDownEvents) {
        const digraphs = {};
        for (let i = 0; i < keyDownEvents.length - 1; i++) {
            const current = keyDownEvents[i].key;
            const next = keyDownEvents[i + 1].key;
            const interval = keyDownEvents[i + 1].timestamp - keyDownEvents[i].timestamp;
            
            const digraph = `${current}${next}`;
            if (!digraphs[digraph]) {
                digraphs[digraph] = [];
            }
            digraphs[digraph].push(interval);
        }
        
        // 평균값 계산
        const result = {};
        for (const [digraph, intervals] of Object.entries(digraphs)) {
            result[digraph] = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        }
        
        return result;
    }

    // 트라이그래프 계산
    calculateTrigraphsFromEvents(keyDownEvents) {
        const trigraphs = {};
        for (let i = 0; i < keyDownEvents.length - 2; i++) {
            const first = keyDownEvents[i].key;
            const second = keyDownEvents[i + 1].key;
            const third = keyDownEvents[i + 2].key;
            const interval1 = keyDownEvents[i + 1].timestamp - keyDownEvents[i].timestamp;
            const interval2 = keyDownEvents[i + 2].timestamp - keyDownEvents[i + 1].timestamp;
            
            const trigraph = `${first}${second}${third}`;
            if (!trigraphs[trigraph]) {
                trigraphs[trigraph] = { interval1: [], interval2: [] };
            }
            trigraphs[trigraph].interval1.push(interval1);
            trigraphs[trigraph].interval2.push(interval2);
        }
        
        // 평균값 계산
        const result = {};
        for (const [trigraph, data] of Object.entries(trigraphs)) {
            result[trigraph] = {
                interval1: data.interval1.reduce((a, b) => a + b, 0) / data.interval1.length,
                interval2: data.interval2.reduce((a, b) => a + b, 0) / data.interval2.length
            };
        }
        
        return result;
    }

    // 홀드 타임 계산
    calculateHoldTimesFromEvents(keyDownEvents, keyUpEvents) {
        const holdTimes = {};
        
        for (const keyDown of keyDownEvents) {
            const keyUp = keyUpEvents.find(ku => 
                ku.key === keyDown.key && 
                ku.timestamp > keyDown.timestamp &&
                ku.index > keyDown.index
            );
            
            if (keyUp) {
                const holdTime = keyUp.timestamp - keyDown.timestamp;
                if (!holdTimes[keyDown.key]) {
                    holdTimes[keyDown.key] = [];
                }
                holdTimes[keyDown.key].push(holdTime);
            }
        }
        
        // 평균값 계산
        const result = {};
        for (const [key, times] of Object.entries(holdTimes)) {
            result[key] = times.reduce((a, b) => a + b, 0) / times.length;
        }
        
        return result;
    }

    // 오타 패턴 분석
    analyzeErrorPatternFromEvents(events, sentence) {
        const backspaceEvents = events.filter(e => e.key === 'Backspace');
        const corrections = backspaceEvents.length;
        const totalChars = sentence.length;
        
        return {
            correctionCount: corrections,
            correctionRate: corrections / totalChars,
            hasCorrections: corrections > 0
        };
    }

    // 정확도 계산
    calculateAccuracyFromEvents(events, sentence) {
        const keyDownEvents = events.filter(e => e.type === 'keydown' && e.key !== 'Backspace');
        const correctChars = keyDownEvents.filter(e => sentence.includes(e.key)).length;
        const totalChars = sentence.length;
        
        return totalChars > 0 ? correctChars / totalChars : 1.0;
    }

    // 타이핑 속도 계산
    calculateTypingSpeedFromEvents(events, sentence) {
        const keyDownEvents = events.filter(e => e.type === 'keydown' && e.key !== 'Backspace');
        if (keyDownEvents.length < 2) return 0;
        
        const startTime = keyDownEvents[0].timestamp;
        const endTime = keyDownEvents[keyDownEvents.length - 1].timestamp;
        const duration = (endTime - startTime) / 1000; // 초 단위
        const words = sentence.split(' ').length;
        
        return duration > 0 ? (words / duration) * 60 : 0; // WPM (Words Per Minute)
    }

    // 기본 특징 반환
    getDefaultFeatures() {
        return {
            digraphs: {},
            trigraphs: {},
            holdTimes: {},
            errorPattern: { correctionCount: 0, correctionRate: 0, hasCorrections: false },
            accuracy: 1.0,
            typingSpeed: 0,
            totalEvents: 0,
            sentenceLength: 0
        };
    }

    // 정확도 계산
    calculateAccuracy(events, sentence) {
        return this.calculateAccuracyFromEvents(events, sentence);
    }

    // 타이핑 속도 계산
    calculateTypingSpeed(events, sentence) {
        return this.calculateTypingSpeedFromEvents(events, sentence);
    }

    // 랜덤 문장 가져오기
    getRandomSentence() {
        const availableSentences = this.sentences.filter(sentence => 
            !this.usedSentences.has(sentence)
        );
        
        if (availableSentences.length === 0) {
            // 모든 문장을 사용했으면 초기화
            this.usedSentences.clear();
            return this.sentences[Math.floor(Math.random() * this.sentences.length)];
        }
        
        const randomSentence = availableSentences[Math.floor(Math.random() * availableSentences.length)];
        this.usedSentences.add(randomSentence);
        return randomSentence;
    }

    // 특정 개수의 랜덤 문장 가져오기
    getRandomSentences(count) {
        const selectedSentences = [];
        for (let i = 0; i < count; i++) {
            selectedSentences.push(this.getRandomSentence());
        }
        return selectedSentences;
    }

    // 문장 복잡도 분석
    analyzeSentenceComplexity(sentence) {
        const words = sentence.split(' ');
        const characters = sentence.replace(/\s/g, '').length;
        const syllables = this.countSyllables(sentence);
        
        return {
            wordCount: words.length,
            characterCount: characters,
            syllableCount: syllables,
            averageWordLength: characters / words.length,
            complexity: this.calculateComplexity(words.length, characters, syllables)
        };
    }

    // 음절 수 계산 (간단한 방법)
    countSyllables(text) {
        const words = text.toLowerCase().split(' ');
        let totalSyllables = 0;
        
        for (const word of words) {
            totalSyllables += this.countWordSyllables(word);
        }
        
        return totalSyllables;
    }

    // 단어별 음절 수 계산
    countWordSyllables(word) {
        word = word.toLowerCase();
        if (word.length <= 3) return 1;
        
        word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');
        
        const syllables = word.match(/[aeiouy]{1,2}/g);
        return syllables ? syllables.length : 1;
    }

    // 문장 복잡도 점수 계산
    calculateComplexity(wordCount, characterCount, syllableCount) {
        const avgWordLength = characterCount / wordCount;
        const avgSyllablesPerWord = syllableCount / wordCount;
        
        // 복잡도 점수 (0-100, 높을수록 복잡)
        let complexity = 0;
        
        // 단어 수에 따른 복잡도
        if (wordCount > 25) complexity += 30;
        else if (wordCount > 15) complexity += 20;
        else if (wordCount > 10) complexity += 10;
        
        // 평균 단어 길이에 따른 복잡도
        if (avgWordLength > 6) complexity += 25;
        else if (avgWordLength > 5) complexity += 15;
        else if (avgWordLength > 4) complexity += 10;
        
        // 음절 수에 따른 복잡도
        if (avgSyllablesPerWord > 2) complexity += 25;
        else if (avgSyllablesPerWord > 1.5) complexity += 15;
        else if (avgSyllablesPerWord > 1.2) complexity += 10;
        
        return Math.min(complexity, 100);
    }

    // 복잡도별 문장 필터링
    getSentencesByComplexity(minComplexity, maxComplexity) {
        return this.sentences.filter(sentence => {
            const complexity = this.analyzeSentenceComplexity(sentence).complexity;
            return complexity >= minComplexity && complexity <= maxComplexity;
        });
    }

    // 특정 주제의 문장 가져오기
    getSentencesByTopic(topic) {
        const topicKeywords = {
            'technology': ['algorithm', 'artificial', 'cybersecurity', 'cloud', 'data', 'internet', 'blockchain', 'virtual', 'quantum', 'robotics'],
            'business': ['communication', 'innovation', 'customer', 'strategic', 'team', 'financial', 'marketing', 'quality', 'leadership', 'learning'],
            'lifestyle': ['reading', 'cooking', 'exercise', 'traveling', 'language', 'music', 'family', 'nature', 'photography', 'gardening'],
            'motivation': ['glory', 'time', 'started', 'praise', 'success', 'destined', 'clock', 'future', 'believe', 'courage']
        };
        
        const keywords = topicKeywords[topic.toLowerCase()] || [];
        if (keywords.length === 0) return this.sentences;
        
        return this.sentences.filter(sentence => 
            keywords.some(keyword => 
                sentence.toLowerCase().includes(keyword)
            )
        );
    }

    // 문장 통계 정보
    getStatistics() {
        const complexities = this.sentences.map(sentence => 
            this.analyzeSentenceComplexity(sentence).complexity
        );
        
        return {
            totalSentences: this.sentences.length,
            averageComplexity: complexities.reduce((a, b) => a + b, 0) / complexities.length,
            minComplexity: Math.min(...complexities),
            maxComplexity: Math.max(...complexities),
            complexityDistribution: {
                easy: complexities.filter(c => c < 30).length,
                medium: complexities.filter(c => c >= 30 && c < 60).length,
                hard: complexities.filter(c => c >= 60).length
            }
        };
    }

    // 사용된 문장 초기화
    resetUsedSentences() {
        this.usedSentences.clear();
    }

    // 새로운 문장 추가
    addSentence(sentence) {
        if (!this.sentences.includes(sentence)) {
            this.sentences.push(sentence);
            return true;
        }
        return false;
    }

    // 문장 제거
    removeSentence(sentence) {
        const index = this.sentences.indexOf(sentence);
        if (index > -1) {
            this.sentences.splice(index, 1);
            this.usedSentences.delete(sentence);
            return true;
        }
        return false;
    }
}

export default SentenceDatabase; 